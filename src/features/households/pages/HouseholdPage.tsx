import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PushCard } from '@/features/push/PushCard'
import { useSession } from '@/features/auth/session'
import { AuthCard } from '@/features/auth/components/AuthCard'
import { useActiveHousehold } from '../active-household'
import { useRemoveMember, useUpdateHousehold, useUpdateMember } from '../api'
import { HouseholdForm } from '../components/HouseholdForm'
import { InvitesPanel } from '../components/InvitesPanel'
import { MembersList } from '../components/MembersList'
import { householdStrings as t } from '../strings'

export function HouseholdPage() {
  const { active } = useActiveHousehold()
  // RequireHousehold guarantees an active household.
  return active ? <HouseholdSections key={active.id} /> : null
}

function HouseholdSections() {
  const { active: h } = useActiveHousehold()
  const { session } = useSession()
  const navigate = useNavigate()
  const household = h!
  const isAdmin = household.role === 'admin'
  const update = useUpdateHousehold(household.id)
  const updateMember = useUpdateMember(household.id)
  const leave = useRemoveMember(household.id)

  return (
    <div className="space-y-4">
      <AuthCard title={t.settings.title}>
        {isAdmin ? (
          <HouseholdForm
            defaultValues={{ name: household.name, timezone: household.timezone }}
            submitLabel={t.settings.save}
            pending={update.isPending}
            error={update.error?.message}
            onSubmit={(v) => update.mutate(v, { onSuccess: () => toast.success(t.settings.saved) })}
          />
        ) : (
          <>
            <p className="font-medium">{household.name}</p>
            <p className="text-sm text-muted-foreground">{household.timezone}</p>
            <p className="text-sm text-muted-foreground">{t.settings.adminOnly}</p>
          </>
        )}
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="size-6"
            checked={household.notificationsEnabled}
            disabled={updateMember.isPending}
            onChange={(e) =>
              updateMember.mutate(
                { userId: session!.user.id, notifications_enabled: e.target.checked },
                { onError: (err) => toast.error(err.message) },
              )
            }
          />
          {t.notifications.label}
        </label>
        <p className="text-sm text-muted-foreground">{t.notifications.help}</p>
      </AuthCard>

      <PushCard />

      <AuthCard level={2} title={t.members.title}>
        <MembersList householdId={household.id} isAdmin={isAdmin} />
        <Button
          variant="outline"
          className="w-full"
          disabled={leave.isPending}
          onClick={() => {
            if (window.confirm(t.members.leaveConfirm))
              leave.mutate(session!.user.id, {
                onSuccess: () => {
                  toast.success(t.members.left)
                  navigate('/')
                },
                onError: (err) => toast.error(err.message),
              })
          }}
        >
          <LogOut aria-hidden="true" />
          {t.members.leave}
        </Button>
      </AuthCard>

      {isAdmin && (
        <AuthCard level={2} title={t.invites.title}>
          <InvitesPanel householdId={household.id} />
        </AuthCard>
      )}
    </div>
  )
}
