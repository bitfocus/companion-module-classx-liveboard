import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_EVENT_PORT, DEFAULT_PORT, getConfigFields } from './config.js'
import { FEEDBACKS, getFeedbacks } from './feedbacks.js'
import { LiveBoard } from './liveboard.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class LiveBoardInstance extends InstanceBase {
	/** @type {LiveBoard | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new LiveBoard(
			{ host: config.host, port: config.port || DEFAULT_PORT, eventPort: config.eventport || DEFAULT_EVENT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onContents: (contents) => {
					const { structure, presets } = getPresets(contents)
					this.setPresetDefinitions(structure, presets)
				},
				onState: () => this.checkFeedbacks(...Object.keys(FEEDBACKS)),
			},
		)
		this.checkAllFeedbacks()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
