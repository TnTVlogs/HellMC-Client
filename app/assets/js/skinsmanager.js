'use strict'

// Skins i capes del compte (docs/client-cosmetics/14-skins.md).
//  - Comptes Microsoft: API oficial de Minecraft Services (canvi real, visible per a tothom).
//  - Biblioteca LOCAL de skins (també per a comptes offline: només es desa en local, mai es puja enlloc).
// Aquest mòdul no depèn d'Electron: el token i `fetch` s'injecten (així es pot provar). El token de
// Minecraft viu només aquí/al procés principal; el renderer mai el veu.

const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const MC_SERVICES = 'https://api.minecraftservices.com'
const MOJANG_API = 'https://api.mojang.com'
const SESSION_SERVER = 'https://sessionserver.mojang.com'
const TEXTURE_HOST = 'textures.minecraft.net'
const MAX_PNG_BYTES = 1024 * 1024
const MAX_LIBRARY = 200
/** Errors de connectivitat: amb aquests es serveix el que hi ha a la caché en lloc de fallar (xarxa que bloqueja Mojang, sense internet, límit de peticions). */
const UNREACHABLE = new Set(['NETWORK', 'HTTP_ERROR', 'RATE_LIMITED'])
/** APIs públiques i gratuïtes que serveixen la skin pel UUID; només es consulten si Mojang no respon i no hi ha res a la caché. */
const SKIN_APIS = [
    (uuid) => `https://mc-heads.net/skin/${uuid}`,
    (uuid) => `https://crafatar.com/skins/${uuid}`,
    (uuid) => `https://minotar.net/skin/${uuid}`
]
const VARIANTS = ['classic', 'slim']
const PngUtil = require('./pngutil')

class SkinsError extends Error {
    constructor(code, detail) {
        super(`SKINS_ERROR:${code}`)
        this.code = code
        this.detail = detail
    }
}

/**
 * Comprova i NETEJA una skin: només PNG de 64×64 o 64×32 (els únics que accepta Minecraft), amb l'estructura sencera validada (CRC, blocs,
 * mida de les dades) i reescrit sense metadades ni res després de l'IEND. És el que es desa, es mostra, s'envia a Mojang i llegeix el joc.
 * @returns {{data: Buffer, width: number, height: number}}
 */
function parsePng(buffer) {
    try {
        return PngUtil.clean(buffer, { maxWidth: 64, maxHeight: 64, maxBytes: MAX_PNG_BYTES, sizes: [[64, 64], [64, 32]] })
    } catch (err) {
        if (err instanceof PngUtil.PngError) throw new SkinsError(/mida \d+×\d+ (no permesa|fora de límits)/.test(err.reason) ? 'INVALID_SIZE' : 'INVALID_PNG', err.reason)
        throw new SkinsError('INVALID_PNG')
    }
}

function dataUrl(buffer) {
    return `data:image/png;base64,${buffer.toString('base64')}`
}

/** Mojang serveix les textures com a http://textures.minecraft.net/…; s'accepta http i https del seu host i es baixa sempre per https. */
function isTextureUrl(value) {
    try {
        const url = new URL(value)
        return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname === TEXTURE_HOST
    } catch {
        return false
    }
}

function secureTextureUrl(value) {
    return value.replace(/^http:/, 'https:')
}

function isValidMinecraftName(name) {
    return typeof name === 'string' && /^[A-Za-z0-9_]{1,16}$/.test(name)
}

/**
 * @param {object} options
 * @param {typeof fetch} options.fetchFn
 * @param {() => Promise<string|null>} options.getToken token de Minecraft del compte Microsoft actiu (ja validat), o null
 * @param {string} options.libraryDir carpeta de la biblioteca local
 */
function create({ fetchFn, getToken, libraryDir }) {
    const libraryFile = path.join(libraryDir, 'library.json')
    const cacheDir = path.join(libraryDir, 'cache')

    // ── caché (perfil, textures i última skin de cada compte) ───────────────────────────────
    function normUuid(value) {
        const plain = typeof value === 'string' ? value.replace(/-/g, '').toLowerCase() : ''
        return /^[0-9a-f]{32}$/.test(plain) ? plain : null
    }
    function cacheWrite(file, data) {
        try {
            fs.mkdirSync(cacheDir, { recursive: true })
            fs.writeFileSync(`${file}.tmp`, data)
            fs.renameSync(`${file}.tmp`, file)
        } catch {
            // la caché és només una optimització: si no es pot escriure, no passa res
        }
    }
    function cacheRead(file) {
        try {
            return fs.readFileSync(file)
        } catch {
            return null
        }
    }
    const textureFile = (url) => path.join(cacheDir, `tex-${crypto.createHash('sha1').update(url).digest('hex')}.png`)
    const accountSkinFile = (uuid) => path.join(cacheDir, `skin-${uuid}.png`)
    const profileFile = (uuid) => path.join(cacheDir, `profile-${uuid}.json`)

    // ── xarxa ──────────────────────────────────────────────────────────────────────────────
    async function request(url, init, { auth = false, timeoutMs = 15000 } = {}) {
        const headers = { ...(init && init.headers) }
        if (auth) {
            const token = await getToken()
            if (token == null) throw new SkinsError('NO_TOKEN')
            headers.Authorization = `Bearer ${token}`
        }
        let response
        try {
            response = await fetchFn(url, { ...init, headers, signal: AbortSignal.timeout(timeoutMs) })
        } catch (err) {
            throw new SkinsError('NETWORK', String(err && err.message))
        }
        if (response.status === 401 || response.status === 403) throw new SkinsError('NO_TOKEN')
        if (response.status === 404) throw new SkinsError('NOT_FOUND')
        if (response.status === 429) throw new SkinsError('RATE_LIMITED')
        if (response.status === 400) throw new SkinsError('REJECTED', await safeText(response))
        if (!response.ok) throw new SkinsError('HTTP_ERROR', String(response.status))
        return response
    }
    async function safeText(response) {
        try {
            return (await response.text()).slice(0, 300)
        } catch {
            return ''
        }
    }

    function mapProfile(raw) {
        const mapTexture = (item, extra) => ({ id: String(item.id), url: secureTextureUrl(String(item.url)), active: item.state === 'ACTIVE', ...extra(item) })
        return {
            uuid: String(raw.id),
            name: String(raw.name),
            skins: (raw.skins || []).filter((s) => isTextureUrl(s.url)).map((s) => mapTexture(s, (i) => ({ variant: i.variant === 'SLIM' ? 'slim' : 'classic' }))),
            capes: (raw.capes || []).filter((c) => isTextureUrl(c.url)).map((c) => mapTexture(c, (i) => ({ alias: String(i.alias || '') })))
        }
    }

    /** Perfil desat de l'última vegada que Mojang va respondre (re-validat: només textures del seu host). */
    function readCachedProfile(key) {
        const buffer = cacheRead(profileFile(key))
        if (buffer == null) return null
        try {
            const raw = JSON.parse(buffer.toString('utf8'))
            const usable = (item) => item != null && typeof item.url === 'string' && isTextureUrl(item.url)
            return {
                uuid: String(raw.uuid),
                name: String(raw.name),
                skins: (raw.skins || []).filter(usable).map((s) => ({ id: String(s.id), url: secureTextureUrl(s.url), active: s.active === true, variant: s.variant === 'slim' ? 'slim' : 'classic' })),
                capes: (raw.capes || []).filter(usable).map((c) => ({ id: String(c.id), url: secureTextureUrl(c.url), active: c.active === true, alias: String(c.alias || '') }))
            }
        } catch {
            return null
        }
    }

    /**
     * Perfil del compte actiu: skin i capes (amb les que té i quina és activa). Si Mojang no es pot contactar
     * i n'hi ha un de desat per a `accountUuid`, es retorna aquest amb `stale: true`.
     */
    const PROFILE_TTL_MS = 10 * 60 * 1000
    const profileMemo = new Map()

    async function getProfile(accountUuid, { force = false, cacheOnly = false } = {}) {
        const key = normUuid(accountUuid)
        // Mojang limita les peticions: el perfil fresc es reaprofita (entrar i sortir de les vistes no el torna a demanar).
        // Només es salta amb `force` (botó «Actualitza») o després d'una modificació (skin, capa).
        const hit = key != null && !force ? profileMemo.get(key) : undefined
        if (hit != null && Date.now() - hit.at < PROFILE_TTL_MS) return hit.profile
        // `cacheOnly` (Armari: només necessita la skin per al visor): el perfil desat al disc, sense trucar a Mojang; si no n'hi ha, es demana.
        if (cacheOnly && !force && key != null) {
            const saved = readCachedProfile(key)
            if (saved != null) return saved
        }
        try {
            const response = await request(`${MC_SERVICES}/minecraft/profile`, { method: 'GET' }, { auth: true })
            const profile = mapProfile(await response.json())
            if (key != null) {
                cacheWrite(profileFile(key), JSON.stringify(profile))
                profileMemo.set(key, { at: Date.now(), profile })
            }
            return profile
        } catch (err) {
            if (key != null && err instanceof SkinsError && UNREACHABLE.has(err.code)) {
                const cached = readCachedProfile(key)
                if (cached != null) return { ...cached, stale: true }
            }
            throw err
        }
    }

    async function setSkinFromPng(input, variant) {
        const buffer = parsePng(input).data
        if (!VARIANTS.includes(variant)) throw new SkinsError('INVALID_VARIANT')
        const form = new FormData()
        form.append('variant', variant)
        form.append('file', new Blob([buffer], { type: 'image/png' }), 'skin.png')
        const response = await request(`${MC_SERVICES}/minecraft/profile/skins`, { method: 'POST', body: form }, { auth: true, timeoutMs: 30000 })
        profileMemo.clear()
        return mapProfile(await response.json())
    }

    /** `capeId` = id d'una capa que el compte ja té, o null per amagar-la. */
    async function setActiveCape(capeId) {
        if (capeId == null) {
            const response = await request(`${MC_SERVICES}/minecraft/profile/capes/active`, { method: 'DELETE' }, { auth: true })
            profileMemo.clear()
            return mapProfile(await response.json())
        }
        if (typeof capeId !== 'string' || !/^[0-9a-fA-F-]{8,64}$/.test(capeId)) throw new SkinsError('INVALID_CAPE')
        const response = await request(`${MC_SERVICES}/minecraft/profile/capes/active`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ capeId })
        }, { auth: true })
        profileMemo.clear()
        return mapProfile(await response.json())
    }

    function cleanTexture(raw) {
        try {
            return PngUtil.clean(raw, { maxWidth: 2048, maxHeight: 1024, maxBytes: MAX_PNG_BYTES }).data
        } catch {
            throw new SkinsError('INVALID_PNG')
        }
    }

    /** Skin d'un jugador pel UUID des d'una API pública (per quan textures.minecraft.net no és accessible). `null` si cap respon. */
    async function fetchSkinFromApi(uuid) {
        const key = normUuid(uuid)
        if (key == null) return null
        for (const build of SKIN_APIS) {
            try {
                const response = await request(build(key), { method: 'GET' }, { timeoutMs: 8000 })
                const length = Number(response.headers?.get('content-length'))
                if (Number.isFinite(length) && length > MAX_PNG_BYTES) continue
                return parsePng(Buffer.from(await response.arrayBuffer())).data
            } catch {
                // aquesta API no respon o no serveix una skin vàlida: es prova la següent
            }
        }
        return null
    }

    /**
     * Baixa una textura oficial i la retorna com a data URL (així el renderer no depèn de CORS ni fa xarxa). Cada
     * textura baixada es desa (la URL és un hash del contingut: no caduca); si Mojang no respon es serveix la desada.
     * Amb `accountUuid` (la skin activa d'un compte) es recorda com a «última skin» del compte i, si no hi ha res
     * desat, es prova una API pública.
     */
    async function fetchTexture(url, { accountUuid } = {}) {
        if (!isTextureUrl(url)) throw new SkinsError('INVALID_URL')
        const secure = secureTextureUrl(url)
        const key = normUuid(accountUuid)
        let buffer
        try {
            const response = await request(secure, { method: 'GET' })
            const length = Number(response.headers?.get('content-length'))
            if (Number.isFinite(length) && length > MAX_PNG_BYTES) throw new SkinsError('INVALID_PNG')
            buffer = cleanTexture(Buffer.from(await response.arrayBuffer()))
            cacheWrite(textureFile(secure), buffer)
        } catch (err) {
            if (!(err instanceof SkinsError && UNREACHABLE.has(err.code))) throw err
            const cached = cacheRead(textureFile(secure))
            if (cached != null) buffer = cleanTexture(cached)
            else if (key != null) buffer = await fetchSkinFromApi(key)
            if (buffer == null) throw err
        }
        if (key != null) cacheWrite(accountSkinFile(key), buffer)
        return { buffer, dataUrl: dataUrl(buffer) }
    }

    /**
     * Skin que representa un compte Microsoft (per al cap de l'avatar): la real si `live` i Mojang respon, si no la
     * darrera que es va veure, i com a últim recurs una API pública. PNG net, o `null`.
     */
    async function accountSkin(accountUuid, { live = false } = {}) {
        const key = normUuid(accountUuid)
        if (key == null) return null
        if (live) {
            try {
                const active = (await getProfile(accountUuid)).skins.find((s) => s.active)
                if (active != null) return (await fetchTexture(active.url, { accountUuid })).buffer
            } catch {
                // sense Mojang: es passa a la caché
            }
        }
        const cached = cacheRead(accountSkinFile(key))
        if (cached != null) {
            try {
                return parsePng(cached).data
            } catch {
                // desada malmesa: es descarta
            }
        }
        const viaApi = await fetchSkinFromApi(key)
        if (viaApi != null) cacheWrite(accountSkinFile(key), viaApi)
        return viaApi
    }

    /** Una skin d'un amic es considera fresca tant de temps; passat això es torna a consultar a Mojang (la skin pot haver canviat). */
    const FRIEND_TTL_MS = 24 * 3600 * 1000
    /** UUID que Mojang no ha servit fa poc: no es torna a provar abans d'això (no martellejar el servidor). */
    const friendMiss = new Map()

    /**
     * Skin PÚBLICA d'un altre jugador (un amic), pel seu UUID: la desada si té menys de 24 h, si no el perfil públic del servidor de
     * sessions de Mojang, i com a últim recurs la darrera vista o una API pública. PNG net, o `null`. Mai llança. La caché és al disc
     * (`skin-<uuid>.png`), així que reiniciar el launcher no repeteix res.
     */
    async function friendSkin(uuid) {
        const key = normUuid(uuid)
        if (key == null) return null
        const file = accountSkinFile(key)
        try {
            if (Date.now() - fs.statSync(file).mtimeMs < FRIEND_TTL_MS) {
                const fresh = cacheRead(file)
                if (fresh != null) return parsePng(fresh).data
            }
        } catch {
            // no n'hi ha o és malmesa: es consulta
        }
        if ((friendMiss.get(key) ?? 0) < Date.now()) {
            try {
                const response = await request(`${SESSION_SERVER}/session/minecraft/profile/${key}`, { method: 'GET' }, { timeoutMs: 8000 })
                const profile = await response.json()
                const prop = (profile.properties || []).find((p) => p.name === 'textures')
                const textures = prop == null ? {} : JSON.parse(Buffer.from(prop.value, 'base64').toString('utf8')).textures || {}
                if (textures.SKIN != null && isTextureUrl(textures.SKIN.url)) return (await fetchTexture(textures.SKIN.url, { accountUuid: key })).buffer
            } catch {
                friendMiss.set(key, Date.now() + 10 * 60 * 1000)
            }
        }
        const stale = cacheRead(file)
        if (stale != null) {
            try {
                return parsePng(stale).data
            } catch {
                // desada malmesa: es descarta
            }
        }
        try {
            const viaApi = await fetchSkinFromApi(key)
            if (viaApi != null) cacheWrite(file, viaApi)
            return viaApi
        } catch {
            return null
        }
    }

    /** Skin i capa públiques d'un jugador pel seu nom (per importar). */
    async function lookupByName(name) {
        if (!isValidMinecraftName(name)) throw new SkinsError('INVALID_NAME')
        const idResponse = await request(`${MOJANG_API}/users/profiles/minecraft/${encodeURIComponent(name)}`, { method: 'GET' })
        const { id, name: realName } = await idResponse.json()
        if (typeof id !== 'string' || !/^[0-9a-f]{32}$/i.test(id)) throw new SkinsError('NOT_FOUND')
        const profileResponse = await request(`${SESSION_SERVER}/session/minecraft/profile/${id}`, { method: 'GET' })
        const profile = await profileResponse.json()
        const prop = (profile.properties || []).find((p) => p.name === 'textures')
        if (prop == null) throw new SkinsError('NOT_FOUND')
        let textures
        try {
            textures = JSON.parse(Buffer.from(prop.value, 'base64').toString('utf8')).textures || {}
        } catch {
            throw new SkinsError('NOT_FOUND')
        }
        const skin = textures.SKIN
        // Un jugador sense skin pròpia no té entrada SKIN: no hi ha res a importar.
        if (skin == null || !isTextureUrl(skin.url)) throw new SkinsError('NOT_FOUND')
        return {
            name: String(realName || name),
            skinUrl: secureTextureUrl(skin.url),
            variant: skin.metadata && skin.metadata.model === 'slim' ? 'slim' : 'classic',
            capeUrl: textures.CAPE && isTextureUrl(textures.CAPE.url) ? secureTextureUrl(textures.CAPE.url) : null
        }
    }

    // ── biblioteca local ───────────────────────────────────────────────────────────────────
    function readIndex() {
        try {
            const raw = JSON.parse(fs.readFileSync(libraryFile, 'utf8'))
            return {
                skins: Array.isArray(raw.skins) ? raw.skins.filter((s) => s && /^[0-9a-f]{12}$/.test(s.id)) : [],
                selection: raw.selection && typeof raw.selection === 'object' ? raw.selection : {}
            }
        } catch {
            return { skins: [], selection: {} }
        }
    }
    function writeIndex(index) {
        fs.mkdirSync(libraryDir, { recursive: true })
        const tmp = `${libraryFile}.tmp`
        fs.writeFileSync(tmp, JSON.stringify(index, null, 2))
        fs.renameSync(tmp, libraryFile)
    }
    function pngPath(id) {
        if (!/^[0-9a-f]{12}$/.test(id)) throw new SkinsError('INVALID_ID')
        return path.join(libraryDir, `${id}.png`)
    }
    function cleanName(name) {
        const value = typeof name === 'string' ? name.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 40) : ''
        return value === '' ? 'Skin' : value
    }

    function listLibrary() {
        const index = readIndex()
        return {
            skins: index.skins.map((s) => ({ id: s.id, name: s.name, variant: s.variant, source: s.source, addedAt: s.addedAt })),
            selection: index.selection
        }
    }

    function addToLibrary({ name, variant, png: input, source }) {
        const png = parsePng(input).data
        if (!VARIANTS.includes(variant)) throw new SkinsError('INVALID_VARIANT')
        const index = readIndex()
        if (index.skins.length >= MAX_LIBRARY) throw new SkinsError('LIBRARY_FULL')
        const id = crypto.randomBytes(6).toString('hex')
        fs.mkdirSync(libraryDir, { recursive: true })
        fs.writeFileSync(pngPath(id), png)
        const entry = { id, name: cleanName(name), variant, source: typeof source === 'string' ? source.slice(0, 40) : 'file', addedAt: new Date().toISOString() }
        index.skins.push(entry)
        writeIndex(index)
        return entry
    }

    function removeFromLibrary(id) {
        const index = readIndex()
        const before = index.skins.length
        index.skins = index.skins.filter((s) => s.id !== id)
        if (index.skins.length === before) return
        for (const uuid of Object.keys(index.selection)) if (index.selection[uuid] === id) delete index.selection[uuid]
        try {
            fs.rmSync(pngPath(id), { force: true })
        } catch {
            // el PNG ja no hi és: res a fer
        }
        writeIndex(index)
    }

    function renameInLibrary(id, name) {
        const index = readIndex()
        const entry = index.skins.find((s) => s.id === id)
        if (entry == null) throw new SkinsError('NOT_FOUND')
        entry.name = cleanName(name)
        writeIndex(index)
    }

    function setVariantInLibrary(id, variant) {
        if (!VARIANTS.includes(variant)) throw new SkinsError('INVALID_VARIANT')
        const index = readIndex()
        const entry = index.skins.find((s) => s.id === id)
        if (entry == null) throw new SkinsError('NOT_FOUND')
        entry.variant = variant
        writeIndex(index)
    }

    function readLibraryPng(id) {
        const index = readIndex()
        if (!index.skins.some((s) => s.id === id)) throw new SkinsError('NOT_FOUND')
        const buffer = fs.readFileSync(pngPath(id))
        return { buffer, dataUrl: dataUrl(buffer) }
    }

    /** Skin que un compte (típicament offline) té «posada» en local; la llegirà el runtime del joc. */
    function setLocalSelection(accountUuid, id) {
        if (typeof accountUuid !== 'string' || accountUuid === '') throw new SkinsError('INVALID_ID')
        const index = readIndex()
        if (id == null) delete index.selection[accountUuid]
        else if (index.skins.some((s) => s.id === id)) index.selection[accountUuid] = id
        else throw new SkinsError('NOT_FOUND')
        writeIndex(index)
    }

    return {
        getProfile, setSkinFromPng, setActiveCape, fetchTexture, fetchSkinFromApi, accountSkin, friendSkin, lookupByName,
        listLibrary, addToLibrary, removeFromLibrary, renameInLibrary, setVariantInLibrary, readLibraryPng, setLocalSelection
    }
}

module.exports = { create, parsePng, SkinsError, isTextureUrl, isValidMinecraftName }
