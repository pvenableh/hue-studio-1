<template>
  <div>
    <!-- 1 · Hero -->
    <section class="hue-section relative overflow-x-clip px-5 md:px-6 py-24 md:py-36">
      <SectionWatermark word="Message" />
      <div class="hue-container relative">
        <p ref="heroLabel" class="hue-label mb-5 opacity-0">{{ copy.hero_label }}</p>
        <h1 ref="heroTitle" class="hue-display-xl max-w-3xl whitespace-pre-line opacity-0">{{ copy.hero_headline }} <span style="font-family:var(--font-editorial);font-style:italic;">{{ copy.hero_emphasis }}</span></h1>
        <p ref="heroSub" class="mt-7 max-w-lg text-[1.0625rem] leading-relaxed text-[var(--color-text-muted)] opacity-0">
          {{ copy.hero_subhead }}
        </p>
        <div ref="heroCta" class="mt-9 flex flex-col items-start gap-5 opacity-0 sm:flex-row sm:items-center">
          <NuxtLink :to="copy.hero_button_link" class="hue-btn" @click="trackCtaClick(copy.hero_button_text, 'services_hero')">
            {{ copy.hero_button_text }}
            <Icon name="lucide:arrow-right" class="size-3.5" />
          </NuxtLink>
          <a href="#work" class="hue-link">
            {{ copy.hero_secondary_text }}
            <Icon name="lucide:arrow-down" class="size-3.5" />
          </a>
        </div>
      </div>
    </section>

    <!-- 2 · The messaging belief -->
    <section class="hue-section-alt px-5 md:px-6 py-20 md:py-32">
      <div class="hue-container">
        <div class="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <p class="hue-label mb-3">{{ copy.belief_label }}</p>
            <h2 class="hue-display-lg whitespace-pre-line reveal">{{ copy.belief_headline }} <span style="font-family:var(--font-editorial);font-style:italic;">{{ copy.belief_emphasis }}</span></h2>
          </div>
          <div class="space-y-5">
            <p
              v-for="(paragraph, i) in beliefParagraphs"
              :key="i"
              class="hue-body-lg reveal"
              :class="i ? `reveal-delay-${Math.min(i, 2)}` : ''"
            >
              {{ paragraph }}
            </p>
          </div>
        </div>

        <ol class="mt-14 grid gap-px overflow-hidden rounded-sm border border-[var(--silk)] bg-[var(--silk)] md:mt-20 md:grid-cols-3">
          <li v-for="(step, i) in copy.belief_steps" :key="step.text" class="bg-white p-7 md:p-9">
            <span class="hue-label-sm text-[var(--silver)]">{{ String(i + 1).padStart(2, '0') }}</span>
            <p class="mt-4 text-[1.25rem] font-light leading-snug" style="font-family: var(--font-editorial);">{{ step.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- 3 · Disciplines -->
    <section class="hue-section relative overflow-x-clip px-5 md:px-6 py-20 md:py-32">
      <SectionWatermark word="Disciplines" />
      <div class="hue-container relative">
        <div class="mb-10 max-w-2xl md:mb-14">
          <p class="hue-label mb-3">{{ copy.disciplines_label }}</p>
          <h2 class="hue-display-lg">{{ countWord }} {{ copy.disciplines_headline }}</h2>
          <p class="mt-5 hue-body-lg">
            {{ copy.disciplines_body }}
          </p>
        </div>

        <div v-if="allServices?.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <NuxtLink
            v-for="svc in allServices"
            :key="svc.id"
            :to="`/creative-services/${svc.url}`"
            class="group flex flex-col overflow-hidden rounded-sm border border-[var(--silk)] bg-white transition-colors hover:border-[var(--silver)]"
          >
            <div class="relative overflow-hidden bg-[var(--snow)]" style="aspect-ratio: 4/3;">
              <img
                v-if="serviceImage(svc)"
                :src="serviceImage(svc)!"
                :alt="`${svc.name} work by Hue`"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                loading="lazy"
              />
              <div v-else class="flex h-full w-full items-center justify-center">
                <span class="hue-editorial-lg text-[var(--silver)]">{{ svc.word || svc.name }}</span>
              </div>
            </div>
            <div class="flex flex-1 flex-col p-6">
              <h3 class="text-[1.0625rem] font-medium leading-snug">{{ svc.name }}</h3>
              <p v-if="svc.caption" class="mt-2 flex-1 text-[0.875rem] leading-relaxed text-[var(--color-text-muted)]">{{ svc.caption }}</p>
              <span class="hue-link mt-5">
                See the work
                <Icon name="lucide:arrow-right" class="size-3.5" />
              </span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- 4 · Proof -->
    <section id="work" class="hue-section-alt scroll-mt-20 px-5 md:px-6 py-20 md:py-32">
      <div class="hue-container">
        <div class="mb-8 flex items-end justify-between md:mb-14">
          <div class="max-w-xl">
            <p class="hue-label mb-3">{{ copy.work_label }}</p>
            <h2 class="hue-display-lg whitespace-pre-line">{{ copy.work_headline }}</h2>
            <p class="mt-5 hue-body-lg">{{ copy.work_body }}</p>
          </div>
          <NuxtLink to="/portfolio" class="hue-link hidden sm:inline-flex">
            {{ copy.work_link_text }}
            <Icon name="lucide:arrow-right" class="size-3.5" />
          </NuxtLink>
        </div>
        <HomePortfolioPreview />
        <!-- Testimonial: hidden for now at the owner's request. Add one approved
             client quote here when it is ready (fetchTestimonials in useDirectus). -->
      </div>
    </section>

    <!-- 5 · Ways to work together -->
    <section id="working-together" class="hue-section scroll-mt-20 px-5 md:px-6 py-20 md:py-32">
      <div class="hue-container grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <p class="hue-label mb-3">{{ copy.ways_label }}</p>
          <h2 class="hue-display-lg whitespace-pre-line">{{ copy.ways_headline }}</h2>
          <p class="mt-5 max-w-md hue-body-lg">
            {{ copy.ways_body }}
          </p>
        </div>

        <div>
          <div class="border-t border-[var(--silk)]">
            <details v-for="item in copy.ways_to_work" :key="item.title" class="accordion group border-b border-[var(--silk)]">
              <summary class="flex cursor-pointer items-center justify-between gap-6 py-6">
                <h3 class="text-[1.125rem] font-medium">{{ item.title }}</h3>
                <Icon name="lucide:plus" class="size-4 shrink-0 text-[var(--silver)] transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <div class="pb-7 pr-10">
                <p v-if="item.body" class="hue-body whitespace-pre-line" :class="{ 'mb-4': item.steps?.length }">{{ item.body }}</p>
                <ol v-if="item.steps?.length" class="space-y-4">
                  <li v-for="(step, i) in item.steps" :key="step.title" class="hue-body">
                    <span class="font-medium text-[var(--near-black)]">{{ i + 1 }}. {{ step.title }}.</span>
                    {{ step.body }}
                  </li>
                </ol>
              </div>
            </details>
          </div>
          <p class="mt-7 hue-body-sm">
            Not sure which fits?
            <NuxtLink to="/contact" class="underline underline-offset-4 hover:text-[var(--near-black)]" @click="trackCtaClick('Tell us what you are working on', 'services_ways')">Tell us what you're working on</NuxtLink>
            and we'll suggest a starting point.
          </p>
        </div>
      </div>
    </section>

    <!-- 6 · Closing call to action -->
    <section class="hue-section-dark px-5 md:px-6 py-20 text-center md:py-32">
      <div class="mx-auto max-w-xl">
        <p class="hue-label mb-5 text-white/40">{{ copy.cta_label }}</p>
        <h2 class="hue-display-lg mb-6 text-white reveal">{{ copy.cta_headline }}</h2>
        <p class="mb-10 text-[1.0625rem] leading-relaxed text-white/50 reveal reveal-delay-1">
          {{ copy.cta_body }}
        </p>
        <NuxtLink :to="copy.cta_button_link" class="hue-btn-ghost" @click="trackCtaClick(copy.cta_button_text, 'services_closing')">
          {{ copy.cta_button_text }}
          <Icon name="lucide:arrow-right" class="size-3.5" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { gsap } from 'gsap'
import type { DirectusService } from '~/composables/useDirectus'

const { fetchServices, fetchServicesPage, fetchPortfolio, assetUrl, primaryImageId } = useDirectus()
// Editable copy from the `page_services` record in Directus; null until it is published.
const { data: cms } = await useAsyncData('services-page-copy', () => fetchServicesPage())
// Only services with their own page are shown: a published service without a URL has nowhere to link to.
const { data: allServices } = await useAsyncData('services-all-index', async () => (await fetchServices()).filter((svc) => svc.url))
// Portfolio work supplies a card image for any service without its own featured image.
const { data: portfolio } = await useAsyncData('services-index-portfolio', () => fetchPortfolio())

useSeoMeta({
  title: () => cms.value?.seo?.title || 'Creative Services: Message-Led Brand, Web & Video | Hue',
  description: () => cms.value?.seo?.meta_description || 'Hue is a creative marketing studio in Miami Beach and New York. We find your message first, then build the identity, website, print, video and campaigns that carry it.',
})

defineOgImage({ component: 'HueOg', props: { title: cms.value?.title || 'Creative Services', description: cms.value?.description || 'The message comes first. Brand, web, print and video built from it.', label: 'Services' } })

useSchemaOrg(
  (allServices.value ?? []).map((svc) => ({
    '@type': 'Service' as const,
    name: svc.name ?? undefined,
    description: svc.caption ?? undefined,
    provider: { '@type': 'Organization' as const, name: 'Hue' },
  })),
)

// ── Copy ─────────────────────────────────────────────────────────────────
// Edited in Directus: Website → Page Services. The text below is the fallback
// used for any field left empty there, or when the record is not published.

interface WayToWork {
  title: string
  body?: string | null
  steps?: { title: string; body: string }[] | null
}

const FALLBACK = {
  hero_label: 'Creative Services',
  hero_headline: 'The message\ncomes',
  hero_emphasis: 'first.',
  hero_subhead: 'Everyone talks about brand. We start with what yours has to say. Once the message is clear, the identity, the website, the film and the campaign each have a job to do.',
  hero_button_text: 'Start a conversation',
  hero_button_link: '/contact',
  hero_secondary_text: 'See the work',
  belief_label: 'What we believe',
  belief_headline: 'A brand is built\nby its',
  belief_emphasis: 'message.',
  belief_body: [
    'Branding usually gets treated as a look: a logo, a palette, a typeface. Those matter, but they are answers. The question is what people need to understand about you, and why they should care.',
    'We work that out with you first. Who you are talking to. What they believe today. The one thing you can say that no competitor can.',
    'Then every deliverable carries it: the name on the door, the homepage headline, the opening seconds of the film, the banner at the trade show. When the message leads, the pieces agree with each other, and people start to recognize you.',
  ].join('\n\n'),
  belief_steps: [
    { text: 'Find the message.' },
    { text: 'Give it a voice and a look.' },
    { text: 'Carry it into everything you make.' },
  ],
  disciplines_label: 'Disciplines',
  disciplines_headline: 'ways to say it.',
  disciplines_body: 'Strategy, identity, web, print, video, events and more, all under one roof. Every discipline starts from the same message, which is why your website sounds like your brochure and your brochure looks like your film.',
  work_label: 'Selected work',
  work_headline: 'One message, carried\nall the way through.',
  work_body: 'A few projects where a clear message shaped everything that came after it.',
  work_link_text: 'View all work',
  ways_label: 'Working together',
  ways_headline: 'Start where it\nmakes sense.',
  ways_body: 'Some clients come to us for a full rebrand. Some want a creative partner month after month. Some need one thing done well by a certain date. Each is a good place to begin, and we shape the scope, timeline and terms around what you need.',
  ways_to_work: [
    {
      title: 'A defined project',
      body: 'A piece of work with a clear start and finish: a new brand, a website, a campaign, a launch. We agree on the scope and the timeline in writing before anything begins, so you know what you are getting and when. Most projects start by settling the message and end with everything built from it.',
    },
    {
      title: 'An ongoing partnership',
      body: 'For companies with steady creative needs: campaigns, content, updates, events, new materials as they come up. You work with the same people every month, and they already know your message, so nothing has to be explained twice. We set the size and rhythm of the arrangement together and adjust it as your needs change.',
    },
    {
      title: 'A single deliverable',
      body: 'One thing, done properly: a logo refresh, a landing page, a pitch deck, a brand film, a trade show booth, an annual report, an email campaign. It is also a good way to work with us for the first time. We will still ask what it needs to say before we design it.',
    },
    {
      title: 'How we work',
      steps: [
        { title: 'Understanding', body: 'We study your business, your market, your competitors and your audience. No design decisions are made until we know what we are solving for.' },
        { title: 'Positioning', body: 'We define what sets you apart and the place you can own in your audience\'s mind.' },
        { title: 'Brand Meaning', body: 'Strategy becomes expression: the central idea, the voice, the key messages and the visual direction.' },
        { title: 'The Big Idea', body: 'One creative idea that defines who you are and guides every piece we produce, from the identity to the campaign.' },
      ],
    },
    {
      title: 'After launch',
      body: 'We stay involved once the work is live. We can look after the site, handle updates and take on new work as it comes up, either as an ongoing arrangement or one piece at a time.',
    },
  ] as WayToWork[],
  cta_label: "Let's talk",
  cta_headline: 'Tell us what you need people to understand.',
  cta_body: "A short conversation is enough to begin. Tell us about your business and where you want it to go. We'll tell you how we would approach it and whether we are the right fit. No pitch, no obligation.",
  cta_button_text: 'Start a conversation',
  cta_button_link: '/contact',
}

/** CMS values win; an empty field falls back to the built-in text. */
const copy = computed(() => {
  const out = { ...FALLBACK }
  const page = cms.value as Record<string, unknown> | null
  if (!page) return out
  for (const key of Object.keys(FALLBACK) as (keyof typeof FALLBACK)[]) {
    const value = page[key]
    const filled = typeof value === 'string' ? value.trim().length > 0 : Array.isArray(value) && value.length > 0
    if (filled) (out as Record<string, unknown>)[key] = value
  }
  return out
})

const beliefParagraphs = computed(() => copy.value.belief_body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean))

// ── Disciplines ──────────────────────────────────────────────────────────

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty']

const countWord = computed(() => {
  const n = allServices.value?.length ?? 0
  if (!n) return 'Many'
  return NUMBER_WORDS[n] ?? String(n)
})

/** First portfolio image per service, used when the service has no image of its own.
 *  Top-level projects are preferred; pieces inside a project are the fallback. */
const portfolioImageByService = computed(() => {
  const map = new Map<string, string>()
  const items = portfolio.value ?? []
  const ordered = [...items.filter((item) => !item.parent_id), ...items.filter((item) => item.parent_id)]
  for (const item of ordered) {
    const imageId = primaryImageId(item)
    if (!imageId) continue
    for (const link of item.services ?? []) {
      const id = link.services_id?.id
      if (id && !map.has(id)) map.set(id, imageId)
    }
  }
  return map
})

function serviceImage(svc: DirectusService): string | null {
  const id = svc.featured_image ?? portfolioImageByService.value.get(svc.id)
  return id ? assetUrl(id, 'large') : null
}

// ── Motion + tracking ────────────────────────────────────────────────────

const { trackCtaClick, useScrollDepthTracker } = useTracking()

const heroLabel = ref<HTMLElement | null>(null)
const heroTitle = ref<HTMLElement | null>(null)
const heroSub = ref<HTMLElement | null>(null)
const heroCta = ref<HTMLElement | null>(null)

useScrollReveal()

onMounted(async () => {
  await nextTick()
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  tl.fromTo(heroLabel.value, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7 })
    .fromTo(heroTitle.value, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.0 }, '-=0.4')
    .fromTo(heroSub.value, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8 }, '-=0.5')
    .fromTo(heroCta.value, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')

  useScrollDepthTracker()
})
</script>

<style scoped>
.accordion summary { list-style: none; }
.accordion summary::-webkit-details-marker { display: none; }
</style>
