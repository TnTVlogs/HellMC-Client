import { Download, RefreshCw } from 'lucide-preact'
import { t } from '../i18n'
import { hellmc } from '../api'
import { Button } from './Button'
import { BrandFlame } from './BrandFlame'
import { Progress } from './ui'
import { deferAutoUpdate, updateAuto, updatePercent, updateStatus, updateVersion } from '../stores/updater'

const RELEASES_URL = 'https://github.com/TnTVlogs/HellMC-Client/releases/latest'
const IS_MAC = hellmc.system.platform === 'darwin'

/** Hi ha una actualització trobada, baixant-se o llesta (i no és la pantalla completa d'arrencada). */
export const updatePending = () => ['available', 'downloading', 'ready'].includes(updateStatus.value)

/** Pantalla completa durant l'actualització d'arrencada: baixa i, quan acaba, el client s'instal·la i es reinicia sol. «Ometre» la deixa al botó. */
export function UpdatingScreen() {
  const ready = updateStatus.value === 'ready'
  const version = updateVersion.value ?? ''
  return (
    <div class="app-shell" style={{ gridTemplateRows: 'minmax(0, 1fr)' }}>
      <div class="center-drag" />
      <main class="center-screen" aria-live="polite" style={{ gap: 'var(--space-4)', justifyItems: 'center', alignContent: 'center' }}>
        <div class="welcome" style={{ padding: 0 }}><div class="logo"><BrandFlame size={40} /></div></div>
        <h1>{t('updater.updating')}</h1>
        <p class="muted">{ready ? t('updater.installing', { version }) : t('updater.downloading', { version, percent: updatePercent.value })}</p>
        <div class="update-bar"><Progress value={ready || updatePercent.value <= 0 ? null : updatePercent.value} /></div>
        <Button variant="ghost" size="sm" onClick={() => void deferAutoUpdate()}>{t('updater.skip')}</Button>
      </main>
    </div>
  )
}

/** Botó de la barra de títol: només si hi ha una versió nova. Llesta → instal·la i reinicia; baixant-se → mostra el progrés; macOS → descàrrega manual. */
export function UpdateButton() {
  if (!updatePending() || updateAuto.value) return null
  const status = updateStatus.value
  const version = updateVersion.value ?? ''
  if (IS_MAC) {
    return <Button size="sm" variant="primary" class="update-btn" onClick={() => void hellmc.system.openExternal(RELEASES_URL)}><Download size={14} /> {t('updater.buttonMac', { version })}</Button>
  }
  if (status === 'ready') {
    return <Button size="sm" variant="primary" class="update-btn" onClick={() => void hellmc.updater.install()}><RefreshCw size={14} /> {t('updater.button', { version })}</Button>
  }
  return <Button size="sm" class="update-btn" disabled><Download size={14} /> {t('updater.buttonDownloading', { percent: updatePercent.value })}</Button>
}
