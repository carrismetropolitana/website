/* * */

// TODO: preencher com os dados reais de 2026 (valores, datas dos recordes, descrições e top 3 linhas).

import * as Icons from './icons';

/* * */

export const Review2026Badge = [
	'PAX_TOTAL',
	'RECORDES_DU',
	'KMS_TOTAL',
	'BRIDGES_TOTAL',
	'TRIPS_TOTAL',
	'LX_TOTAL',
	'RECORDES_SAB',
	'RECORDES_DOM',
	'GROWTH',
] as const;

export const Review2026BadgeToIcon: Record<typeof Review2026Badge[number], keyof typeof Icons> = {
	BRIDGES_TOTAL: 'BridgesTotalIcon',
	GROWTH: 'GrowthIcon',
	KMS_TOTAL: 'KmsTotalIcon',
	LX_TOTAL: 'LxTotalIcon',
	PAX_TOTAL: 'PaxTotalIcon',
	RECORDES_DOM: 'RecordesDomIcon',
	RECORDES_DU: 'RecordesDuIcon',
	RECORDES_SAB: 'RecordesSabIcon',
	TRIPS_TOTAL: 'TripsTotalIcon',
} as const;

type BadgeState = 'active' | 'hidden' | 'inactive';

export interface Review2026CardSchema {
	_group: string
	_group_title?: string
	area?: 1 | 2 | 3 | 4
	badges: {
		BRIDGES_TOTAL: BadgeState
		GROWTH: BadgeState
		KMS_TOTAL: BadgeState
		LX_TOTAL: BadgeState
		PAX_TOTAL: BadgeState
		RECORDES_DOM: BadgeState
		RECORDES_DU: BadgeState
		RECORDES_SAB: BadgeState
		TRIPS_TOTAL: BadgeState
	}
	color: string
	content: Review2026CardSchemaContentGroup[]
	description: string
	subtitle?: string
	title: string
}

export interface Review2026CardSchemaContentGroup {
	items: (Review2026CardSchemaContentItemBadge | Review2026CardSchemaContentItemLine)[]
	title?: string
}

export interface Review2026CardSchemaContentItemBadge {
	badge: typeof Review2026Badge[number]
	description: string
	type: 'badge'
	value: string
}

export interface Review2026CardSchemaContentItemLine {
	line_id: number
	type: 'lines'
}

/* * */

//
// Area Badges
const areaBadges: Record<typeof Review2026Badge[number], BadgeState> = {
	BRIDGES_TOTAL: 'inactive',
	GROWTH: 'active',
	KMS_TOTAL: 'inactive',
	LX_TOTAL: 'inactive',
	PAX_TOTAL: 'active',
	RECORDES_DOM: 'hidden',
	RECORDES_DU: 'active',
	RECORDES_SAB: 'hidden',
	TRIPS_TOTAL: 'active',
};

//
// Municipality Badges
const municipalityBadges: Record<typeof Review2026Badge[number], BadgeState> = {
	BRIDGES_TOTAL: 'inactive',
	GROWTH: 'active',
	KMS_TOTAL: 'active',
	LX_TOTAL: 'inactive',
	PAX_TOTAL: 'active',
	RECORDES_DOM: 'hidden',
	RECORDES_DU: 'inactive',
	RECORDES_SAB: 'hidden',
	TRIPS_TOTAL: 'inactive',
};

//
// Terminal Badges
const terminalBadges: Record<typeof Review2026Badge[number], BadgeState> = {
	BRIDGES_TOTAL: 'inactive',
	GROWTH: 'active',
	KMS_TOTAL: 'inactive',
	LX_TOTAL: 'inactive',
	PAX_TOTAL: 'active',
	RECORDES_DOM: 'hidden',
	RECORDES_DU: 'inactive',
	RECORDES_SAB: 'hidden',
	TRIPS_TOTAL: 'inactive',
};

/* * */

//
// AML Data
export const amlData: Review2026CardSchema[] = [
	//
	// Area Metropolitana de Lisboa

	{
		_group: 'área metropolitana de Lisboa',
		badges: {
			BRIDGES_TOTAL: 'inactive',
			GROWTH: 'active',
			KMS_TOTAL: 'active',
			LX_TOTAL: 'inactive',
			PAX_TOTAL: 'active',
			RECORDES_DOM: 'hidden',
			RECORDES_DU: 'inactive',
			RECORDES_SAB: 'hidden',
			TRIPS_TOTAL: 'active',
		},
		color: '#c61d23',
		content: [
			{
				items: [
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'KMS_TOTAL', description: 'total de quilómetros percorridos', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'área metropolitana de Lisboa',
	},

	//
	// Recordes

	{
		_group: 'área metropolitana de Lisboa',
		badges: {
			BRIDGES_TOTAL: 'hidden',
			GROWTH: 'inactive',
			KMS_TOTAL: 'inactive',
			LX_TOTAL: 'hidden',
			PAX_TOTAL: 'inactive',
			RECORDES_DOM: 'active',
			RECORDES_DU: 'active',
			RECORDES_SAB: 'active',
			TRIPS_TOTAL: 'inactive',
		},
		color: '#c61d23',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num dia útil', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num sábado', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num domingo / feriado', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Recordes',
	},

	//
	// Curiosidades

	{
		_group: 'área metropolitana de Lisboa',
		badges: {
			BRIDGES_TOTAL: 'active',
			GROWTH: 'inactive',
			KMS_TOTAL: 'inactive',
			LX_TOTAL: 'active',
			PAX_TOTAL: 'inactive',
			RECORDES_DOM: 'hidden',
			RECORDES_DU: 'inactive',
			RECORDES_SAB: 'hidden',
			TRIPS_TOTAL: 'inactive',
		},
		color: '#bb3e96',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados para Lisboa', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados sobre o Tejo', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Curiosidades',
	},
];

//
// Area Data
export const areaData: Review2026CardSchema[] = [
	{
		_group: 'por áreas',
		badges: areaBadges,
		color: '#3d85c6',
		content: [
			{
				items: [
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num dia útil', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num sábado', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num domingo / feriado', type: 'badge', value: '—' },
				],
				title: 'Recordes',
			},
		],
		description: '',
		subtitle: '(Amadora, Cascais, Lisboa, Oeiras, Sintra)',
		title: 'área 1',
	},
	{
		_group: 'por áreas',
		badges: areaBadges,
		color: '#3d85c6',
		content: [
			{
				items: [
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num dia útil', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num sábado', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num domingo / feriado', type: 'badge', value: '—' },
				],
				title: 'Recordes',
			},
		],
		description: '',
		subtitle: '(Loures, Mafra, Odivelas, Vila Franca de Xira)',
		title: 'área 2',
	},
	{
		_group: 'por áreas',
		badges: areaBadges,
		color: '#3d85c6',
		content: [
			{
				items: [
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num dia útil', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num sábado', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num domingo / feriado', type: 'badge', value: '—' },
				],
				title: 'Recordes',
			},
		],
		description: '',
		subtitle: '(Almada, Seixal, Sesimbra)',
		title: 'área 3',
	},
	{
		_group: 'por áreas',
		badges: areaBadges,
		color: '#3d85c6',
		content: [
			{
				items: [
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num dia útil', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num sábado', type: 'badge', value: '—' },
					{ badge: 'PAX_TOTAL', description: 'recorde de passageiros transportados num domingo / feriado', type: 'badge', value: '—' },
				],
				title: 'Recordes',
			},
		],
		description: '',
		subtitle: '(Alcochete, Barreiro, Moita, Montijo, Palmela, Setúbal)',
		title: 'área 4',
	},
];

//
// Municipality Data
export const municipalityData: Review2026CardSchema[] = [
	{
		_group: 'por município',
		area: 1,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Amadora',
	},
	{
		_group: 'por município',
		area: 1,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Cascais',
	},
	{
		_group: 'por município',
		area: 1,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Lisboa',
	},
	{
		_group: 'por município',
		area: 1,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Oeiras',
	},
	{
		_group: 'por município',
		area: 1,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Sintra',
	},
	{
		_group: 'por município',
		area: 2,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Loures',
	},
	{
		_group: 'por município',
		area: 2,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Mafra',
	},
	{
		_group: 'por município',
		area: 2,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Odivelas',
	},
	{
		_group: 'por município',
		area: 2,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Vila Franca de Xira',
	},
	{
		_group: 'por município',
		area: 3,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Almada',
	},
	{
		_group: 'por município',
		area: 3,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Seixal',
	},
	{
		_group: 'por município',
		area: 3,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Sesimbra',
	},
	{
		_group: 'por município',
		area: 4,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Alcochete',
	},
	{
		_group: 'por município',
		area: 4,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Barreiro',
	},
	{
		_group: 'por município',
		area: 4,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Moita',
	},
	{
		_group: 'por município',
		area: 4,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Montijo',
	},
	{
		_group: 'por município',
		area: 4,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Palmela',
	},
	{
		_group: 'por município',
		area: 4,
		badges: municipalityBadges,
		color: '#0c807e',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'TRIPS_TOTAL', description: 'total de viagens realizadas', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
			{
				items: [
					// TODO: top 3 linhas de 2026
				],
				title: 'top 3 linhas',
			},
		],
		description: '',
		title: 'Setúbal',
	},
];

//
// Terminal Data
export const terminalsData: Review2026CardSchema[] = [
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Agualva-Cacém (Estação)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Portela de Sintra (Estação)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Gare do Oriente (Estação)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Pragal (Estação)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Amadora (Estação)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Cacilhas (Cais Fluvial)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Campo Grande (Metro)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Fogueteiro (Estação)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Odivelas (Metro)',
	},
	{
		_group: 'por terminal',
		badges: terminalBadges,
		color: '#fdb71a',
		content: [
			{
				items: [
					{ badge: 'PAX_TOTAL', description: 'total de passageiros transportados', type: 'badge', value: '—' },
					{ badge: 'GROWTH', description: 'percentagem de crescimento face a 2025', type: 'badge', value: '—' },
				],
			},
		],
		description: '',
		title: 'Pontinha (Metro)',
	},
];
