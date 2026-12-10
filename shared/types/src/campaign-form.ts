/**
 * A field of a campaign form, as sent to the frontend.
 */
export interface CampaignFormField {

	/**
	 * The ID of the field.
	 */
	id: string

	/**
	 * The question shown to the user.
	 */
	label: string

	/**
	 * Maximum number of characters accepted. Zero for checkboxes.
	 */
	maxLength: number

	/**
	 * Choices of a 'select' field. Empty for the other types.
	 */
	options: string[]

	/**
	 * Whether the field must be filled in.
	 */
	required: boolean

	/**
	 * The type of input to render.
	 */
	type: 'checkbox' | 'email' | 'number' | 'select' | 'tel' | 'text' | 'textarea'

}

/**
 * Public definition of a campaign form.
 */
export interface CampaignFormDefinition {

	/**
	 * A closed form no longer accepts answers.
	 */
	closed: boolean

	/**
	 * The fields of the form, in display order.
	 */
	fields: CampaignFormField[]

	/**
	 * Changes whenever the form is updated. Sent back with the answers.
	 */
	revision: string

	/**
	 * The title of the form.
	 */
	title: string

}

/**
 * Response of a form submission, or an error loading the form.
 */
export interface CampaignFormResult {

	/**
	 * General error message.
	 */
	error?: string

	/**
	 * Error messages indexed by field ID.
	 */
	fieldErrors?: Record<string, string>

	/**
	 * Confirmation message of a successful submission.
	 */
	message?: string

}
