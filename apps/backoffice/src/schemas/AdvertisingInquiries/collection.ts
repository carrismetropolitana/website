/* * */

import { type CollectionConfig } from 'payload';

/* * */

/**
 * Requests created in the backoffice or submitted through the "Publicidade Interior" contact form.
 * The public contact route (`/public-api/contact`) saves advertising requests
 * before sending email, so the request is kept if email delivery fails.
 * The list can be exported to CSV from the admin panel (see `importExportPlugin`
 * in `payload-config.ts`).
 */
export const AdvertisingInquiries: CollectionConfig = {

	//
	// A. Access control
	// The public contact route saves requests through the Payload Local API.

	access: {
		create: ({ req: { user } }) => Boolean(user),
		delete: ({ req: { user } }) => Boolean(user),
		read: ({ req: { user } }) => Boolean(user),
		update: ({ req: { user } }) => Boolean(user),
	},

	//
	// B. Admin panel settings
	// Newest requests are shown first.

	admin: {
		defaultColumns: ['createdAt', 'name', 'surname', 'organization', 'email', 'subject'],
		description: 'Pedidos de Publicidade Interior. Use o menu "..." para exportar para CSV.',
		useAsTitle: 'subject',
	},

	defaultSort: '-createdAt',

	//
	// C. Fields
	// Mirror the fields of the shared contact form (`PressContact` in the frontend).
	// `createdAt` is added automatically by Payload and is used as the submission date.

	fields: [
		{ label: 'Nome', name: 'name', required: true, type: 'text' },
		{ label: 'Apelido', name: 'surname', required: true, type: 'text' },
		{ label: 'Email', name: 'email', required: true, type: 'email' },
		{ label: 'Telefone', name: 'phone', type: 'text' },
		{ label: 'Organização', name: 'organization', required: true, type: 'text' },
		{ label: 'Assunto', name: 'subject', required: true, type: 'text' },
		{ label: 'Mensagem', name: 'message', required: true, type: 'textarea' },
	],

	labels: {
		plural: 'Pedidos de Publicidade',
		singular: 'Pedido de Publicidade',
	},

	slug: 'advertising-inquiries',

};
