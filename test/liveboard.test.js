import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { LiveBoard, parseContents } from '../src/liveboard.js'

test('reads the content list', () => {
	assert.deepEqual(parseContents('"Lower third",1,2\r"Score",3\r'), ['Lower third', 'Score'])
})

test('follows the state of a content', async (t) => {
	const commands = net.createServer().listen(0, '127.0.0.1')
	const events = net.createServer().listen(0, '127.0.0.1')
	await Promise.all([once(commands, 'listening'), once(events, 'listening')])
	const changed = Promise.withResolvers()
	const device = new LiveBoard(
		{ host: '127.0.0.1', port: commands.address().port, eventPort: events.address().port },
		{ onStatus: () => {}, onLog: () => {}, onContents: () => {}, onState: () => changed.resolve() },
	)
	t.after(() => {
		device.destroy()
		commands.close()
		events.close()
	})
	const [socket] = await once(events, 'connection')
	assert.equal(device.getState('Lower third'), 'stopped')
	socket.write('SERVEREVENT TYPE=3 ID="Lower ')
	socket.write('third"\r\n')
	await changed.promise
	assert.equal(device.getState('Lower third'), 'playing')
})
