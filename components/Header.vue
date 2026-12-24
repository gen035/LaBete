<template>
  <div>
    <div class="top-bar">
      <div class="top-bar__shipping">
        {{$t('top.shipping')}}
      </div>
      <ul class="top-bar__list d-none d-md-inline-block d-lg-inline-block">
        <li>
          <NuxtLink
            :to="localePath('contact')"
          >
            <i class="fa fa-comment" aria-hidden="true" :aria-label="$t('top.contact.text')"></i>
            {{ $t('top.contact.text') }}
          </NuxtLink>
        </li>
        <li>
          <NuxtLink :to="switchLocalePath('fr')">Français</NuxtLink>
        </li>
        <li>
          <NuxtLink :to="switchLocalePath('en')">English</NuxtLink>
        </li>
      </ul>
    </div>
    <header class="d-md-none">
      <MobileBar />
    </header>
    <header class="header container d-none d-md-block">
      <div class="row align-items-center">
        <div class="col-md-12 col-lg-3 header__logo-wrapper">
          <NuxtLink :to="localePath('index')" title="La Bete" data-track="" data-track-category="nav" data-track-action="click" data-track-label="Logo">
            <Media
              classes="header__logo"
              :image="mainStore.settings && mainStore.settings.header_logo"
              :lazy="false"
            />
          </NuxtLink>
        </div>
        <div class="col-lg-9 col-md-12 header__nav-wrapper">
          <ul role="menubar" class="header__nav">
            <li
              role="menuitem"
              v-for="(link, index) in nav"
              :key="index"
            >
              <NuxtLink
                :to="localePath(link.name)"
                active-class="active"
                exact
              >
                {{ link.text }}
              </NuxtLink>
            </li>
          </ul>
          <button type="button" class="header__cart" :aria-label="$t('header.cart')" @click="openCart">
            <i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>
            <span :class="['cart-badge', 'header__cart-badge', { 'cart-badge--has-products': cartStore.getCartProductsCount > 0 }]"></span>
          </button>
        </div>
      </div>
    </header>
    <div v-if="promo" class="promotion">{{promo}}</div>
  </div>
</template>
<script>
  import { focusClicked } from '~/utils/focus'

  export default {
    setup() {
      const { locale } = useI18n()
      const mainStore = useMainStore()
      const cartStore = useCartStore()
      const localePath = useLocalePath()
      const switchLocalePath = useSwitchLocalePath()
      return { locale, mainStore, cartStore, localePath, switchLocalePath }
    },
    computed: {
      promo() {
        return this.mainStore.settings && this.mainStore.settings.promo;
      },
      nav() {
        const links = this.$tm('nav.links');
        if (!Array.isArray(links)) return [];
        return links.map(link => ({
          name: this.$rt(link.name),
          text: this.$rt(link.text),
          path: this.$rt(link.path),
        }));
      },
    },
    methods: {
      openModal() {
        this.mainStore.setMessageOpened(true);
      },
      openCart(event) {
        // The drawer returns focus to the button, which WebKit does not focus on click.
        focusClicked(event)
        this.cartStore.setCartOpened(true)
      }
    }
  }
</script>
