<script setup lang="ts">
import { h, resolveComponent } from 'vue'
import type { TableColumn } from '@nuxt/ui'

const client = useSupabaseClient()
const UBadge = resolveComponent('UBadge')
const UButton = resolveComponent('UButton')

// 1. Fetch applications with campaign details
const { data: applications, pending, refresh } = await useAsyncData('my-applications', async () => {
  const { data, error } = await client
    .from('applications')
    .select(`
      id,
      status,
      fit_score,
      created_at,
      campaigns (
        title,
        company_name,
        budget_max
      )
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
})

// 2. Define Columns
const columns: TableColumn<any>[] = [
  {
    accessorKey: 'campaigns.title',
    header: 'Campaign',
    cell: ({ row }) => h('div', [
      h('p', { class: 'font-semibold' }, row.original.campaigns?.title),
      h('p', { class: 'text-xs text-gray-500' }, row.original.campaigns?.company_name)
    ])
  },
  {
    accessorKey: 'created_at',
    header: 'Applied On',
    cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString('en-AU')
  },
  {
    accessorKey: 'fit_score',
    header: 'AI Fit Score',
    cell: ({ row }) => h('div', { class: 'flex items-center gap-2' }, [
      h('span', { class: 'font-mono font-bold' }, `${row.original.fit_score}%`),
      h(UBadge, {
        color: row.original.fit_score > 70 ? 'success' : 'neutral',
        variant: 'subtle',
        size: 'sm'
      }, () => row.original.fit_score > 70 ? 'High Match' : 'Pending')
    ])
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const colors = {
        pending: 'warning',
        negotiating: 'primary',
        accepted: 'success',
        rejected: 'error'
      }
      return h(UBadge, {
        color: colors[row.original.status as keyof typeof colors] || 'neutral',
        variant: 'solid',
        class: 'capitalize'
      }, () => row.original.status)
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => h('div', { class: 'flex items-center justify-end' },
      h(UButton, {
        label: 'View Details',
        variant: 'soft',
        color: 'neutral',
        icon: 'i-lucide-eye',
        size: 'sm',
        to: `/apply/applications/${row.original.id}`
      })
    )
  }
]
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="My Applications"
      description="Track the status of your partnership proposals and AI negotiations."
      class="mb-8"
    >
      <template #links>
        <UButton
          to="/apply"
          icon="i-lucide-arrow-left"
          variant="ghost"
          color="neutral"
          label="Back to Browse"
        />
      </template>
    </UPageHeader>

    <UCard :ui="{ body: 'p-0' }">
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="font-bold">Recent Submissions</h3>
          <UButton
            icon="i-lucide-refresh-cw"
            variant="ghost"
            size="xs"
            @click="refresh"
            :loading="pending"
          />
        </div>
      </template>

      <UTable
        :data="applications || []"
        :columns="columns"
        :loading="pending"
      >
        <template #empty-state>
          <div class="flex flex-col items-center justify-center py-10 gap-3">
            <UIcon name="i-lucide-clipboard-x" class="w-8 h-8 text-gray-400" />
            <p class="text-sm text-gray-500">You haven't applied to any campaigns yet.</p>
            <UButton to="/apply" size="xs">Browse Campaigns</UButton>
          </div>
        </template>
      </UTable>
    </UCard>
  </UContainer>
</template>
