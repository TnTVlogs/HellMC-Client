'use strict'
const assert = require('assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { quarantineForeignMods } = require('../app/assets/js/modsguard')

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'modsguard-'))
const game = path.join(root, 'game')
const mods = path.join(game, 'mods')
const write = (...p) => { const f = path.join(...p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, 'x'); return f }

const placed = write(mods, 'placed.jar')                 // posat pel launcher
const distro = write(mods, 'sub', 'distro.jar')          // fitxer de la distribució dins una subcarpeta
const foreign = write(mods, 'cheat.jar')
const foreignDir = write(mods, '1.20.1', 'hack.jar')
const core = write(game, 'coremods', 'core.jar')
write(root, 'unrelated.txt')

const moved = quarantineForeignMods({ dirs: [mods, path.join(game, 'coremods')], quarantineRoot: path.join(game, 'mods-quarantine'), allowed: [placed, distro] })

assert.ok(fs.existsSync(placed), 'el mod posat pel launcher es queda')
assert.ok(fs.existsSync(distro), 'el fitxer de la distribució es queda')
assert.ok(!fs.existsSync(foreign) && !fs.existsSync(foreignDir) && !fs.existsSync(core), 'els aliens ja no hi són')
assert.deepStrictEqual(new Set(moved), new Set([foreign, path.join(mods, '1.20.1'), path.join(game, 'coremods', 'core.jar')]))
const quarantined = []
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : quarantined.push(e.name)))
walk(path.join(game, 'mods-quarantine'))
assert.deepStrictEqual(quarantined.sort(), ['cheat.jar', 'core.jar', 'hack.jar'])

// Una segona passada no mou res.
assert.deepStrictEqual(quarantineForeignMods({ dirs: [mods], quarantineRoot: path.join(game, 'mods-quarantine'), allowed: [placed, distro] }), [])
// Sense carpeta: no peta.
assert.deepStrictEqual(quarantineForeignMods({ dirs: [path.join(root, 'no-existeix')], quarantineRoot: path.join(game, 'q'), allowed: [] }), [])

fs.rmSync(root, { recursive: true, force: true })
console.log('modsguard.test.js OK')
