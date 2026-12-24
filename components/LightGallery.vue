<template></template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  images: { url?: string | null, title?: string | null }[]
  index?: number | null
}>(), {
  index: null,
})

const emit = defineEmits<{ close: [] }>()

let lightbox: ReturnType<typeof import('glightbox')> | null = null

const openAt = async (idx: number) => {
  await import('glightbox/dist/css/glightbox.min.css')
  const { default: GLightbox } = await import('glightbox')
  if (lightbox) lightbox.destroy()
  lightbox = GLightbox({
    // glightbox types `elements` as an empty array
    elements: props.images.map(img => ({
      href: img.url,
      type: 'image',
      title: img.title || '',
    })) as [],
    startAt: idx,
    loop: true,
  })
  lightbox.on('close', () => emit('close'))
  lightbox.open()
}

watch(() => props.index, async (idx) => {
  if (idx !== null && idx !== undefined) {
    openAt(idx)
  }
})

onUnmounted(() => {
  if (lightbox) lightbox.destroy()
})
</script>
