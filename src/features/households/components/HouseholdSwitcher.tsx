import { Label } from '@/components/ui/label'
import { useActiveHousehold } from '../active-household'
import { householdStrings as t } from '../strings'
import { NativeSelect } from './NativeSelect'

export function HouseholdSwitcher() {
  const { households, active, setActive } = useActiveHousehold()
  if (households.length < 2) return null
  return (
    <div>
      <Label htmlFor="household-switcher" className="sr-only">
        {t.switcher}
      </Label>
      <NativeSelect
        id="household-switcher"
        value={active?.id ?? ''}
        onChange={(e) => setActive(e.target.value)}
      >
        {households.map((h) => (
          <option key={h.id} value={h.id}>
            {h.name}
          </option>
        ))}
      </NativeSelect>
    </div>
  )
}
