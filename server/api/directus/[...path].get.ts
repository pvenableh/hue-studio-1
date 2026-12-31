/**
 * Public Directus read proxy
 *
 * Lets the browser fetch public website content on client-side navigation
 * without contacting Directus directly (CORS) and without seeing a token.
 *
 * This endpoint is reachable by anyone, so it is a strict allowlist, not a
 * pass-through:
 *   - only `items/<collection>` and `items/<collection>/<id>` for the
 *     collections in server/utils/directusPublicSchema.ts — everything else
 *     (users, contacts, leads, files, collections, fields, directus_*, …) is 404
 *   - only declared fields / relations may be requested, filtered or sorted on
 *     (no `*`, no expansion into undeclared collections)
 *   - only `fields`, `filter[...]`, `sort`, `limit`, `offset`, `page` are accepted
 *   - `status = published` is always enforced where the collection has a status
 *
 * Usage: /api/directus/items/case_studies?fields=id,title&limit=50
 */
import { PUBLIC_COLLECTIONS, isPublicPath, type PublicCollection } from '../../utils/directusPublicSchema'

const MAX_LIMIT = 200
/** Query parsers drop parameters past a limit (1000 in `qs`), which could drop the forced filters. */
const MAX_PARAMS = 60
const PATH_RE = /^items\/([a-z][a-z0-9_]*)(?:\/([A-Za-z0-9_-]{1,64}))?$/
const FILTER_KEY_RE = /^filter((?:\[[A-Za-z0-9_]*\])+)$/
const OPERATOR_RE = /^_[a-z_]+$/
const INT_RE = /^\d{1,6}$/

const notFound = () => createError({ statusCode: 404, statusMessage: 'Not Found' })
const badRequest = (message: string) => createError({ statusCode: 400, statusMessage: 'Bad Request', message })

/** `filter[a][b][_eq]` → field path `['a','b']` (operators and array indexes dropped). */
function filterFieldPath(key: string): string[] | null {
  const match = FILTER_KEY_RE.exec(key)
  if (!match) return null
  const segments = match[1]!.slice(1, -1).split('][')
  const path: string[] = []
  for (const seg of segments) {
    if (seg === '' || INT_RE.test(seg)) continue // `[]` / `[0]` inside _or/_and
    if (seg.startsWith('_')) {
      if (!OPERATOR_RE.test(seg)) return null
      continue
    }
    path.push(seg)
  }
  return path
}

function buildQuery(collection: PublicCollection, incoming: URLSearchParams): URLSearchParams {
  const out = new URLSearchParams()
  const forced = collection.forced ?? {}
  const forcedFields = new Set(Object.keys(forced).map((key) => key.split(/[[\]]/)[1]))
  // Forced filters go first, so nothing the caller sends can displace them.
  for (const [key, value] of Object.entries(forced)) out.set(key, value)
  if ([...incoming.keys()].length > MAX_PARAMS) throw badRequest('Too many parameters')
  let fields: string[] | null = null

  for (const [key, value] of incoming) {
    if (key === 'fields') {
      if (fields) throw badRequest('Duplicate fields parameter')
      fields = value.split(',').map((f) => f.trim()).filter(Boolean)
      for (const field of fields) {
        if (!isPublicPath(collection, field.split('.'))) throw badRequest(`Field not allowed: ${field}`)
      }
    }
    else if (key === 'sort') {
      for (const part of value.split(',')) {
        const field = part.trim().replace(/^-/, '')
        if (!isPublicPath(collection, field.split('.'))) throw badRequest(`Sort not allowed: ${field}`)
      }
      out.set('sort', value)
    }
    else if (key === 'limit') {
      if (!INT_RE.test(value)) throw badRequest('Invalid limit')
      out.set('limit', String(Math.min(Math.max(Number(value), 1), MAX_LIMIT)))
    }
    else if (key === 'offset' || key === 'page') {
      if (!INT_RE.test(value)) throw badRequest(`Invalid ${key}`)
      out.set(key, value)
    }
    else if (key.startsWith('filter[')) {
      // Ignore any caller condition on a forced field, whatever the operator.
      if (forcedFields.has(key.split(/[[\]]/)[1])) continue
      const path = filterFieldPath(key)
      if (!path) throw badRequest('Invalid filter')
      if (path.length && !isPublicPath(collection, path)) throw badRequest(`Filter not allowed: ${path.join('.')}`)
      out.append(key, value)
    }
    else {
      // search, deep, alias, aggregate, groupBy, export, meta, version, fields[], filter=<json>, …
      throw badRequest(`Parameter not allowed: ${key}`)
    }
  }

  // Never fall back to Directus' default of `*`.
  out.set('fields', (fields?.length ? fields : collection.fields).join(','))
  if (!out.has('limit')) out.set('limit', '100')
  return out
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const baseUrl = (config.public.directusUrl as string).replace(/\/$/, '')
  // Prefer the read-only public token; fall back to the legacy token until it is configured.
  const token = config.directusPublicToken || config.directusStaticToken

  if (!token) {
    throw createError({ statusCode: 500, message: 'Directus token not configured' })
  }

  // Validate the raw, undecoded path: anything with `%`, `..`, `\`, `//`, or a
  // trailing slash fails the pattern, so encoded slashes and traversal are rejected.
  const fullPath = event.path ?? ''
  const q = fullPath.indexOf('?')
  const rawPath = q === -1 ? fullPath : fullPath.slice(0, q)
  const rawQuery = q === -1 ? '' : fullPath.slice(q + 1)
  const marker = '/api/directus/'
  const at = rawPath.indexOf(marker)
  const match = at === -1 ? null : PATH_RE.exec(rawPath.slice(at + marker.length))
  if (!match) throw notFound()

  const [, name, id] = match
  const collection = Object.hasOwn(PUBLIC_COLLECTIONS, name!) ? PUBLIC_COLLECTIONS[name!] : undefined
  if (!collection) throw notFound()

  const query = buildQuery(collection, new URLSearchParams(rawQuery))

  // A singleton has no ids and ignores filters, so its status is checked after the read.
  if (collection.singleton) {
    if (id) throw notFound()
    const fields = new Set(query.get('fields')!.split(','))
    query.set('fields', [...fields.add('status')].join(','))
  }

  // Single-item reads go through the list endpoint so the forced filters apply.
  if (id) {
    query.set('filter[id][_eq]', id)
    query.set('limit', '1')
    query.delete('offset')
    query.delete('page')
  }

  // The curated-work junction has no status; make sure we can see the linked
  // item's status and drop anything unpublished.
  const isFeaturedWork = name === 'industries_featured_work'
  if (isFeaturedWork) {
    const fields = new Set(query.get('fields')!.split(','))
    fields.add('collection').add('item:case_studies.status').add('item:portfolio.status')
    query.set('fields', [...fields].join(','))
  }

  let res: { data?: any[] }
  try {
    res = await $fetch<{ data?: any[] }>(`${baseUrl}/items/${name}?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
      ...directusRetry,
    })
  }
  catch (err: any) {
    // Don't relay upstream error bodies (they can describe schema / permissions).
    const status = err?.response?.status
    // A malformed id on a single-item read (e.g. not a UUID) is just "no such item".
    // Directus answers that with a 4xx or a database 500 depending on the key type.
    if (id && status) throw notFound()
    if (status === 400) throw badRequest('Invalid query')
    if (status === 401 || status === 403 || status === 404) throw notFound()
    throw createError({ statusCode: 502, statusMessage: 'Bad Gateway' })
  }

  if (collection.singleton) {
    const item = res?.data as unknown
    if (!item || typeof item !== 'object' || Array.isArray(item) || (item as any).status !== 'published') throw notFound()
    return { data: item }
  }

  let data = Array.isArray(res?.data) ? res.data : []
  if (isFeaturedWork) {
    data = data.filter((row) => !row?.item || typeof row.item !== 'object' || row.item.status === 'published')
  }

  if (id) {
    if (!data.length) throw notFound()
    return { data: data[0] }
  }
  return { data }
})
