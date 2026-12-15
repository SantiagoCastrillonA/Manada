import type { PetSpecies } from '@/features/pets/api'

const BY_SPECIES: Partial<Record<PetSpecies, string[]>> = {
  dog: [
    'Rabia',
    'Parvovirus',
    'Moquillo',
    'Hepatitis/Adenovirus',
    'Leptospirosis',
    'Parainfluenza',
    'Bordetella/Tos de las perreras',
    'Coronavirus',
    'Polivalente/Séxtuple',
  ],
  cat: [
    'Triple felina',
    'Leucemia felina',
    'Rabia',
    'Panleucopenia',
    'Calicivirus',
    'Rinotraqueítis',
  ],
  rabbit: ['Mixomatosis', 'Enfermedad hemorrágica viral'],
  bird: ['Newcastle', 'Viruela aviar'],
}

/** Vaccine name suggestions for a species (free text is still allowed). */
export const vaccineSuggestions = (species: PetSpecies): string[] => BY_SPECIES[species] ?? []
