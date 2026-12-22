import { Select } from '../../components/Select'
import { t } from '../../i18n'
import { Card } from '../../components/Card'
import { Toggle } from '../../components/Toggle'
import { Hint } from '../../components/Hint'
import {
  theme, setTheme, type Theme,
  perfMode, setPerfMode, type PerformanceMode,
  uiScale, setUiScale,
  sidebarCollapsed, setSidebarCollapsed,
  language, setLanguage, type Language,
  devMode, setDevMode, devModeRevealed,
  discordPresence, setDiscordPresence,
  relay, setRelay,
  renewToken, setRenewToken,
  hardwareAcceleration, setHardwareAcceleration,
  onGameStart, setOnGameStart, type OnGameStart
} from '../../stores/ui'
import { legal, setErrorReports, setTelemetry } from '../../stores/legal'

const UI_SCALES = [85, 100, 115, 130]
const LANGUAGES: Language[] = ['ca', 'es', 'en']
const LANGUAGE_LABELS: Record<Language, string> = { en: 'English', es: 'Español', ca: 'Català' }

/**
 * 07 §6 «Launcher»: idioma/tema/mida/mode rendiment/barra lateral compacta/mode desenvolupador.
 * Tot persisteix (store `ui`). `devMode` és «ocult per defecte»: només apareix si ja està activat o
 * s'ha desbloquejat aquesta sessió (clicar la versió a Sobre).
 */
export function LauncherSection() {
  const themes: [Theme, string][] = [
    ['system', t('settings.launcher.themeSystem')], ['dark', t('settings.launcher.themeDark')], ['light', t('settings.launcher.themeLight')]
  ]
  const perfs: [PerformanceMode, string][] = [
    ['auto', t('settings.launcher.performanceAuto')], ['on', t('settings.launcher.performanceOn')], ['off', t('settings.launcher.performanceOff')]
  ]

  const onGameStartOptions: [OnGameStart, string][] = [
    ['keep', t('settings.launcher.onGameStartKeep')], ['minimize', t('settings.launcher.onGameStartMinimize')], ['close', t('settings.launcher.onGameStartClose')]
  ]

  return (
    <section class="spanel">
      <h2>{t('settings.nav.launcher')}</h2>
      <h3 class="set-group">{t('launcherGroups.appearance')}</h3>
      <Card>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.language')}</b><Hint text={t('ui.descLanguage')} /></div>
          <Select size="sm" ariaLabel={t('settings.launcher.language')} value={language.value} onChange={(v) => setLanguage(v as Language)}
            options={LANGUAGES.map((l) => ({ value: l, label: LANGUAGE_LABELS[l] }))} />
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.theme')}</b><Hint text={t('ui.descTheme')} /></div>
          <div class="seg" data-role="theme">
            {themes.map(([v, label]) => <button key={v} type="button" aria-pressed={theme.value === v} onClick={() => setTheme(v)}>{label}</button>)}
          </div>
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.uiScale')}</b><Hint text={t('ui.descScale')} /></div>
          <div class="seg">
            {UI_SCALES.map((v) => <button key={v} type="button" aria-pressed={uiScale.value === v} onClick={() => setUiScale(v)}>{v}%</button>)}
          </div>
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.sidebarCollapsed')}</b><Hint text={t('ui.descSidebar')} /></div>
          <Toggle checked={sidebarCollapsed.value} onChange={setSidebarCollapsed} label={t('settings.launcher.sidebarCollapsed')} />
        </div>
      </Card>
      <h3 class="set-group">{t('launcherGroups.performance')}</h3>
      <Card>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.performance')}</b><Hint text={t('ui.descPerformance')} /></div>
          <div class="seg">
            {perfs.map(([v, label]) => <button key={v} type="button" aria-pressed={perfMode.value === v} onClick={() => setPerfMode(v)}>{label}</button>)}
          </div>
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.hardwareAcceleration')}</b><Hint text={t('settings.launcher.hardwareAccelerationHelp')} /></div>
          <Toggle checked={hardwareAcceleration.value} onChange={setHardwareAcceleration} label={t('settings.launcher.hardwareAcceleration')} />
        </div>
      </Card>
      <h3 class="set-group">{t('launcherGroups.behavior')}</h3>
      <Card>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.onGameStart')}</b><Hint text={t('settings.launcher.onGameStartHelp')} /></div>
          <div class="seg">
            {onGameStartOptions.map(([v, label]) => <button key={v} type="button" aria-pressed={onGameStart.value === v} onClick={() => setOnGameStart(v)}>{label}</button>)}
          </div>
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.discordPresence')}</b><Hint text={t('settings.launcher.discordPresenceHelp')} /></div>
          <Toggle checked={discordPresence.value} onChange={setDiscordPresence} label={t('settings.launcher.discordPresence')} />
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.relay')}</b><Hint text={t('settings.launcher.relayHelp')} /></div>
          <Toggle checked={relay.value} onChange={setRelay} label={t('settings.launcher.relay')} />
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.renewToken')}</b><Hint text={t('settings.launcher.renewTokenHelp')} /></div>
          <Toggle checked={renewToken.value} onChange={setRenewToken} label={t('settings.launcher.renewToken')} />
        </div>
      </Card>
      <h3 class="set-group">{t('launcherGroups.privacy')}</h3>
      <Card>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.telemetry')}</b><Hint text={t('settings.launcher.telemetryHelp')} /></div>
          <Toggle checked={legal.value?.telemetryOptIn === true} onChange={(v) => void setTelemetry(v)} label={t('settings.launcher.telemetry')} />
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.launcher.errorReports')}</b><Hint text={t('settings.launcher.errorReportsHelp')} /></div>
          <Toggle checked={legal.value?.errorReportOptIn === true} onChange={(v) => void setErrorReports(v)} label={t('settings.launcher.errorReports')} />
        </div>
      </Card>
      {(devMode.value || devModeRevealed.value) && (
        <>
          <h3 class="set-group">{t('launcherGroups.advanced')}</h3>
          <Card>
          <div class="set-row">
            <div class="l"><b>{t('settings.launcher.devMode')}</b></div>
            <Toggle checked={devMode.value} onChange={setDevMode} label={t('settings.launcher.devMode')} />
          </div>
          </Card>
        </>
      )}
    </section>
  )
}
