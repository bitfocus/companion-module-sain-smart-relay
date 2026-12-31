import { commandFor } from './relays.js'

export function getRelayChoices(count, on) {
	return Array.from({ length: count }, (_, i) => ({
		id: `${commandFor(i + 1, on)}`,
		label: `Relay ${i + 1} ${on ? 'ON' : 'OFF'}`,
	}))
}

export function getActions(instance, relayCount) {
	const action = (on) => ({
		name: `Turn Relay ${on ? 'ON' : 'OFF'}`,
		options: [
			{
				type: 'dropdown',
				id: 'action',
				label: 'Relay',
				default: `${commandFor(1, on)}`,
				choices: getRelayChoices(relayCount, on),
				// Keeps buttons for the higher relays working while a smaller board is selected
				allowInvalidValues: true,
			},
		],
		callback: ({ options }) => instance.device?.send(options.action),
	})
	return { relay_on: action(true), relay_off: action(false) }
}
