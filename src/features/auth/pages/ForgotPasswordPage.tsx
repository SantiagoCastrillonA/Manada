import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useResetPasswordForEmail } from '../api'
import { AuthCard, FormError } from '../components/AuthCard'
import { FormField } from '../components/FormField'
import { forgotPasswordSchema, type ForgotPasswordValues } from '../schemas'
import { authStrings as t } from '../strings'

export function ForgotPasswordPage() {
  const reset = useResetPasswordForEmail()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema) })

  if (reset.isSuccess) {
    return (
      <AuthCard brand title={t.forgot.sentTitle} description={t.forgot.sentBody}>
        <Button asChild className="w-full">
          <Link to="/login">{t.forgot.back}</Link>
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard brand title={t.forgot.title} description={t.forgot.description}>
      <form onSubmit={handleSubmit((v) => reset.mutate(v.email))} noValidate className="space-y-4">
        <FormField
          id="email"
          label={t.email}
          type="email"
          autoComplete="email"
          error={errors.email}
          {...register('email')}
        />
        <FormError message={reset.error?.message} />
        <Button type="submit" className="w-full" disabled={reset.isPending}>
          {t.forgot.submit}
        </Button>
      </form>
      <Link
        to="/login"
        className="flex min-h-11 items-center justify-center text-sm text-primary underline"
      >
        {t.forgot.back}
      </Link>
    </AuthCard>
  )
}
