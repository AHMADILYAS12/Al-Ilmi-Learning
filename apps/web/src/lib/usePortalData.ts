import { useCallback, useEffect, useState } from 'react'
import { api } from '../Services'
import { emptyPortalData, type PortalData } from './PortalData'

/** Memuat data portal dan menyediakan pola "jalankan aksi, muat ulang, tampilkan pesan". */
export function usePortalData(loadError: string) {
  const [data, setData] = useState<PortalData>(emptyPortalData)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const portal = await api.portal()
      setData({ ...emptyPortalData, ...portal })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : loadError)
    } finally {
      setLoading(false)
    }
  }, [loadError])

  useEffect(() => { void refresh() }, [refresh])

  const submit = useCallback(async (action: () => Promise<unknown>, success: string, failure: string) => {
    try {
      await action()
      await refresh()
      setMessage(success)
      return true
    } catch (error) {
      setMessage(error instanceof Error ? error.message : failure)
      return false
    }
  }, [refresh])

  return { data, message, setMessage, loading, refresh, submit }
}