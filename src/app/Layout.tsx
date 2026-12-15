import { Outlet } from 'react-router-dom'

export function Layout() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6">
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
