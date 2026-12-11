/* * */

import type { CollectionConfig } from 'payload';

import { isAdmin } from '@/access/roles';

/* * */

/**
 * Email addresses authorized to receive form notifications.
 * Only admins can manage the list; editors can only pick from it.
 */
export const FormRecipients: CollectionConfig = {
	access: {
		create: ({ req }) => isAdmin(req.user),
		delete: ({ req }) => isAdmin(req.user),
		read: ({ req }) => Boolean(req.user),
		update: ({ req }) => isAdmin(req.user),
	},

	admin: {
		defaultColumns: ['title', 'email'],
		group: 'Formulários',
		useAsTitle: 'title',
	},

	fields: [
		{
			label: 'Nome',
			name: 'title',
			required: true,
			type: 'text',
		},
		{
			label: 'Email',
			name: 'email',
			required: true,
			type: 'email',
			unique: true,
		},
	],

	labels: {
		plural: 'Destinatários autorizados',
		singular: 'Destinatário autorizado',
	},

	slug: 'form-recipients',
};
