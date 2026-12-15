import { Button } from '@/components/ui/button'

/** Failed-query block with a retry button. */
export function QueryError({
  message,
  onRetry,
  retryLabel = 'Reintentar',
}: {
  message: string
  onRetry: () => unknown
  retryLabel?: string
}) {
  return (
    <div role="alert" className="space-y-3 py-8 text-center">
      <p className="text-destructive">{message}</p>
      <Button variant="outline" onClick={() => onRetry()}>
        {retryLabel}
      </Button>
    </div>
  )
}
