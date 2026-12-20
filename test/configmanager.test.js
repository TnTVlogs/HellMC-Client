'use strict'
// B2: `config.json` atòmic, recuperació des de `.bak` i cap pèrdua silenciosa de comptes.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const Module = require('node:module')

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hellmc-cfg-'))
const userData = path.join(root, 'userData')
// Mai tocar el `config.json` heretat real de la màquina de desenvolupament.
process.env.APPDATA = path.join(root, 'appdata')
process.env.HOME = path.join(root, 'home')

const fakeStorage = {
    fail: null, // missatge d'error que ha de donar el desxifratge
    rotated: false,
    isAsyncEncryptionAvailable: async () => true,
    encryptStringAsync: async (v) => Buffer.from((fakeStorage.rotated ? 'Y' : 'X') + v),
    decryptStringAsync: async (b) => {
        if (fakeStorage.fail) throw new Error(fakeStorage.fail)
        return { result: b.toString().slice(1), shouldReEncrypt: fakeStorage.rotated }
    }
}

const originalLoad = Module._load
Module._load = function (request, ...rest) {
    if (request === 'electron') {
        return {
            app: { getPath: () => userData },
            // xifratge fals però reversible (API asíncrona): prou per comprovar que el fitxer no porta el token en clar
            safeStorage: fakeStorage
        }
    }
    return originalLoad.call(this, request, ...rest)
}

const ConfigManager = require('../app/assets/js/configmanager')
const cfgPath = path.join(userData, 'config.json')

async function main() {
// primera execució: es crea
ConfigManager.load()
assert.ok(fs.existsSync(cfgPath))

// un compte desat sobreviu a una recàrrega; `save` no deixa fitxers temporals
ConfigManager.addMojangAuthAccount('uuid-1', 'tok', 'Steve', 'Steve')
ConfigManager.save()
ConfigManager.save() // la segona crea `.bak` amb el compte
assert.ok(!fs.existsSync(`${cfgPath}.tmp`))
assert.ok(fs.existsSync(`${cfgPath}.bak`))
ConfigManager.load()
assert.equal(ConfigManager.getAuthAccounts()['uuid-1'].displayName, 'Steve')

// fitxer truncat: es recupera des de `.bak` i es conserva el trencat apartat
fs.writeFileSync(cfgPath, '{"settings": {"game"')
ConfigManager.load()
assert.equal(ConfigManager.getAuthAccounts()['uuid-1'].displayName, 'Steve', 'compte recuperat de .bak')
assert.ok(fs.readdirSync(userData).some((f) => f.startsWith('config.json.corrupt-')), 'còpia del fitxer trencat')

// sense `.bak`: valors per defecte, però el trencat es conserva
fs.rmSync(`${cfgPath}.bak`)
fs.writeFileSync(cfgPath, 'no és JSON')
ConfigManager.load()
assert.deepEqual(ConfigManager.getAuthAccounts(), {})

// S5: els tokens es desen xifrats i a memòria són en clar després de `unlockSecrets`
const account = () => ConfigManager.getAuthAccounts()['ms-1']
const disk = () => fs.readFileSync(cfgPath, 'utf8')
const diskRefresh = () => JSON.parse(disk()).authenticationDatabase['ms-1'].microsoft.refresh_token
assert.equal(await ConfigManager.unlockSecrets(), true)

ConfigManager.addMicrosoftAuthAccount('ms-1', 'mc-token-SECRET', 'Alex', 123, 'ms-access-SECRET', 'ms-refresh-SECRET', 456)
ConfigManager.save()
assert.ok(ConfigManager.hasPendingWrite(), 'amb un token nou l’escriptura espera el xifratge')
assert.ok(!disk().includes('SECRET') && !disk().includes('ms-1'), 'i mentrestant no s’escriu res')
await ConfigManager.flush()
assert.ok(!ConfigManager.hasPendingWrite())
assert.ok(!disk().includes('SECRET'), 'cap token en clar al fitxer')
assert.ok(disk().includes('"accessToken": "enc:'))
assert.equal(account().microsoft.refresh_token, 'ms-refresh-SECRET', 'a memòria segueix en clar')

ConfigManager.setGameWidth(1600)
ConfigManager.save()
assert.ok(!ConfigManager.hasPendingWrite() && disk().includes('1600'), 'sense tokens nous s’escriu a l’instant')

ConfigManager.load() // arrencada nova: llegeix `enc:`
assert.ok(account().microsoft.refresh_token.startsWith('enc:'))
assert.equal(await ConfigManager.unlockSecrets(), true)
assert.equal(account().microsoft.refresh_token, 'ms-refresh-SECRET')
assert.equal(account().accessToken, 'mc-token-SECRET')
assert.ok(!disk().includes('SECRET'), 'després de desxifrar, el fitxer continua xifrat')

// magatzem bloquejat temporalment: el xifrat es conserva; error definitiu: token fora (caldrà tornar a entrar)
const saved = diskRefresh()
ConfigManager.load()
fakeStorage.fail = 'safeStorage is temporarily unavailable'
await ConfigManager.unlockSecrets()
assert.equal(diskRefresh(), saved, 'no es perd el token')
ConfigManager.load()
fakeStorage.fail = 'decrypt failed'
await ConfigManager.unlockSecrets()
assert.equal(diskRefresh(), null)
fakeStorage.fail = null

// clau rotada: en arrencar es torna a xifrar amb la nova
ConfigManager.updateMicrosoftAuthAccount('ms-1', 'mc-token-SECRET', 'ms-access-SECRET', 'ms-rotate-SECRET', 456, 123)
ConfigManager.save()
await ConfigManager.flush()
ConfigManager.load()
fakeStorage.rotated = true
await ConfigManager.unlockSecrets()
assert.ok(Buffer.from(diskRefresh().slice(4), 'base64').toString().startsWith('Y'))

ConfigManager.removeAuthAccount('ms-1')
ConfigManager.save()

// DEFAULT_CONFIG no s'ha de mutar (abans `config = DEFAULT_CONFIG` compartia la referència)
ConfigManager.setGameWidth(1920)
assert.equal(ConfigManager.getGameWidth(true), 1280)

Module._load = originalLoad
fs.rmSync(root, { recursive: true, force: true })
console.log('configmanager: all OK')
}

main().catch((err) => { console.error(err); process.exit(1) })
