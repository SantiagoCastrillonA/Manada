import { useState } from 'react'
import { toast } from 'sonner'
import { recordStrings as t } from './records'

/** Runs a save; toast + onDone on success, Spanish error message otherwise. */
export function useSaver(onDone: () => void) {
  const [error, setError] = useState<string>()
  async function save(fn: () => Promise<unknown>) {
    setError(undefined)
    try {
      await fn()
      toast.success(t.saved)
      onDone()
    } catch (e) {
      setError(e instanceof Error ? e.message : t.errors.generic)
    }
  }
  return { error, save }
}
