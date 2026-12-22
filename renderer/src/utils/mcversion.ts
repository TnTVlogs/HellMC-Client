import { signal } from '@preact/signals'

/** Ordre de les llistes de versions: `true` = les més noves primer (per defecte). Compartit pel selector i la vista Versions. */
export const versionSortDesc = signal(true)

/** Compara dues versions de Minecraft («26.4», «26.1.2», «1.20.1», «24w14a»): per nombres, no per text. */
export function compareMcVersion(a: string, b: string): number {
  const pa = a.split(/[^0-9]+/).filter(Boolean).map(Number)
  const pb = b.split(/[^0-9]+/).filter(Boolean).map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (diff !== 0) return diff
  }
  return a.localeCompare(b)
}

/** Ordena per versió de Minecraft (i, a igualtat, per nom) segons `versionSortDesc`. No modifica l'original. */
export function sortByMc<T extends { minecraftVersion: string; name: string }>(list: readonly T[], desc = versionSortDesc.value): T[] {
  return [...list].sort((x, y) => (desc ? -1 : 1) * compareMcVersion(x.minecraftVersion, y.minecraftVersion) || x.name.localeCompare(y.name))
}
