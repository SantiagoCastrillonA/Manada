import type { TabProps } from '@/features/pets/types'
import { petStrings } from '@/features/pets/strings'

// Stub: replaced by the documents module.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function DocumentsTab(_props: TabProps) {
  return <p className="py-8 text-center text-muted-foreground">{petStrings.detail.comingSoon}</p>
}
