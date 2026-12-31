import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, DEFAULT_RELAYS, getConfigFields } from './config.js'
import { getPresets } from './presets.js'
import { RelayBoard } from './relays.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class SainSmartInstance extends InstanceBase {
	/** @type {RelayBoard | undefined} */
	device

	async init(config) {
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		const relayCount = Number(config.relay_nr) || DEFAULT_RELAYS
		this.setActionDefinitions(getActions(this, relayCount))
		const { structure, presets } = getPresets(relayCount)
		this.setPresetDefinitions(structure, presets)
		this.device = new RelayBoard(
			{ host: config.host, port: config.port || DEFAULT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
