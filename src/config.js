export const DEFAULT_PORT = 301
export const DEFAULT_EVENT_PORT = 401

export function getConfigFields() {
	const port = (id, label, initial) => ({ type: 'number', id, label, width: 6, default: initial, min: 1, max: 65535 })
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of LiveBoard',
			width: 12,
			default: '',
			minLength: 1,
		},
		port('port', 'Command port', DEFAULT_PORT),
		port('eventport', 'Event port', DEFAULT_EVENT_PORT),
	]
}
