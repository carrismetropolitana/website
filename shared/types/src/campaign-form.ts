/* * */

/**
 * A field of a campaign form, as sent to the frontend.
 */
export interface CampaignFormField {
	id: string
	label: string
	/**
	 * Maximum number of characters accepted. Zero for checkboxes.
	 */
	maxLength: number
	/**
	 * Choices of a 'select' field. Empty for the other types.
	 */
	options: string[]
	required: boolean
	type: 'checkbox' | 'email' | 'number' | 'select' | 'tel' | 'text' | 'textarea'
}

/* * */

/**
 * Public definition of a campaign form.
 */
export interface CampaignFormDefinition {
	/**
	 * A closed form no longer accepts answers.
	 */
	closed: boolean
	fields: CampaignFormField[]
	/**
	 * Changes whenever the form is updated. Sent back with the answers.
	 */
	revision: string
	title: string
}

/* * */

/**
 * Response of a form submission, or an error loading the form.
 */
export interface CampaignFormResult {
	error?: string
	/**
	 * Error messages indexed by field ID.
	 */
	fieldErrors?: Record<string, string>
	message?: string
}
