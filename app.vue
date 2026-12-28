<template>
  <NuxtLoadingIndicator color="#bb9842" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute()
const routeBaseName = useRouteBaseName()
const localeHead = useLocaleHead({ dir: false })

// A blog post may have no translation, or one under another slug: don't send search engines to a 404
const hasTranslation = computed(() => routeBaseName(route) !== 'blog-slug')

useHead(computed(() => ({
  htmlAttrs: localeHead.value.htmlAttrs,
  link: hasTranslation.value ? localeHead.value.link : localeHead.value.link.filter(link => link.rel !== 'alternate'),
  meta: localeHead.value.meta,
})))
</script>
