const windows = new Map()

export function rateLimit({ windowMs = 15 * 60 * 1000, max = 20 } = {}) {
  return (req, res, next) => {
    const key = req.ip ?? req.socket.remoteAddress ?? 'unknown'
    const now = Date.now()
    let entry = windows.get(key)
    if (!entry || now - entry.start >= windowMs) {
      entry = { start: now, count: 0 }
      windows.set(key, entry)
    }
    if (windows.size > 1000) {
      for (const [storedKey, stored] of windows) {
        if (now - stored.start >= windowMs) windows.delete(storedKey)
      }
    }
    entry.count += 1
    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.start + windowMs - now) / 1000)
      res.set('Retry-After', String(retryAfter))
      return res.status(429).json({ message: 'Terlalu banyak percobaan. Coba lagi nanti.' })
    }
    next()
  }
}

export function resetRateLimit() {
  windows.clear()
}
