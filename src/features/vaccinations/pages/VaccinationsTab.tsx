import type { TabProps } from '@/features/pets/types'
import { petStrings } from '@/features/pets/strings'

// Stub: replaced by the vaccinations module.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function VaccinationsTab(_props: TabProps) {
  return <p className="py-8 text-center text-muted-foreground">{petStrings.detail.comingSoon}</p>
}
