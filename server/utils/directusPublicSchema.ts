/**
 * Allowlist for the public Directus read proxy (server/api/directus/[...path].get.ts).
 *
 * The proxy is reachable by anyone, so it may only return content the website
 * is meant to show. Every collection, field, relation, filter path and sort key
 * a visitor can ask for must be declared here; anything else is rejected.
 *
 * When you add a field to a query in app/composables/useDirectus.ts, add it
 * here too, otherwise that query will get a 400 on client-side navigation.
 */

export interface PublicNode {
  /** Fields that may be returned / filtered / sorted on (relation ids included). */
  fields: readonly string[]
  /** Relations that may be expanded, and what may be read through them. */
  relations?: Readonly<Record<string, PublicNode>>
}

export interface PublicCollection extends PublicNode {
  /** A Directus singleton (one record, returned as an object). The proxy checks its status itself. */
  singleton?: boolean
  /** Filters always applied, replacing anything the caller sent for the same key. */
  forced?: Readonly<Record<string, string>>
}

const PUBLISHED = { 'filter[status][_eq]': 'published' } as const

const FILES: PublicNode = { fields: ['id', 'sort', 'directus_files_id'] }

const SERVICE: PublicNode = {
  fields: [
    'id', 'name', 'title', 'url', 'color', 'class', 'caption', 'word', 'description',
    'sort', 'status', 'featured_image', 'tags',
  ],
  relations: {
    capabilities: {
      fields: ['id', 'sort'],
      relations: {
        capabilities_id: { fields: ['id', 'title', 'description', 'features', 'sort'] },
      },
    },
  },
}

const INDUSTRY: PublicNode = {
  fields: ['id', 'name', 'class', 'color', 'url', 'headline', 'description', 'status', 'sort'],
}

const SERVICES_M2M: PublicNode = { fields: ['id', 'sort', 'services_id'], relations: { services_id: SERVICE } }
const INDUSTRIES_M2M: PublicNode = { fields: ['id', 'sort', 'industries_id'], relations: { industries_id: INDUSTRY } }

/** Client / organization: display fields only — never contacts, leads, notes, billing. */
const ORGANIZATION: PublicNode = {
  fields: ['id', 'name', 'short_name', 'logo', 'icon', 'website'],
}
const CLIENT: PublicNode = {
  fields: ['id', 'name', 'slug', 'code', 'website', 'logo', 'industry', 'organization'],
  relations: { organization: { fields: ['id', 'name', 'short_name'] } },
}

const PORTFOLIO_FIELDS = [
  'id', 'name', 'slug', 'url', 'status', 'sort',
  'caption', 'description', 'synopsis', 'challenge', 'creation', 'results',
  'featured_image', 'featured', 'parent_id', 'hero',
  'project_year', 'project_duration', 'date_created', 'date_updated',
  'client',
] as const

const PORTFOLIO_RELATIONS: Record<string, PublicNode> = {
  client: CLIENT,
  services: SERVICES_M2M,
  industries: INDUSTRIES_M2M,
  images: FILES,
  before_and_afters: {
    fields: ['id', 'sort', 'before_and_afters_id'],
    relations: {
      before_and_afters_id: {
        fields: ['id', 'title', 'caption', 'before_image', 'after_image', 'is_logo'],
      },
    },
  },
  videos: { fields: ['id', 'platform', 'link', 'title', 'description'] },
}

const PORTFOLIO: PublicNode = {
  fields: PORTFOLIO_FIELDS,
  relations: {
    ...PORTFOLIO_RELATIONS,
    // Child projects: same shape, one level deep only.
    projects: { fields: PORTFOLIO_FIELDS, relations: PORTFOLIO_RELATIONS },
  },
}

const CASE_STUDY: PublicNode = {
  fields: [
    'id', 'status', 'sort', 'title', 'url', 'excerpt', 'featured_image',
    'challenge', 'solution', 'results', 'project_year', 'project_duration', 'project_url',
    'tags', 'featured', 'date_created', 'client', 'organization',
    // Used by the editorial case study redesign (Rationale view).
    'rationale', 'outcome_tag', 'rationale_pins',
  ],
  relations: {
    client: CLIENT,
    organization: ORGANIZATION,
    gallery: FILES,
    services: SERVICES_M2M,
    industries: INDUSTRIES_M2M,
    portfolio_items: {
      fields: ['id', 'sort', 'portfolio_id'],
      relations: { portfolio_id: PORTFOLIO },
    },
  },
}

const BLOG_CATEGORY: PublicNode = {
  fields: ['id', 'name', 'slug', 'description', 'color', 'sort', 'status'],
}

export const PUBLIC_COLLECTIONS: Readonly<Record<string, PublicCollection>> = {
  portfolio: { ...PORTFOLIO, forced: PUBLISHED },
  case_studies: { ...CASE_STUDY, forced: PUBLISHED },
  services: { ...SERVICE, forced: PUBLISHED },
  industries: { ...INDUSTRY, forced: PUBLISHED },
  current_work: {
    fields: [
      'id', 'status', 'sort', 'name', 'category', 'stage', 'descriptor',
      'disciplines', 'tint', 'image', 'link',
    ],
    forced: PUBLISHED,
  },
  // M2A junction for an industry's curated work; it has no status of its own —
  // the proxy drops rows whose linked item is not published.
  industries_featured_work: {
    fields: ['id', 'sort', 'collection', 'industries_id'],
    relations: {
      'item:case_studies': CASE_STUDY,
      'item:portfolio': PORTFOLIO,
    },
  },
  // No status field on this collection.
  client_testimonials: {
    fields: [
      'id', 'sort', 'quote', 'client_name', 'client_title', 'client_company',
      'client_logo', 'client_photo', 'project_context', 'rating', 'featured',
      'service_category', 'related_portfolio',
    ],
  },
  blog: {
    fields: [
      'id', 'status', 'title', 'slug', 'excerpt', 'body', 'featured_image', 'seo',
      'date_published', 'date_created', 'date_updated', 'reading_time', 'featured',
      'author',
    ],
    relations: {
      author: {
        fields: ['id', 'first_name', 'last_name', 'title', 'image', 'photo', 'url'],
      },
      categories: {
        fields: ['id', 'sort', 'blog_categories_id'],
        relations: { blog_categories_id: BLOG_CATEGORY },
      },
      services: SERVICES_M2M,
      industries: INDUSTRIES_M2M,
    },
    forced: PUBLISHED,
  },
  blog_categories: { ...BLOG_CATEGORY, forced: PUBLISHED },
  // Editable copy for /creative-services (singleton). Keep in step with
  // SERVICES_PAGE_FIELDS in app/composables/useDirectus.ts and the Directus policy.
  page_services: {
    fields: [
      'id', 'status', 'title', 'description', 'seo', 'show_pricing',
      'hero_label', 'hero_headline', 'hero_emphasis', 'hero_subhead',
      'hero_button_text', 'hero_button_link', 'hero_secondary_text',
      'belief_label', 'belief_headline', 'belief_emphasis', 'belief_body', 'belief_steps',
      'disciplines_label', 'disciplines_headline', 'disciplines_body',
      'work_label', 'work_headline', 'work_body', 'work_link_text',
      'ways_label', 'ways_headline', 'ways_body', 'ways_to_work',
      'cta_label', 'cta_headline', 'cta_body', 'cta_button_text', 'cta_button_link',
    ],
    singleton: true,
  },
  // Team profile pages only: published team members, profile fields.
  people: {
    fields: [
      'id', 'status', 'first_name', 'last_name', 'title', 'headline', 'bio', 'extended_bio',
      'image', 'photo', 'url', 'email', 'linkedin_url', 'instagram_handle',
      'resume_highlights', 'education', 'specialties', 'is_team_member',
    ],
    forced: { ...PUBLISHED, 'filter[is_team_member][_eq]': 'true' },
  },
}

/**
 * Resolve a dotted path (`client.organization.name`) against the allowlist.
 * The last segment must be a declared field, or a declared relation (which
 * Directus returns as ids only). Wildcards never resolve.
 */
export function isPublicPath(node: PublicNode, segments: readonly string[]): boolean {
  if (!segments.length) return false
  let current = node
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!
    const relation = current.relations && Object.hasOwn(current.relations, seg)
      ? current.relations[seg]
      : undefined
    if (i === segments.length - 1) {
      return current.fields.includes(seg) || !!relation
    }
    if (!relation) return false
    current = relation
  }
  return false
}
