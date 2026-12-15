import type { PetSpecies } from './api'
import { petStrings } from './strings'

const EMOJI: Record<PetSpecies, string> = {
  dog: '🐶',
  cat: '🐱',
  bird: '🐦',
  reptile: '🦎',
  rodent: '🐹',
  rabbit: '🐰',
  fish: '🐠',
  other: '🐾',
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

export const speciesEmoji = (s: PetSpecies) => EMOJI[s]

/** Free-text species when "other", otherwise the Spanish label. */
export function speciesLabel(s: PetSpecies, other?: string | null): string {
  return s === 'other' && other ? other : petStrings.species[s]
}
