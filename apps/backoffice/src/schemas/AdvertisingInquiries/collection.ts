/* * */

import { type CollectionConfig } from 'payload';

/* * */

/**
 * Requests submitted through the "Publicidade Interior" contact form.
 * Documents are created by the public contact route (`/public-api/contact`)
 * when the request is sent with `form: 'advertising'`, before any email is sent,
 * so that no request is lost if email delivery fails.
 * The list can be exported to CSV from the admin panel (see `importExportPlugin`
 * in `payload-config.ts`).
 */
export const AdvertisingInquiries: CollectionConfig = {

	//
	// A. Access control
	// Only authenticated backoffice users can read, edit or delete requests.
	// Public creation is blocked here: the contact route uses the Local API,
	// which bypasses access control, so it is the only way to create documents.

	access: {
		create: () => false,
		delete: ({ req: { user } }) => Boolean(user),
		read: ({ req: { user } }) => Boolean(user),
		update: ({ req: { user } }) => Boolean(user),
	},

	//
	// B. Admin panel settings
	// Newest requests are shown first.

	admin: {
		defaultColumns: ['createdAt', 'name', 'surname', 'organization', 'email', 'subject'],
		description: 'Pedidos recebidos pelo formulário de Publicidade Interior. Use o menu "..." para exportar para CSV.',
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
