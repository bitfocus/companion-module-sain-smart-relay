import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { RelayBoard, commandFor } from '../src/relays.js'

test('switches a relay on a board that closes the connection without a proper answer', async (t) => {
	const requests = []
	const server = net
		.createServer((socket) => {
			socket.on('error', () => {})
			socket.once('data', (data) => {
				requests.push(data.toString().split('\r\n')[0])
				socket.end('HTTP/1.1 200 OK\r\n\r\n<html>')
			})
		})
		.listen(0, '127.0.0.1')
	await once(server, 'listening')
	t.after(() => server.close())
	const statuses = []
	const board = new RelayBoard(
		{ host: `127.0.0.1:${server.address().port}`, port: 30000 },
		{ onStatus: (status) => statuses.push(status), onLog: () => {} },
	)
	await board.send(commandFor(2, true))
	assert.deepEqual(requests, ['GET /30000/03 HTTP/1.1'])
	assert.deepEqual(statuses, ['ok', 'ok'])
})
