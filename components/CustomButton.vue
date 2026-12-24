<template>
    <button :disabled="disabled" :arial-label="aria" :class="['button', {'button--disabled' : disabled}, `button--${size}`]" v-on:click="openUrl">
    <p class="button__text">
      {{text}}
    </p>
    <div class="button__icon-container">
      <p :class="['button__icon fas', icon]"></p>
    </div>
  </button>
</template>
<script setup lang="ts">
// No `click` emit: a parent's listener falls through to the button and gets the native event.
const props = withDefaults(defineProps<{
  aria?: string
  text?: string
  url?: string
  target?: string
  disabled?: boolean
  icon: string
  size?: string
}>(), {
  icon: 'fa-shopping-cart',
  size: '',
})

function openUrl() {
  if (props.url) window.open(props.url, props.target)
}
</script>
