import { CircleHelp } from 'lucide-preact'
import { Tooltip } from './Tooltip'

/** Ajuda curta darrere d'un títol: el text extens no es mostra, només en passar-hi el ratolí o enfocar-ho amb teclat. */
export function Hint({ text }: { text: string }) {
  return (
    <Tooltip content={text} placement="top">
      <button type="button" class="hint" aria-label={text}><CircleHelp size={14} aria-hidden="true" /></button>
    </Tooltip>
  )
}
