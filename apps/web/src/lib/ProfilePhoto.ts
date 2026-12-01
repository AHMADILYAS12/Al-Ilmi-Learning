const PROFILE_PHOTOS_KEY = 'alilmi-profile-photos'

type ProfilePhotos = Record<string, string>

function readPhotos(): ProfilePhotos {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(PROFILE_PHOTOS_KEY) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as ProfilePhotos : {}
  } catch {
    return {}
  }
}

export function getProfilePhoto(email?: string) {
  if (!email) return ''
  return readPhotos()[email.toLowerCase()] ?? ''
}

export function saveProfilePhoto(email: string, photo: string) {
  const photos = readPhotos()
  photos[email.toLowerCase()] = photo
  localStorage.setItem(PROFILE_PHOTOS_KEY, JSON.stringify(photos))
  window.dispatchEvent(new Event('alilmi-profile-photo-change'))
}

export function removeProfilePhoto(email: string) {
  const photos = readPhotos()
  delete photos[email.toLowerCase()]
  localStorage.setItem(PROFILE_PHOTOS_KEY, JSON.stringify(photos))
  window.dispatchEvent(new Event('alilmi-profile-photo-change'))
}

export async function resizeProfilePhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Gunakan foto berformat JPG, PNG, atau WebP.')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ukuran foto maksimal 5 MB.')
  }

  const source = await new Promise<HTMLImageElement>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Foto tidak dapat dibaca.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('File tersebut bukan gambar yang valid.'))
      image.onload = () => resolve(image)
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })

  const cropSize = Math.min(source.naturalWidth, source.naturalHeight)
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Foto belum dapat diproses di perangkat ini.')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, 512, 512)
  context.drawImage(source, (source.naturalWidth - cropSize) / 2, (source.naturalHeight - cropSize) / 2, cropSize, cropSize, 0, 0, 512, 512)
  return canvas.toDataURL('image/jpeg', 0.84)
}
