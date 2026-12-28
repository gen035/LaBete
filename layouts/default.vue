<template>
  <div :class="typeof $route.name === 'string' ? $route.name : undefined">
    <Header />
    <Cart />
    <Notification />
    <PageLoader />
    <slot />
    <MobileNav />
    <!-- No popup over an error page -->
    <NewsletterModal v-if="!error" />
    <CookieModal />
    <CookiePreferencesModal />
    <MessageModal v-if="!error" />
    <Footer />
  </div>
</template>

<script setup lang="ts">
const error = useError()
</script>
