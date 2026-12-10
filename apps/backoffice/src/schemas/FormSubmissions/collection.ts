/* * */

import type { CollectionConfig } from 'payload';

import { isAdmin } from '@/access/roles';

/* * */

/**
 * Answers received through the public campaign forms API.
 */
export const FormSubmissions: CollectionConfig = {
	access: {
		// Created and updated only by the public API, which bypasses access control
		create: () => false,
		delete: ({ req }) => isAdmin(req.user),
		read: ({ req }) => Boolean(req.user),
		update: () => false,
	},

	admin: {
		defaultColumns: ['form', 'campaign', 'createdAt', 'emailStatus'],
		group: 'Formulários',
	},

	defaultSort: '-createdAt',

	fields: [
		// Unique per campaign, form and attempt, so retries are not stored twice
		{
			hidden: true,
			name: 'submissionKey',
			required: true,
			type: 'text',
			unique: true,
		},
		{
			index: true,
			label: 'Formulário',
			name: 'form',
			relationTo: 'forms',
			required: true,
			type: 'relationship',
		},
		{
			index: true,
			label: 'Campanha',
			name: 'campaign',
			relationTo: 'campaigns',
			required: true,
			type: 'relationship',
		},
		{
			defaultValue: 'pending',
			label: 'Estado do email',
			name: 'emailStatus',
			options: [
				{
					label: 'Pendente',
					value: 'pending',
				},
				{
					label: 'Enviado',
					value: 'sent',
				},
				{
					label: 'Falhou',
					value: 'failed',
				},
			],
			required: true,
			type: 'select',
		},
		{
			fields: [
				// Copy of the question and answer at the time of submission
				{
					label: 'Pergunta',
					name: 'label',
					required: true,
					type: 'text',
				},
				{
					label: 'Resposta',
					name: 'value',
					type: 'textarea',
				},
			],
			label: 'Respostas',
			name: 'answers',
			required: true,
			type: 'array',
		},
	],

	labels: {
		plural: 'Respostas dos formulários',
		singular: 'Resposta do formulário',
	},

	slug: 'form-submissions',
};
