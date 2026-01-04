<script setup lang="ts">
const client = useSupabaseClient()
const route = useRoute()

const campaignId = route.params.id
const applicationId = route.params.applicationId

// 1. Fetch the specific application, its campaign details, and logs
const { data: application, pending } = await useAsyncData(`neg-log-${applicationId}`, async () => {
  const { data, error } = await client
    .from('applications')
    .select('*, campaigns (*)')
    .eq('id', applicationId)
    .single()

  if (error) throw error
  return data
})

// 2. Mock Negotiation History (In production, you'd fetch this from a 'messages' table)
// For the demo, we recreate the flow seen in the creator's view
const messages = computed(() => {
  if (!application.value) return []

  const history = [
    {
      role: 'assistant',
      content: `Hi ${application.value.creator_name}! I'm the Ali-Pabl-O agent. I've reviewed your pitch. I'm authorized to discuss a deal within our $${application.value.campaigns.budget_max} budget.`
    }
  ]

  if (application.value.status === 'negotiating' || application.value.status === 'accepted') {
    history.push({ role: 'user', content: 'Hey! I saw the campaign. I usually charge around $600 for a TikTok series with this scope.' })
    history.push({
      role: 'assistant',
      content: `I can do $${Math.floor(application.value.campaigns.budget_max * 0.9)} as a flat fee, plus a 10% affiliate commission. Does this structure work for you?`
    })
  }

  return history
})
</script>

<template>
  <UContainer class="py-10">
    <div v-if="pending" class="flex justify-center py-20">
      <UIcon name="i-lucide-loader-2" class="animate-spin w-8 h-8 text-primary" />
    </div>

    <div v-else-if="application" class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <UButton
            :to="`/campaigns/${campaignId}`"
            variant="ghost"
            color="neutral"
            icon="i-lucide-arrow-left"
            class="-ml-2 mb-2"
          >
            Back to Applicants
          </UButton>
          <h1 class="text-2xl font-bold flex items-center gap-2">
            Negotiation Log: {{ application.creator_name }}
            <UBadge color="primary" variant="subtle" size="sm">AI Agent Active</UBadge>
          </h1>
          <p class="text-muted text-sm">Reviewing autonomous negotiation for "{{ application.campaigns.title }}"</p>
        </div>

        <div class="text-right">
          <p class="text-xs font-bold uppercase text-muted">Current Status</p>
          <UBadge
            :color="application.status === 'accepted' ? 'success' : 'primary'"
            variant="solid"
            size="lg"
            class="capitalize mt-1"
          >
            {{ application.status }}
          </UBadge>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="space-y-6">
          <UCard>
            <template #header><h3 class="font-bold">Creator Profile</h3></template>
            <div class="flex items-center gap-3 mb-4">
              <UAvatar :alt="application.creator_name" size="lg" />
              <div>
                <p class="font-bold">{{ application.creator_name }}</p>
                <p class="text-sm text-muted">{{ application.handle }}</p>
              </div>
            </div>
            <div class="space-y-3">
              <div class="flex justify-between text-sm">
                <span class="text-muted">Platform</span>
                <UBadge variant="outline" size="xs">{{ application.platform }}</UBadge>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-muted">Fit Score</span>
                <span class="font-bold text-primary">{{ application.fit_score }}%</span>
              </div>
            </div>
          </UCard>

          <UCard class="bg-muted">
            <template #header><h3 class="font-bold">AI Intentions</h3></template>
            <p class="text-xs text-muted leading-relaxed">
              The agent is currently optimized for <strong>High Retention</strong>. It is instructed to offer 10% below max budget as a starting point and prioritize creators with Fit Scores above 80%.
            </p>
          </UCard>
        </div>

        <UCard class="lg:col-span-2 h-[600px] flex flex-col" :ui="{ body: 'flex-1 overflow-auto !p-0' }">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="text-sm font-bold">Transcript</span>
              <span class="text-xs text-gray-400 italic font-normal text-right">Encrypted AI Communication</span>
            </div>
          </template>

          <div class="flex-1 overflow-y-auto p-6 space-y-6 bg-muted h-full">
            <div v-for="(msg, index) in messages" :key="index" :class="['flex', msg.role === 'user' ? 'justify-end' : 'justify-start']">
              <div class="flex flex-col gap-1 max-w-[80%]">
                <span class="text-[10px] uppercase font-bold text-muted ml-1">
                  {{ msg.role === 'user' ? application.creator_name : 'Ali-Pabl-O Agent' }}
                </span>
                <div
                  :class="[
                    'p-4 rounded-2xl text-sm leading-relaxed',
                    msg.role === 'user'
                      ? 'bg-default border border-default'
                      : 'bg-primary-600 text-inverted rounded-bl-none'
                  ]"
                >
                  {{ msg.content }}
                </div>
              </div>
            </div>
          </div>

          <template #footer>
            <div class="flex items-center justify-center gap-2 py-1">
              <UIcon name="i-lucide-lock" class="w-3 h-3 text-muted" />
              <span class="text-xs text-muted">Company Read-Only View</span>
            </div>
          </template>
        </UCard>
      </div>
    </div>
  </UContainer>
</template>
