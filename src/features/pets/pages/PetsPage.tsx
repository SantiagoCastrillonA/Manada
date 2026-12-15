import { LogOut, PawPrint, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { QueryError } from '@/components/query-error'
import { Button } from '@/components/ui/button'
import { SkeletonList } from '@/components/ui/skeleton'
import { useProfile, useSignOut } from '@/features/auth/api'
import { useSession } from '@/features/auth/session'
import { authStrings } from '@/features/auth/strings'
import { useActiveHousehold } from '@/features/households/active-household'
import { usePets } from '../api'
import { PetCard } from '../components/PetCard'
import { petStrings as t } from '../strings'
import { useCanEdit } from '../use-can-edit'

export function PetsPage() {
  const { session } = useSession()
  const profile = useProfile(session?.user.id)
  const signOut = useSignOut()
  const { active } = useActiveHousehold()
  const canEdit = useCanEdit()
  const [showArchived, setShowArchived] = useState(false)
  const pets = usePets(active?.id, { includeArchived: showArchived })
  const name = profile.data?.display_name ?? session?.user.user_metadata.display_name

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="min-w-0 flex-1 truncate text-2xl font-bold tracking-tight">
          {name ? `¡Hola, ${name}!` : '¡Hola!'}
        </h1>
        {canEdit && (
          <Button asChild>
            <Link to="/mascotas/nueva">
              <Plus aria-hidden="true" />
              {t.add}
            </Link>
          </Button>
        )}
      </div>

      <h2 className="text-lg font-semibold text-muted-foreground">{t.title}</h2>
      {pets.isPending ? (
        <SkeletonList label={t.loading} rows={3} />
      ) : pets.isError ? (
        <QueryError message={t.loadError} onRetry={pets.refetch} />
      ) : pets.data.length === 0 ? (
        <div className="space-y-3 rounded-3xl neu-inset p-8 text-center">
          <PawPrint className="mx-auto size-16 text-ring/50" aria-hidden="true" />
          <p className="text-lg font-bold">{t.empty.title}</p>
          <p className="text-sm text-muted-foreground">{t.empty.body}</p>
          {canEdit && (
            <Button asChild>
              <Link to="/mascotas/nueva">
                <Plus aria-hidden="true" />
                {t.add}
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {pets.data.map((p) => (
            <li key={p.id}>
              <PetCard pet={p} />
            </li>
          ))}
        </ul>
      )}

      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          className="size-6"
          checked={showArchived}
          onChange={(e) => setShowArchived(e.target.checked)}
        />
        <span className="text-sm">{t.showArchived}</span>
      </label>

      <Button
        variant="outline"
        className="w-full"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate(undefined, { onError: (e) => toast.error(e.message) })}
      >
        <LogOut aria-hidden="true" />
        {authStrings.logout}
      </Button>
    </div>
  )
}
