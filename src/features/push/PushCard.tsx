import { Bell, SquareArrowUp } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { pushStrings as t } from './strings'
import { usePushNotifications } from './use-push-notifications'

/** `hideWhenActive`: compact use on the Upcoming screen, only shown while there is something to do. */
export function PushCard({ hideWhenActive = false }: { hideWhenActive?: boolean }) {
  const { status, enable, disable } = usePushNotifications()
  const [busy, setBusy] = useState(false)

  if (hideWhenActive && status === 'subscribed') return null

  async function run(fn: () => Promise<boolean | void>, ok: string) {
    setBusy(true)
    try {
      if ((await fn()) !== false) toast.success(ok)
    } catch {
      toast.error(t.error)
    } finally {
      setBusy(false)
    }
  }

  const message = {
    'not-configured': t.notConfigured,
    unsupported: t.unsupported,
    denied: t.denied,
    subscribed: t.active,
    prompt: t.intro,
    'ios-needs-install': t.ios.intro,
  }[status]

  return (
    <section aria-labelledby="push-card-title" className="space-y-3 rounded-3xl neu-raised p-5">
      <h2 id="push-card-title" className="flex items-center gap-2 text-lg font-semibold">
        <Bell className="size-5 shrink-0 text-ring" aria-hidden="true" />
        {t.title}
      </h2>
      <p className="text-sm text-muted-foreground">{message}</p>
      {status === 'ios-needs-install' && (
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {t.ios.steps.map((step, i) => (
            <li key={step}>
              {step}
              {i === 0 && (
                <SquareArrowUp
                  className="ml-1 inline size-4 align-text-bottom"
                  aria-hidden="true"
                />
              )}
            </li>
          ))}
        </ol>
      )}
      {status === 'prompt' && (
        <Button className="w-full" disabled={busy} onClick={() => run(enable, t.enabled)}>
          {t.enable}
        </Button>
      )}
      {status === 'subscribed' && (
        <Button
          variant="outline"
          className="w-full"
          disabled={busy}
          onClick={() => run(disable, t.disabled)}
        >
          {t.disable}
        </Button>
      )}
    </section>
  )
}
