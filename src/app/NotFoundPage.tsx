import { PawPrint } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { appStrings } from './strings'

export function NotFoundPage() {
  const t = appStrings.notFound
  return (
    <div className="m-auto space-y-3 text-center">
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p className="text-muted-foreground">{t.body}</p>
      <Button asChild>
        <Link to="/">
          <PawPrint aria-hidden="true" />
          {t.home}
        </Link>
      </Button>
    </div>
  )
}
