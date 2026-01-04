<script setup lang="ts">
// 1. Initialize the Supabase Client
const client = useSupabaseClient()
const toast = useToast()
const router = useRouter()
const loading = ref(false)

async function handleCreate(formData: any) {
  loading.value = true

  try {
    // 2. Insert the formData into the 'campaigns' table
    // formData matches the structure of our SQL schema (title, company_name, etc.)
    const { data, error } = await client
      .from('campaigns')
      .insert([
        {
          ...formData,
          status: 'active' // Ensure new campaigns start as active
        }
      ])
      .select()

    if (error) throw error

    toast.add({
      title: 'Campaign Created',
      description: 'The prospective partnership is now live and accepting applications.',
      color: 'success',
      icon: 'i-lucide-rocket'
    })

    // 3. Navigate back to the list
    router.push('/campaigns')
  } catch (err: any) {
    // Handle database errors (e.g., RLS issues or connection errors)
    toast.add({
      title: 'Error creating campaign',
      description: err.message,
      color: 'error',
      icon: 'i-lucide-x-circle'
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UContainer class="py-10 max-w-3xl">
    <UPageHeader
      title="Create Partnership Campaign"
      description="Define your requirements for AI-driven creator matching."
      class="mb-8"
    />

    <UCard>
      <CampaignForm
        :loading="loading"
        @submit="handleCreate"
      />
    </UCard>
  </UContainer>
</template>
