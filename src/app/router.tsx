import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '@/app/Layout'
import { AuthProvider } from '@/features/auth/session'
import { RedirectIfAuth, RequireAuth } from '@/features/auth/components/RouteGuards'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { HomePage } from '@/features/home/HomePage'

export const router = createBrowserRouter([
  {
    // AuthProvider lives inside the router so guards can use router hooks.
    element: (
      <AuthProvider>
        <Layout />
      </AuthProvider>
    ),
    children: [
      { element: <RequireAuth />, children: [{ index: true, path: '/', element: <HomePage /> }] },
      {
        element: <RedirectIfAuth />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/registro', element: <RegisterPage /> },
        ],
      },
      { path: '/recuperar', element: <ForgotPasswordPage /> },
      { path: '/restablecer', element: <ResetPasswordPage /> },
    ],
  },
])
