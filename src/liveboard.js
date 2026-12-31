import { InstanceStatus, TCPHelper } from '@companion-module/base'

const QUERY_DELAY = 50
const FLUSH_DELAY = 100

/** The numbers LiveBoard sends as TYPE of an event */
const EVENT_STATES = { 2: 'stopped', 3: 'playing', 7: 'playing', 8: 'paused', 9: 'playing' }
const CONTENTS_CHANGED = ['0', '1']

const quote = (text) => `"${text.replaceAll('"', '\\"')}"`

export class LiveBoard {
	/** @type {Map<string, 'stopped' | 'playing' | 'paused'>} */
	#states = new Map()
	#commands
	#eventSocket
	#events
	#timers = new Set()
	#status
	#eventsConnected = false
	#awaitingContents = false

	/**
	 * @param {{ host: string, port: number, eventPort: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onContents: Function, onState: Function }} events
	 */
	constructor({ host, port, eventPort }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of LiveBoard')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#commands = this.#open(host, port, (status, message) => {
			this.#status = [status, message]
			this.#showStatus()
		})
		this.#commands.on('connect', () => {
			this.#awaitingContents = false
			this.#after(QUERY_DELAY, () => this.#queryContents())
		})
		this.#eventSocket = this.#open(host, eventPort, (status) => {
			this.#eventsConnected = status === InstanceStatus.Ok
			this.#showStatus()
		})
	}

	destroy() {
		for (const timer of this.#timers) clearTimeout(timer)
		this.#commands?.destroy()
		this.#eventSocket?.destroy()
	}

	getState(content) {
		return this.#states.get(content) ?? 'stopped'
	}

	play(content) {
		this.send(`LBC_PLAYCONTENT ${quote(content)}`)
	}

	resume(content) {
		this.send(`LBC_RESUMECONTENT ${quote(content)}`)
	}

	pause(content) {
		this.send(`LBC_PAUSECONTENT ${quote(content)}`)
	}

	stop(content) {
		this.send(`LBC_STOPCONTENT ${quote(content)}`)
	}

	stopAll() {
		this.send('LBC_STOPALL')
	}

	goToFrameMarker(content, marker) {
		this.send(`LBC_GOTO_FRAMEMARKER ${quote(content)} ${quote(marker)}`)
	}

	nextFrameMarker(content) {
		this.send(`LBC_GOTO_NEXT_FRAMEMARKER ${quote(content)}`)
	}

	previousFrameMarker(content) {
		this.send(`LBC_GOTO_PREVIOUS_FRAMEMARKER ${quote(content)}`)
	}

	/** @param {string} command */
	send(command) {
		if (!this.#commands?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#commands
			.sendAsync(`${command}\r\n`)
			.catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#open(host, port, onStatus) {
		const socket = new TCPHelper(host, port)
		let received = ''
		let flush
		const handleAll = (text) => {
			for (const line of text.split('\n')) if (line.trim()) this.#handle(line)
		}
		socket.on('status_change', onStatus)
		socket.on('error', (err) => this.#events.onLog('debug', `Network error on port ${port}: ${err.message}`))
		socket.on('connect', () => (received = ''))
		socket.on('data', (data) => {
			this.#cancel(flush)
			received += data.toString()
			const end = received.lastIndexOf('\n') + 1
			const complete = received.slice(0, end)
			received = received.slice(end)
			handleAll(complete)
			// Not every answer ends with a new line
			if (received)
				flush = this.#after(FLUSH_DELAY, () => {
					const rest = received
					received = ''
					handleAll(rest)
				})
		})
		return socket
	}

	#showStatus() {
		const [status, message] = this.#status ?? [InstanceStatus.Connecting]
		if (status === InstanceStatus.Ok && !this.#eventsConnected)
			this.#events.onStatus(
				InstanceStatus.UnknownWarning,
				'No connection to the event port, so feedbacks do not update',
			)
		else this.#events.onStatus(status, message)
	}

	#queryContents() {
		if (!this.#commands.isConnected) return
		this.#awaitingContents = true
		this.send('LBC_GETCONTENTS')
	}

	#handle(line) {
		this.#events.onLog('debug', `Received: ${line.trim()}`)
		const text = line.trim()
		if (/^(PING|Ok)/.test(text) || text.includes('Welcome to LiveBoard')) return
		if (text.startsWith('SERVEREVENT')) {
			this.#handleEvent(text)
		} else if (this.#awaitingContents) {
			this.#awaitingContents = false
			this.#events.onContents(parseContents(line))
		}
	}

	#handleEvent(text) {
		const [, type] = / TYPE="?(\d+)/.exec(text) ?? []
		const [, content] = / ID="(.*?)"(?= |$)/.exec(text) ?? / ID=(\S+)/.exec(text) ?? []
		if (CONTENTS_CHANGED.includes(type)) this.#queryContents()
		const state = EVENT_STATES[type]
		if (!state || !content) return
		this.#states.set(content, state)
		this.#events.onState()
	}

	#after(delay, callback) {
		const timer = setTimeout(() => {
			this.#timers.delete(timer)
			callback()
		}, delay)
		this.#timers.add(timer)
		return timer
	}

	#cancel(timer) {
		clearTimeout(timer)
		this.#timers.delete(timer)
	}
}

/** One content per carriage return, as "name",… */
export function parseContents(line) {
	return line
		.split('\r')
		.map((item) => item.trim().split(',')[0].replace(/^"|"$/g, ''))
		.filter(Boolean)
}
