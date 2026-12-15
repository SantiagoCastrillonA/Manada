import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSignIn } from '../api'
import { AuthCard, FormError } from '../components/AuthCard'
import { FormField } from '../components/FormField'
import { loginSchema, type LoginValues } from '../schemas'
import { authStrings as t } from '../strings'

export function LoginPage() {
  const signIn = useSignIn()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  // Navigation happens in RedirectIfAuth once the session arrives.
  return (
    <AuthCard brand title={t.login.title} description={t.login.description}>
      <form onSubmit={handleSubmit((v) => signIn.mutate(v))} noValidate className="space-y-4">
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
          autoComplete="current-password"
          error={errors.password}
          {...register('password')}
        />
        <FormError message={signIn.error?.message} />
        <Button type="submit" className="w-full" disabled={signIn.isPending}>
          {t.login.submit}
        </Button>
      </form>
      <Link
        to="/recuperar"
        className="flex min-h-11 items-center justify-center text-sm text-primary underline"
      >
        {t.login.forgot}
      </Link>
      <p className="text-center text-sm">
        {t.login.noAccount}{' '}
        <Link to="/registro" className="inline-flex min-h-11 items-center text-primary underline">
          {t.login.register}
        </Link>
      </p>
    </AuthCard>
  )
}
