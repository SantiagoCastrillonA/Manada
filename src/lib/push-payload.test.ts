import { describe, expect, it } from 'vitest'
import { buildNotification, parsePushPayload, resolveClickTarget } from './push-payload'

const origin = 'https://manada.example'

describe('parsePushPayload', () => {
  it('parses a server payload', () => {
    const p = parsePushPayload(
      JSON.stringify({ title: 'T', body: 'B', url: '/x', reminder_id: 'r1', kind: 'medication' }),
    )
    expect(p).toEqual({ title: 'T', body: 'B', url: '/x', reminder_id: 'r1', kind: 'medication' })
  })
  it.each([[null], [undefined], ['no json'], ['null'], ['"str"'], ['{"title":5}']])(
    'falls back on %s',
    (raw) => {
      const p = parsePushPayload(raw as string)
      expect(p.title).toBe('Manada')
      expect(p.url).toBe('/')
    },
  )
})

describe('buildNotification', () => {
  it('adds actions, tag and data for medication', () => {
    const { options } = buildNotification(
      parsePushPayload(
        '{"title":"T","url":"/recordatorios/r1","reminder_id":"r1","kind":"medication"}',
      ),
    )
    expect(options.tag).toBe('r1')
    expect(options.actions?.map((a) => a.action)).toEqual(['given', 'snooze'])
    expect(options.data).toEqual({
      url: '/recordatorios/r1',
      reminder_id: 'r1',
      kind: 'medication',
    })
  })
  it('has no actions for other kinds', () => {
    const { options } = buildNotification(parsePushPayload('{"title":"T","kind":"vaccine"}'))
    expect(options).not.toHaveProperty('actions')
    expect(options).not.toHaveProperty('tag')
  })
})

describe('resolveClickTarget', () => {
  const data = { url: '/recordatorios/r1' }
  it('plain click goes to the url', () => {
    expect(resolveClickTarget(data, '', origin)).toBe('/recordatorios/r1')
  })
  it('actions add ?action=', () => {
    expect(resolveClickTarget(data, 'given', origin)).toBe('/recordatorios/r1?action=given')
    expect(resolveClickTarget(data, 'snooze', origin)).toBe('/recordatorios/r1?action=snooze')
  })
  it('ignores unknown actions', () => {
    expect(resolveClickTarget(data, 'other', origin)).toBe('/recordatorios/r1')
  })
  it.each([
    ['https://evil.example/x'],
    ['//evil.example'],
    ['/\\evil.example'],
    ['javascript:1'],
    [5],
  ])('rejects %s', (url) => {
    expect(resolveClickTarget({ url }, 'given', origin)).toBe('/')
  })
  it('handles missing data', () => {
    expect(resolveClickTarget(undefined, '', origin)).toBe('/')
  })
})
