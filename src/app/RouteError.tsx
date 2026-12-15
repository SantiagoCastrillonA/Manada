import { TriangleAlert } from 'lucide-react'
import { useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { appStrings } from './strings'

/**
 * Root errorElement. Replaces the whole tree (providers included), so it must not
 * use app hooks or router <Link>: plain anchor + reload.
 */
export function RouteError() {
  const error = useRouteError()
  console.error(error)
  const t = appStrings.error
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="space-y-3 rounded-3xl neu-raised p-8">
        <TriangleAlert className="mx-auto size-12 text-destructive" aria-hidden="true" />
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="text-muted-foreground">{t.body}</p>
        <div className="flex flex-col gap-2 pt-2">
          <Button onClick={() => window.location.reload()}>{t.retry}</Button>
          <Button asChild variant="outline">
            <a href="/">{t.home}</a>
          </Button>
        </div>
      </div>
    </main>
  )
}
