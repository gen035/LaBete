<template>
  <div v-if="post" class="blog-post container">
    <div class="row">
      <div class="col-md-8 col-12 offset-md-2">
        <div
          v-html="asHTML(post.data.title)"
        />
        <Media :image="post.data.image" placeholder="horizontal"/>
        <div class="d-flex my-3">
          <time :datetime="post.first_publication_date">{{formattedDate}}</time>
          <ul class="blog-post__tags" v-if="post.data.tags?.length">
            <li v-for="tag in post.data.tags">{{tag.tag}}</li>
          </ul>
        </div>
        <div
          v-html="asHTML(post.data.content)"
          class="blog-post__body"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { asText, asHTML, NotFoundError, RepositoryNotFoundError } from '@prismicio/client'

defineI18nRoute({
  paths: {
    fr: '/blogue/[slug]',
    en: '/blog/[slug]'
  }
})

const { $prismic } = useNuxtApp()
const { locale } = useI18n()
const route = useRoute()

const { data: post, error } = await useAsyncData(`blog-post-${locale.value}-${route.params.slug}`, async () => {
  try {
    return await $prismic.client.getByUID('blog_post', String(route.params.slug), {
      lang: `${locale.value}-ca`
    })
  } catch (err) {
    // A wrong repository address is a NotFoundError too, and is a failure rather than a missing post
    if (err instanceof NotFoundError && !(err instanceof RepositoryNotFoundError)) return null
    console.error('[blog] Failed to fetch post:', err)
    throw err
  }
})

if (error.value) throw createError({ statusCode: 502, statusMessage: 'Blog post unavailable', fatal: true })
if (!post.value) throw createError({ statusCode: 404, statusMessage: 'Blog post not found', fatal: true })

const excerpt = computed(() => {
  const first = post.value?.data?.content?.[0]
  if (!first || !('text' in first) || !first.text) return ''
  return first.text.split(' ').slice(0, 20).join(' ')
})

const formattedDate = computed(() => {
  if (!post.value?.first_publication_date) return ''
  const dateObj = new Date(post.value.first_publication_date)
  const day = String(dateObj.getUTCDate()).padStart(2, '0')
  const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0')
  const year = dateObj.getUTCFullYear()
  return `${day}-${month}-${year}`
})

useHead(computed(() => ({
  title: post.value?.data?.title ? `La Bête | ${asText(post.value.data.title)}` : 'La Bête',
  meta: [
    { name: 'description', content: excerpt.value }
  ]
})))
</script>
