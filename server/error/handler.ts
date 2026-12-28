// Runs before Nuxt's error handler (see `nuxt.config.ts`): server errors get the static page instead of
// `error.vue`, which may be what failed. Returning without answering leaves the request to Nuxt.
import { getRequestHeader, send, setResponseHeader, setResponseHeaders, setResponseStatus, type H3Event } from 'h3'
import type { NitroErrorHandler } from 'nitropack/types'
import { renderErrorPage } from './page'

// Nuxt's rule for answering in JSON (`isJsonRequest`, not exported by `@nuxt/nitro-server`)
function isJsonRequest(event: H3Event) {
  const header = (name: string) => getRequestHeader(event, name)?.toLowerCase() ?? ''
  if (header('accept').includes('text/html')) return false
  return header('accept').includes('application/json')
    || header('user-agent').includes('curl/')
    || header('user-agent').includes('httpie/')
    || header('sec-fetch-mode').includes('cors')
    || event.path.startsWith('/api/')
    || event.path.endsWith('.json')
}

const errorHandler: NitroErrorHandler = async (error, event, { defaultHandler }) => {
  // In development, Nuxt's error overlay is more useful
  if (import.meta.dev || event.handled || (error.statusCode || 500) < 500) return
  // No server error may be cached, whatever the route had set. Nuxt's handler keeps this header for JSON.
  setResponseHeader(event, 'cache-control', 'no-store')
  if (isJsonRequest(event)) return

  // Provides the status and security headers, and logs unhandled and fatal errors. The others, such as a failing
  // plugin, would leave no trace.
  if (!error.unhandled && !error.fatal) console.error(`[request error] [${event.method}] ${event.path}\n`, error)
  const { status = 500, statusText, headers } = await defaultHandler(error, event)
  setResponseHeaders(event, { ...headers, 'content-type': 'text/html;charset=UTF-8' })
  setResponseStatus(event, status, statusText)
  return send(event, renderErrorPage(status))
}

export default errorHandler
