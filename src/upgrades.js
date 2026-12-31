import { DEFAULT_EVENT_PORT, DEFAULT_PORT } from './config.js'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the ports were text, and logging the protocol was a setting
	(_context, { config }) => {
		if (!config) return { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		const { protocollog: _, ...updatedConfig } = config
		updatedConfig.port = Number(config.port) || DEFAULT_PORT
		updatedConfig.eventport = Number(config.eventport) || DEFAULT_EVENT_PORT
		return { updatedConfig, updatedActions: [], updatedFeedbacks: [] }
	},
]
