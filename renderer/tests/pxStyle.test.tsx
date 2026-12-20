import { render } from '@testing-library/preact'
import { describe, expect, it } from 'vitest'
import '../src/utils/pxStyle'

describe('pxStyle', () => {
  it('afegeix px als números i deixa les propietats sense unitat', () => {
    const { container } = render(<div style={{ marginTop: 8, height: 140, lineHeight: 1.2, flex: 1, zIndex: 3, WebkitLineClamp: 2 }} />)
    const style = (container.firstChild as HTMLElement).style
    expect(style.marginTop).toBe('8px')
    expect(style.height).toBe('140px')
    expect(style.lineHeight).toBe('1.2')
    expect(style.flexGrow).toBe('1')
    expect(style.zIndex).toBe('3')
  })
})
