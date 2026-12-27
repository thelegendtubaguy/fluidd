<template>
  <v-alert
    v-if="!dismissed"
    type="info"
    icon="$info"
    class="app-vo-fluidd-removal-banner"
    dense
    dismissible
    tile
    @input="dismiss"
  >
    <strong>{{ $t('app.vo_fluidd_removal.title') }}</strong>
    <div>{{ $t('app.vo_fluidd_removal.msg.removal') }}</div>
    <div class="app-vo-fluidd-removal-banner__links">
      <a href="/valve-oil/">{{ $t('app.vo_fluidd_removal.btn.open_valve_oil_ui') }}</a>
      <a
        href="https://github.com/thelegendtubaguy/valve-oil/issues/new/choose"
        target="_blank"
        rel="noopener noreferrer"
      >{{ $t('app.vo_fluidd_removal.btn.file_issue') }}</a>
    </div>
  </v-alert>
</template>

<script lang="ts">
import Vue from 'vue'
import { Component } from 'vue-property-decorator'

const DISMISSED_KEY = 'vo-fluidd-removal.dismissed'

const loadDismissed = (): boolean => {
  try {
    return localStorage.getItem(DISMISSED_KEY) === 'true'
  } catch {
    return false
  }
}

// Tells operators that Valve Oil will remove Fluidd, on every page until dismissed in this browser. It scrolls with
// the page, so it never sits over a control.
@Component({})
export default class AppVoFluiddRemovalBanner extends Vue {
  dismissed = loadDismissed()

  dismiss () {
    this.dismissed = true

    try {
      localStorage.setItem(DISMISSED_KEY, 'true')
    } catch {
      // Private browsing can refuse storage; the announcement still clears for this page.
    }
  }
}
</script>

<style lang="scss" scoped>
  .app-vo-fluidd-removal-banner {
    margin-bottom: 0;
  }

  .app-vo-fluidd-removal-banner__links {
    display: flex;
    flex-wrap: wrap;
    column-gap: 1.5em;

    a {
      color: inherit;
      font-weight: 500;
      padding: 4px 0;
      text-decoration: underline;
    }
  }
</style>
