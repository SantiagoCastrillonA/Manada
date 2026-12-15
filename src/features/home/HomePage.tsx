import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { useProfile, useSignOut } from '@/features/auth/api'
import { useSession } from '@/features/auth/session'
import { useActiveHousehold } from '@/features/households/active-household'
import { householdStrings } from '@/features/households/strings'
import { authStrings } from '@/features/auth/strings'

export function HomePage() {
  const { session } = useSession()
  const profile = useProfile(session?.user.id)
  const signOut = useSignOut()
  const { active } = useActiveHousehold()
  const name = profile.data?.display_name ?? session?.user.user_metadata.display_name

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">{name ? `¡Hola, ${name}!` : '¡Hola!'}</CardTitle>
        <CardDescription>
          {active
            ? `${householdStrings.homeActive} ${active.name}`
            : 'El cuidado de tus mascotas, en un solo lugar.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="outline"
          className="w-full"
          disabled={signOut.isPending}
          onClick={() => signOut.mutate(undefined, { onError: (e) => toast.error(e.message) })}
        >
          {authStrings.logout}
        </Button>
      </CardContent>
    </Card>
  )
}
