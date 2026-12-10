export interface CampaignFormField {
	id: string
	label: string
	maxLength: number
	options: string[]
	required: boolean
	type: 'checkbox' | 'email' | 'number' | 'select' | 'tel' | 'text' | 'textarea'
}

export interface CampaignFormDefinition {
	closed: boolean
	fields: CampaignFormField[]
	revision: string
	title: string
}

export interface CampaignFormResult {
	error?: string
	fieldErrors?: Record<string, string>
	message?: string
}
