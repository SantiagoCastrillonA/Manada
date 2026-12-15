import { Share2, UserPlus, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormField } from '@/features/auth/components/FormField'
import { useCreateInvite, useInvites, useRevokeInvite } from '../api'
import { inviteSchema, type InviteValues } from '../schemas'
import { householdStrings as t } from '../strings'
import { NativeSelect } from './NativeSelect'

async function shareInvite(code: string) {
  const url = `${location.origin}/join/${code}`
  if (navigator.share) {
    try {
      await navigator.share({ title: t.invites.shareTitle, url })
    } catch {
      // user dismissed the share sheet
    }
    return
  }
  try {
    await navigator.clipboard.writeText(url)
    toast.success(t.invites.copied)
  } catch {
    toast.error(t.errors.generic)
  }
}

export function InvitesPanel({ householdId }: { householdId: string }) {
  const invites = useInvites(householdId)
  const create = useCreateInvite(householdId)
  const revoke = useRevokeInvite(householdId)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'editor', maxUses: 1 },
  })

  return (
    <div className="space-y-4">
      <form
        noValidate
        className="space-y-3"
        onSubmit={handleSubmit((v) => {
          const { role, maxUses } = inviteSchema.parse(v)
          create.mutate({ role, maxUses }, { onError: (e) => toast.error(e.message) })
        })}
      >
        <div className="space-y-2">
          <Label htmlFor="invite-role">{t.role}</Label>
          <NativeSelect id="invite-role" {...register('role')}>
            {(['editor', 'viewer', 'admin'] as const).map((r) => (
              <option key={r} value={r}>
                {t.roles[r]}
              </option>
            ))}
          </NativeSelect>
        </div>
        <FormField
          id="invite-max-uses"
          label={t.invites.maxUses}
          type="number"
          inputMode="numeric"
          min={1}
          max={100}
          error={errors.maxUses}
          {...register('maxUses')}
        />
        <p className="text-sm text-muted-foreground">{t.invites.expiresHint}</p>
        <Button type="submit" className="w-full" disabled={create.isPending}>
          <UserPlus aria-hidden="true" />
          {t.invites.create}
        </Button>
      </form>

      {invites.data?.length === 0 && (
        <p className="text-sm text-muted-foreground">{t.invites.empty}</p>
      )}
      <ul className="space-y-3">
        {invites.data?.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-2">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-lg tracking-widest">{i.code}</p>
              <p className="text-sm text-muted-foreground">
                {t.roles[i.role]} · {t.invites.usesOf(i.uses, i.max_uses)} ·{' '}
                {t.invites.expiresOn(new Date(i.expires_at).toLocaleDateString('es'))}
              </p>
            </div>
            <Button size="sm" onClick={() => shareInvite(i.code)}>
              <Share2 aria-hidden="true" />
              {t.invites.share}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={revoke.isPending}
              onClick={() =>
                revoke.mutate(i.id, {
                  onSuccess: () => toast.success(t.invites.revoked),
                  onError: (e) => toast.error(e.message),
                })
              }
            >
              <X aria-hidden="true" />
              {t.invites.revoke}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
