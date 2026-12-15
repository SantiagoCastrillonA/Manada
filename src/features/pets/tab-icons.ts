import {
  Bone,
  Bug,
  FileText,
  LayoutDashboard,
  Pill,
  Scale,
  Stethoscope,
  Syringe,
} from 'lucide-react'

/** One icon per pet-detail tab (also used by each module's empty state). */
export const tabIcons = {
  summary: LayoutDashboard,
  vaccinations: Syringe,
  dewormings: Bug,
  medications: Pill,
  diets: Bone,
  weights: Scale,
  visits: Stethoscope,
  documents: FileText,
}
