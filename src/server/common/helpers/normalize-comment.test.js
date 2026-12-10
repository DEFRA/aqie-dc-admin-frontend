import { describe, expect, test } from 'vitest'
import { normalizeComment } from './normalize-comment.js'

describe('#normalizeComment', () => {
  test('returns empty string for null', () => {
    expect(normalizeComment(null)).toBe('')
  })

  test('returns empty string for undefined', () => {
    expect(normalizeComment(undefined)).toBe('')
  })

  test('returns string comments unchanged', () => {
    const comment =
      '[05/04/2016 12:16] Data Entry User / Data Entry (Legacy.user@example.com): The first comment.'
    expect(normalizeComment(comment)).toBe(comment)
  })

  test('formats a structured comment with all fields', () => {
    expect(
      normalizeComment({
        date: '05/04/2016 12:16',
        user: 'Data Entry User',
        role: 'Data Entry',
        email: 'Legacy.user@example.com',
        text: 'The first comment.'
      })
    ).toBe(
      '[05/04/2016 12:16] Data Entry User / Data Entry (Legacy.user@example.com): The first comment.'
    )
  })

  test('formats a structured comment with user but no role', () => {
    expect(normalizeComment({ user: 'Admin', text: 'A note.' })).toBe(
      'Admin A note.'
    )
  })

  test('omits missing optional fields', () => {
    expect(normalizeComment({ text: 'Just a note.' })).toBe('Just a note.')
  })
})
