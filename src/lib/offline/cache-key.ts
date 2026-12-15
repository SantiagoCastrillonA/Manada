/** Signed URLs change `token` on every request; dropping it gives the image cache a stable key. */
export function stripSignedToken(url: string): string {
  const u = new URL(url)
  u.searchParams.delete('token')
  return u.toString()
}
