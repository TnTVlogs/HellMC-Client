'use strict'

// `window.hellmc` (06 §5): únic pont entre el renderer (Vite+Preact) i el procés principal
// (`index.js`, handlers `hellmc:*`). Cada mètode és IPC real; el renderer mai té accés a Node.

const { contextBridge, ipcRenderer } = require('electron')
// 2.5: mateixos opcodes que l'app antiga per a la finestra d'OAuth de Microsoft
// (`index.js` `MSFT_OPCODE.OPEN_LOGIN`/`REPLY_LOGIN`, mai tocada) — reutilitzats tal qual, no
// duplicats, perquè el main process ja sap parlar aquest protocol.
// S4: el preload és **sandboxed** (només pot fer `require('electron')`), per això les constants s'inlinen aquí.
// Mantenir sincronitzades amb `app/assets/js/ipcconstants.js` (ho comprova `test/preload-constants.test.js`).
const MSFT_OPCODE = {
    OPEN_LOGIN: 'MSFT_AUTH_OPEN_LOGIN',
    OPEN_LOGOUT: 'MSFT_AUTH_OPEN_LOGOUT',
    REPLY_LOGIN: 'MSFT_AUTH_REPLY_LOGIN',
    REPLY_LOGOUT: 'MSFT_AUTH_REPLY_LOGOUT'
}
const MSFT_REPLY_TYPE = { SUCCESS: 'MSFT_AUTH_REPLY_SUCCESS', ERROR: 'MSFT_AUTH_REPLY_ERROR' }
const MSFT_ERROR = { ALREADY_OPEN: 'MSFT_AUTH_ERR_ALREADY_OPEN', NOT_FINISHED: 'MSFT_AUTH_ERR_NOT_FINISHED' }

function makeEmitter() {
    const listeners = new Set()
    return {
        emit: (...args) => listeners.forEach((cb) => cb(...args)),
        subscribe: (cb) => {
            listeners.add(cb)
            return () => listeners.delete(cb)
        }
    }
}

const distroChangeEmitter = makeEmitter()
const launchProgressEmitter = makeEmitter()
const versionsProgressEmitter = makeEmitter()
const javaDownloadProgressEmitter = makeEmitter()
const maximizeChangeEmitter = makeEmitter()
const updaterEventEmitter = makeEmitter()
const instancesChangeEmitter = makeEmitter()
const socialStateEmitter = makeEmitter()
const socialEventEmitter = makeEmitter()

ipcRenderer.on('hellmc:window-maximize-changed', (_event, maximized) => {
    maximizeChangeEmitter.emit(maximized)
})
ipcRenderer.on('hellmc:launch-progress', (_event, progress) => {
    launchProgressEmitter.emit(progress)
})
ipcRenderer.on('hellmc:versions-progress', (_event, versionId, progress) => {
    versionsProgressEmitter.emit(versionId, progress)
})
ipcRenderer.on('hellmc:java-download-progress', (_event, versionId, progress) => {
    javaDownloadProgressEmitter.emit(versionId, progress)
})
ipcRenderer.on('hellmc:instances-changed', (_event, instances) => {
    instancesChangeEmitter.emit(instances)
})
ipcRenderer.on('hellmc:social-state', (_event, state) => {
    socialStateEmitter.emit(state)
})
ipcRenderer.on('hellmc:social-event', (_event, event) => {
    socialEventEmitter.emit(event)
})
ipcRenderer.on('hellmc:updater-event', (_event, updaterEvent) => {
    updaterEventEmitter.emit(updaterEvent)
})

/** @type {import('../renderer/src/api').HellMCApi} */
const hellmcApi = {
    distro: {
        get: () => ipcRenderer.invoke('hellmc:distro-get'),
        refresh: () => ipcRenderer.invoke('hellmc:distro-refresh'),
        onChange: (cb) => distroChangeEmitter.subscribe(cb)
    },
    selection: {
        get: () => ipcRenderer.invoke('hellmc:selection-get'),
        setVersion: (versionId) => ipcRenderer.invoke('hellmc:selection-set-version', versionId),
        setServer: (serverId) => ipcRenderer.invoke('hellmc:selection-set-server', serverId),
        getLastVersionForServer: (serverId) => ipcRenderer.invoke('hellmc:selection-get-last-version-for-server', serverId),
        setLastVersionForServer: (serverId, versionId) => ipcRenderer.invoke('hellmc:selection-set-last-version-for-server', serverId, versionId)
    },
    config: {
        // 2.5: `get`/`set` (tema/idioma/rendiment/mida/devMode, store `ui`) ja persisteixen de
        // veritat a `config.json` (abans mock, es perdien a cada reinici).
        get: () => ipcRenderer.invoke('hellmc:config-get'),
        set: (patch) => ipcRenderer.invoke('hellmc:config-set', patch),
        getVersion: (versionId) => ipcRenderer.invoke('hellmc:config-get-version', versionId),
        setVersion: (versionId, patch) => ipcRenderer.invoke('hellmc:config-set-version', versionId, patch)
    },
    game: {
        get: () => ipcRenderer.invoke('hellmc:game-settings-get'),
        set: (patch) => ipcRenderer.invoke('hellmc:game-settings-set', patch),
        pickDataDirectory: () => ipcRenderer.invoke('hellmc:game-data-directory-pick'),
        relaunch: () => ipcRenderer.invoke('hellmc:app-relaunch')
    },
    auth: {
        accounts: () => ipcRenderer.invoke('hellmc:auth-accounts'),
        select: (uuid) => ipcRenderer.invoke('hellmc:auth-select', uuid),
        // 2.5: finestra d'OAuth real (mateix protocol `MSFT_OPCODE` que l'app antiga, `index.js`
        // mai tocat per això) — `.once` perquè una resposta d'una finestra ja tancada no
        // resolgui una crida posterior per error (cada `addMicrosoft()` obre la seva pròpia
        // escolta, consistent amb que el main només permet una finestra d'OAuth oberta alhora).
        addMicrosoft: () => new Promise((resolve, reject) => {
            ipcRenderer.once(MSFT_OPCODE.REPLY_LOGIN, (_event, type, data) => {
                if (type === MSFT_REPLY_TYPE.ERROR) {
                    reject(new Error(data === MSFT_ERROR.NOT_FINISHED ? 'cancelled' : 'microsoft-login-failed'))
                    return
                }
                if (Object.prototype.hasOwnProperty.call(data, 'error')) {
                    reject(new Error(data.error_description || data.error))
                    return
                }
                ipcRenderer.invoke('hellmc:auth-add-microsoft', data.code).then(resolve, reject)
            })
            ipcRenderer.send(MSFT_OPCODE.OPEN_LOGIN, null, null)
        }),
        addOffline: (username) => ipcRenderer.invoke('hellmc:auth-add-offline', username),
        remove: (uuid) => ipcRenderer.invoke('hellmc:auth-remove', uuid),
        validate: () => ipcRenderer.invoke('hellmc:auth-validate')
    },
    skins: {
        library: () => ipcRenderer.invoke('hellmc:skins-library'),
        profile: (mode) => ipcRenderer.invoke('hellmc:skins-profile', mode === 'force' || mode === 'cache' ? mode : undefined),
        avatar: (uuid) => ipcRenderer.invoke('hellmc:skins-avatar', uuid),
        addFile: () => ipcRenderer.invoke('hellmc:skins-add-file'),
        importByName: (name) => ipcRenderer.invoke('hellmc:skins-import-name', name),
        importCurrent: () => ipcRenderer.invoke('hellmc:skins-import-current'),
        remove: (id) => ipcRenderer.invoke('hellmc:skins-remove', id),
        rename: (id, name) => ipcRenderer.invoke('hellmc:skins-rename', id, name),
        setVariant: (id, variant) => ipcRenderer.invoke('hellmc:skins-set-variant', id, variant),
        apply: (id) => ipcRenderer.invoke('hellmc:skins-apply', id),
        clearLocal: () => ipcRenderer.invoke('hellmc:skins-clear-local'),
        setCape: (capeId) => ipcRenderer.invoke('hellmc:skins-set-cape', capeId)
    },
    social: {
        state: () => ipcRenderer.invoke('hellmc:social-state'),
        enable: (value) => ipcRenderer.invoke('hellmc:social-enable', value),
        probe: () => ipcRenderer.invoke('hellmc:social-probe'),
        act: (op, payload) => ipcRenderer.invoke('hellmc:social-act', op, payload),
        onState: (cb) => socialStateEmitter.subscribe(cb),
        onEvent: (cb) => socialEventEmitter.subscribe(cb)
    },
    wardrobe: {
        state: () => ipcRenderer.invoke('hellmc:wardrobe-state'),
        sync: () => ipcRenderer.invoke('hellmc:wardrobe-sync'),
        readPreview: (id) => ipcRenderer.invoke('hellmc:wardrobe-read-preview', id),
        savePreview: (id, dataUrl) => ipcRenderer.invoke('hellmc:wardrobe-save-preview', id, dataUrl),
        setSettings: (patch) => ipcRenderer.invoke('hellmc:wardrobe-set-settings', patch),
        readItem: (id) => ipcRenderer.invoke('hellmc:wardrobe-read-item', id),
        setCosmetic: (slot, id) => ipcRenderer.invoke('hellmc:wardrobe-set-cosmetic', slot, id),
        setEmote: (index, id) => ipcRenderer.invoke('hellmc:wardrobe-set-emote', index, id),
        remove: (id) => ipcRenderer.invoke('hellmc:wardrobe-remove', id)
    },
    launch: {
        start: (target) => ipcRenderer.invoke('hellmc:launch-start', target),
        cancel: (target) => ipcRenderer.invoke('hellmc:launch-cancel', target),
        onProgress: (cb) => launchProgressEmitter.subscribe(cb)
    },
    instances: {
        list: () => ipcRenderer.invoke('hellmc:instances-list'),
        kill: (id) => ipcRenderer.invoke('hellmc:instances-kill', id),
        onChange: (cb) => instancesChangeEmitter.subscribe(cb)
    },
    versions: {
        status: (versionId) => ipcRenderer.invoke('hellmc:versions-status', versionId),
        install: (versionId) => ipcRenderer.invoke('hellmc:versions-install', versionId),
        verify: (versionId) => ipcRenderer.invoke('hellmc:versions-verify', versionId),
        uninstall: (versionId) => ipcRenderer.invoke('hellmc:versions-uninstall', versionId),
        onProgress: (cb) => versionsProgressEmitter.subscribe(cb)
    },
    java: {
        detect: (versionId) => ipcRenderer.invoke('hellmc:java-detect', versionId),
        pick: () => ipcRenderer.invoke('hellmc:java-pick'),
        download: (versionId) => ipcRenderer.invoke('hellmc:java-download', versionId),
        onDownloadProgress: (cb) => javaDownloadProgressEmitter.subscribe(cb),
        listInstallations: () => ipcRenderer.invoke('hellmc:java-list-installations'),
        getGlobalExecutable: () => ipcRenderer.invoke('hellmc:java-global-get'),
        setGlobalExecutable: (executable) => ipcRenderer.invoke('hellmc:java-global-set', executable)
    },
    dataSharing: {
        getPreference: (versionId) => ipcRenderer.invoke('hellmc:datasharing-get-preference', versionId),
        setPreference: (versionId, shared) => ipcRenderer.invoke('hellmc:datasharing-set-preference', versionId, shared),
        getRoot: () => ipcRenderer.invoke('hellmc:datasharing-get-root'),
        setRoot: (mode) => ipcRenderer.invoke('hellmc:datasharing-set-root', mode)
    },
    mods: {
        list: (versionId) => ipcRenderer.invoke('hellmc:mods-list', versionId),
        getState: (versionId) => ipcRenderer.invoke('hellmc:mods-get-state', versionId),
        setState: (versionId, patch) => ipcRenderer.invoke('hellmc:mods-set-state', versionId, patch)
    },
    news: {
        get: (scope) => ipcRenderer.invoke('hellmc:news-get', scope),
        getArchive: () => ipcRenderer.invoke('hellmc:news-archive'),
        markRead: () => ipcRenderer.invoke('hellmc:news-mark-read')
    },
    status: {
        ping: (address) => ipcRenderer.invoke('hellmc:status-ping', address),
        minecraft: () => ipcRenderer.invoke('hellmc:status-minecraft')
    },
    system: {
        memory: () => ipcRenderer.invoke('hellmc:system-memory'),
        openPath: (p) => ipcRenderer.invoke('hellmc:open-path', p),
        openExternal: (url) => ipcRenderer.invoke('hellmc:open-external', url),
        openThirdPartyLicenses: () => ipcRenderer.invoke('hellmc:open-third-party-licenses'),
        openLgplLicense: () => ipcRenderer.invoke('hellmc:open-lgpl-license'),
        openLogsFolder: () => ipcRenderer.invoke('hellmc:open-logs'),
        diagnosticReport: () => ipcRenderer.invoke('hellmc:diagnostic-report'),
        isClientOutdated: (minClientVersion) => ipcRenderer.invoke('hellmc:system-client-outdated', minClientVersion),
        platform: process.platform,
        // Síncron (`sendSync`, demanat un sol cop en carregar el preload) perquè sigui correcte
        // també en un paquet empaquetat — `process.env.npm_package_version` (valor antic) només
        // existia quan el procés principal s'havia arrencat via `npm run …`.
        appVersion: ipcRenderer.sendSync('hellmc:system-app-version')
    },
    window: {
        minimize: () => ipcRenderer.send('hellmc:window-minimize'),
        maximizeToggle: () => ipcRenderer.send('hellmc:window-maximize-toggle'),
        close: () => ipcRenderer.send('hellmc:window-close'),
        onMaximizeChange: (cb) => maximizeChangeEmitter.subscribe(cb),
        setTitleBarOverlay: (effectiveTheme) => ipcRenderer.send('hellmc:set-titlebar-overlay', effectiveTheme),
        setNativeTheme: (theme) => ipcRenderer.send('hellmc:set-native-theme', theme)
    },
    legal: {
        get: () => ipcRenderer.invoke('hellmc:legal-get'),
        accept: (telemetryOptIn, errorReportOptIn) => ipcRenderer.invoke('hellmc:legal-accept', telemetryOptIn, errorReportOptIn === true),
        setErrorReports: (value) => ipcRenderer.invoke('hellmc:legal-set-error-reports', value),
        setTelemetry: (value) => ipcRenderer.invoke('hellmc:legal-set-telemetry', value),
        wipeLocalData: () => ipcRenderer.invoke('hellmc:wipe-local-data')
    },
    // Informes d'errors (plans/08): el renderer no té xarxa, així que només envia el text de l'error al principal, que el neteja i decideix.
    errors: {
        report: (error) => ipcRenderer.send('hellmc:report-error', error),
        getPendingPrompt: () => ipcRenderer.invoke('hellmc:error-prompt-get'),
        answerPrompt: (choice) => ipcRenderer.invoke('hellmc:error-prompt-answer', choice)
    },
    updater: {
        check: () => ipcRenderer.invoke('hellmc:updater-check'),
        install: () => ipcRenderer.invoke('hellmc:updater-install'),
        getState: () => ipcRenderer.invoke('hellmc:updater-state'),
        defer: () => ipcRenderer.invoke('hellmc:updater-defer'),
        getPrerelease: () => ipcRenderer.invoke('hellmc:updater-get-prerelease'),
        setPrerelease: (allow) => ipcRenderer.invoke('hellmc:updater-set-prerelease', allow),
        onEvent: (cb) => updaterEventEmitter.subscribe(cb)
    }
}

contextBridge.exposeInMainWorld('hellmc', hellmcApi)
