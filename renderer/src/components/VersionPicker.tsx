import { useEffect, useMemo, useState } from 'preact/hooks'
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Check, RefreshCw, Search, X } from 'lucide-preact'
import { t } from '../i18n'
import { distro } from '../stores/distro'
import { effectiveSelection, selectServer, selectVersion } from '../stores/selection'
import { statuses, refreshStatus } from '../stores/versions'
import { IconButton } from './IconButton'
import { Tabs } from './Tabs'
import { Chip, ServerIcon } from './ui'
import { useFocusTrap } from './useFocusTrap'
import { sortByMc, versionSortDesc } from '../utils/mcversion'
import type { Distribution } from 'hellmc-distribution-types'

type DistroServer = Distribution['servers'][number]
type DistroVersion = Distribution['versions'][number]

// Selector de servidor/versió a pantalla completa (sota la barra de títol, que manté els botons de la finestra).
// Dues pestanyes: «Servidors» (cada servidor amb les seves versions) i «Versions» (totes, jugables soltes).
// Un clic tria i tanca; el joc es llança des d'Inici.

type Tab = 'servers' | 'versions'

function VersionState({ id }: { id: string }) {
  const s = statuses.value[id]
  if (s == null) return null
  if (!s.installed) return <Chip>{t('versions.notInstalled')}</Chip>
  if (s.needsUpdate) return <Chip tone="warn" icon={RefreshCw}>{t('versions.updateAvailable')}</Chip>
  return <Chip tone="ok" icon={Check}>{t('versions.installed')}</Chip>
}

function VersionRow({ version, recommended, selected, onPick }: { version: DistroVersion; recommended?: boolean; selected: boolean; onPick: () => void }) {
  return (
    <button type="button" class={`pick-row${selected ? ' selected' : ''}`} aria-pressed={selected} onClick={onPick}>
      <ServerIcon name={version.name} seed={version.id} url={version.icon} class="vicon" />
      <span class="pick-name">
        <b>{version.name}</b>
        <span class="pick-meta">
          <span class="muted xs">{version.minecraftVersion}</span>
          {recommended === true && <Chip tone="accent">{t('serverDetail.recommended')}</Chip>}
          <VersionState id={version.id} />
        </span>
      </span>
      <span class="pick-check" aria-hidden="true">{selected && <Check size={18} />}</span>
    </button>
  )
}

export function VersionPicker({ onClose }: { onClose: () => void }) {
  const d: Distribution | null = distro.value
  const selection = effectiveSelection.value
  const trapRef = useFocusTrap<HTMLDivElement>()
  const hasServers = (d?.servers.length ?? 0) > 0
  const hasStandalone = (d?.versions ?? []).some((v) => !(d?.servers ?? []).some((s) => s.versions.some((e) => e.id === v.id)))
  const [tab, setTab] = useState<Tab>(!hasServers ? 'versions' : selection.serverId == null && hasStandalone ? 'versions' : 'servers')
  const [query, setQuery] = useState('')

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const versionsKey = (d?.versions ?? []).map((v) => `${v.id}@${v.version}`).join('|')
  useEffect(() => { for (const v of d?.versions ?? []) void refreshStatus(v.id) }, [versionsKey])

  const q = query.trim().toLowerCase()
  const servers = useMemo(() => (d?.servers ?? []).filter((s: DistroServer) => {
    if (q === '') return true
    return s.name.toLowerCase().includes(q) || s.versions.some((e) => d?.versions.find((v) => v.id === e.id)?.name.toLowerCase().includes(q))
  }), [d, q])
  // «Versions»: només les individuals (cap servidor les inclou); les de servidor es trien a la pestanya «Servidors».
  const inAnyServer = new Set((d?.servers ?? []).flatMap((s) => s.versions.map((e) => e.id)))
  const standalone = (d?.versions ?? []).filter((v) => !inAnyServer.has(v.id))
  const versions = sortByMc(standalone.filter((v) => q === '' || v.name.toLowerCase().includes(q)))

  async function pick(serverId: string | null, versionId: string) {
    await selectServer(serverId)
    await selectVersion(versionId)
    onClose()
  }

  return (
    <div class="picker" role="dialog" aria-modal="true" aria-labelledby="picker-title" ref={trapRef} tabIndex={-1}>
      <div class="picker-bar">
        <h1 id="picker-title">{t('picker.title')}</h1>
        <span class="spacer" />
        <div class="search">
          <Search size={18} />
          <input class="field" placeholder={t('picker.search')} aria-label={t('picker.search')} value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)} />
        </div>
        <IconButton label={versionSortDesc.value ? t('versionsPage.sortNewest') : t('versionsPage.sortOldest')} onClick={() => { versionSortDesc.value = !versionSortDesc.value }}>
          {versionSortDesc.value ? <ArrowDownWideNarrow size={20} /> : <ArrowUpNarrowWide size={20} />}
        </IconButton>
        <IconButton label={t('picker.close')} onClick={onClose}><X size={20} /></IconButton>
      </div>
      <div class="picker-tabs">
        <Tabs items={[...(hasServers ? [{ id: 'servers', label: t('picker.tabServers') }] : []), ...(hasStandalone || !hasServers ? [{ id: 'versions', label: t('picker.tabVersions') }] : [])]} active={tab} onChange={(id) => setTab(id as Tab)} />
      </div>

      <div class="picker-body enter" key={tab}>
        {tab === 'servers' && (
          servers.length === 0 ? <p class="muted">{q === '' ? t('picker.noServers') : t('picker.noResults')}</p> : (
            <div class="picker-servers">
              {servers.map((server) => {
                const options = server.versions
                  .map((e) => ({ recommended: e.recommended === true, version: d?.versions.find((v) => v.id === e.id) }))
                  .filter((o): o is { recommended: boolean; version: DistroVersion } => o.version != null)
                  .sort((x, y) => sortByMc([x.version, y.version]).indexOf(x.version) - sortByMc([x.version, y.version]).indexOf(y.version))
                return (
                  <section key={server.id} class="card picker-server" aria-label={server.name}>
                    <div class="picker-server-title">
                      <ServerIcon name={server.name} seed={server.id} url={server.icon} />
                      <div><h2>{server.name}</h2>{server.description != null && server.description !== '' && <p class="muted small">{server.description}</p>}</div>
                    </div>
                    <div class="picker-list">
                      {options.map((o) => (
                        <VersionRow key={o.version.id} version={o.version} recommended={o.recommended}
                          selected={selection.serverId === server.id && selection.versionId === o.version.id}
                          onPick={() => void pick(server.id, o.version.id)} />
                      ))}
                    </div>
                  </section>
                )
              })}
            </div>
          )
        )}
        {tab === 'versions' && (
          versions.length === 0 ? <p class="muted">{t('picker.noResults')}</p> : (
            <div class="picker-cards">
              {versions.map((v) => {
                const selected = selection.serverId == null && selection.versionId === v.id
                return (
                  <button key={v.id} type="button" class={`card pick-card${selected ? ' selected' : ''}`} aria-pressed={selected} onClick={() => void pick(null, v.id)}>
                    <ServerIcon name={v.name} seed={v.id} url={v.icon} class="vicon" />
                    <b>{v.name}</b>
                    <span class="muted xs">Minecraft {v.minecraftVersion}</span>
                    <VersionState id={v.id} />
                    <span class="pick-check" aria-hidden="true">{selected && <Check size={18} />}</span>
                  </button>
                )
              })}
            </div>
          )
        )}
      </div>
    </div>
  )
}
