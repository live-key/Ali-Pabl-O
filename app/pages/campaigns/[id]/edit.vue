<script setup lang="ts">
const client = useSupabaseClient()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const loading = ref(false)

// 1. Fetch the existing record
// We use useAsyncData so the data is available for the form on load
const { data: campaignData, pending: fetching } = await useAsyncData(`edit-campaign-${route.params.id}`, async () => {
  const { data, error } = await client
    .from('campaigns')
    .select('*')
    .eq('id', route.params.id)
    .single()

  if (error) throw error
  return data
})

// 2. Handle the Update logic
async function handleUpdate(formData: any) {
  loading.value = true

  try {
    const { error } = await client
      .from('campaigns')
      .update(formData)
      .eq('id', route.params.id)

    if (error) throw error

    toast.add({
      title: 'Campaign Updated',
      description: 'The changes have been saved successfully.',
      color: 'success',
      icon: 'i-lucide-check-circle'
    })

    // Navigate back to the details page to see the changes
    router.push(`/campaigns/${route.params.id}`)
  } catch (err: any) {
    toast.add({
      title: 'Update Failed',
      description: err.message,
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UContainer class="py-10 max-w-3xl">
    <UPageHeader
      title="Edit Campaign"
      :description="`Update details for ${campaignData?.title || 'your campaign'}`"
      class="mb-8"
    >
      <template #links>
        <UButton
          :to="`/campaigns/${route.params.id}`"
          variant="ghost"
          color="neutral"
          icon="i-lucide-arrow-left"
        >
          Cancel
        </UButton>
      </template>
    </UPageHeader>

    <UCard>
      <div v-if="fetching" class="space-y-4">
        <USkeleton class="h-8 w-[250px]" />
        <USkeleton class="h-32 w-full" />
        <USkeleton class="h-8 w-[100px]" />
      </div>

      <CampaignForm
        v-else
        :initial-data="campaignData"
        :loading="loading"
        @submit="handleUpdate"
      />
    </UCard>
  </UContainer>
</template>
