import { options, type VNode } from 'preact'

// Preact 11 ja no afegeix `px` als valors numèrics de `style={{ … }}` (ho ha mogut a `preact/compat`, que a més
// canvia `onChange`). Aquest ganxo recupera només allò, amb la mateixa llista de propietats sense unitat que compat.
const UNITLESS = /^(-|f[lo].*[^se]$|g.{5,}[^ps]$|z|o[pr]|(W.{5})?[lL]i.*(t|mp)$|an|(bo|s).{4}Im|sca|m.{6}[ds]|ta|c.*[st]$|wido|ini|asp|fill|st)/

const previous = options.vnode
options.vnode = (vnode: VNode) => {
  const props = vnode.props as { style?: unknown }
  const style = props.style
  if (typeof vnode.type === 'string' && style != null && typeof style === 'object') {
    props.style = Object.fromEntries(Object.entries(style).map(([name, value]) =>
      [name, typeof value === 'number' && !UNITLESS.test(name) ? `${value}px` : value]))
  }
  previous?.(vnode)
}
