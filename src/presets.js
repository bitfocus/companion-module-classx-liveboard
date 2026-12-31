import { combineRgb } from '@companion-module/base'
import { FEEDBACKS } from './feedbacks.js'

/** @param {string[]} contents the contents of the LiveBoard project */
export function getPresets(contents) {
	const presets = Object.fromEntries(
		contents.map((content, i) => [
			`content_${i + 1}`,
			{
				type: 'simple',
				name: content,
				style: { text: content, size: 14, color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
				steps: [{ down: [{ actionId: 'tap_action', options: { content } }], up: [] }],
				feedbacks: Object.entries(FEEDBACKS).map(([feedbackId, { style }]) => ({
					feedbackId,
					options: { content },
					style,
				})),
			},
		]),
	)
	return { structure: [{ id: 'contents', name: 'Contents', definitions: Object.keys(presets) }], presets }
}
