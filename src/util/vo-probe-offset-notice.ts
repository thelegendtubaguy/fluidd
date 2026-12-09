export interface VoProbeOffsetNotice {
  from: number | null;
  to: number | null;
  adjust: number | null;
}

export interface VoProbeOffsetNoticeText {
  /** The offsets and how far prints moved, when Valve Oil reported them. */
  reset: {
    from: string;
    to: string;
    distance: string;
    direction: 'closer' | 'farther';
  } | null;
  /** The change to the print Z offset that prints as before, signed. */
  adjust: string | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' &&
  value != null &&
  !Array.isArray(value)
)

const finiteOrNull = (value: unknown): number | null => (
  typeof value === 'number' && Number.isFinite(value)
    ? value
    : null
)

/**
 * Valve Oil's vo_probe_offset_notice, while it waits for the operator to
 * confirm that the probe Z offset was reset to QIDI's. Null when the object is
 * absent (a Valve Oil without it), not the expected shape, or not pending.
 */
export const voProbeOffsetNotice = (state: unknown): VoProbeOffsetNotice | null => {
  if (!isRecord(state) || state.pending !== true) {
    return null
  }

  return {
    from: finiteOrNull(state.from),
    to: finiteOrNull(state.to),
    adjust: finiteOrNull(state.adjust)
  }
}

/**
 * Millimetres to three decimals, with no negative zero, and with a sign when
 * signed is set.
 */
export const formatProbeOffsetMm = (value: number, signed = false): string => {
  const text = Math.abs(value).toFixed(3)
  const negative = value < 0 && Number(text) !== 0

  if (negative) {
    return `-${text}`
  }

  return signed
    ? `+${text}`
    : text
}

/**
 * The numbers the dialog shows. A positive adjust means the nozzle now sits
 * lower, so prints come out closer to the bed than before. An adjust that
 * rounds to zero has no direction, so the reset sentence is left out with it.
 */
export const voProbeOffsetNoticeText = (notice: VoProbeOffsetNotice): VoProbeOffsetNoticeText => {
  const { from, to, adjust } = notice

  if (adjust == null || Number(Math.abs(adjust).toFixed(3)) === 0) {
    return { reset: null, adjust: null }
  }

  return {
    reset: from != null && to != null
      ? {
          from: formatProbeOffsetMm(from),
          to: formatProbeOffsetMm(to),
          distance: formatProbeOffsetMm(Math.abs(adjust)),
          direction: adjust > 0 ? 'closer' : 'farther'
        }
      : null,
    adjust: formatProbeOffsetMm(adjust, true)
  }
}
