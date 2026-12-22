import { useEffect, useState } from 'preact/hooks'
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Check, Download, Play, RefreshCw, Search, Settings2 } from 'lucide-preact'
import { t } from '../i18n'
import { Button } from '../components/Button'
import { IconButton } from '../components/IconButton'
import { Chip, Progress, ServerIcon } from '../components/ui'
import { navigate } from '../router'
import { distro, distroLoading } from '../stores/distro'
import { selectServer, selectVersion } from '../stores/selection'
import { launch, isVersionInUse } from '../stores/launch'
import { statuses, refreshStatus, install, progress, busy } from '../stores/versions'
import { formatBytes } from '../utils/format'
import { sortByMc, versionSortDesc } from '../utils/mcversion'

// 07 §4.1: taula de versions (targetes apilades en compacte, 08 §6.3), cerca, filtre i accions per
// fila. Estructura i classes del prototip.

type Filter = 'all' | 'installed' | 'updates'

export function Versions() {
  const d = distro.value
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  // F3/F4: només quan canvia el conjunt de versions (no a cada refresc de la distribució).
  const versionsKey = (d?.versions ?? []).map((v) => `${v.id}@${v.version}`).join('|')
  useEffect(() => {
    for (const version of d?.versions ?? []) void refreshStatus(version.id)
  }, [versionsKey])

  const rows = (d?.versions ?? [])
    .filter((v) => v.name.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((v) => {
      const s = statuses.value[v.id]
      if (filter === 'installed') return s?.installed === true
      if (filter === 'updates') return s?.needsUpdate === true
      return true
    })

  const updatable = (d?.versions ?? []).filter((v) => statuses.value[v.id]?.needsUpdate === true)

  // Versions individuals (cap servidor les inclou) i, a part, les de cada servidor; sempre per versió de Minecraft.
  const inAnyServer = new Set((d?.servers ?? []).flatMap((s) => s.versions.map((e) => e.id)))
  const groups: { key: string; title: string; serverId: string | null; versions: typeof rows }[] = [
    { key: '-', title: t('versionsPage.standalone'), serverId: null, versions: sortByMc(rows.filter((v) => !inAnyServer.has(v.id))) },
    ...(d?.servers ?? []).map((s) => ({
      key: s.id, title: s.name, serverId: s.id as string | null,
      versions: sortByMc(rows.filter((v) => s.versions.some((e) => e.id === v.id)))
    }))
  ].filter((g) => g.versions.length > 0)

  function renderCard(version: (typeof rows)[number], serverId: string | null) {
    const status = statuses.value[version.id]
    const isBusy = busy.value[version.id] === true
    const inUse = isVersionInUse(version.id)
    const pct = progress.value[version.id]?.percent
    return (
      <article key={`${serverId ?? '-'}:${version.id}`} class="card vcard">
        <div class="vcard-top">
          <ServerIcon name={version.name} seed={version.id} url={version.icon} class="vicon" />
          <div class="vcard-title">
            <b>{version.name}</b>
            <span class="muted xs">Minecraft {version.minecraftVersion}{status?.installed ? ` · ${formatBytes(status.sizeBytes)}` : ''}</span>
          </div>
          <IconButton label={t('ui.details')} onClick={() => navigate(`/versions/${version.id}`)}><Settings2 size={18} /></IconButton>
        </div>
                      <div class="vcard-foot">
          <div class="st">
            {isBusy ? (
              <>
                <Chip tone="info" icon={Download}>{t('ui.working')}{pct != null && pct > 0 ? ` ${Math.round(pct)}%` : ''}</Chip>
                <Progress value={pct != null && pct > 0 ? pct : null} />
              </>
            ) : status == null ? <Chip>…</Chip>
              : status.installed
                ? status.needsUpdate ? <Chip tone="warn" icon={RefreshCw}>{t('versions.updateAvailable')}</Chip> : <Chip tone="ok" icon={Check}>{t('versions.installed')}</Chip>
                : <Chip>{t('versions.notInstalled')}</Chip>}
          </div>
          {!isBusy && status != null && (
            status.installed && !status.needsUpdate
              ? <Button size="sm" variant="primary" onClick={() => void play(version.id, serverId)}><Play size={16} fill="currentColor" /> {t('home.play')}</Button>
              : !inUse
                ? <Button size="sm" variant={status.installed ? 'secondary' : 'primary'} onClick={() => void install(version.id)}>
                    {status.installed ? <><RefreshCw size={16} /> {t('ui.update')}</> : <><Download size={16} /> {t('versions.install')}</>}
                  </Button>
                : null
          )}
        </div>
      </article>
    )
  }

  async function play(versionId: string, serverId: string | null) {
    await selectServer(serverId)
    await selectVersion(versionId)
    navigate('/home')
    await launch({ serverId, versionId })
  }

  return (
    <>
      <div class="page-head">
        <div class="grow"><h1>{t('nav.versions')}</h1></div>
        <div class="search">
          <Search size={18} />
          <input class="field" placeholder={t('ui.searchVersion')} aria-label={t('ui.search')} value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)} />
        </div>
      </div>

      <div class="filters" role="group" aria-label={t('ui.filter')}>
        <button type="button" class="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>{t('ui.allF')}</button>
        <button type="button" class="chip" aria-pressed={filter === 'installed'} onClick={() => setFilter('installed')}>{t('ui.installedF')}</button>
        <button type="button" class="chip" aria-pressed={filter === 'updates'} onClick={() => setFilter('updates')}>{t('ui.withUpdate')}</button>
        <span style={{ flex: 1 }} />
        <IconButton label={versionSortDesc.value ? t('versionsPage.sortNewest') : t('versionsPage.sortOldest')} onClick={() => { versionSortDesc.value = !versionSortDesc.value }}>
          {versionSortDesc.value ? <ArrowDownWideNarrow size={18} /> : <ArrowUpNarrowWide size={18} />}
        </IconButton>
        <Button size="sm" disabled={updatable.length === 0} onClick={() => updatable.filter((v) => !isVersionInUse(v.id)).forEach((v) => void install(v.id))}>
          <RefreshCw size={16} /> {t('ui.updateAll')}
        </Button>
      </div>

      {distroLoading.value && <p class="muted">{t('home.loadingDistro')}</p>}
      {d != null && d.versions.length === 0 && !distroLoading.value && <p class="muted">{t('versions.empty')}</p>}

      {groups.map((g) => (
        <section key={g.key} class="vgroup" aria-label={g.title}>
          <h2 class="vgroup-title">{g.title}</h2>
          <div class="vgrid">{g.versions.map((version) => renderCard(version, g.serverId))}</div>
        </section>
      ))}
    </>
  )
}
