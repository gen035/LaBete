<template>
    <button :disabled="disabled" :arial-label="aria" :class="['button', {'button--disabled' : disabled}, `button--${size}`]" v-on:click="click">
    <p class="button__text">
      {{text}}
    </p>
    <div class="button__icon-container">
      <p :class="['button__icon fas', icon]"></p>
    </div>
  </button>
</template>
<script>
export default {
  props: {
    aria: {
      type: String,
      required: false
    },
    text: {
      type: String,
      required: false
    },
    url: {
      type: String,
      required: false,
    },
    target: {
      type: String,
      required: false,
    },
    disabled: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String,
      required: true,
      default: 'fa-shopping-cart'
    },
    size: {
      type: String,
      required: false,
      default: ''
    }
  },
  methods: {
    click() {
      if(!this.url)  {
        return;
      }

      window.open(this.url, this.target);
    }
  }
}
</script>
