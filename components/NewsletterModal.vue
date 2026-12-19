<template>
  <div role="dialog" class="dialog newsletter-modal" v-if="mainStore.newsletter.isOpened">
    <div class="dialog__panel dialog__panel--split">
      <i role="button" :aria-label="$t('newsletter.close')" class="far fa-times-circle dialog__close" @click="close"></i>
      <div class="dialog__image" v-bind:style="{ 'background-image': 'url(' + mainStore.newsletter.data?.image?.url +')' }"></div>
      <div class="dialog__content">
        <h1>{{ mainStore.newsletter.data?.title }}</h1>
        <p>{{ mainStore.newsletter.data?.description }}</p>
        <Newsletter :isModal="true" />
      </div>
    </div>
  </div>
</template>
<script>
  export default {
    setup() {
      const mainStore = useMainStore();
      const labeteNewsletter = useCookie('labete_newsletter', { maxAge: 1 * 24 * 60 * 60 });
      return { mainStore, labeteNewsletter };
    },
    created() {
      this.resetTimeout();
    },
    beforeUnmount() {
      clearTimeout(this.timeoutId);
    },
    methods: {
      close() {
        this.mainStore.setNewsletterOpened(false);
        this.labeteNewsletter = true;
      },
      resetTimeout() {
        clearTimeout(this.timeoutId);

        this.timeoutId = setTimeout(() => {
          const hasNewsletterCookie = !!this.labeteNewsletter;

          if (!hasNewsletterCookie) {
            this.mainStore.setNewsletterOpened(true);
          }
          this.resetTimeout();
        }, 10000);
      },
    },
  }
</script>
