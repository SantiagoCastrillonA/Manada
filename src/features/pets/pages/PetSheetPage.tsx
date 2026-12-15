import { ChevronLeft, Printer } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { SkeletonList } from '@/components/ui/skeleton'
import { useDewormings } from '@/features/dewormings/api'
import { dewormingStrings } from '@/features/dewormings/strings'
import { useDiets } from '@/features/diets/api'
import { useActiveHousehold } from '@/features/households/active-household'
import { householdStrings } from '@/features/households/strings'
import { isFinished } from '@/features/medications/dose-guard'
import { useMedications } from '@/features/medications/api'
import { useVaccinations } from '@/features/vaccinations/api'
import { formatDateOnly } from '@/features/vaccinations/shared/records'
import { useVetVisits } from '@/features/vet-visits/api'
import { useWeights } from '@/features/weights/api'
import { usePet, type Pet } from '../api'
import { petAge } from '../age'
import { speciesLabel } from '../species'
import {
  dietSummary,
  generatedAt,
  joinParts,
  medicationFrequency,
  medicationPeriod,
} from '../sheet'
import { petStrings as t } from '../strings'
import { PetNotFound } from './PetNotFound'

const s = t.sheet
const cell = 'border-b border-neutral-300 py-1 pr-3 align-top'
const dash = '—'

type Query<T> = {
  isPending: boolean
  isError: boolean
  data: T[] | undefined
  refetch: () => unknown
}

/** One document section with its own loading / error / empty state. */
function Section<T>({
  id,
  title,
  query,
  pick = (rows) => rows,
  empty,
  children,
}: {
  id: string
  title: string
  query: Query<T>
  pick?: (rows: T[]) => T[]
  empty: string
  children: (rows: T[]) => ReactNode
}) {
  const rows = query.data ? pick(query.data) : []
  return (
    <section aria-labelledby={id} className="mt-5 break-inside-avoid-page">
      <h2 id={id} className="mb-1 border-b-2 border-neutral-800 text-[12pt] font-bold">
        {title}
      </h2>
      {query.isPending ? (
        <SkeletonList label={t.loading} rows={2} className="h-8" />
      ) : query.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 py-2">
          <p className="text-[10pt] text-red-800">{s.loadError}</p>
          <Button
            size="sm"
            variant="outline"
            className="print:hidden"
            onClick={() => query.refetch()}
          >
            {s.retry}
          </Button>
        </div>
      ) : rows.length === 0 ? (
        <p className="py-2 text-[10pt] text-neutral-700">{empty}</p>
      ) : (
        children(rows)
      )}
    </section>
  )
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] border-collapse text-left text-[10pt]">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className={`${cell} font-semibold`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

const Row = ({ cells }: { cells: ReactNode[] }) => (
  <tr className="break-inside-avoid">
    {cells.map((c, i) => (
      <td key={i} className={cell}>
        {c || dash}
      </td>
    ))}
  </tr>
)

function PetData({ pet }: { pet: Pet }) {
  const sterilized =
    pet.sterilized === null
      ? t.sterilized.unknown
      : pet.sterilized
        ? t.sterilized.yes
        : t.sterilized.no
  const f = t.fields
  const birth = pet.birth_date
    ? joinParts([
        formatDateOnly(pet.birth_date),
        `${petAge(pet.birth_date)}${pet.birth_date_is_estimated ? ` (${t.detail.approx})` : ''}`,
      ])
    : null
  const items: [string, string | null][] = [
    [f.name, pet.name],
    [f.species, speciesLabel(pet.species, pet.species_other)],
    [f.breed, pet.breed],
    [f.sex, t.sex[pet.sex]],
    [`${f.birthDate} / ${t.detail.age}`, birth],
    [f.color, pet.color],
    [f.microchip, pet.microchip],
    [f.sterilized, sterilized],
  ]
  return (
    <section aria-labelledby="sheet-pet" className="mt-5">
      <h2 id="sheet-pet" className="mb-1 border-b-2 border-neutral-800 text-[12pt] font-bold">
        {s.sections.pet}
      </h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-1 py-2 text-[10pt]">
        {items.map(([k, v]) => (
          <div key={k} className="break-inside-avoid">
            <dt className="inline font-semibold">{k}: </dt>
            <dd className="inline">{v || dash}</dd>
          </div>
        ))}
        <div className="col-span-2 break-inside-avoid">
          <dt className="inline font-semibold">{f.notes}: </dt>
          <dd className="inline whitespace-pre-line">{pet.notes || dash}</dd>
        </div>
      </dl>
    </section>
  )
}

export function PetSheetPage() {
  const { petId } = useParams()
  const { active } = useActiveHousehold()
  const tz = active?.timezone ?? 'UTC'
  const [now] = useState(() => new Date())
  const pet = usePet(petId)
  const vaccinations = useVaccinations(petId!)
  const dewormings = useDewormings(petId!)
  const medications = useMedications(petId!)
  const weights = useWeights(petId!)
  const diets = useDiets(petId!)
  const visits = useVetVisits(petId!)

  if (pet.isPending) return <SkeletonList label={t.loading} rows={4} className="h-16" />
  if (pet.isError)
    return (
      <div role="alert" className="m-auto space-y-3 text-center">
        <p className="text-destructive">{s.loadError}</p>
        <Button variant="outline" onClick={() => pet.refetch()}>
          {s.retry}
        </Button>
      </div>
    )
  if (!pet.data) return <PetNotFound />

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 print:hidden">
        <Button asChild variant="outline">
          <Link to={`/mascotas/${pet.data.id}`}>
            <ChevronLeft aria-hidden="true" />
            {s.back}
          </Link>
        </Button>
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          {s.print}
        </Button>
      </div>

      <article className="rounded-xl bg-white p-5 text-[10pt] leading-snug text-neutral-900 shadow-none print:p-0">
        <header className="border-b-2 border-neutral-800 pb-2">
          <p className="text-[10pt] font-semibold">{householdStrings.appName}</p>
          <h1 className="text-[18pt] font-bold">{s.title}</h1>
          <p className="text-[10pt] text-neutral-700">
            {s.generated(generatedAt(now, tz))}
            {active && ` · ${s.household(active.name)}`}
          </p>
        </header>

        <PetData pet={pet.data} />

        <Section
          id="sheet-vaccinations"
          title={s.sections.vaccinations}
          query={vaccinations}
          empty={s.empty.vaccinations}
        >
          {(rows) => (
            <Table
              head={[s.cols.vaccine, s.cols.applied, s.cols.next, s.cols.batch, s.cols.clinicVet]}
            >
              {rows.map((v) => (
                <Row
                  key={v.id}
                  cells={[
                    v.vaccine_name,
                    formatDateOnly(v.applied_on),
                    v.next_due_on && formatDateOnly(v.next_due_on),
                    v.batch_number,
                    joinParts([v.clinic, v.vet_name], ' / '),
                  ]}
                />
              ))}
            </Table>
          )}
        </Section>

        <Section
          id="sheet-dewormings"
          title={s.sections.dewormings}
          query={dewormings}
          empty={s.empty.dewormings}
        >
          {(rows) => (
            <Table head={[s.cols.product, s.cols.kind, s.cols.applied, s.cols.next]}>
              {rows.map((d) => (
                <Row
                  key={d.id}
                  cells={[
                    d.product,
                    dewormingStrings.kind[d.kind],
                    formatDateOnly(d.applied_on),
                    d.next_due_on && formatDateOnly(d.next_due_on),
                  ]}
                />
              ))}
            </Table>
          )}
        </Section>

        <Section
          id="sheet-medications"
          title={s.sections.medications}
          query={medications}
          pick={(rows) => rows.filter((m) => !isFinished(m, now))}
          empty={s.empty.medications}
        >
          {(rows) => (
            <Table
              head={[
                s.cols.medication,
                s.cols.dose,
                s.cols.route,
                s.cols.frequency,
                s.cols.period,
                s.cols.instructions,
              ]}
            >
              {rows.map((m) => (
                <Row
                  key={m.id}
                  cells={[
                    m.name,
                    m.dose_amount !== null && `${m.dose_amount} ${m.dose_unit ?? ''}`.trim(),
                    m.route,
                    medicationFrequency(m),
                    medicationPeriod(m, tz),
                    m.instructions,
                  ]}
                />
              ))}
            </Table>
          )}
        </Section>

        <Section
          id="sheet-weights"
          title={s.sections.weights}
          query={weights}
          pick={(rows) => rows.slice(0, 5)}
          empty={s.empty.weights}
        >
          {(rows) => (
            <Table head={[s.cols.date, s.cols.weight]}>
              {rows.map((w) => (
                <Row key={w.id} cells={[formatDateOnly(w.measured_on), `${w.weight_kg} kg`]} />
              ))}
            </Table>
          )}
        </Section>

        <Section
          id="sheet-diet"
          title={s.sections.diet}
          query={diets}
          pick={(rows) => rows.filter((d) => !d.ended_on).slice(0, 1)}
          empty={s.empty.diet}
        >
          {(rows) => (
            <p className="py-2">
              {dietSummary(rows[0])}
              {` · ${formatDateOnly(rows[0].started_on)}`}
            </p>
          )}
        </Section>

        <Section
          id="sheet-visits"
          title={s.sections.visits}
          query={visits}
          pick={(rows) => rows.slice(0, 3)}
          empty={s.empty.visits}
        >
          {(rows) => (
            <Table head={[s.cols.date, s.cols.reason, s.cols.diagnosis, s.cols.clinicVet]}>
              {rows.map((v) => (
                <Row
                  key={v.id}
                  cells={[
                    formatDateOnly(v.visited_on),
                    v.reason,
                    joinParts([v.diagnosis, v.treatment], ' / '),
                    joinParts([v.clinic, v.vet_name], ' / '),
                  ]}
                />
              ))}
            </Table>
          )}
        </Section>
      </article>
    </div>
  )
}
