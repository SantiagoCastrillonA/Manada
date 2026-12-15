import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '@/app/Layout'
import { NotFoundPage } from '@/app/NotFoundPage'
import { RouteError } from '@/app/RouteError'
import { AuthProvider } from '@/features/auth/session'
import { RedirectIfAuth, RequireAuth } from '@/features/auth/components/RouteGuards'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { ActiveHouseholdProvider } from '@/features/households/active-household'
import { RequireHousehold } from '@/features/households/components/RouteGuards'
import { HouseholdPage } from '@/features/households/pages/HouseholdPage'
import { JoinPage } from '@/features/households/pages/JoinPage'
import { ReminderActionPage } from '@/features/reminders/pages/ReminderActionPage'
import { UpcomingPage } from '@/features/reminders/pages/UpcomingPage'
import { PetDetailPage } from '@/features/pets/pages/PetDetailPage'
import { PetEditPage } from '@/features/pets/pages/PetEditPage'
import { PetNewPage } from '@/features/pets/pages/PetNewPage'
import { PetSheetPage } from '@/features/pets/pages/PetSheetPage'
import { PetsPage } from '@/features/pets/pages/PetsPage'

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    // AuthProvider lives inside the router so guards can use router hooks.
    element: (
      <AuthProvider>
        <ActiveHouseholdProvider>
          <Layout />
        </ActiveHouseholdProvider>
      </AuthProvider>
    ),
    children: [
      {
        element: <RequireAuth />,
        children: [
          // Joining must work for users who have no household yet.
          { path: '/join/:code', element: <JoinPage /> },
          {
            element: <RequireHousehold />,
            children: [
              { index: true, path: '/', element: <PetsPage /> },
              { path: '/mascotas/nueva', element: <PetNewPage /> },
              { path: '/mascotas/:petId/editar', element: <PetEditPage /> },
              { path: '/mascotas/:petId/ficha', element: <PetSheetPage /> },
              { path: '/mascotas/:petId/:tab?', element: <PetDetailPage /> },
              { path: '/hogar', element: <HouseholdPage /> },
              { path: '/proximos', element: <UpcomingPage /> },
              { path: '/recordatorios/:reminderId', element: <ReminderActionPage /> },
            ],
          },
        ],
      },
      {
        element: <RedirectIfAuth />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/registro', element: <RegisterPage /> },
        ],
      },
      { path: '/recuperar', element: <ForgotPasswordPage /> },
      { path: '/restablecer', element: <ResetPasswordPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
