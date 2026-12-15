import { describe, expect, it } from 'vitest'
import { isIOS, isStandalone, resolvePushStatus, urlBase64ToUint8Array } from './platform'

describe('platform', () => {
  it('detects iOS, including iPadOS as Mac', () => {
    expect(
      isIOS({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', maxTouchPoints: 5 }),
    ).toBe(true)
    expect(isIOS({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 5 })).toBe(
      true,
    )
    expect(isIOS({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 0 })).toBe(
      false,
    )
    expect(isIOS({ userAgent: 'Mozilla/5.0 (Linux; Android 14)', maxTouchPoints: 5 })).toBe(false)
  })
  it('detects standalone', () => {
    expect(isStandalone({ standalone: true }, false)).toBe(true)
    expect(isStandalone({}, true)).toBe(true)
    expect(isStandalone({ standalone: false }, false)).toBe(false)
  })
  it('decodes base64url', () => {
    expect([...urlBase64ToUint8Array('AQID')]).toEqual([1, 2, 3])
    expect([...urlBase64ToUint8Array('-_8')]).toEqual([251, 255])
  })
  it('resolves status in priority order', () => {
    const base = {
      configured: true,
      ios: false,
      standalone: false,
      supported: true,
      permission: 'default' as NotificationPermission,
      subscribed: false,
    }
    expect(resolvePushStatus({ ...base, configured: false })).toBe('not-configured')
    expect(resolvePushStatus({ ...base, ios: true, supported: false })).toBe('ios-needs-install')
    expect(resolvePushStatus({ ...base, ios: true, standalone: true })).toBe('prompt')
    expect(resolvePushStatus({ ...base, supported: false })).toBe('unsupported')
    expect(resolvePushStatus({ ...base, permission: 'denied' })).toBe('denied')
    expect(resolvePushStatus({ ...base, permission: 'granted', subscribed: true })).toBe(
      'subscribed',
    )
    expect(resolvePushStatus({ ...base, permission: 'granted' })).toBe('prompt')
  })
})
