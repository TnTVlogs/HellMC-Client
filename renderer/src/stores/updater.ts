import { signal } from '@preact/signals'
import { hellmc, type UpdaterState } from '../api'

// Estat de les actualitzacions del client (procés principal: `src-node/main/updater.js`). Es llegeix en arrencar (els esdeveniments
// anteriors a carregar la interfície es perdrien) i es manté amb els esdeveniments.

export const updateStatus = signal<UpdaterState['status']>('idle')
export const updateVersion = signal<string | null>(null)
export const updatePercent = signal(0)
/** Actualització d'arrencada: s'instal·la sola (pantalla completa) fins que es pressiona «Ometre». */
export const updateAuto = signal(false)

function apply(state: UpdaterState): void {
  updateStatus.value = state.status
  updateVersion.value = state.version
  updatePercent.value = state.percent
  updateAuto.value = state.auto
}

export function initUpdater(): void {
  hellmc.updater.onEvent((event) => {
    switch (event.type) {
      case 'checking-for-update': updateStatus.value = 'checking'; break
      case 'update-not-available': updateStatus.value = 'upToDate'; break
      case 'update-available': updateStatus.value = 'available'; updateVersion.value = event.info?.version ?? updateVersion.value; break
      case 'download-progress': updateStatus.value = 'downloading'; updatePercent.value = Math.round(event.info?.percent ?? 0); break
      case 'update-downloaded': updateStatus.value = 'ready'; updatePercent.value = 100; break
      case 'error': updateStatus.value = 'error'; break
    }
    if (event.auto != null) updateAuto.value = event.auto
  })
  void hellmc.updater.getState().then(apply).catch(() => { /* sense actualitzador (dev): res a mostrar */ })
}

export async function deferAutoUpdate(): Promise<void> {
  updateAuto.value = false
  await hellmc.updater.defer()
}
