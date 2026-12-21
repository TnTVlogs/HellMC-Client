'use strict'
// Mods que no són de la distribució: tot el que hi hagi a `<instància>/mods` (o `coremods`) i no el posi el launcher es mou
// a `<instància>/mods-quarantine/<data>/` abans d'arrencar. Forge i Fabric carreguen sempre el que troben a aquestes
// carpetes, a més del que el launcher els indica, i aquesta és la porta per la qual entraria un mod afegit a mà.
// Es mou (no s'esborra): l'usuari ho pot recuperar, però el joc ja no ho carrega.
const fs = require('fs')
const path = require('path')

const norm = (p) => (process.platform === 'linux' ? path.resolve(p) : path.resolve(p).toLowerCase())

/**
 * @param {{ dirs: string[], quarantineRoot: string, allowed: Iterable<string> }} opts
 *   `dirs`: carpetes a netejar; `allowed`: camins absoluts de fitxers que hi poden ser (els del launcher i els de la distribució).
 * @returns {string[]} camins originals dels elements moguts
 */
function quarantineForeignMods({ dirs, quarantineRoot, allowed }) {
    const allowedSet = new Set([...allowed].map(norm))
    // Una carpeta és «permesa» (però s'hi entra) si conté algun fitxer permès.
    const allowedDirs = new Set()
    for (const file of allowedSet) {
        let dir = path.dirname(file)
        while (dir !== path.dirname(dir) && !allowedDirs.has(dir)) { allowedDirs.add(dir); dir = path.dirname(dir) }
    }
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const moved = []

    const visit = (dir, root) => {
        let entries
        try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
        for (const entry of entries) {
            const full = path.join(dir, entry.name)
            const key = norm(full)
            if (allowedSet.has(key)) continue
            if (entry.isDirectory() && allowedDirs.has(key)) { visit(full, root); continue }
            const dest = path.join(quarantineRoot, stamp, path.basename(root), path.relative(root, full))
            try {
                fs.mkdirSync(path.dirname(dest), { recursive: true })
                fs.renameSync(full, dest)
            } catch {
                try { fs.cpSync(full, dest, { recursive: true }); fs.rmSync(full, { recursive: true, force: true }) } catch { continue }
            }
            moved.push(full)
        }
    }
    for (const dir of dirs) visit(dir, dir)
    return moved
}

module.exports = { quarantineForeignMods }
