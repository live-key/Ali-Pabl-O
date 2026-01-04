<script setup lang="ts">
import { h, resolveComponent } from 'vue'
import type { TableColumn } from '@nuxt/ui'

// 1. Initialize Supabase
const client = useSupabaseClient()
const route = useRoute()
const toast = useToast()

const campaignId = route.params.id

// 2. Fetch Campaign Details
const { data: campaign } = await useAsyncData(`campaign-${campaignId}`, async () => {
  const { data, error } = await client
    .from('campaigns')
    .select('*')
    .eq('id', campaignId)
    .single()

  if (error) throw error
  return data
})

// 3. Fetch Applicants
const { data: applicants, refresh: refreshApplicants, pending } = await useAsyncData(`applicants-${campaignId}`, async () => {
  const { data, error } = await client
    .from('applications')
    .select('*')
    .eq('campaign_id', campaignId)

  if (error) throw error
  return data
})

// UI Components
const UBadge = resolveComponent('UBadge')
const UButton = resolveComponent('UButton')
const UProgress = resolveComponent('UProgress')

// Force-Ranking Logic
const rankedApplicants = computed(() => {
  if (!applicants.value) return []
  return [...applicants.value].sort((a, b) => (b.fit_score || 0) - (a.fit_score || 0))
})

// 4. Updated Status Update Handler with Message Initiation
async function updateStatus(applicant: any, status: string, toastTitle: string, toastDesc: string) {
  try {
    // A. Update the Application Status
    const { error: statusError } = await client
      .from('applications')
      .update({ status })
      .eq('id', applicant.id)

    if (statusError) throw statusError

    // B. If moving to negotiating, seed the first AI message
    if (status === 'negotiating') {
      const welcomeMessage = `Hi ${applicant.creator_name}! I'm the Ali-Pabl-O agent for ${campaign.value.company_name}. I've reviewed your pitch and I'm ready to discuss terms within our $${campaign.value.budget_max} budget. What are your typical rates for this type of content?`

      // We insert into a logs/messages table so the negotiation page can read it
      await client
        .from('negotiation_logs')
        .insert([
          {
            application_id: applicant.id,
            role: 'assistant',
            content: welcomeMessage
          }
        ])
    }

    await refreshApplicants()

    toast.add({
      title: toastTitle,
      description: toastDesc,
      icon: status === 'negotiating' ? 'i-lucide-bot' : 'i-lucide-user-x',
      color: status === 'negotiating' ? 'success' : 'neutral'
    })
  } catch (err: any) {
    toast.add({ title: 'Error', description: err.message, color: 'error' })
  }
}

// Table Columns
// Table Columns
const columns: TableColumn<any>[] = [
  {
    accessorKey: 'creator_name',
    header: 'Creator',
    cell: ({ row }) => h('div', {}, [
      h('p', { class: 'font-bold' }, row.original.creator_name),
      h('p', { class: 'text-xs text-gray-500' }, row.original.handle)
    ])
  },
  {
    accessorKey: 'fit_score',
    header: 'AI Fit Score',
    cell: ({ row }) => h('div', { class: 'w-32' }, [
      h('div', { class: 'flex justify-between mb-1 text-xs' }, [
        h('span', {}, 'Match Quality'),
        h('span', { class: 'font-bold' }, `${row.original.fit_score || 0}%`)
      ]),
      h(UProgress, {
        modelValue: row.original.fit_score || 0,
        color: row.original.fit_score > 80 ? 'success' : row.original.fit_score > 50 ? 'warning' : 'error',
        size: 'sm'
      })
    ])
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const statusMap: Record<string, any> = {
        pending: 'neutral',
        negotiating: 'primary',
        accepted: 'success',
        rejected: 'error'
      }
      return h(UBadge, {
        variant: 'subtle',
        class: 'capitalize',
        color: statusMap[row.original.status] || 'neutral'
      }, () => row.original.status)
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const status = row.original.status
      const isNegotiating = status === 'negotiating'
      const isAccepted = status === 'accepted'
      const isRejected = status === 'rejected'

      return h('div', { class: 'flex gap-2 justify-end' }, [
        // 1. Show "Revert Rejection" ONLY if rejected
        isRejected ? h(UButton, {
          label: 'Revert Rejection',
          icon: 'i-lucide-undo-2',
          color: 'neutral',
          variant: 'subtle',
          size: 'xs',
          onClick: () => updateStatus(
            row.original,
            'pending',
            'Application Restored',
            `${row.original.creator_name} is back in the pending list.`
          )
        }) : null,

        // 2. Standard Negotiate/View Button (Hidden if rejected)
        !isRejected ? h(UButton, {
          label: (isNegotiating || isAccepted) ? 'View Negotiation' : 'Start AI Negotiation',
          color: (isNegotiating || isAccepted) ? 'neutral' : 'primary',
          variant: (isNegotiating || isAccepted) ? 'outline' : 'solid',
          size: 'xs',
          icon: 'i-lucide-bot',
          onClick: () => {
            if (isNegotiating || isAccepted) {
              navigateTo(`/campaigns/${campaignId}/negotiation/${row.original.id}`)
            } else {
              updateStatus(
                row.original,
                'negotiating',
                'AI Agent Dispatched',
                `AI is negotiating with ${row.original.handle}`
              )
            }
          }
        }) : null,

        // 3. Reject Button (Hidden if rejected or accepted)
        (!isRejected && !isAccepted) ? h(UButton, {
          icon: 'i-lucide-user-x',
          color: 'error',
          variant: 'ghost',
          size: 'xs',
          onClick: () => updateStatus(
            row.original,
            'rejected',
            'Applicant Rejected',
            `${row.original.creator_name} has been moved to the archives.`
          )
        }) : null
      ])
    }
  }
]
</script>

<template>
  <UContainer class="py-10">
    <div v-if="!campaign" class="flex items-center justify-center py-20">
      <UIcon name="i-lucide-loader-2" class="animate-spin w-8 h-8 text-primary" />
    </div>

    <template v-else>
      <UPageHeader :title="campaign.title" class="mb-8">
        <template #title>
          <div class="flex items-center gap-3">
            <span>{{ campaign.title }}</span>
            <UBadge
              :color="campaign.status === 'active' ? 'success' : 'neutral'"
              variant="subtle"
              size="md"
              class="capitalize"
            >
              {{ campaign.status }}
            </UBadge>
          </div>
        </template>

        <template #description>
          Managed by {{ campaign.company_name }}
        </template>

        <template #links>
          <UButton to="/campaigns" variant="ghost" color="neutral" icon="i-lucide-arrow-left">Back</UButton>
          <UButton :to="`/campaigns/${campaign.id}/edit`" variant="outline" color="neutral" icon="i-lucide-pencil">
            Edit Campaign
          </UButton>
        </template>
      </UPageHeader>

      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <UCard class="lg:col-span-1 h-fit">
          <template #header><h3 class="font-bold">Campaign Context</h3></template>
          <div class="space-y-4">
            <div>
              <p class="text-xs text-gray-500 uppercase font-bold">Max Budget</p>
              <p class="text-lg font-mono">${{ campaign.budget_max }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase font-bold">Target Criteria</p>
              <p class="text-sm italic text-gray-600 dark:text-gray-400">{{ campaign.creator_criteria }}</p>
            </div>
          </div>
        </UCard>

        <UCard class="lg:col-span-3" :ui="{ body: '!p-0' }">
          <template #header>
            <div class="flex justify-between items-center">
              <h3 class="font-bold">Ranked Applicants</h3>
              <div class="flex gap-2">
                <UBadge color="neutral" variant="outline">{{ applicants?.length || 0 }} Total</UBadge>
                <UBadge color="primary" variant="subtle">{{ applicants?.filter(a => a.status === 'negotiating' || a.status === 'accepted').length }} Active/Closed Deals</UBadge>
              </div>
            </div>
          </template>

          <UTable :data="rankedApplicants" :columns="columns" :loading="pending" />
        </UCard>
      </div>
    </template>
  </UContainer>
</template>
