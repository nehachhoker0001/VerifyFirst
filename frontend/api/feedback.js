const ALLOWED_METHODS = new Set(['GET', 'POST', 'PATCH'])

function jsonResponse(body, status) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

export default {
  async fetch(request) {
    if (!ALLOWED_METHODS.has(request.method)) {
      return jsonResponse({ detail: 'Method not allowed.' }, 405)
    }

    let backendUrl
    try {
      const configuredUrl = process.env.VERIFYFIRST_BACKEND_URL
      if (!configuredUrl) return jsonResponse({ detail: 'Feedback service is not configured.' }, 503)
      backendUrl = new URL(configuredUrl)
      if (
        !['https:', 'http:'].includes(backendUrl.protocol)
        || (backendUrl.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(backendUrl.hostname))
      ) {
        return jsonResponse({ detail: 'Feedback service is not configured.' }, 503)
      }
    } catch {
      return jsonResponse({ detail: 'Feedback service is not configured.' }, 503)
    }

    const requestUrl = new URL(request.url)
    const targetUrl = new URL('/api/feedback', backendUrl)
    targetUrl.search = requestUrl.search
    const headers = new Headers({ Accept: 'application/json' })
    const contentType = request.headers.get('content-type')
    const authorization = request.headers.get('authorization')
    if (contentType) headers.set('Content-Type', contentType)
    if (authorization) headers.set('Authorization', authorization)

    let body
    if (request.method !== 'GET') {
      body = await request.arrayBuffer()
      if (body.byteLength > 64000) {
        return jsonResponse({ detail: 'Feedback request is too large.' }, 413)
      }
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch(targetUrl, {
        method: request.method,
        headers,
        body,
        signal: controller.signal,
        redirect: 'error',
      })
      const responseBody = await response.arrayBuffer()
      const responseHeaders = new Headers({ 'Cache-Control': 'no-store' })
      const upstreamContentType = response.headers.get('content-type')
      if (upstreamContentType) responseHeaders.set('Content-Type', upstreamContentType)
      return new Response(responseBody, { status: response.status, headers: responseHeaders })
    } catch (error) {
      console.error('Feedback backend request failed', { errorName: error?.name || 'Error' })
      return jsonResponse(
        {
          detail: error?.name === 'AbortError'
            ? 'Feedback submission timed out. Please try again.'
            : 'Feedback service is temporarily unavailable.',
        },
        error?.name === 'AbortError' ? 504 : 502,
      )
    } finally {
      clearTimeout(timeoutId)
    }
  },
}
