/* * */

import type { CollectionConfig } from 'payload';

/* * */

/**
 * Forms that editors build and insert into campaigns.
 */
export const Forms: CollectionConfig = {
	access: {
		create: ({ req }) => Boolean(req.user),
		// Submissions reference their form, so forms are closed instead of deleted
		delete: () => false,
		read: ({ req }) => Boolean(req.user),
		update: ({ req }) => Boolean(req.user),
	},

	admin: {
		defaultColumns: ['title', '_status', 'closed', 'updatedAt'],
		group: 'Formulários',
		useAsTitle: 'title',
	},

	fields: [
		{
			label: 'Título',
			maxLength: 150,
			name: 'title',
			required: true,
			type: 'text',
		},
		{
			filterOptions: () => true,
			label: 'Destinatário da notificação',
			name: 'recipient',
			relationTo: 'form-recipients',
			required: true,
			type: 'relationship',
		},
		{
			admin: {
				className: 'form-fields',
			},
			fields: [
				{
					label: 'Nome do Campo',
					maxLength: 150,
					name: 'label',
					required: true,
					type: 'text',
				},
				{
					defaultValue: 'text',
					label: 'Tipo de campo',
					name: 'type',
					options: [
						{
							label: 'Texto curto',
							value: 'text',
						},
						{
							label: 'Texto longo',
							value: 'textarea',
						},
						{
							label: 'Email',
							value: 'email',
						},
						{
							label: 'Telefone',
							value: 'tel',
						},
						{
							label: 'Número',
							value: 'number',
						},
						{
							label: 'Seleção de uma opção',
							value: 'select',
						},
						{
							label: 'Caixa de seleção',
							value: 'checkbox',
						},
					],
					required: true,
					type: 'select',
				},
				{
					defaultValue: false,
					label: 'Obrigatório',
					name: 'required',
					type: 'checkbox',
				},
				{
					admin: {
						condition: (_, siblingData) => siblingData.type === 'select',
					},
					fields: [
						{
							label: 'Opção',
							maxLength: 150,
							name: 'label',
							required: true,
							type: 'text',
						},
					],
					label: 'Opções',
					maxRows: 30,
					minRows: 1,
					name: 'options',
					required: true,
					type: 'array',
				},
			],
			label: 'Campos',
			maxRows: 30,
			minRows: 1,
			name: 'fields',
			required: true,
			type: 'array',
		},
		{
			admin: {
				description: 'Se este campo ficar vazio, é apresentada a mensagem de confirmação padrão.',
			},
			label: 'Mensagem de confirmação',
			maxLength: 500,
			name: 'confirmationMessage',
			type: 'textarea',
		},
		{
			admin: {
				description: 'Publique a alteração para encerrar ou reabrir a recolha de respostas.',
				position: 'sidebar',
			},
			defaultValue: false,
			label: 'Encerrado',
			name: 'closed',
			type: 'checkbox',
		},
	],

	labels: {
		plural: 'Formulários',
		singular: 'Formulário',
	},

	slug: 'forms',

	versions: {
		drafts: true,
	},
};
