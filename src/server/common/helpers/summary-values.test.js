import { describe, test, expect } from 'vitest'
import { escapeHtml, formatBoolean, valueText } from './summary-values.js'

describe('#summaryValues', () => {
  describe('formatBoolean', () => {
    test('returns Yes for true', () => {
      expect(formatBoolean(true)).toBe('Yes')
    })

    test('returns No for false', () => {
      expect(formatBoolean(false)).toBe('No')
    })

    test('returns Not provided for undefined', () => {
      expect(formatBoolean(undefined)).toBe('Not provided')
    })

    test('returns Not provided for null', () => {
      expect(formatBoolean(null)).toBe('Not provided')
    })
  })

  describe('valueText', () => {
    test('returns string value', () => {
      expect(valueText('Twin Heat M40i')).toBe('Twin Heat M40i')
    })

    test('returns Not provided for null', () => {
      expect(valueText(null)).toBe('Not provided')
    })

    test('returns Not provided for undefined', () => {
      expect(valueText(undefined)).toBe('Not provided')
    })

    test('returns Not provided for empty string', () => {
      expect(valueText('')).toBe('Not provided')
    })
  })

  describe('escapeHtml', () => {
    test('escapes HTML special characters', () => {
      expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
        '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'
      )
    })

    test('returns an empty string for null', () => {
      expect(escapeHtml(null)).toBe('')
    })
  })
})
