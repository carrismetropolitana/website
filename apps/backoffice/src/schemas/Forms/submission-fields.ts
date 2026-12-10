/* * */

import type { Form } from '../../../payload-types';
import type { CampaignFormDefinition, CampaignFormField } from '@carrismetropolitana/website-shared-types';

/* * */

/**
 * Maximum number of characters accepted for each field type.
 * Checkboxes have no text value.
 */
const MAX_LENGTHS: Record<CampaignFormField['type'], number> = {
	checkbox: 0,
	email: 254,
	number: 64,
	select: 150,
	tel: 32,
	text: 500,
	textarea: 5000,
};

/* * */

/**
 * Build the public version of a form, the only data sent to the frontend.
 * The recipient and the confirmation message stay on the server.
 */
export function getCampaignFormDefinition(form: Form): CampaignFormDefinition {
	return {
		closed: Boolean(form.closed),
		fields: (form.fields ?? []).flatMap((field) => {
			// An incomplete draft can contain rows that are not ready to render.
			if (!field.id || !field.label || !field.type) return [];

			return [{
				id: field.id,
				label: field.label,
				maxLength: MAX_LENGTHS[field.type],
				// Trim options and remove empty or repeated ones
				options: field.type === 'select' ? [...new Set(field.options?.map(option => option.label?.trim()).filter(Boolean))] : [],
				required: Boolean(field.required),
				type: field.type,
			}];
		}),
		// Used to reject answers to an outdated version of the form
		revision: form.updatedAt,
		title: form.title || 'Formulário',
	};
}

/**
 * Check a non-empty text value against the rules of its field type.
 */
function isValidValue(field: CampaignFormField, value: string): boolean {
	if (value.length > field.maxLength) return false;

	switch (field.type) {
		case 'email': return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
		case 'number': return /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value) && Number.isFinite(Number(value));
		case 'select': return field.options.includes(value);
		case 'tel': return /^\+?[\d ().-]+$/.test(value) && value.replace(/\D/g, '').length >= 3;
		default: return true;
	}
}

/**
 * Validate the submitted values on the server.
 * Answers are built from the form fields, so unknown keys sent by the client are ignored.
 * Each answer keeps the field label, to stay readable after the form changes.
 */
export function validateCampaignFormAnswers(fields: CampaignFormField[], values: Record<string, unknown>) {
	const fieldErrors: Record<string, string> = {};

	const answers = fields.map((field) => {
		const input = Object.hasOwn(values, field.id) ? values[field.id] : undefined;

		if (field.type === 'checkbox') {
			if (input !== undefined && typeof input !== 'boolean') fieldErrors[field.id] = 'Seleção inválida.';
			else if (field.required && input !== true) fieldErrors[field.id] = 'Este campo é obrigatório.';
			return { label: field.label, value: input === true ? 'Sim' : 'Não' };
		}

		const value = typeof input === 'string' ? input.trim() : '';

		if (input !== undefined && typeof input !== 'string') fieldErrors[field.id] = 'Valor inválido.';
		else if (!value && field.required) fieldErrors[field.id] = 'Este campo é obrigatório.';
		else if (value && !isValidValue(field, value)) fieldErrors[field.id] = 'Introduza um valor válido.';

		return { label: field.label, value };
	});

	return { answers, fieldErrors };
}
