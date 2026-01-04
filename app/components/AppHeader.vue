<script setup lang="ts">
const { header } = useAppConfig()
</script>

<template>
  <UHeader
    :ui="{ center: 'flex-1' }"
    :to="header?.to || '/'"
  >
    <template
      v-if="header?.logo?.dark || header?.logo?.light || header?.title"
      #title
    >
      <UColorModeImage
        v-if="header?.logo?.dark || header?.logo?.light"
        :light="header?.logo?.light!"
        :dark="header?.logo?.dark!"
        :alt="header?.logo?.alt"
        class="h-6 w-auto shrink-0"
      />
      <span v-else-if="header?.title">
        {{ header.title }}
      </span>
    </template>

    <template
      v-else
      #left
    >
      <NuxtLink :to="header?.to || '/'">
        <AppLogo />
      </NuxtLink>
    </template>

    <div v-if="header?.links" class="hidden lg:flex w-full items-center justify-center gap-x-2">
      <UButton
        v-for="(link, index) of header.links"
        :key="index"
        v-bind="{ color: 'neutral', variant: 'ghost', ...link }"
      />
    </div>

    <template #right>
      <UColorModeButton v-if="header?.colorMode" />
    </template>

    <template #body>
      <div v-if="header?.links" class="flex flex-col gap-y-2 mb-6">
        <UButton
          v-for="(link, index) of header.links"
          :key="index"
          v-bind="{ color: 'neutral', variant: 'ghost', ...link }"
          class="justify-start w-full"
        />
      </div>
    </template>
  </UHeader>
</template>
