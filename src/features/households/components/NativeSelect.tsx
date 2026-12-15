import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** Native select styled like Input (>=44px tall, keyboard and screen-reader friendly). */
export function NativeSelect({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'neu-field h-11 w-full min-w-0 px-4 text-base outline-none disabled:opacity-50 disabled:shadow-none md:text-sm',
        className,
      )}
      {...props}
    />
  )
}
