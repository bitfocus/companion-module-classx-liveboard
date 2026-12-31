import { combineRgb } from '@companion-module/base'

const BLACK = combineRgb(0, 0, 0)

export const FEEDBACKS = {
	stopped_content: { name: 'Content stopped', state: 'stopped', style: { bgcolor: BLACK } },
	paused_content: {
		name: 'Content paused',
		state: 'paused',
		style: { bgcolor: combineRgb(255, 255, 0), color: BLACK },
	},
	playing_content: { name: 'Content playing', state: 'playing', style: { bgcolor: combineRgb(255, 140, 0) } },
}

export function getFeedbacks(instance) {
	return Object.fromEntries(
		Object.entries(FEEDBACKS).map(([id, { name, state, style }]) => [
			id,
			{
				type: 'boolean',
				name,
				defaultStyle: style,
				options: [{ type: 'textinput', id: 'content', label: 'Content Name', default: '', useVariables: true }],
				callback: ({ options }) => (instance.device?.getState(options.content) ?? 'stopped') === state,
			},
		]),
	)
}
