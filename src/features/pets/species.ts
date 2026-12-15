import { Bird, Cat, Dog, Fish, PawPrint, Rabbit, Rat, Turtle, type LucideIcon } from 'lucide-react'
import type { PetSpecies } from './api'
import { petStrings } from './strings'

export const speciesIcons: Record<PetSpecies, LucideIcon> = {
  dog: Dog,
  cat: Cat,
  bird: Bird,
  reptile: Turtle,
  rodent: Rat,
  rabbit: Rabbit,
  fish: Fish,
  other: PawPrint,
}

export const SPECIES = [
  'dog',
  'cat',
  'bird',
  'reptile',
  'rodent',
  'rabbit',
  'fish',
  'other',
] as const satisfies readonly PetSpecies[]

/** Free-text species when "other", otherwise the Spanish label. */
export function speciesLabel(s: PetSpecies, other?: string | null): string {
  return s === 'other' && other ? other : petStrings.species[s]
}
