<script setup lang="ts">
import { h, resolveComponent } from 'vue'
import type { TableColumn } from '@nuxt/ui'
import type { Row } from '@tanstack/vue-table'

// 1. Initialize Supabase
const client = useSupabaseClient()

// 2. Fetch Real Data with Applicant Count
const { data: campaigns, refresh, pending } = await useAsyncData('campaigns', async () => {
  // We use count: 'exact' on the applications join to get the number of applicants
  const { data, error } = await client
    .from('campaigns')
    .select(`
      *,
      applicants:applications(count)
    `)
    .order('created_at', { ascending: false })

  if (error) throw error

  // Map the data so the count is a simple number for the table
  return data.map(campaign => ({
    ...campaign,
    applicant_count: campaign.applicants?.[0]?.count || 0
  }))
})

// Resolve Nuxt UI components
const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')
const UDropdownMenu = resolveComponent('UDropdownMenu')

type Campaign = {
  id: string
  title: string
  company_name: string
  budget_max: number
  status: 'active' | 'completed' | 'draft'
  created_at: string
  applicant_count: number // Added to type
}

const columns: TableColumn<Campaign>[] = [
  {
    accessorKey: 'title',
    header: 'Campaign Title',
    cell: ({ row }) => h('div', { class: 'font-semibold text-primary' }, row.getValue('title'))
  },
  {
    accessorKey: 'company_name',
    header: 'Company'
  },
  // NEW: Applicants Column
  {
    accessorKey: 'applicant_count',
    header: 'Applicants',
    cell: ({ row }) => h('div', { class: 'flex items-center gap-2' }, [
      h(UIcon, { name: 'i-lucide-users', class: 'w-4 h-4 text-gray-400' }),
      h('span', { class: 'font-medium' }, row.getValue('applicant_count'))
    ])
  },
  {
    accessorKey: 'budget_max',
    header: 'Max Budget',
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue('budget_max'))
      const formatted = new Intl.NumberFormat('en-AU', {
        style: 'currency',
        currency: 'AUD'
      }).format(amount)
      return h('div', { class: 'font-medium' }, formatted)
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const color = {
        active: 'success' as const,
        completed: 'neutral' as const,
        draft: 'warning' as const
      }[row.getValue('status') as string] || 'neutral'

      return h(UBadge, { class: 'capitalize', variant: 'subtle', color }, () =>
        row.getValue('status')
      )
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      return h(
        'div',
        { class: 'text-right' },
        h(
          UDropdownMenu,
          {
            content: { align: 'end' },
            items: getRowItems(row)
          },
          () =>
            h(UButton, {
              icon: 'i-lucide-ellipsis-vertical',
              color: 'neutral',
              variant: 'ghost'
            })
        )
      )
    }
  }
]

function getRowItems(row: Row<Campaign>) {
  return [
    [
      {
        label: 'View Applicants',
        icon: 'i-lucide-users',
        onSelect() {
          navigateTo(`/campaigns/${row.original.id}`)
        }
      },
      {
        label: 'Edit Campaign',
        icon: 'i-lucide-pencil',
        onSelect() {
          navigateTo(`/campaigns/${row.original.id}/edit`)
        }
      }
    ],
    [
      {
        label: 'Close Campaign',
        icon: 'i-lucide-circle-stop',
        color: 'error',
        async onSelect() {
          await client.from('campaigns').update({ status: 'completed' }).eq('id', row.original.id)
          refresh()
        }
      }
    ]
  ]
}
</script>

<template>
  <UContainer class="py-10">
    <UPageHeader
      title="Ali-Pabl-O Campaigns"
      description="Manage your creator outreach and negotiation pipelines."
      class="mb-8"
    >
      <template #links>
        <UButton
          to="/campaigns/create"
          icon="i-lucide-plus"
          label="Create Campaign"
        />
      </template>
    </UPageHeader>

    <UCard>
      <UTable
        :data="campaigns || []"
        :columns="columns"
        :loading="pending"
        class="flex-1"
      />
    </UCard>
  </UContainer>
</template>
