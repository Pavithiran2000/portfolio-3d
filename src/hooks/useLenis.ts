import { useEffect } from 'react'
import { initLenis, destroyLenis, getLenis } from '@/lib/lenis-setup'

/** Mount once at the app root: owns the Lenis lifecycle. */
export function useLenisRoot(): void {
  useEffect(() => {
    initLenis()
    return () => destroyLenis()
  }, [])
}

export { getLenis }
