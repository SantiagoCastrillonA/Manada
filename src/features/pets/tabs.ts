import type { ComponentType } from 'react'
import { DewormingsTab } from '@/features/dewormings/pages/DewormingsTab'
import { DietsTab } from '@/features/diets/pages/DietsTab'
import { DocumentsTab } from '@/features/documents/pages/DocumentsTab'
import { MedicationsTab } from '@/features/medications/pages/MedicationsTab'
import { VaccinationsTab } from '@/features/vaccinations/pages/VaccinationsTab'
import { VetVisitsTab } from '@/features/vet-visits/pages/VetVisitsTab'
import { WeightsTab } from '@/features/weights/pages/WeightsTab'
import { petStrings as t } from './strings'
import type { TabProps } from './types'

/** Summary is the default tab (no slug) and is rendered by PetDetailPage itself. */
export const SUMMARY_LABEL = t.tabs.summary

/** URL slug -> tab. The detail page mounts `Component` for the active slug. */
export const TABS: { slug: string; label: string; Component: ComponentType<TabProps> }[] = [
  { slug: 'vacunas', label: t.tabs.vaccinations, Component: VaccinationsTab },
  { slug: 'desparasitacion', label: t.tabs.dewormings, Component: DewormingsTab },
  { slug: 'medicamentos', label: t.tabs.medications, Component: MedicationsTab },
  { slug: 'comida', label: t.tabs.diets, Component: DietsTab },
  { slug: 'peso', label: t.tabs.weights, Component: WeightsTab },
  { slug: 'visitas', label: t.tabs['vet-visits'], Component: VetVisitsTab },
  { slug: 'documentos', label: t.tabs.documents, Component: DocumentsTab },
]
