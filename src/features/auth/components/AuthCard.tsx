import { PawPrint } from 'lucide-react'
import type { ReactNode } from 'react'
import { householdStrings } from '@/features/households/strings'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function AuthCard({
  title,
  description,
  brand,
  level = 1,
  children,
}: {
  title: string
  description?: string
  brand?: boolean
  /** Heading level of the title: 1 for the page's main card, 2 for later cards. */
  level?: 1 | 2
  children: ReactNode
}) {
  return (
    <>
      {brand && (
        <p className="mb-4 flex items-center justify-center gap-2 text-2xl font-extrabold tracking-tight">
          <PawPrint className="size-7 text-ring" aria-hidden="true" />
          {householdStrings.appName}
        </p>
      )}
      <Card>
        <CardHeader>
          <CardTitle role="heading" aria-level={level} className="text-2xl font-bold">
            {title}
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
    </>
  )
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  )
}
