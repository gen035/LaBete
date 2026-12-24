<template>
  <div :class="typeof $route.name === 'string' ? $route.name : undefined">
    <Header />
    <Cart />
    <Notification />
    <PageLoader />
    <slot />
    <MobileNav />
    <NewsletterModal />
    <CookieModal />
    <CookiePreferencesModal />
    <MessageModal />
    <Footer />
  </div>
</template>
