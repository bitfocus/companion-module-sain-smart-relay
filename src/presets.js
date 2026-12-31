import { combineRgb } from '@companion-module/base'
import { getRelayChoices } from './actions.js'

const STATES = [
	{ id: 'relay_on', name: 'Relay ON', on: true, bgcolor: combineRgb(0, 204, 0) },
	{ id: 'relay_off', name: 'Relay OFF', on: false, bgcolor: combineRgb(255, 0, 0) },
]

export function getPresets(relayCount) {
	const presets = {}
	const structure = STATES.map(({ id: actionId, name, on, bgcolor }) => ({
		id: actionId,
		name,
		definitions: getRelayChoices(relayCount, on).map(({ id, label }) => {
			const presetId = `${actionId}_${id}`
			presets[presetId] = {
				type: 'simple',
				name: label,
				style: { text: label, size: 18, color: combineRgb(255, 255, 255), bgcolor },
				steps: [{ down: [{ actionId, options: { action: id } }], up: [] }],
				feedbacks: [],
			}
			return presetId
		}),
	}))
	return { structure, presets }
}
