import { formatProbeOffsetMm, voProbeOffsetNotice, voProbeOffsetNoticeText } from '../vo-probe-offset-notice'

describe('voProbeOffsetNotice', () => {
  it.each([
    ['absent', undefined],
    ['null', null],
    ['a list', [true]],
    ['without pending', { from: 0.1, to: 0, adjust: -0.1 }],
    ['confirmed', { pending: false, from: 0.1, to: 0, adjust: -0.1 }],
    ['pending as a string', { pending: 'true', from: 0.1, to: 0, adjust: -0.1 }]
  ])('shows nothing when the object is %s', (_, state) => {
    expect(voProbeOffsetNotice(state)).toBeNull()
  })

  it('keeps the offsets while pending', () => {
    expect(voProbeOffsetNotice({ pending: true, from: -0.05, to: 0, adjust: 0.05 }))
      .toEqual({ from: -0.05, to: 0, adjust: 0.05 })
  })

  it.each([
    ['missing', {}],
    ['null', { from: null, to: null, adjust: null }],
    ['not numbers', { from: '0.1', to: true, adjust: Number.NaN }]
  ])('reads offsets that are %s as unknown', (_, offsets) => {
    expect(voProbeOffsetNotice({ pending: true, ...offsets }))
      .toEqual({ from: null, to: null, adjust: null })
  })
})

describe('formatProbeOffsetMm', () => {
  it.each([
    [0, false, '0.000'],
    [0.05, false, '0.050'],
    [-0.0251, false, '-0.025'],
    [-0.0001, false, '0.000'],
    [0.05, true, '+0.050'],
    [-0.05, true, '-0.050'],
    [0, true, '+0.000'],
    [-0.0004, true, '+0.000'],
    [1.2346, true, '+1.235']
  ])('formats %s (signed: %s) as %s', (value, signed, expected) => {
    expect(formatProbeOffsetMm(value, signed)).toBe(expected)
  })
})

describe('voProbeOffsetNoticeText', () => {
  it('says prints come out closer to the bed when adjust is positive', () => {
    expect(voProbeOffsetNoticeText({ from: -0.1, to: 0, adjust: 0.1 })).toEqual({
      reset: { from: '-0.100', to: '0.000', distance: '0.100', direction: 'closer' },
      adjust: '+0.100'
    })
  })

  it('says prints come out farther from the bed when adjust is negative', () => {
    expect(voProbeOffsetNoticeText({ from: 0.125, to: 0.05, adjust: -0.075 })).toEqual({
      reset: { from: '0.125', to: '0.050', distance: '0.075', direction: 'farther' },
      adjust: '-0.075'
    })
  })

  it('keeps the adjustment when an offset is unknown', () => {
    expect(voProbeOffsetNoticeText({ from: null, to: 0, adjust: 0.02 }))
      .toEqual({ reset: null, adjust: '+0.020' })
  })

  it.each([
    ['unknown', null],
    ['zero', 0],
    ['below a micron', 0.0004]
  ])('leaves out the numbers when adjust is %s', (_, adjust) => {
    expect(voProbeOffsetNoticeText({ from: 0, to: 0, adjust }))
      .toEqual({ reset: null, adjust: null })
  })
})
