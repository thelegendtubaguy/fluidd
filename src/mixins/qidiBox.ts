import { Component, Mixins } from 'vue-property-decorator'
import { consola } from 'consola'
import FilesMixin from './files'
import { getAccessToken } from '@/store/socket/actions'
import { parseQidiFilamentDatabase, parseQidiFilamentList } from '@/util/qidi-box'
import { voAddonsRequest, voServiceApiBase } from '@/util/vo-addons'

@Component
export default class QidiBoxMixin extends Mixins(FilesMixin) {
  // Firmware before 01.01.07.01 resolves slot filaments only through officiall_filas_list.cfg. From 01.01.07.01,
  // Valve Oil's filament library gives QIDI's Box code its filaments, and its service serves them in the shape of
  // QIDI's filament-0.4.json.
  async loadQidiBoxFilaments () {
    if (this.$typedState.qidiBox.filamentList == null) {
      try {
        const response = await this.serverFilesGet<string>('config/officiall_filas_list.cfg', {
          responseType: 'text',
          transformResponse: [(value: string) => value]
        })

        this.$typedCommit('qidiBox/setFilamentList', parseQidiFilamentList(response.data))
      } catch (error) {
        consola.debug('[QidiBox] filament list unavailable', error)
      }
    }

    if (this.$typedState.qidiBox.filamentDatabase == null && this.$typedGetters['qidiBox/getHasController']) {
      const base = voServiceApiBase('vo-filaments', this.$typedState.config.apiUrl, window.location)

      if (!base) {
        return
      }

      try {
        let token: string | null = null

        try {
          token = await getAccessToken(this.$typedGetters['config/getTokenKeys'])
        } catch {
          token = null
        }

        const filaments = parseQidiFilamentDatabase(await voAddonsRequest(base, '/qidi.json', { token }))

        this.$typedCommit('qidiBox/setFilamentDatabase', filaments.length ? filaments : null)
      } catch (error) {
        consola.debug('[QidiBox] filament library unavailable', error)
      }
    }
  }
}
