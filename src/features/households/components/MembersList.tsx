import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useSession } from '@/features/auth/session'
import { useMembers, useRemoveMember, useUpdateMember, type HouseholdRole } from '../api'
import { householdStrings as t } from '../strings'
import { NativeSelect } from './NativeSelect'

export function MembersList({ householdId, isAdmin }: { householdId: string; isAdmin: boolean }) {
  const { session } = useSession()
  const me = session?.user.id
  const members = useMembers(householdId)
  const update = useUpdateMember(householdId)
  const remove = useRemoveMember(householdId)

  const onError = (e: Error) => toast.error(e.message)

  return (
    <ul className="space-y-3">
      {members.data?.map((m) => {
        const name = m.profiles?.display_name ?? t.members.unnamed
        const isMe = m.user_id === me
        return (
          <li key={m.user_id} className="flex flex-wrap items-center gap-2">
            <span className="min-w-0 flex-1 truncate font-medium">
              {name} {isMe && <span className="text-muted-foreground">{t.members.you}</span>}
            </span>
            {isAdmin ? (
              <div className="w-40">
                <Label htmlFor={`role-${m.user_id}`} className="sr-only">
                  {t.members.roleOf(name)}
                </Label>
                <NativeSelect
                  id={`role-${m.user_id}`}
                  value={m.role}
                  disabled={update.isPending}
                  onChange={(e) =>
                    update.mutate(
                      { userId: m.user_id, role: e.target.value as HouseholdRole },
                      { onSuccess: () => toast.success(t.members.roleUpdated), onError },
                    )
                  }
                >
                  {(['admin', 'editor', 'viewer'] as const).map((r) => (
                    <option key={r} value={r}>
                      {t.roles[r]}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">{t.roles[m.role]}</span>
            )}
            {isAdmin && !isMe && (
              <Button
                variant="outline"
                size="sm"
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm(t.members.removeConfirm(name)))
                    remove.mutate(m.user_id, {
                      onSuccess: () => toast.success(t.members.removed),
                      onError,
                    })
                }}
              >
                <Trash2 aria-hidden="true" />
                {t.members.remove}
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
