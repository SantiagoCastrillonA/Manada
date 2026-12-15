import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useUpdatePassword } from '../api'
import { AuthCard, FormError } from '../components/AuthCard'
import { FormField } from '../components/FormField'
import { resetPasswordSchema, type ResetPasswordValues } from '../schemas'
import { useSession } from '../session'
import { authStrings as t } from '../strings'

export function ResetPasswordPage() {
  const { session, loading, event } = useSession()
  const navigate = useNavigate()
  const update = useUpdatePassword()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) })

  if (loading) {
    return (
      <p role="status" className="m-auto text-muted-foreground">
        {t.reset.waiting}
      </p>
    )
  }

  // The recovery link signs the user in and emits PASSWORD_RECOVERY; an ordinary session must not reach this form.
  if (!session || event !== 'PASSWORD_RECOVERY') {
    return (
      <AuthCard brand title={t.reset.title}>
        <p role="alert" className="text-sm text-destructive">
          {t.reset.invalidLink}
        </p>
        <Button asChild className="w-full">
          <Link to="/recuperar">{t.reset.requestNew}</Link>
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard brand title={t.reset.title} description={t.reset.description}>
      <form
        onSubmit={handleSubmit((v) =>
          update.mutate(v.password, {
            onSuccess: () => {
              toast.success(t.reset.done)
              navigate('/', { replace: true })
            },
          }),
        )}
        noValidate
        className="space-y-4"
      >
        <FormField
          id="password"
          label={t.newPassword}
          type="password"
          autoComplete="new-password"
          error={errors.password}
          {...register('password')}
        />
        <FormField
          id="confirmPassword"
          label={t.confirmPassword}
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword}
          {...register('confirmPassword')}
        />
        <FormError message={update.error?.message} />
        <Button type="submit" className="w-full" disabled={update.isPending}>
          {t.reset.submit}
        </Button>
      </form>
    </AuthCard>
  )
}
