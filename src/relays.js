import http from 'node:http'
import { InstanceStatus } from '@companion-module/base'

const TIMEOUT = 5000

/** The command that switches a relay, for example 0 and 1 for relay 1 */
export const commandFor = (relay, on) => (relay - 1) * 2 + (on ? 1 : 0)

export class RelayBoard {
	#url
	#events
	#abort = new AbortController()

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the relay board')
			return
		}
		// The port is part of the path: the board's web server itself listens on port 80
		this.#url = `http://${host}/${port}/`
		events.onStatus(InstanceStatus.Ok)
	}

	destroy() {
		this.#abort.abort()
	}

	async send(command) {
		if (!this.#url) return
		try {
			await request(`${this.#url}${`${command}`.padStart(2, '0')}`, this.#abort.signal)
			this.#events.onStatus(InstanceStatus.Ok)
		} catch (err) {
			if (this.#abort.signal.aborted) return
			this.#events.onLog('error', `Switching the relay failed: ${err.message}`)
			this.#events.onStatus(InstanceStatus.ConnectionFailure, err.message)
		}
	}
}

/** fetch is too strict for the incomplete HTTP answers of these boards */
function request(url, signal) {
	return new Promise((resolve, reject) => {
		const req = http.request(url, { agent: false, insecureHTTPParser: true, signal, timeout: TIMEOUT }, (res) => {
			res.on('error', reject)
			res.on('end', resolve)
			res.resume()
		})
		req.on('timeout', () => req.destroy(new Error('The relay board does not answer')))
		req.on('error', reject)
		req.end()
	})
}
