const CONTENT = { type: 'textinput', id: 'content', label: 'Content Name', default: '', useVariables: true }

export function getActions(instance) {
	const action = (name, options, callback) => ({
		name,
		options,
		callback: ({ options }) => instance.device && callback(instance.device, options),
	})
	const content = (name, callback) =>
		action(name, [CONTENT], (device, { content }) => {
			if (content) callback(device, content)
		})
	return {
		tap_action: content('Content Tap', (device, content) => {
			const state = device.getState(content)
			if (state === 'paused') device.resume(content)
			else if (state === 'playing') device.stop(content)
			else device.play(content)
		}),
		play_action: content('Content Play', (device, content) => device.play(content)),
		resume_action: content('Content Resume', (device, content) => device.resume(content)),
		pause_action: content('Content Pause', (device, content) => device.pause(content)),
		stop_action: content('Content Stop', (device, content) => device.stop(content)),
		stopall_action: action('Stop all contents', [], (device) => device.stopAll()),
		gotofm_action: action(
			'Content goto FrameMarker',
			[CONTENT, { type: 'textinput', id: 'framemarker', label: 'FrameMarker Name', default: '', useVariables: true }],
			(device, { content, framemarker }) => {
				if (content && framemarker) device.goToFrameMarker(content, framemarker)
			},
		),
		gotonextfm_action: content('Content next FrameMarker', (device, content) => device.nextFrameMarker(content)),
		gotoprevfm_action: content('Content previous FrameMarker', (device, content) =>
			device.previousFrameMarker(content),
		),
		command_action: action(
			'Execute command',
			[{ type: 'textinput', id: 'command', label: 'Command', default: '', useVariables: true }],
			(device, { command }) => {
				if (command) device.send(command)
			},
		),
	}
}
