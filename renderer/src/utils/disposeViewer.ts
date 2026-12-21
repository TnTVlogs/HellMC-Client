/**
 * `SkinViewer.dispose()` de skinview3d 3.4.x acaba amb `this.fxaaPass.fsQuad.dispose()`, però three ≥ 0.18x va reanomenar
 * aquest camp a `_fsQuad`: la crida llença «Cannot read properties of undefined (reading 'dispose')» (només es veu amb el
 * paquet de producció). Es repon l'àlies perquè la neteja arribi fins al final i, per si de cas, no es propaga cap error.
 */
export function disposeViewer(viewer: { dispose(): void }): void {
  const pass = (viewer as unknown as { fxaaPass?: { fsQuad?: unknown, _fsQuad?: unknown } }).fxaaPass
  if (pass != null && pass.fsQuad == null && pass._fsQuad != null) pass.fsQuad = pass._fsQuad
  try { viewer.dispose() } catch (err) { console.warn('SkinViewer: dispose ha fallat', err) }
}
