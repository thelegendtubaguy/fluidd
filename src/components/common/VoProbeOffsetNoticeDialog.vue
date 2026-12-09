<template>
  <app-dialog
    v-model="open"
    content-class="vo-probe-offset-notice"
    max-width="640"
    overlay-opacity="0.85"
    :scrollable="false"
    persistent
    no-actions
  >
    <template #title>
      <div class="vo-probe-offset-notice__title error--text">
        <v-icon
          color="error"
          x-large
          class="mr-3"
        >
          $alertCircle
        </v-icon>
        <span>{{ $t('app.vo_probe_offset.title') }}</span>
      </div>
    </template>

    <v-card-text class="vo-probe-offset-notice__body pt-4">
      <p v-if="text.reset">
        {{ $t(`app.vo_probe_offset.msg.reset_${text.reset.direction}`, text.reset) }}
      </p>
      <p>
        {{ $t('app.vo_probe_offset.msg.print_offset') }}
        <template v-if="text.adjust">
          {{ $t('app.vo_probe_offset.msg.print_as_before', { adjust: text.adjust }) }}
        </template>
      </p>
      <p class="font-weight-bold">
        {{ $t('app.vo_probe_offset.msg.blocked') }}
      </p>

      <v-alert
        v-if="error"
        type="error"
        dense
        text
        class="mb-0"
      >
        {{ $t('app.vo_probe_offset.msg.acknowledge_failed', { error }) }}
      </v-alert>
    </v-card-text>

    <v-divider />

    <v-card-actions class="pa-4">
      <v-spacer />
      <app-btn
        color="error"
        large
        type="button"
        :loading="sending"
        :disabled="sending"
        @click="acknowledge"
      >
        {{ $t('app.vo_probe_offset.btn.understand') }}
      </app-btn>
    </v-card-actions>
  </app-dialog>
</template>

<script lang="ts">
import { Component, Mixins, Watch } from 'vue-property-decorator'
import StateMixin from '@/mixins/state'
import { SocketActions } from '@/api/socketActions'
import { isSocketError } from '@/util/is-socket-error'
import { voProbeOffsetNoticeText, type VoProbeOffsetNotice, type VoProbeOffsetNoticeText } from '@/util/vo-probe-offset-notice'

// Valve Oil's reset of the probe Z offset to QIDI's, which the operator has to confirm before prints start.
// It covers every page for as long as vo_probe_offset_notice is pending, and only "I understand" closes it, by
// sending VO_PROBE_OFFSET_ACKNOWLEDGE. It closes when Klipper reports the notice confirmed, so it closes on every
// open client at once, and it doesn't show on a Valve Oil without the object.
@Component
export default class VoProbeOffsetNoticeDialog extends Mixins(StateMixin) {
  sending = false
  error = ''

  get notice (): VoProbeOffsetNotice | null {
    if (!this.socketReady || !this.klippyReady) {
      return null
    }

    return this.$typedGetters['printer/getVoProbeOffsetNotice']
  }

  get open (): boolean {
    return this.notice != null
  }

  set open (_: boolean) {
    // Closed only by Klipper reporting the notice confirmed.
  }

  get text (): VoProbeOffsetNoticeText {
    return this.notice
      ? voProbeOffsetNoticeText(this.notice)
      : { reset: null, adjust: null }
  }

  @Watch('open')
  onOpenChanged (value: boolean) {
    if (!value) {
      this.error = ''
    }
  }

  async acknowledge () {
    if (this.sending) return

    const script = 'VO_PROBE_OFFSET_ACKNOWLEDGE'

    this.sending = true
    this.error = ''
    this.addConsoleEntry(script)

    try {
      await SocketActions.printerGcodeScript(script, { suppressError: true })
    } catch (error) {
      this.error = isSocketError(error) ? error.message : String(error)
    } finally {
      this.sending = false
    }
  }
}
</script>

<style lang="scss" scoped>
  .vo-probe-offset-notice__title {
    display: flex;
    align-items: center;
    font-size: 1.75rem;
    font-weight: 700;
    line-height: 1.25;
    word-break: normal;
  }

  .vo-probe-offset-notice__body {
    font-size: 1.05rem;
    line-height: 1.6;
  }
</style>

<style lang="scss">
  .vo-probe-offset-notice .v-card {
    border-top: 6px solid var(--v-error-base);
  }

  // Full screen on phones has no overlay, so the card fills the screen instead.
  .vo-probe-offset-notice.v-dialog--fullscreen > .v-form {
    height: 100%;
  }

  .vo-probe-offset-notice.v-dialog--fullscreen .v-card {
    min-height: 100%;
  }
</style>
