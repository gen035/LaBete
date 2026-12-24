import type * as api from 'swell-js'

// swell-js ships types with named members only, but its ESM build exports just the API object, as default
declare module 'swell-js' {
  const swell: typeof api
  export default swell
}
