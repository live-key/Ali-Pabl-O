<script setup lang="ts">
import { h, resolveComponent } from 'vue'
import type { TableColumn } from '@nuxt/ui'

const client = useSupabaseClient()

// 1. Fetch Data (Campaigns AND Existing Applications)
const { data: pageData, pending } = await useAsyncData('available-campaigns', async () => {
  const [campaignsRes, applicationsRes] = await Promise.all([
    client.from('campaigns').select('*').eq('status', 'active').order('created_at', { ascending: false }),
    // In a real app, you'd add .eq('user_id', user.id) here
    client.from('applications').select('campaign_id')
  ])

  if (campaignsRes.error) throw campaignsRes.error

  return {
    campaigns: campaignsRes.data,
    // Create a Set of IDs for O(1) lookup performance
    appliedIds: new Set(applicationsRes.data?.map(a => a.campaign_id) || [])
  }
})

const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')

type Campaign = {
  id: string
  title: string
  company_name: string
  budget_max: number
  creator_criteria: string
}

const columns: TableColumn<Campaign>[] = [
  {
    accessorKey: 'title',
    header: 'Campaign',
    cell: ({ row }) => h('div', { class: 'font-semibold text-primary' }, row.getValue('title'))
  },
  {
    accessorKey: 'company_name',
    header: 'Company',
    cell: ({ row }) => h('div', { class: 'text-sm' }, row.getValue('company_name'))
  },
  {
    accessorKey: 'creator_criteria',
    header: 'Requirements',
    cell: ({ row }) => h('div', { class: 'max-w-[300px] truncate text-xs text-gray-500' }, row.getValue('creator_criteria'))
  },
  {
    accessorKey: 'budget_max',
    header: 'Est. Pay',
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue('budget_max'))
      return h('div', { class: 'font-bold' }, new Intl.NumberFormat('en-AU', {
        style: 'currency', currency: 'AUD'
      }).format(amount))
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      // 2. Check if user has already applied
      const hasApplied = pageData.value?.appliedIds.has(row.original.id)

      return h(
        'div',
        { class: 'text-right' },
        h(UButton, {
          // 3. Dynamic Label and Icon
          label: hasApplied ? 'View Application' : 'Apply',
          icon: hasApplied ? 'i-lucide-eye' : 'i-lucide-send',
          // 4. Dynamic Styling
          color: hasApplied ? 'neutral' : 'primary',
          variant: hasApplied ? 'soft' : 'solid',
          size: 'sm',
          to: hasApplied
            ? `/apply/applications/${row.original.id}`
            : `/apply/${row.original.id}`
        })
      )
    }
  }
]
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Available Campaigns"
      description="Find and apply to partnership deals that match your audience."
      class="mb-8"
    >
      <template #links>
        <UButton
          icon="i-lucide-library-big"
          variant="outline"
          label="My Applications"
          color="neutral"
          to="/apply/applications/"
        />
        <UButton
          icon="i-lucide-podcast"
          label="Create Expression"
        />
      </template>
    </UPageHeader>

    <UCard>
      <UTable
        :data="pageData?.campaigns || []"
        :columns="columns"
        :loading="pending"
        class="flex-1"
      />
    </UCard>
  </UContainer>
</template>
