import { describe, expect, it } from 'vitest'
import { safeHttpsUrl } from './safeUrl'

describe('safeHttpsUrl', () => {
  it('keeps valid HTTPS URLs', () => {
    expect(safeHttpsUrl('https://images.example/movie.jpg')).toBe('https://images.example/movie.jpg')
  })
  it('rejects scripts and non-HTTPS media URLs', () => {
    expect(safeHttpsUrl('javascript:alert(1)')).toBe('')
    expect(safeHttpsUrl('http://images.example/movie.jpg')).toBe('')
  })
})
