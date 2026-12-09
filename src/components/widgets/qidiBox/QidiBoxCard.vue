<template>
  <collapsable-card
    :title="$t('app.qidi_box.title.qidi_box')"
    icon="$qidiBox"
    draggable
    layout-path="dashboard.box-card"
  >
    <template #menu>
      <app-btn
        small
        class="me-1 my-1"
        :disabled="mappingLocked"
        @click="mapping = true"
      >
        <v-icon
          small
          class="me-1"
        >
          $pencil
        </v-icon>
        {{ $t('app.qidi_box.title.tool_mapping') }}
      </app-btn>
      <app-btn
        small
        class="me-1 my-1"
        @click="settings = true"
      >
        <v-icon
          small
          class="me-1"
        >
          $cog
        </v-icon>
        {{ $t('app.qidi_box.btn.box_settings') }}
      </app-btn>
    </template>

    <div class="pa-3 qidi-box-card">
      <qidi-box-flow
        :slots="slots"
        :box-count="boxCount"
        :climates="climates"
        :selected="selected"
        :loaded-slot="loadedSlot"
        :hub-slot="hubSlot"
        :toolhead-slot="toolheadSlot"
        :hub-triggered="hub === 0"
        :tools-by-slot="toolsBySlot"
        :reload-groups="reloadGroups"
        :busy="busy && !flowPaused"
        :step="taskStep"
        @select="selected = $event"
        @tool-click="handleToolClick"
      />

      <v-alert
        v-if="waitingForFilament"
        text
        dense
        type="info"
        class="mt-3 mb-0 qidi-box-card__failure"
      >
        <div class="font-weight-medium">
          {{ $t('app.qidi_box.msg.waiting_filament') }}
        </div>
        <div class="text-body-2">
          {{ $t('app.qidi_box.msg.waiting_filament_hint') }}
        </div>
        <div class="mt-2 qidi-box-card__failure-actions">
          <app-btn
            small
            :disabled="flowCommandDisabled"
            @click="sendFlowCommand('FLOW_STOP')"
          >
            <v-icon
              small
              left
            >
              $stop
            </v-icon>
            {{ $t('app.qidi_box.btn.stop') }}
          </app-btn>
        </div>
      </v-alert>

      <v-alert
        v-else-if="flowPaused"
        text
        dense
        type="error"
        class="mt-3 mb-0 qidi-box-card__failure"
      >
        <div class="font-weight-medium">
          {{ failedStep }}
        </div>
        <div
          v-for="problem in problems"
          :key="`problem:${problem}`"
          class="text-body-2"
        >
          {{ problem }}
        </div>
        <div class="text-caption mt-1">
          {{ $t('app.qidi_box.msg.flow_failed_help') }}
        </div>
        <div class="mt-2 qidi-box-card__failure-actions">
          <app-btn
            small
            color="primary"
            :disabled="flowCommandDisabled"
            @click="sendFlowCommand('FLOW_RETRY')"
          >
            <v-icon
              small
              left
            >
              $refresh
            </v-icon>
            {{ $t('app.qidi_box.btn.retry') }}
          </app-btn>
          <app-btn
            small
            :disabled="flowCommandDisabled"
            @click="sendFlowCommand('FLOW_STOP')"
          >
            <v-icon
              small
              left
            >
              $stop
            </v-icon>
            {{ $t('app.qidi_box.btn.stop') }}
          </app-btn>
        </div>
      </v-alert>

      <div class="mt-3 pa-3 rounded-lg qidi-box-card__sheet">
        <div class="d-flex align-center">
          <div class="text-overline text--secondary qidi-box-card__overline">
            {{ overline }}
          </div>
          <v-spacer />
          <v-tooltip top>
            <template #activator="{ on, attrs }">
              <app-btn
                icon
                small
                :disabled="slotControlsDisabled"
                :aria-label="$t('app.qidi_box.btn.read_rfid')"
                v-bind="attrs"
                v-on="on"
                @click="readRfid"
              >
                <v-icon small>
                  $qidiBoxRfid
                </v-icon>
              </app-btn>
            </template>
            <span>{{ $t('app.qidi_box.btn.read_rfid') }}</span>
          </v-tooltip>
          <v-tooltip
            v-if="canEditFilament"
            top
          >
            <template #activator="{ on, attrs }">
              <app-btn
                icon
                small
                :disabled="busy || !current.present"
                :aria-label="$t('app.qidi_box.btn.edit_filament')"
                v-bind="attrs"
                v-on="on"
                @click="editing = true"
              >
                <v-icon small>
                  $pencil
                </v-icon>
              </app-btn>
            </template>
            <span>{{ $t('app.qidi_box.btn.edit_filament') }}</span>
          </v-tooltip>
          <v-tooltip
            v-if="canWriteTag"
            top
          >
            <template #activator="{ on, attrs }">
              <app-btn
                icon
                small
                :disabled="busy || currentExternal"
                :aria-label="$t('app.qidi_box.btn.write_tag')"
                v-bind="attrs"
                v-on="on"
                @click="writingTag = true"
              >
                <v-icon small>
                  $qidiBoxWriteTag
                </v-icon>
              </app-btn>
            </template>
            <span>{{ $t('app.qidi_box.btn.write_tag') }}</span>
          </v-tooltip>
        </div>
        <div
          v-if="current.present && current.name"
          class="text-subtitle-1 font-weight-medium d-flex align-center qidi-box-card__name"
        >
          <span
            class="qidi-box-card__swatch"
            :style="{ backgroundColor: current.color || 'transparent' }"
          />
          {{ current.name }}
        </div>
        <div
          v-else
          class="text-subtitle-1 font-weight-medium text--secondary"
        >
          {{ current.present ? $t('app.qidi_box.label.unknown_filament') : $t('app.qidi_box.label.empty') }}
        </div>

        <div class="d-flex flex-wrap text-caption text--secondary mt-1 qidi-box-card__details">
          <span
            v-for="detail in details"
            :key="detail.key"
            class="d-inline-flex align-center"
            :class="{ 'amber--text': detail.key === 'rfid' }"
          >
            <v-icon
              v-if="detail.icon"
              x-small
              class="mr-1"
              :class="{ 'amber--text': detail.key === 'rfid' }"
            >
              {{ detail.icon }}
            </v-icon>
            {{ detail.text }}
          </span>
        </div>

        <div
          v-if="strandedRecovery"
          class="text-caption warning--text mt-2"
        >
          {{ strandedHint }}
        </div>

        <div class="mt-3 qidi-box-card__controls">
          <app-btn
            v-if="loadShown"
            small
            :disabled="actionDisabled(load)"
            @click="sendAction(load)"
          >
            <v-icon
              small
              left
            >
              $loadFilament
            </v-icon>
            {{ $t('app.qidi_box.btn.load') }}
          </app-btn>
          <app-btn
            small
            :disabled="actionDisabled(unload)"
            @click="sendAction(unload)"
          >
            <v-icon
              small
              left
            >
              $unloadFilament
            </v-icon>
            {{ $t('app.qidi_box.btn.unload') }}
          </app-btn>
          <app-btn
            small
            :disabled="actionDisabled(eject)"
            @click="sendAction(eject)"
          >
            <v-icon
              small
              left
            >
              $qidiBoxEject
            </v-icon>
            {{ $t('app.qidi_box.btn.eject') }}
          </app-btn>
          <app-btn
            v-if="canCut"
            small
            :disabled="cutDisabled"
            @click="cut"
          >
            <v-icon
              small
              left
            >
              $qidiBoxCut
            </v-icon>
            {{ $t('app.qidi_box.btn.cut') }}
          </app-btn>
          <app-btn-group
            v-if="canJog"
            divided
          >
            <v-tooltip top>
              <template #activator="{ on, attrs }">
                <app-btn
                  small
                  :disabled="jogDisabled"
                  v-bind="attrs"
                  v-on="on"
                  @click="jog(jogDistance)"
                >
                  <v-icon
                    small
                    left
                  >
                    $up
                  </v-icon>
                  {{ $t('app.qidi_box.btn.jog_in_short') }}
                </app-btn>
              </template>
              <span>{{ $t('app.qidi_box.btn.jog_in', { distance: jogDistance }) }}</span>
            </v-tooltip>
            <v-tooltip top>
              <template #activator="{ on, attrs }">
                <app-btn
                  small
                  :disabled="jogDisabled"
                  v-bind="attrs"
                  v-on="on"
                  @click="jog(-jogDistance)"
                >
                  <v-icon
                    small
                    left
                  >
                    $down
                  </v-icon>
                  {{ $t('app.qidi_box.btn.jog_out_short') }}
                </app-btn>
              </template>
              <span>{{ $t('app.qidi_box.btn.jog_out', { distance: jogDistance }) }}</span>
            </v-tooltip>
          </app-btn-group>
        </div>

        <div
          v-if="!canEditFilament && filamentDatabaseInvalid"
          class="text-caption error--text mt-2"
        >
          {{ $t('app.qidi_box.msg.filament_database_invalid') }}
        </div>
      </div>
    </div>

    <qidi-box-filament-dialog
      v-if="editing"
      v-model="editing"
      :box-slot="current"
      :busy="busy"
    />

    <qidi-box-tag-write-dialog
      v-if="writingTag"
      v-model="writingTag"
      :box-slot="current"
      :busy="busy"
    />

    <qidi-box-settings-dialog
      v-if="settings"
      v-model="settings"
    />

    <qidi-box-tool-map-dialog
      v-if="mapping"
      v-model="mapping"
      :slots="slots"
      :tool-map="toolMap"
      :locked="mappingLocked"
    />
  </collapsable-card>
</template>

<script lang="ts">
import { Component, Mixins, Watch } from 'vue-property-decorator'
import StateMixin from '@/mixins/state'
import { Waits } from '@/globals'
import QidiBoxMixin from '@/mixins/qidiBox'
import {
  QIDI_BOX_EXTERNAL_SLOT,
  qidiBoxHeatEndTime,
  qidiBoxHeatLeft,
  qidiBoxReloadGroups,
  qidiBoxSlotLabel,
  type QidiBoxClimate,
  type QidiBoxReloadGroups,
  type QidiBoxSlot
} from '@/util/qidi-box'
import { QIDI_BOX_STEP_UNKNOWN, type QidiBoxError, type QidiBoxStepText } from '@/util/qidi-box-task'
import QidiBoxFlow from './QidiBoxFlow.vue'
import QidiBoxToolMapDialog from './QidiBoxToolMapDialog.vue'
import QidiBoxFilamentDialog from './QidiBoxFilamentDialog.vue'
import QidiBoxSettingsDialog from './QidiBoxSettingsDialog.vue'
import QidiBoxTagWriteDialog from './QidiBoxTagWriteDialog.vue'

const [EJECT, LOAD, UNLOAD] = [0, 1, 2]
// Firmware 01.01.07.01 replaced E_BOX, E_LOAD, E_UNLOAD, and RFID_READ with multi_color_controller commands.
const COMMANDS = ['EJECT_FILAMENT_CONTROL', 'LOAD_FILAMENT_CONTROL', 'UNLOAD_FILAMENT_CONTROL']
const LEGACY_COMMANDS = ['E_BOX', 'E_LOAD', 'E_UNLOAD']
// Valve Oil's slot jog moves a slot's motor whatever its sensors read.
const JOG_COMMAND = 'VO_BOX_SLOT_JOG'
// Valve Oil's cut homes X and Y first if needed, and cuts with the nozzle cold. The same release unloads
// and ejects with COLD=1 without heating the nozzle.
const CUT_COMMAND = 'VO_CUT_FILAMENT'
// Valve Oil writes a filament to a Box spool's RFID tag on a USB Box running its Box firmware.
const WRITE_TAG_COMMAND = 'VO_BOX_RFID_WRITE'
const JOG_DISTANCE = 10
// How often the card counts down a Box's heat timer, in milliseconds. It shows whole minutes.
const HEAT_TICK = 10000

@Component({
  components: {
    QidiBoxFlow,
    QidiBoxToolMapDialog,
    QidiBoxFilamentDialog,
    QidiBoxSettingsDialog,
    QidiBoxTagWriteDialog
  }
})
export default class QidiBoxCard extends Mixins(StateMixin, QidiBoxMixin) {
  readonly externalSlot = QIDI_BOX_EXTERNAL_SLOT
  readonly eject = EJECT
  readonly load = LOAD
  readonly unload = UNLOAD
  readonly jogDistance = JOG_DISTANCE

  selected = 0
  editing = false
  writingTag = false
  mapping = false
  settings = false
  now = Date.now()
  heatTick: ReturnType<typeof setInterval> | undefined = undefined

  get boxCount (): number {
    return this.$typedGetters['qidiBox/getBoxCount']
  }

  get slots (): QidiBoxSlot[] {
    return this.$typedGetters['qidiBox/getSlots']
  }

  get current (): QidiBoxSlot {
    return this.slots.find(slot => slot.index === this.selected) ?? this.slots[this.slots.length - 1]
  }

  get currentExternal (): boolean {
    return this.current.index === QIDI_BOX_EXTERNAL_SLOT
  }

  // QIDI's Box load ignores Use QIDI Box (enable_box), so with the Box off, as when its tube is taken off for the
  // external spool, a Box slot's Load fed the slot's filament out of the hub. Valve Oil refuses that load; the card
  // hides it. Unload and Eject stay for a slot loaded before the Box was turned off.
  get boxEnabled (): boolean {
    return this.$typedGetters['qidiBox/getEnabled']
  }

  get loadShown (): boolean {
    return this.currentExternal || this.boxEnabled
  }

  get toolMap (): Record<number, number> {
    return this.$typedGetters['qidiBox/getToolMap']
  }

  get toolsBySlot (): Record<number, string[]> {
    const tools: Record<number, string[]> = {}

    for (const [tool, slot] of Object.entries(this.toolMap)) {
      (tools[slot] = tools[slot] ?? []).push(`T${tool}`)
    }

    return tools
  }

  get loadedSlot (): number | null {
    return this.$typedGetters['qidiBox/getLoadedSlot']
  }

  get lastLoadSlot (): number | null {
    return this.$typedGetters['qidiBox/getLastLoadSlot']
  }

  get hub (): number | null {
    return this.$typedGetters['qidiBox/getHubSensor']
  }

  get autoReload (): boolean {
    return this.$typedGetters['qidiBox/getAutoReload']
  }

  get reloadGroups (): QidiBoxReloadGroups {
    return this.autoReload ? qidiBoxReloadGroups(this.slots) : {}
  }

  get climates (): Record<number, QidiBoxClimate> {
    return Object.fromEntries(Array.from({ length: this.boxCount }, (_, i) => [i + 1, this.climate(i + 1)]))
  }

  get heatEndTimes (): (number | null)[] {
    const heat = this.$typedState.printer.printer.vo_box_heat

    return Array.from({ length: this.boxCount }, (_, i) => qidiBoxHeatEndTime(heat, i + 1))
  }

  get heatTiming (): boolean {
    return this.heatEndTimes.some(end => end != null)
  }

  get busy (): boolean {
    return this.$typedGetters['qidiBox/getBusy']
  }

  get externalUnload (): boolean {
    return this.$typedGetters['qidiBox/getExternalUnload']
  }

  get externalLoad (): boolean {
    return this.$typedGetters['qidiBox/getExternalLoad']
  }

  // QIDI's external-spool load waits for filament pushed into the toolhead and retries by itself; only Stop applies.
  get waitingForFilament (): boolean {
    return this.$typedGetters['qidiBox/getWaitingForFilament']
  }

  get mappingLocked (): boolean {
    return this.$typedGetters['qidiBox/getMappingLocked']
  }

  get hasController (): boolean {
    return this.$typedGetters['qidiBox/getHasController']
  }

  get canEditFilament (): boolean {
    return this.hasController
      ? this.$typedState.qidiBox.filamentDatabase != null
      : this.$typedState.qidiBox.filamentList != null
  }

  get filamentDatabaseInvalid (): boolean {
    return this.hasController && this.$typedState.qidiBox.filamentDatabaseInvalid
  }

  // The hub and toolhead sensors are shared by every slot. The hub sees the loaded slot's filament, or, while it is
  // parked, unloading, or stranded by a failed load, the slot recorded at the hub or last loaded; the toolhead sees
  // only the loaded slot's.
  get hubSlot (): number | null {
    if (this.hub !== 0) return null

    return this.loadedSlot != null && this.loadedSlot !== QIDI_BOX_EXTERNAL_SLOT
      ? this.loadedSlot
      : this.$typedGetters['qidiBox/getHubSlot']
  }

  get toolheadSlot (): number | null {
    return this.$typedGetters['qidiBox/getToolheadFilament'] ? this.loadedSlot : null
  }

  get flowPaused (): boolean {
    return this.$typedGetters['qidiBox/getFlowPaused']
  }

  get taskText (): QidiBoxStepText | null {
    return this.$typedGetters['qidiBox/getTaskText']
  }

  // What the running flow is doing; never the raw step ID.
  get taskStep (): string | null {
    if (this.flowPaused || this.taskText == null) return null

    return this.stepText(this.taskText)
  }

  get failedStep (): string {
    const text = this.taskText

    if (text == null || text.key === QIDI_BOX_STEP_UNKNOWN) return this.$t('app.qidi_box.step.failed_unknown').toString()

    return this.$t('app.qidi_box.step.failed', { step: this.stepText(text) }).toString()
  }

  get lastError (): QidiBoxError | null {
    return this.$typedGetters['qidiBox/getLastError']
  }

  // The failed step's console error, then QIDI's Box warnings.
  get problems (): string[] {
    const error = this.lastError
    const problems = error
      ? [error.code ? this.$t('app.qidi_box.msg.box_error', { ...error }).toString() : error.message]
      : []

    return [...new Set([...problems, ...this.$typedGetters['qidiBox/getWarnings']])]
  }

  get flowCommandDisabled (): boolean {
    return !this.klippyReady || this.hasWait(Waits.onQidiBoxFlow)
  }

  get strandedRecovery (): boolean {
    return this.$typedGetters['qidiBox/getStrandedRecovery'] && !this.hasWait(Waits.onQidiBoxFlow)
  }

  // The slot whose filament is stranded, when the card can tell; Valve Oil unloads or ejects only it.
  get strandedSlot (): number | null {
    return this.strandedRecovery ? this.$typedGetters['qidiBox/getHubSlot'] : null
  }

  get strandedHint (): string {
    const slot = this.strandedSlot

    if (slot == null) return this.$t('app.qidi_box.msg.stranded').toString()

    const label = qidiBoxSlotLabel(slot)

    return slot === this.current.index
      ? this.$t('app.qidi_box.msg.stranded_slot', { slot: label }).toString()
      : this.$t('app.qidi_box.msg.stranded_other', { slot: label }).toString()
  }

  get overline (): string {
    const tools = this.toolsBySlot[this.current.index] ?? []

    return [
      this.currentExternal ? this.$t('app.qidi_box.label.external_spool') : this.$t('app.qidi_box.label.slot', { slot: this.current.label }),
      tools.length ? tools.join(', ') : this.$t('app.qidi_box.label.no_tool'),
      this.loadedSlot === this.current.index ? this.$t('app.qidi_box.label.loaded') : null
    ].filter(Boolean).join(' · ')
  }

  get details (): { key: string, icon: string | null, text: string }[] {
    const { present, vendor, type, color, minTemp, maxTemp, boxMaxTemp, reading } = this.current
    const filament = present ? [vendor, type, color].filter(Boolean).join(' · ') : ''

    return [
      filament ? { key: 'filament', icon: null, text: filament } : null,
      minTemp != null && maxTemp != null
        ? { key: 'nozzle', icon: '$printer3dNozzle', text: this.$t('app.qidi_box.msg.nozzle_range', { min: minTemp, max: maxTemp }).toString() }
        : null,
      boxMaxTemp != null && boxMaxTemp > 0
        ? { key: 'drying', icon: '$fire', text: this.$t('app.qidi_box.msg.box_drying', { temp: boxMaxTemp }).toString() }
        : null,
      reading ? { key: 'rfid', icon: '$qidiBoxRfid', text: this.$t('app.qidi_box.msg.reading_rfid').toString() } : null,
      present && !this.currentExternal ? { key: 'reload', icon: '$sync', text: this.reloadText } : null
    ].filter((detail): detail is { key: string, icon: string | null, text: string } => detail != null)
  }

  get reloadText (): string {
    if (!this.autoReload) return this.$t('app.qidi_box.msg.auto_reload_off').toString()

    const group = this.reloadGroups[this.current.index]

    if (!group) return this.$t('app.qidi_box.msg.no_reload_backup').toString()

    return this.$t('app.qidi_box.msg.reload_with', {
      slots: group.members.filter(member => member !== this.current.index).map(qidiBoxSlotLabel).join(', ')
    }).toString()
  }

  get slotControlsDisabled (): boolean {
    return this.busy || this.currentExternal || !this.current.present
  }

  get canJog (): boolean {
    return JOG_COMMAND in this.$typedGetters['printer/getAvailableCommands']
  }

  // The jog refuses only while printing, paused, or the Box is busy, so an empty slot can still move.
  get jogDisabled (): boolean {
    return this.mappingLocked || this.currentExternal
  }

  // Writing needs the firmware filament database, whose QF IDs the tag carries.
  get canWriteTag (): boolean {
    return WRITE_TAG_COMMAND in this.$typedGetters['printer/getAvailableCommands'] &&
      this.hasController && this.$typedState.qidiBox.filamentDatabase != null
  }

  get canCut (): boolean {
    return CUT_COMMAND in this.$typedGetters['printer/getAvailableCommands']
  }

  // The cut refuses while printing, paused, or the Box is busy.
  get cutDisabled (): boolean {
    return this.mappingLocked || this.hasWait(Waits.onQidiBoxCut)
  }

  @Watch('boxCount')
  onBoxCountChanged () {
    if (!this.slots.some(slot => slot.index === this.selected)) this.selected = this.loadedSlot ?? 0
  }

  // Show the stranded slot, whose Unload and Eject recover it, when filament strands; another slot can still be
  // chosen afterwards.
  @Watch('strandedSlot', { immediate: true })
  onStrandedSlotChanged (slot: number | null) {
    if (slot != null) this.selected = slot
  }

  @Watch('klippyReady')
  @Watch('hasController', { immediate: true })
  onFilamentSourceChanged () {
    if (this.klippyReady) this.loadQidiBoxFilaments()
  }

  // Count down only while a Box has a heat timer.
  @Watch('heatEndTimes')
  @Watch('heatTiming', { immediate: true })
  onHeatTimingChanged () {
    this.now = Date.now()
    clearInterval(this.heatTick)
    this.heatTick = this.heatTiming ? setInterval(() => { this.now = Date.now() }, HEAT_TICK) : undefined
  }

  created () {
    if (this.loadedSlot != null) this.selected = this.loadedSlot
  }

  beforeDestroy () {
    clearInterval(this.heatTick)
  }

  climate (box: number): QidiBoxClimate {
    const sensor = this.$typedState.printer.printer[`aht20_f heater_box${box}`]
    const target = this.$typedState.printer.printer[`heater_generic heater_box${box}`]?.target

    return {
      humidity: sensor?.humidity != null ? Math.round(sensor.humidity) : null,
      temperature: sensor?.temperature != null ? Math.round(sensor.temperature) : null,
      target: target != null && target > 0 ? Math.round(target) : null,
      heatLeft: qidiBoxHeatLeft(this.heatEndTimes[box - 1] ?? null, this.now)
    }
  }

  // Filament at the inlet allows Eject and Load; the slot that last loaded, with filament at the hub, allows
  // Unload instead of Load. Filament stranded between the hub and the toolhead allows Unload and Eject even while a
  // failed flow is paused, for the slot at the hub when the card can tell, as Valve Oil refuses any other.
  // The external spool has no Box controls, except Load into an empty toolhead and Unload of filament at the toolhead,
  // each while the hub is clear.
  actionDisabled (action: number): boolean {
    if (this.currentExternal) {
      if (action === LOAD) return !this.externalLoad
      return action !== UNLOAD || !this.externalUnload
    }
    if (this.strandedRecovery && action !== LOAD && this.current.present) {
      return this.strandedSlot != null && this.strandedSlot !== this.current.index
    }
    if (this.slotControlsDisabled) return true

    const loaded = this.hub === 0 && this.lastLoadSlot === this.current.index

    if (action === LOAD) return loaded || !this.boxEnabled
    if (action === UNLOAD) return !loaded

    return false
  }

  sendAction (action: number) {
    if (this.actionDisabled(action)) return

    const { index } = this.current

    if (!this.hasController) {
      this.sendGcode(`${LEGACY_COMMANDS[action]} slot=${index}`)
      return
    }

    // COLD=1 is refused during a print, where the nozzle is heated for the print anyway. The external spool's unload
    // always heats.
    const cold = action !== LOAD && !this.currentExternal && this.canCut &&
      this.$typedState.printer.printer.print_stats?.state !== 'paused'

    this.sendGcode(`${COMMANDS[action]} SLOT=${index}${cold ? ' COLD=1' : ''}`)
  }

  readRfid () {
    if (this.slotControlsDisabled) return

    const { index } = this.current

    this.sendGcode(this.hasController ? `READ_RFID SLOT=${index}` : `RFID_READ SLOT=slot${index}`)
  }

  stepText (text: QidiBoxStepText): string {
    return this.$t(`app.qidi_box.step.${text.key}`, text.params).toString()
  }

  sendFlowCommand (command: 'FLOW_RETRY' | 'FLOW_STOP') {
    if (this.flowCommandDisabled) return

    this.sendGcode(command, Waits.onQidiBoxFlow)
  }

  jog (distance: number) {
    if (this.jogDisabled) return

    this.sendGcode(`${JOG_COMMAND} SLOT=${this.current.index} DISTANCE=${distance}`)
  }

  cut () {
    if (this.cutDisabled) return

    this.sendGcode(CUT_COMMAND, Waits.onQidiBoxCut)
  }

  handleToolClick (entry: { tool: number, slot: number }) {
    if (this.mappingLocked) {
      this.selected = entry.slot
    } else {
      this.mapping = true
    }
  }
}
</script>

<style lang="scss" scoped>
// Shared by the flow, units, spools, and nozzle. The surface matches the card (Vuetify's elevation 1), so labels and
// spool holes can mask the strands behind them.
.theme--dark .qidi-box-card {
  --qidi-box-surface: #{map-get($material-dark-elevation-colors, '1')};
  --qidi-box-block: #3a3a3d;
  --qidi-box-edge: rgba(255, 255, 255, 0.35);
  --qidi-box-contrast: rgba(255, 255, 255, 0.7);
  --qidi-box-muted: rgba(255, 255, 255, 0.38);
  --qidi-box-track: rgba(255, 255, 255, 0.14);
  --qidi-box-line: rgba(255, 255, 255, 0.12);
  --qidi-box-tint: rgba(255, 255, 255, 0.06);
}

.theme--light .qidi-box-card {
  --qidi-box-surface: #ffffff;
  --qidi-box-block: #dcdcdf;
  --qidi-box-edge: rgba(0, 0, 0, 0.35);
  --qidi-box-contrast: rgba(0, 0, 0, 0.6);
  --qidi-box-muted: rgba(0, 0, 0, 0.38);
  --qidi-box-track: rgba(0, 0, 0, 0.12);
  --qidi-box-line: rgba(0, 0, 0, 0.12);
  --qidi-box-tint: rgba(0, 0, 0, 0.04);
}

.qidi-box-card__sheet {
  background: var(--qidi-box-tint);
}

.qidi-box-card__overline {
  line-height: 1.6;
}

.qidi-box-card__name {
  gap: 8px;
}

.qidi-box-card__swatch {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid rgba(128, 128, 128, 0.6);
}

.qidi-box-card__details {
  gap: 4px 14px;
}

.qidi-box-card__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.qidi-box-card__failure-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
