<template>
  <section
    :class="`block block--${size} container-fluid`"
    :id="`block${index}`">
    <div
      :class="`row ${isOdd}`"
    >
      <div :class="[
        block.image.url ? 'col-lg-6' : 'col-md-12',
        'd-flex',
        'align-items-center',
        'block__text'
      ]">
        <div>
          <div v-html="asHTML(block.description)" />
          <a class="button-simple" v-if="block.button?.data?.url" :href="block.button.data.url.url">{{block.button?.data?.text}}</a>
        </div>
      </div>
      <div v-if="block.image.url && imageType === 'background'" class="col-lg-6 block__img" :style="{backgroundImage: `url(${block.image.url})`, backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'center right'}" />
      <div v-if="block.image.url && imageType === 'img'" class="col-lg-6 block__img d-flex align-items-center"><Media :image="block.image" :placeholder="placeholder"/></div>
    </div>
  </section>
</template>
<script>
  import { asHTML } from '@prismicio/client'
  export default {
    props: {
      block: {
        type: Object,
        required: true,
        default: () => ({})
      },
      size: {
        type: String,
        required: false,
        default: "standard"
      },
      imageType: {
        type: String,
        required: false,
        default: "background"
      },
      index: {
        type: Number,
        required: true,
        default: "0"
      },
      placeholder: {
        type: String,
        required: false,
        default: "horizontal"
      }
    },
    setup() {
      return { asHTML }
    },
    computed: {
      isOdd() {
        if (this.index % 2 === 1) {
          return 'flex-row-reverse';
        }
        return ''
      },
    },
  }
</script>
