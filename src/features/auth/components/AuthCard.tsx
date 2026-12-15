import { PawPrint } from 'lucide-react'
import type { ReactNode } from 'react'
import { householdStrings } from '@/features/households/strings'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function AuthCard({
  title,
  description,
  brand,
  children,
}: {
  title: string
  description?: string
  brand?: boolean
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
          <CardTitle className="text-2xl font-bold">{title}</CardTitle>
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
