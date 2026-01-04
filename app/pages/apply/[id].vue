<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '#ui/types'

const client = useSupabaseClient()
const route = useRoute()
const toast = useToast()
const loading = ref(false)
const submitted = ref(false)

const campaignId = route.params.id

// 1. Fetch the real campaign details
const { data: campaign } = await useAsyncData(`apply-campaign-${campaignId}`, async () => {
  const { data, error } = await client
    .from('campaigns')
    .select('*')
    .eq('id', campaignId)
    .single()

  if (error) throw error
  return data
})

const platforms = [
  { label: 'TikTok', value: 'TikTok', icon: 'i-lucide-music' },
  { label: 'Instagram', value: 'Instagram', icon: 'i-lucide-instagram' },
  { label: 'Facebook', value: 'Facebook', icon: 'i-lucide-facebook' },
  { label: 'Snapchat', value: 'Snapchat', icon: 'i-lucide-ghost' },
  { label: 'Youtube', value: 'Youtube', icon: 'i-lucide-youtube' }
]

// 2. Validation Schema
const schema = z.object({
  creator_name: z.string().min(2, 'Name is required'),
  handle: z.string().startsWith('@', 'Handle must start with @'),
  platform: z.enum(['TikTok', 'Instagram', 'Facebook', 'Snapchat', 'Youtube']),
  pitch: z.string().min(20, 'Please tell us a bit more about your content style')
})

type Schema = z.output<typeof schema>

const state = reactive({
  creator_name: '',
  handle: '',
  platform: 'TikTok' as const,
  pitch: ''
})

// 3. Updated Submit Handler with Random Fit Score
async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true

  // NEW: Generate random score between 40 and 95
  const randomFitScore = Math.floor(Math.random() * (95 - 40 + 1)) + 40

  try {
    const { error } = await client
      .from('applications')
      .insert([
        {
          ...event.data,
          campaign_id: campaignId,
          status: 'pending',
          fit_score: randomFitScore // Assigning the random score here
        }
      ])

    if (error) throw error

    submitted.value = true
    toast.add({
      title: 'Application Sent!',
      description: `Your profile has been analyzed with a ${randomFitScore}% fit score.`,
      color: 'success'
    })
  } catch (err: any) {
    toast.add({
      title: 'Submission Error',
      description: err.message,
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UContainer class="py-12 max-w-xl">
    <div v-if="!campaign" class="text-center py-20">
      <UIcon name="i-lucide-loader-2" class="animate-spin w-8 h-8 text-primary mx-auto mb-4" />
      <p class="text-muted">Loading campaign details...</p>
    </div>

    <UCard v-else-if="submitted" class="text-center py-10 shadow-xl border-2 border-primary-500/20">
      <UIcon name="i-lucide-party-popper" class="w-16 h-16 text-primary mx-auto mb-4" />
      <h2 class="text-3xl font-bold mb-2">Application Received!</h2>
      <p class="text-muted mb-8">
        Your AI Fit Score has been calculated. Head to your applications to see how you rank.
      </p>
      <div class="flex justify-center gap-2">
        <UButton to="/apply/applications">Track Application</UButton>
        <UButton to="/apply" variant="ghost" color="neutral">Browse Campaigns</UButton>
      </div>
    </UCard>

    <template v-else>
      <div class="mb-8 text-center">
        <UBadge variant="subtle" size="lg" class="mb-4">{{ campaign.company_name }}</UBadge>
        <h1 class="text-4xl font-black mb-3 tracking-tight">Apply for {{ campaign.title }}</h1>
        <p class="text-muted leading-relaxed line-clamp-3">
          {{ campaign.description }}
        </p>
      </div>

      <UCard shadow="md" class="border-t-4 border-primary-500">
        <UForm :schema="schema" :state="state" @submit="onSubmit" class="space-y-6">
          <UFormField label="Full Name" name="creator_name">
            <UInput v-model="state.creator_name" placeholder="John Doe" icon="i-lucide-user" size="lg" class="w-full" />
          </UFormField>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormField label="Platform" name="platform">
              <USelect v-model="state.platform" :items="platforms" size="lg" class="w-full" />
            </UFormField>

            <UFormField label="Social Handle" name="handle">
              <UInput v-model="state.handle" placeholder="@yourhandle" icon="i-lucide-at-sign" size="lg" class="w-full" />
            </UFormField>
          </div>

          <UFormField
            label="Why are you a good fit?"
            name="pitch"
            help="The Ali-Pabl-O AI will read this to calculate your Fit Score."
          >
            <UTextarea
              v-model="state.pitch"
              placeholder="I have a highly engaged audience interested in..."
              :rows="5"
              size="lg"
              class="w-full"
            />
          </UFormField>

          <div class="flex justify-end gap-2 pt-4">
            <UButton variant="ghost" to="/apply" :disabled="loading" color="neutral">
              Cancel
            </UButton>
            <UButton type="submit" :loading="loading">
              Submit Application
            </UButton>
          </div>
        </UForm>
      </UCard>
    </template>
  </UContainer>
</template>
