import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSignUp } from '../api'
import { AuthCard, FormError } from '../components/AuthCard'
import { FormField } from '../components/FormField'
import { registerSchema, type RegisterValues } from '../schemas'
import { authStrings as t } from '../strings'

export function RegisterPage() {
  const signUp = useSignUp()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })

  if (signUp.isSuccess) {
    return (
      <AuthCard brand title={t.register.checkEmailTitle} description={t.register.checkEmailBody}>
        <Button asChild className="w-full">
          <Link to="/login">{t.register.backToLogin}</Link>
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard brand title={t.register.title} description={t.register.description}>
      <form onSubmit={handleSubmit((v) => signUp.mutate(v))} noValidate className="space-y-4">
        <FormField
          id="displayName"
          label={t.displayName}
          autoComplete="name"
          error={errors.displayName}
          {...register('displayName')}
        />
        <FormField
          id="email"
          label={t.email}
          type="email"
          autoComplete="email"
          error={errors.email}
          {...register('email')}
        />
        <FormField
          id="password"
          label={t.password}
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
        <FormError message={signUp.error?.message} />
        <Button type="submit" className="w-full" disabled={signUp.isPending}>
          {t.register.submit}
        </Button>
      </form>
      <p className="text-center text-sm">
        {t.register.haveAccount}{' '}
        <Link to="/login" className="inline-flex min-h-11 items-center text-primary underline">
          {t.register.login}
        </Link>
      </p>
    </AuthCard>
  )
}
