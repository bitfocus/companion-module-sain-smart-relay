export const DEFAULT_PORT = 30000
export const DEFAULT_RELAYS = 8

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the relay board',
			width: 5,
			default: '',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'port',
			label: 'HTTP port (30000 by default)',
			width: 4,
			default: DEFAULT_PORT,
			min: 1,
			max: 65535,
		},
		{
			type: 'dropdown',
			id: 'relay_nr',
			label: 'Number of relays',
			width: 3,
			default: `${DEFAULT_RELAYS}`,
			choices: [
				{ id: '4', label: '4' },
				{ id: '8', label: '8' },
				{ id: '16', label: '16' },
			],
		},
	]
}
