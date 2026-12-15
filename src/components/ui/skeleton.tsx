import { cn } from '@/lib/utils'

/** Sunken placeholder block. Decorative: wrap in `SkeletonList` (or add your own status text). */
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-3xl neu-inset motion-reduce:animate-none', className)}
      {...props}
    />
  )
}

/** Loading placeholder for a list: announced once to screen readers via `label`. */
function SkeletonList({
  label,
  rows = 3,
  className = 'h-24',
}: {
  label: string
  rows?: number
  /** Height/shape of each row. */
  className?: string
}) {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={className} />
      ))}
    </div>
  )
}

export { Skeleton, SkeletonList }
