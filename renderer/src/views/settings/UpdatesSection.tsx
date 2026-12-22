import { useEffect, useState } from 'preact/hooks'
import { Info } from 'lucide-preact'
import { t } from '../../i18n'
import { Button } from '../../components/Button'
import { Toggle } from '../../components/Toggle'
import { Hint } from '../../components/Hint'
import { Card } from '../../components/Card'
import { Banner, Progress } from '../../components/ui'
import { hellmc } from '../../api'

const RELEASES_URL = 'https://github.com/TnTVlogs/HellMC-Client/releases/latest'
const IS_MAC = hellmc.system.platform === 'darwin'

type Status = 'idle' | 'checking' | 'upToDate' | 'available' | 'downloading' | 'ready' | 'error'

/**
 * 07 §6 «Actualitzacions»: el procés principal comprova a l'arrencada (si hi ha versió nova, la baixa i la
 * instal·la directament, amb pantalla completa) i cada hora (aquestes només mostren el botó d'actualitzar,
 * que també surt a la barra de títol). Mai s'instal·la en tancar: un tancament i una obertura ràpids
 * la cancel·laven. Aquí hi ha «Comprova ara», l'estat en viu i «Instal·la i reinicia» quan és baixada.
 */
export function UpdatesSection() {
  const [status, setStatus] = useState<Status>('idle')
  const [percent, setPercent] = useState(0)
  const [version, setVersion] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [prerelease, setPrerelease] = useState(false)

  useEffect(() => {
    const unsubscribe = hellmc.updater.onEvent((event) => {
      switch (event.type) {
        case 'checking-for-update': setStatus('checking'); break
        case 'update-not-available': setStatus('upToDate'); break
        case 'update-available': setStatus('available'); setVersion(event.info?.version ?? null); break
        case 'download-progress': setStatus('downloading'); setPercent(Math.round(event.info?.percent ?? 0)); break
        case 'update-downloaded': setStatus('ready'); break
        case 'error': setStatus('error'); setErrorMessage(event.info?.message ?? null); break
      }
    })
    void hellmc.updater.getPrerelease().then(setPrerelease)
    void hellmc.updater.check()
    return unsubscribe
  }, [])

  const statusLine = (() => {
    switch (status) {
      case 'checking': return t('settings.updates.checking')
      case 'upToDate': return t('settings.updates.upToDate')
      case 'available': return IS_MAC ? t('settings.updates.manualMac', { version: version ?? '' }) : t('settings.updates.available', { version: version ?? '' })
      case 'downloading': return t('settings.updates.downloading', { percent })
      case 'ready': return `${t('settings.updates.ready')} ${t('settings.updates.readyHint')}`
      case 'error': return t('settings.updates.error', { message: errorMessage ?? '' })
      default: return null
    }
  })()

  return (
    <section class="spanel">
      <h2>{t('settings.updates.title')}</h2>
      {statusLine != null && (
        status === 'error'
          ? <Banner tone="warn">{statusLine}</Banner>
          : <Banner tone="info" icon={Info}>{statusLine}</Banner>
      )}
      {IS_MAC && status === 'available' && <div><Button variant="primary" size="sm" onClick={() => void hellmc.system.openExternal(RELEASES_URL)}>{t('settings.updates.download')}</Button></div>}
      {status === 'ready' && !IS_MAC && <div><Button variant="primary" size="sm" onClick={() => void hellmc.updater.install()}>{t('updater.restart')}</Button></div>}
      {status === 'downloading' && <Progress value={percent} />}
      {status === 'checking' && <Progress value={null} />}
      <Card>
        <div class="set-row">
          <div class="l"><b>{t('settings.updates.currentVersion')}</b><span class="num">{hellmc.system.appVersion}</span></div>
          <Button size="sm" disabled={status === 'checking'} onClick={() => void hellmc.updater.check()}>{t('settings.updates.checkNow')}</Button>
        </div>
        <div class="set-row">
          <div class="l"><b>{t('settings.updates.channel')}</b><Hint text={t('settings.updates.channelHelp')} /></div>
          <Toggle checked={prerelease} label={t('settings.updates.channel')}
            onChange={(v) => void hellmc.updater.setPrerelease(v).then((effective) => { setPrerelease(effective); void hellmc.updater.check() })} />
        </div>
      </Card>
    </section>
  )
}
