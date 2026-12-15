import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Slot } from 'radix-ui'
import { offlineStrings } from '@/lib/offline/strings'
import { useOnline } from '@/lib/offline/use-online'

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl text-sm font-semibold whitespace-nowrap transition-[box-shadow,transform,background-color] duration-200 outline-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'bg-linear-to-b from-[#12847b] to-[#0d6a63] text-primary-foreground shadow-[5px_5px_10px_#b3bcc8,-4px_-4px_9px_#fff] hover:brightness-105 active:shadow-[inset_3px_3px_6px_#084e49,inset_-2px_-2px_5px_#1a948a]',
        destructive:
          'bg-linear-to-b from-[#c4301f] to-[#9f2a20] text-white shadow-[5px_5px_10px_#b3bcc8,-4px_-4px_9px_#fff] hover:brightness-105 active:shadow-[inset_3px_3px_6px_#6e1a13,inset_-2px_-2px_5px_#d0493a]',
        outline: 'neu-control text-foreground',
        secondary: 'neu-control text-foreground',
        ghost: 'text-foreground hover:bg-muted active:shadow-[var(--shadow-pressed)]',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 min-h-11 px-4 py-2 has-[>svg]:px-3',
        xs: "h-8 gap-1 rounded-xl px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: 'h-11 min-h-11 gap-1.5 rounded-xl px-3 has-[>svg]:px-2.5',
        lg: 'h-12 min-h-11 rounded-2xl px-6 has-[>svg]:px-4',
        icon: 'size-11',
        'icon-xs': "size-6 rounded-lg [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-11',
        'icon-lg': 'size-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  type,
  disabled,
  title,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'
  // Offline is read-only: submit buttons are disabled automatically.
  const offlineSubmit = !useOnline() && !asChild && type === 'submit'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      type={type}
      disabled={disabled || offlineSubmit}
      title={offlineSubmit ? offlineStrings.submitDisabled : title}
      {...props}
    />
  )
}

export { Button, buttonVariants }
