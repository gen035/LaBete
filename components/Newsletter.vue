<template>
  <div class="newsletter">
    <form action="https://app.cyberimpact.com/optin" method="post" accept-charset="utf-8" target="_blank" @submit="recordSignup">
      <div class="newsletter__wrapper">
        <label :for="emailId" class="visually-hidden">{{ $t('newsletter.placeholder') }}</label>
        <input :id="emailId" type="email" name="ci_email" autocomplete="email" class="newsletter__input" :placeholder="$t('newsletter.placeholder')" maxlength="255" required />
        <button type="submit" class="newsletter__submit">{{ $t('newsletter.submit') }}</button>
      </div>
      <input type="text" name="ci_verification" style="display: none;" />
      <input type="hidden" name="ci_groups" value="6" />
      <input type="hidden" name="ci_account" value="910db7f6-7751-4942-41d3-c59a8ef52f8f" />
      <input type="hidden" name="ci_language" :value="`${locale}_ca`" />
      <input type="hidden" name="ci_sent_url" value="" />
      <input type="hidden" name="ci_error_url" value="" />
      <input type="hidden" name="ci_confirm_url" value="" />
    </form>
  </div>
</template>

<script setup lang="ts">
const { locale } = useI18n()
const emailId = useId()
const { recordSignup } = useNewsletterPrompt()
</script>
