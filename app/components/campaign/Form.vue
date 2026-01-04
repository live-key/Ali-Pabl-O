<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '#ui/types'

const props = defineProps<{
  initialData?: any | null
  loading?: boolean
}>()

const emit = defineEmits(['submit'])

// 1. Validation Schema
const schema = z.object({
  company_name: z.string().min(2, 'Company name is required'),
  title: z.string().min(5, 'Campaign title must be at least 5 characters'),
  description: z.string().min(10, 'Please provide a project description'),
  creator_criteria: z.string().min(10, 'Criteria is required for AI ranking and negotiation'),
  budget_max: z.number().min(1, 'Budget must be greater than 0')
})

type Schema = z.output<typeof schema>

// 2. Local State initialized by props
const state = reactive({
  company_name: props.initialData?.company_name || '',
  title: props.initialData?.title || '',
  description: props.initialData?.description || '',
  creator_criteria: props.initialData?.creator_criteria || '',
  budget_max: props.initialData?.budget_max || 1000
})

// Sync state if initialData changes (important for async fetches)
watch(() => props.initialData, (newData) => {
  if (newData) {
    Object.assign(state, newData)
  }
}, { deep: true })

function handleSubmit(event: FormSubmitEvent<Schema>) {
  emit('submit', event.data)
}
</script>

<template>
  <UForm :schema="schema" :state="state" class="space-y-6" @submit="handleSubmit">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <UFormField label="Company Name" name="company_name" required class="flex-1">
        <UInput
          v-model="state.company_name"
          placeholder="e.g. Ali Abdaal Ltd"
          icon="i-lucide-building"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Campaign Title" name="title" required class="flex-1">
        <UInput
          v-model="state.title"
          placeholder="e.g. 2024 Productivity Series"
          icon="i-lucide-tag"
          class="w-full"
        />
      </UFormField>
    </div>

    <UFormField
      label="Project Description"
      name="description"
      help="What are you promoting and what is the main deliverable?"
    >
      <UTextarea
        v-model="state.description"
        placeholder="We need a 60-second TikTok showcasing our new 'Deep Work' journal..."
        autoresize
        :rows="3"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Ideal Creator Criteria"
      name="creator_criteria"
      help="IMPORTANT: The AI ranking engine uses this to evaluate applicants."
    >
      <UTextarea
        v-model="state.creator_criteria"
        placeholder="Niche: Study-tubers, Minimalists. Style: Cinematic, high-quality audio. Followers: >50k."
        autoresize
        :rows="4"
        class="w-full"
      />
    </UFormField>

    <UFormField label="Max Budget ($)" name="budget_max" class="w-full md:w-1/3">
      <UInput
        v-model.number="state.budget_max"
        type="number"
        icon="i-lucide-dollar-sign"
      />
    </UFormField>

    <USeparator />

    <div class="flex justify-end gap-3">
      <UButton variant="ghost" to="/campaigns" :disabled="loading">
        Cancel
      </UButton>
      <UButton type="submit" :loading="loading" size="lg">
        {{ initialData ? 'Update Campaign' : 'Create Campaign' }}
      </UButton>
    </div>
  </UForm>
</template>
