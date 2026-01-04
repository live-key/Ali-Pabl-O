<script setup lang="ts">
// SEO Metadata - Specific to your Influencer Marketing Platform
useSeoMeta({
  title: 'Ali-Pabl-O | AI-Driven Influencer Partnerships',
  ogTitle: 'Ali-Pabl-O | AI-Driven Influencer Partnerships',
  description: 'The world\'s first influencer marketplace where AI agents handle the negotiation, so you can focus on the content.',
  ogDescription: 'Automate your campaign outreach and fee negotiations with our proprietary Ali-Pabl-O AI negotiator.',
})

// Influencer Platform Features
const coreFeatures = [
  {
    title: 'AI Negotiation Agent',
    description: 'Our Ali-Pabl-O bot negotiates fees and terms with creators in real-time based on your campaign budget.',
    icon: 'i-lucide-bot'
  },
  {
    title: 'Smart Fit Scoring',
    description: 'Every applicant is ranked using AI to ensure their audience and content style match your brand perfectly.',
    icon: 'i-lucide-target'
  },
  {
    title: 'One-Click Contracts',
    description: 'Once terms are agreed upon by the AI, contracts are generated and signed instantly within the app.',
    icon: 'i-lucide-file-signature'
  },
  {
    title: 'Creator Dashboard',
    description: 'Creators get a dedicated portal to track applications, chat with brand agents, and manage payouts.',
    icon: 'i-lucide-users'
  },
  {
    title: 'Secure Escrow Payments',
    description: 'Funds are held securely and released only when campaign deliverables meet your requirements.',
    icon: 'i-lucide-shield-check'
  },
  {
    title: 'Campaign Analytics',
    description: 'Track the ROI of every partnership with real-time data on engagement, reach, and conversion.',
    icon: 'i-lucide-bar-chart-3'
  }
]

const developmentValues = [
  {
    title: 'Automated Workflows',
    description: 'From application to "accepted" status, our pipeline reduces manual overhead by 80%.',
    icon: 'i-lucide-zap'
  },
  {
    title: 'Data-Driven Selection',
    description: 'Move beyond vanity metrics with deep-dive analysis into creator performance history.',
    icon: 'i-lucide-database'
  },
  {
    title: 'Seamless Scalability',
    description: 'Manage 10 or 10,000 creators with the same level of personal attention via AI delegation.',
    icon: 'i-lucide-trending-up'
  }
]
</script>

<template>
  <UPage>
    <UPageHero
      orientation="horizontal"
      class="dark:bg-gradient-to-b from-neutral-900 to-neutral-950"
    >
      <template #top>
        <HeroBackground />
      </template>

      <template #title>
        Scale your <span class="text-primary">Influencer Marketing</span> with AI.
      </template>

      <template #description>
        Stop wasting hours in DM threads and email chains. Ali-Pabl-O uses autonomous agents to negotiate, vet, and close deals with the perfect creators for your brand.
      </template>

      <template #links>
        <UButton
          size="xl"
          to="/campaigns"
          trailing-icon="i-lucide-arrow-right"
        >
          View Campaigns
        </UButton>
        <UButton
          to="/apply/applications"
          color="neutral"
          variant="outline"
          size="xl"
        >
          I'm a Creator
        </UButton>
      </template>

      <div class="relative">
        <div class="absolute inset-0 bg-primary/20 blur-3xl -z-10" />
        <div class="aspect-video w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 flex items-center justify-center overflow-hidden shadow-2xl">
          <div class="p-8 w-full">
            <div class="flex items-center gap-3 mb-4">
              <UAvatar icon="i-lucide-bot" size="sm" chip-color="primary" />
              <div class="h-4 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            </div>
            <div class="space-y-3">
              <div class="h-10 w-3/4 bg-primary/10 rounded-lg" />
              <div class="h-10 w-1/2 bg-gray-100 dark:bg-gray-800 rounded-lg self-end ml-auto" />
              <div class="h-10 w-2/3 bg-primary/10 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </UPageHero>

    <UPageSection class="dark:bg-neutral-950">
      <template #title>
        The Future of Partnership Management
      </template>

      <UPageGrid>
        <UPageFeature
          v-for="feature in coreFeatures"
          :key="feature.title"
          :title="feature.title"
          :description="feature.description"
          :icon="feature.icon"
        />
      </UPageGrid>
    </UPageSection>

    <UPageSection class="dark:bg-neutral-950 border-t border-gray-100 dark:border-gray-800">
      <template #title>
        Engineered for Results
      </template>

      <UPageGrid>
        <UPageFeature
          v-for="value in developmentValues"
          :key="value.title"
          :title="value.title"
          :description="value.description"
          :icon="value.icon"
        />
      </UPageGrid>
    </UPageSection>

    <UPageSection class="dark:bg-gradient-to-b from-neutral-950 to-neutral-900">
      <UPageCTA
        title="Ready to automate your influence?"
        description="Launch your first AI-managed campaign today and experience the new standard in creator partnerships."
        :links="[
          { label: 'Create Campaign', to: '/campaigns/new', trailingIcon: 'i-lucide-plus' },
          { label: 'View Demo', variant: 'subtle', icon: 'i-lucide-play' }
        ]"
        class="dark:bg-neutral-950"
      >
        <StarsBg />
      </UPageCTA>
    </UPageSection>
  </UPage>
</template>
