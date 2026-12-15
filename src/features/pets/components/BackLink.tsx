import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { petStrings as t } from '../strings'

export function BackLink() {
  return (
    <Link
      to="/"
      aria-label={t.backToList}
      className="neu-control inline-flex min-h-11 items-center gap-1 rounded-full py-2 pr-4 pl-2 text-sm font-semibold text-foreground"
    >
      <ChevronLeft className="size-5 text-ring" aria-hidden="true" />
      {t.backShort}
    </Link>
  )
}
