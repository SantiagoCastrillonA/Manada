import { PawPrint } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { petStrings as t } from '../strings'

export function PetNotFound() {
  return (
    <div className="m-auto space-y-3 text-center">
      <h1 className="text-xl font-semibold">{t.notFound.title}</h1>
      <p className="text-muted-foreground">{t.notFound.body}</p>
      <Button asChild>
        <Link to="/">
          <PawPrint aria-hidden="true" />
          {t.backToList}
        </Link>
      </Button>
    </div>
  )
}
