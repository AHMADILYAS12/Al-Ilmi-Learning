/** Header pertahanan berlapis untuk respons API.
 *  Respons API hanya berupa JSON, sehingga CSP dapat dikunci ketat tanpa
 *  memengaruhi aset atau skrip pada antarmuka web. */
export function securityHeaders(_req, res, next) {
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  next()
}
