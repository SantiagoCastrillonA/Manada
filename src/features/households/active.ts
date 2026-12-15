const KEY = 'manada.activeHousehold'

/** Saved household if the user still belongs to it, otherwise the first one. */
export function pickActiveHousehold(ids: string[], saved: string | null): string | null {
  return saved && ids.includes(saved) ? saved : (ids[0] ?? null)
}

// localStorage can throw (private mode, disabled storage): fall back silently.
export function readSavedHousehold(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function saveHousehold(id: string): void {
  try {
    localStorage.setItem(KEY, id)
  } catch {
    // ignore: the choice just won't persist
  }
}
