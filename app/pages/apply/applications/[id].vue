<script setup lang="ts">
const client = useSupabaseClient()
const route = useRoute()
const toast = useToast()
const router = useRouter()

// Get the ID from route params
const applicationId = route.params.id

const newMessage = ref('')
const chatContainer = ref<HTMLElement | null>(null)
const sending = ref(false)
const isFinalized = ref(false)
const negotiatedBudget = ref(0)
const dealReady = ref(false)

// 1. Improved Fetch with maybeSingle() to prevent 406 errors
const { data: application, refresh } = await useAsyncData(`app-status-${applicationId}`, async () => {
  if (!applicationId) return null

  const { data, error } = await client
    .from('applications')
    // Ensure the join is explicit if you have multiple foreign keys
    .select('*, campaigns!inner(*)')
    .eq('id', applicationId)
    .maybeSingle() // Returns null instead of 406 error if not found

  if (error) throw error

  if (data) {
    negotiatedBudget.value = data.campaigns.budget_max
  }

  return data
})

// 2. Guards for computed properties
const isLocked = computed(() => {
  if (!application.value) return true
  return application.value.status !== 'negotiating'
})

const messages = ref<any[]>([])

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

async function sendMessage() {
  if (!newMessage.value.trim() || sending.value || isLocked.value) return

  const userText = newMessage.value
  messages.value.push({ role: 'user', content: userText })
  newMessage.value = ''
  scrollToBottom()

  sending.value = true

  await new Promise(resolve => setTimeout(resolve, 1500))

  if (!dealReady.value) {
    negotiatedBudget.value = Math.floor(negotiatedBudget.value * 0.9)
    messages.value.push({
      role: 'assistant',
      content: `Hi ${application.value?.creator_name}, I'm the Ali-Pabl-O agent. I've reviewed your pitch. I can offer $${negotiatedBudget.value} as a flat fee for this campaign. Does this work for you?`
    })
    dealReady.value = true
  } else {
    messages.value.push({
      role: 'assistant',
      content: "I've locked in those terms. You can review the summary on the left and finalize the partnership."
    })
  }

  sending.value = false
  scrollToBottom()
}

async function finalizeDeal() {
  if (!application.value) return
  isFinalized.value = true
  try {
    const { error } = await client
      .from('applications')
      .update({ status: 'accepted' })
      .eq('id', applicationId)

    if (error) throw error

    toast.add({
      title: 'Deal Finalized!',
      description: `Partnership secured for $${negotiatedBudget.value}.`,
      color: 'success',
      icon: 'i-lucide-award'
    })

    router.push(`/campaigns/${application.value.campaign_id}`)
  } catch (e) {
    isFinalized.value = false
    toast.add({ title: 'Error', description: 'Could not sign contract.', color: 'error' })
  }
}

onMounted(() => scrollToBottom())
</script>

<template>
  <UContainer class="py-10">
    <div v-if="!application" class="flex flex-col items-center justify-center py-20 text-center">
      <UIcon name="i-lucide-alert-circle" class="w-10 h-10 text-muted mb-4" />
      <h2 class="text-xl font-bold">Application Not Found</h2>
      <p class="text-muted mb-6">We couldn't find the application record for this ID.</p>
      <UButton to="/apply/applications" variant="soft">Back to My Applications</UButton>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div class="space-y-6">
        <UButton
          to="/apply/applications"
          icon="i-lucide-arrow-left"
          variant="ghost"
          color="neutral"
        >
          Back to Applications
        </UButton>

        <UCard shadow="sm">
          <template #header>
            <h2 class="font-bold text-sm uppercase text-muted tracking-wider">Campaign Overview</h2>
          </template>
          <div class="space-y-3">
            <div>
              <h3 class="text-xl font-bold text-gray-900 dark:text-white leading-tight">
                {{ application.campaigns?.title }}
              </h3>
              <p class="text-sm font-medium text-primary mt-1">
                {{ application.campaigns?.company_name }}
              </p>
            </div>
            <p class="text-sm text-gray-600 dark:text-muted line-clamp-4">
              {{ application.campaigns?.description }}
            </p>
            <UBadge
              :color="application.status === 'negotiating' ? 'primary' : application.status === 'accepted' ? 'success' : application.status === 'rejected' ? 'error' : 'neutral'"
              variant="solid"
              size="lg"
              class="capitalize"
            >
              {{ application.status.replace('_', ' ') }}
            </UBadge>
          </div>
        </UCard>

        <UCard v-if="application.status === 'negotiating' || application.status === 'accepted'" class="overflow-hidden border-2 border-primary-500/20 shadow-lg">
          <template #header>
            <div class="flex items-center gap-2 text-primary">
              <UIcon name="i-lucide-file-text" class="w-5 h-5" />
              <h2 class="font-bold">Deal Terms</h2>
            </div>
          </template>

          <div class="space-y-5">
            <div>
              <p class="text-xs font-bold uppercase text-muted">Proposed Fee</p>
              <p class="text-3xl font-black text-primary transition-all">
                ${{ negotiatedBudget }}
              </p>
            </div>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-muted">Deliverables</span>
                <span class="font-medium">Standard Package</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-muted">Usage Rights</span>
                <span class="font-medium">12 Months</span>
              </div>
            </div>
            <USeparator />
            <div v-if="dealReady && application.status === 'negotiating'" class="pt-2">
              <UButton
                block
                size="xl"
                color="primary"
                icon="i-lucide-check-circle"
                :loading="isFinalized"
                @click="finalizeDeal"
              >
                Accept & Sign Deal
              </UButton>
            </div>
            <p v-else-if="application.status === 'accepted'" class="text-sm text-center text-success font-bold">
              Contract Signed & Active
            </p>
          </div>
        </UCard>
      </div>

      <UCard class="lg:col-span-2 flex flex-col h-[750px]" :ui="{ body: 'flex-1 overflow-auto !p-0', footer: 'p-4' }">
        <template #header>
          <div class="flex items-center gap-2">
            <UAvatar icon="i-lucide-bot" size="sm" chip-color="primary" />
            <div>
              <p class="font-bold text-sm text-primary">Ali-Pabl-O Negotiator</p>
              <p class="text-xs text-muted">Representing {{ application.campaigns?.company_name }}</p>
            </div>
          </div>
        </template>

        <div ref="chatContainer" class="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50 dark:bg-gray-900/50 h-full">
          <div v-if="isLocked" class="flex justify-center mb-4">
            <UBadge color="neutral" variant="subtle" icon="i-lucide-lock">
              {{ application.status === 'pending' ? 'Chat will open once negotiation starts' : 'This conversation has ended' }}
            </UBadge>
          </div>

          <div v-if="messages.length === 0 && !isLocked" class="flex flex-col items-center justify-center h-full text-center opacity-50 py-20">
            <UIcon name="i-lucide-message-square" class="w-12 h-12 mb-4" />
            <p class="text-sm">Negotiation channel open.<br>Say "hello" to begin discussing the partnership.</p>
          </div>

          <div v-for="(msg, index) in messages" :key="index" :class="['flex', msg.role === 'user' ? 'justify-end' : 'justify-start']">
            <div :class="['max-w-[80%] p-4 rounded-2xl text-sm shadow-sm', msg.role === 'user' ? 'bg-primary-600 rounded-br-none text-white' : 'border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-bl-none text-gray-900 dark:text-white']">
              {{ msg.content }}
            </div>
          </div>

          <div v-if="sending" class="flex justify-start">
            <div class="bg-white dark:bg-gray-800 p-3 rounded-2xl rounded-bl-none shadow-sm flex gap-1 border border-gray-200 dark:border-gray-700">
              <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
              <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        </div>

        <template #footer>
          <form @submit.prevent="sendMessage" class="flex gap-2">
            <UInput
              v-model="newMessage"
              :placeholder="isLocked ? 'Negotiation is locked...' : 'Type a message to the negotiator...'"
              class="flex-1"
              :disabled="sending || isLocked"
            />
            <UButton
              type="submit"
              icon="i-lucide-send"
              :loading="sending"
              color="primary"
              :disabled="isLocked"
            />
          </form>
        </template>
      </UCard>
    </div>
  </UContainer>
</template>
