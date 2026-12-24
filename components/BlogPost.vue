<template>
  <div class="blog-post-item col-md-8 offset-md-2 col-12 mb-3 mb-lg-5" @click="goTo">
    <div class="row">
      <div class="blog-post-item__img col-lg-6 col-12">
        <Media :image="post.data.image" placeholder="horizontal" />
      </div>
      <div class="blog-post-item__body align-content-center col-lg-6 col-12 py-2 py-lg-0">
        <div v-html="asHTML(post.data.title)" />
        <time :datetime="post.first_publication_date" class="blog-post-item__date my-2 d-block">{{formattedDate}}</time>
        <div>
          <p>{{createExcerpt}}</p>
          <a class="blog-post-item__link my-2 d-block" :title="$t('blog.read')">{{$t('blog.read')}}</a>
          <ul class="blog-post-item__tags" v-if="post.data.tags?.length > 0">
            <li v-for="tag in post.data.tags">{{tag.tag}}</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { asHTML } from '@prismicio/client'
import type { BlogPostDocument } from '~/types/prismic'

const props = defineProps<{
  post: BlogPostDocument
}>()

const { locale } = useI18n()
const router = useRouter()

const goTo = () => {
  const pathPrefix = locale.value === 'en' ? '/en/blog/' : '/blogue/'
  router.push(`${pathPrefix}${props.post.uid}`)
}

const createExcerpt = computed(() => {
  const first = props.post.data.content[0]
  const words = first && 'text' in first && first.text ? first.text.split(' ').slice(0, 20).join(' ') : ''
  return `${words}...` // Add ellipsis to indicate an excerpt
})

const formattedDate = computed(() => {
  const dateObj = new Date(props.post.first_publication_date)
  const day = String(dateObj.getUTCDate()).padStart(2, '0')
  const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0')
  const year = dateObj.getUTCFullYear()
  return `${day}-${month}-${year}`
})
</script>
