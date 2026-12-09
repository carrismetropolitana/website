/* * */

import type { CollectionConfig } from 'payload';

/* * */

export const AdvertisingInquiries: CollectionConfig = {
	access: {
		create: ({ req: { user } }) => Boolean(user),
		delete: ({ req: { user } }) => Boolean(user),
		read: ({ req: { user } }) => Boolean(user),
		update: ({ req: { user } }) => Boolean(user),
	},

	admin: {
		defaultColumns: ['createdAt', 'name', 'surname', 'organization', 'email', 'subject'],
		description: 'Pedidos de Publicidade Interior. Use o menu "..." para exportar para CSV.',
		useAsTitle: 'subject',
	},

	defaultSort: '-createdAt',

	fields: [
		{
			label: 'Nome',
			name: 'name',
			required: true,
			type: 'text',
		},
		{
			label: 'Apelido',
			name: 'surname',
			required: true,
			type: 'text',
		},
		{
			label: 'Email',
			name: 'email',
			required: true,
			type: 'email',
		},
		{
			label: 'Telefone',
			name: 'phone',
			type: 'text',
		},
		{
			label: 'Organização',
			name: 'organization',
			required: true,
			type: 'text',
		},
		{
			label: 'Assunto',
			name: 'subject',
			required: true,
			type: 'text',
		},
		{
			label: 'Mensagem',
			name: 'message',
			required: true,
			type: 'textarea',
		},
	],

	labels: {
		plural: 'Pedidos de Publicidade',
		singular: 'Pedido de Publicidade',
	},

	slug: 'advertising-inquiries',

	timestamps: true,
};
