// Hand-written from the published documents (both languages) and what the site reads: nothing checks them
// against the Prismic models, so update them when a model changes. Prismic returns every field even when the
// editor left it empty; the client's field types say what an empty value looks like.
import type {
  BooleanField,
  Client,
  ClientConfig,
  DateField,
  EmbedField,
  FilledContentRelationshipField,
  GroupField,
  ImageField,
  KeyTextField,
  LinkField,
  LinkToMediaField,
  NumberField,
  PrismicDocument,
  RichTextField,
  SelectField,
  TitleField,
} from '@prismicio/client'

// The client's empty link has no `url` property at all, so every read would need a type guard first. This
// lets it be read as possibly missing.
export type CmsLinkField = LinkField & { url?: string }

// Prismic publishes an empty relationship as `{ link_type: 'Document' }`; the client's type only knows 'Any'.
type EmptyRelationship = { link_type: 'Any' | 'Document'; id?: undefined; data?: undefined }
export type CmsRelationshipField<Type extends string, Data = unknown> =
  | FilledContentRelationshipField<Type, string, Data>
  | EmptyRelationship

export type SeoData = {
  title: TitleField
  description: RichTextField
}
export type SeoDocument = PrismicDocument<SeoData, 'seo'>
/** A document's data with the SEO document its page fetched for it. */
export type WithSeo<T> = T & { _seo?: SeoData | null }

export type ButtonData = {
  url: CmsLinkField
  text: KeyTextField
  // Only 'internal' is published
  type: SelectField
}
export type ButtonDocument = PrismicDocument<ButtonData, 'button'>

export type CardData = {
  title: TitleField
  link: CmsLinkField
  image: ImageField
  image_mobile: ImageField
  open_modal: BooleanField
}
export type CardDocument = PrismicDocument<CardData, 'card'>

export type HomePageBlockData = {
  description: RichTextField
  image: ImageField
  // `data` is never fetched with the link; declared so a resolved button reads the same way
  button: CmsRelationshipField<'button', ButtonData>
}
export type HomePageBlockDocument = PrismicDocument<HomePageBlockData, 'home_page_block'>

/** A block as passed to `Block.vue`: `button` is the link, or the button document the home page puts in its place for top blocks (`null` if that fetch fails). */
export type ResolvedHomePageBlockData = Omit<HomePageBlockData, 'button'> & {
  button: HomePageBlockData['button'] | ButtonDocument | null
}

export type SliderData = {
  arrows: BooleanField
  autoplay: BooleanField
  autoplay_speed: NumberField
  dots: BooleanField
  fade: BooleanField
  infinite: BooleanField
  pause_on_hover: BooleanField
  speed: NumberField
  slides_to_show: NumberField
  slides: GroupField<{ slide: ImageField }>
}
export type SliderDocument = PrismicDocument<SliderData, 'slider'>

export type HomeData = {
  seo: CmsRelationshipField<'seo'>
  video: LinkToMediaField
  slider: CmsRelationshipField<'slider'>
  hero_title: TitleField
  hero_subtitle: TitleField
  hero_button: CmsRelationshipField<'button'>
  top_blocks: GroupField<{ top_block: CmsRelationshipField<'home_page_block'> }>
  // No card or block is published on the home page: these two groups come from the code
  cards: GroupField<{ card: CmsRelationshipField<'card'> }>
  blocks: GroupField<{ block: CmsRelationshipField<'home_page_block'> }>
  image_1: ImageField
  image_2: ImageField
  image_3: ImageField
}
export type HomeDocument = PrismicDocument<HomeData, 'home'>

export type AboutData = {
  seo: CmsRelationshipField<'seo'>
  title: TitleField
  subtitle: TitleField
  content: RichTextField
  image: ImageField
  mobile_image: ImageField
}
export type AboutDocument = PrismicDocument<AboutData, 'about'>

// No `blog_post` is published: derived from the code alone
export type BlogPostData = {
  title: TitleField
  image: ImageField
  content: RichTextField
  tags: GroupField<{ tag: KeyTextField }>
}
export type BlogPostDocument = PrismicDocument<BlogPostData, 'blog_post'>

export type BrandPageData = {
  seo: CmsRelationshipField<'seo'>
  // Empty in both published documents
  title: RichTextField
  blocks: GroupField<{ block: CmsRelationshipField<'home_page_block'> }>
}
export type BrandPageDocument = PrismicDocument<BrandPageData, 'brandpage'>

export type ContactData = {
  seo: CmsRelationshipField<'seo'>
  title: TitleField
  contact_items: GroupField<{
    label: TitleField
    display_text: TitleField
    handle: TitleField
    fa_icon: TitleField
    link: CmsLinkField
  }>
  image: ImageField
  image_mobile: ImageField
  documents: GroupField<{
    name: TitleField
    document: LinkToMediaField
    boutton: TitleField
  }>
}
export type ContactDocument = PrismicDocument<ContactData, 'contact'>

export type CreationsData = {
  seo: CmsRelationshipField<'seo'>
  title: TitleField
  images: GroupField<{ image: ImageField }>
}
export type CreationsDocument = PrismicDocument<CreationsData, 'creations'>

export type EventPageData = {
  seo: CmsRelationshipField<'seo'>
  title: TitleField
  title_upcoming: TitleField
  title_passed: TitleField
  content: RichTextField
}
export type EventPageDocument = PrismicDocument<EventPageData, 'eventpage'>

export type EventData = {
  name: TitleField
  venue: TitleField
  city: TitleField
  description: RichTextField
  event_link: CmsLinkField
  google_maps_link: CmsLinkField
  start_date: DateField
  end_date: DateField
  show_permanently: BooleanField
  image: ImageField
}
export type EventDocument = PrismicDocument<EventData, 'events'>

export type GlossaryCardData = {
  image: ImageField
  title: TitleField
  content: RichTextField
}
export type GlossaryCardDocument = PrismicDocument<GlossaryCardData, 'glossarycard'>

export type MessageModalData = {
  title: TitleField
  description: RichTextField
  image: ImageField
}
export type MessageModalDocument = PrismicDocument<MessageModalData, 'message_modal'>

export type NewsletterModalData = {
  name: KeyTextField
  title: KeyTextField
  description: KeyTextField
  image: ImageField
}
export type NewsletterModalDocument = PrismicDocument<NewsletterModalData, 'newslettermodal'>

export type PageData = {
  seo: CmsRelationshipField<'seo'>
  title: TitleField
  content: RichTextField
}
export type PageDocument = PrismicDocument<PageData, 'page'>

export type ProductsData = {
  seo: CmsRelationshipField<'seo'>
  title: TitleField
  content: RichTextField
}
export type ProductsDocument = PrismicDocument<ProductsData, 'products'>

export type SettingsData = {
  header_logo: ImageField
  footer_logo: ImageField
  error_image: ImageField
  footer_copyright: TitleField
  // Empty in both published documents
  promo: KeyTextField
  store_link: CmsLinkField
  instagram_link: CmsLinkField
  facebook_link: CmsLinkField
  facebook_messenger_link: CmsLinkField
  linkedin_link: CmsLinkField
}
export type SettingsDocument = PrismicDocument<SettingsData, 'settings'>

export type VideosPageData = {
  seo: CmsRelationshipField<'seo'>
  title: TitleField
  content: RichTextField
  videos: GroupField<{
    video_title: TitleField
    date: DateField
    video_link: EmbedField
  }>
}
export type VideosPageDocument = PrismicDocument<VideosPageData, 'videos_page'>

export type AllDocumentTypes =
  | AboutDocument
  | BlogPostDocument
  | BrandPageDocument
  | ButtonDocument
  | CardDocument
  | ContactDocument
  | CreationsDocument
  | EventDocument
  | EventPageDocument
  | GlossaryCardDocument
  | HomeDocument
  | HomePageBlockDocument
  | MessageModalDocument
  | NewsletterModalDocument
  | PageDocument
  | ProductsDocument
  | SeoDocument
  | SettingsDocument
  | SliderDocument
  | VideosPageDocument

// Types `$prismic.client`: `getAllByType` and `getByUID` pick the document from the type name, and
// `getByID<HomePageBlockDocument>` takes it explicitly. Same augmentation as prismic-ts-codegen.
declare module '@prismicio/client' {
  interface CreateClient {
    (repositoryNameOrEndpoint: string, options?: ClientConfig): Client<AllDocumentTypes>
  }
}
