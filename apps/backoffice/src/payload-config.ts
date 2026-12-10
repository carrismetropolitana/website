/* * */

import { getPublicVariable } from '@carrismetropolitana/website-shared-settings';
import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import { s3Storage } from '@payloadcms/storage-s3';
import { type Block, buildConfig, type CollectionConfig } from 'payload';
import sharp from 'sharp';

/* * */

import { createLexicalConfig, createNestedLexicalEditorConfig, lexicalEditorConfig as nestedLexicalEditorConfig, withRichTextEditor } from '@/configs/lexical-editor-config';
import { Campaigns } from '@/schemas/Campaigns/collection';
import { CaseStudies } from '@/schemas/CaseStudies/collection';
import { ContentTypes } from '@/schemas/ContentTypes/collection';
import { FormRecipients } from '@/schemas/FormRecipients/collection';
import { Forms } from '@/schemas/Forms/collection';
import { FormSubmissions } from '@/schemas/FormSubmissions/collection';
import { KnowledgeBase } from '@/schemas/KnowledgeBase/collection';
import { Media } from '@/schemas/Media/collection';
import { News } from '@/schemas/News/collection';
import { Notes } from '@/schemas/Notes/collection';
import { Partnerships } from '@/schemas/Partnerships/collection';
import { Projects } from '@/schemas/Projects/collection';
import { Reports } from '@/schemas/Reports/collection';
import { SpecialSeries } from '@/schemas/SpecialSeries/collection';
import { Topics } from '@/schemas/Topics/collection';
import { Users } from '@/schemas/Users/collection';

/* * */

import { Settings } from '@/globals/config';
import { Articles } from '@/schemas/Articles/collection';
import { Faqs } from '@/schemas/Faqs/collection';
import { FaqsNavegante } from '@/schemas/FaqsNavegante/collection';
import { GeneralStatus } from '@/schemas/GeneralStatus/global';
import { HomeSlider } from '@/schemas/HomeSlider/global';

/* * */

import { accordionFields } from '@/fields/accordion';
import { galleryFields } from '@/fields/gallery';
import { linkFields } from '@/fields/link';
import { createSectionFields } from '@/fields/section';
import { createSurfaceFields } from '@/fields/surface';
import { videoFields } from '@/fields/video';
import { CardBlock } from '@/lexical/layout/card';
import { ThreeColumnsTextBlock } from '@/lexical/layout/three-columns-text';
import { TwoColumnsTextBlock } from '@/lexical/layout/two-columns-text';
import { TwoColumnsTextImageBlock } from '@/lexical/layout/two-columns-text-image';

import { spacerFields } from './fields/spacer';
import { Interviews } from './schemas/Interviews/collection';
import { Videos } from './schemas/Videos/collection';

/* * */

const richTextBlocks: Block[] = [
	{
		fields: spacerFields,
		slug: 'spacer',
	},
	{
		fields: accordionFields,
		slug: 'accordion',
	},
	{
		fields: galleryFields,
		slug: 'gallery',
	},
	{
		fields: linkFields,
		slug: 'link',
	},
	{
		fields: videoFields,
		slug: 'video',
	},
	{
		admin: { group: 'Layout' },
		fields: createSectionFields(nestedLexicalEditorConfig),
		slug: 'section',
	},
	{
		admin: { group: 'Layout' },
		fields: createSurfaceFields(nestedLexicalEditorConfig),
		slug: 'surface',
	},
	{
		...ThreeColumnsTextBlock,
		admin: { group: 'Layout' },
	},
	{
		...TwoColumnsTextBlock,
		admin: { group: 'Layout' },
	},
	{
		...TwoColumnsTextImageBlock,
		admin: { group: 'Layout' },
	},
	{
		...CardBlock,
		admin: { group: 'Layout' },
	},
];

const mainLexicalEditorConfig = createLexicalConfig(richTextBlocks);

/**
 * Form block, available only in the campaign editor.
 * With maxDepth 0 the form is not populated: campaigns only carry its ID.
 */
const campaignFormBlock: Block = {
	admin: { group: 'Formulários' },
	fields: [
		{
			label: 'Formulário',
			maxDepth: 0,
			name: 'form',
			relationTo: 'forms',
			required: true,
			type: 'relationship',
		},
	],
	labels: {
		plural: 'Formulários',
		singular: 'Formulário',
	},
	slug: 'campaign-form',
};

// Also offer the form block inside accordions, sections, surfaces and columns
const nestedCampaignEditor = createNestedLexicalEditorConfig([campaignFormBlock]);
const campaignLexicalEditorConfig = createLexicalConfig([
	...richTextBlocks.map(block => ({ ...block, fields: withRichTextEditor(block.fields, nestedCampaignEditor) })),
	campaignFormBlock,
]);

// Only the campaign body offers the form block
const campaignsCollection: CollectionConfig = {
	...Campaigns,
	fields: withRichTextEditor(Campaigns.fields, campaignLexicalEditorConfig),
};

// The local Next.js server can run with the staging environment variables,
// so the local origins must be trusted explicitly during development.
const localBackofficePort = process.env.PORT ?? new URL(getPublicVariable('server_url_backoffice', 'development')).port;
const localBackofficeOrigins = process.env.NODE_ENV === 'development'
	? ['localhost', '127.0.0.1', '[::1]'].map(host => `http://${host}:${localBackofficePort}`)
	: [];

/* * */

export default buildConfig({

	admin: {
		components: {
			graphics: {
				Icon: '@/graphics/Icon/index.tsx#Icons',
				Logo: '@/graphics/Logo/index.tsx#Logos',
			},
		},
		livePreview: {
			collections: ['news', 'campaigns'],
			url: ({ collectionConfig, data, req }) => {
				if (!data?.id) return undefined;
				const isCampaign = collectionConfig?.slug === 'campaigns';
				// In development, preview campaigns on the local frontend
				const isLocalCampaignPreview = isCampaign && process.env.NODE_ENV === 'development';
				const frontend = new URL(getPublicVariable('server_url_frontend', isLocalCampaignPreview ? 'development' : undefined));
				if (isLocalCampaignPreview) {
					// Use the same loopback host as the backoffice, so the session cookie is sent
					const hostname = req.headers.get('host')?.replace(/:\d+$/, '');
					if (hostname === '127.0.0.1' || hostname === '[::1]') frontend.hostname = hostname;
				}
				return `${frontend.origin}/${isCampaign ? 'campaigns' : 'news'}/preview?id=${data.id}`;
			},
		},
		meta: {
			description: 'Backoffice da CMetropolitana',
			title: 'Backoffice | CMetropolitana',
		},
		user: 'users',
	},

	collections: [campaignsCollection, Articles, CaseStudies, ContentTypes, Media, News, Topics, SpecialSeries, Partnerships, Users, KnowledgeBase, Notes, Projects, Faqs, FaqsNavegante, Videos, Interviews, Reports, Forms, FormRecipients, FormSubmissions],
	csrf: [
		getPublicVariable('server_url_backoffice').replace(/\/$/, ''),
		`${getPublicVariable('server_url_backoffice').replace(/\/$/, '')}/admin`,
		// The campaign preview loads draft forms with the admin session cookie
		getPublicVariable('server_url_frontend').replace(/\/$/, ''),
		...localBackofficeOrigins,
	],

	db: mongooseAdapter({ url: process.env.WEBSITEDB_URI ?? 'mongodb://placeholder:placeholder@placeholder:12345/placeholder' }),

	editor: mainLexicalEditorConfig,

	email: nodemailerAdapter({
		defaultFromAddress: process.env.EMAIL_FROM_ADDRESS ?? '',
		defaultFromName: process.env.EMAIL_FROM_NAME ?? '',
		skipVerify: true,
		transportOptions: {
			auth: {
				pass: process.env.EMAIL_SERVER_PASSWORD,
				user: process.env.EMAIL_SERVER_USER,
			},
			host: process.env.EMAIL_SERVER_HOST,
			port: Number(process.env.EMAIL_SERVER_PORT ?? 465),
		},
	}),

	globals: [
		GeneralStatus,
		HomeSlider,
		Settings,
	],

	localization: {
		defaultLocale: 'pt-PT',
		fallback: true,
		locales: ['pt-PT', 'en'],
	},

	plugins: [
		s3Storage({
			bucket: process.env.OCI_S3_NAMESPACE ?? 'placeholder', // Bucket should be the namespace in OCI Object Storage
			collections: {
				media: true,
			},
			config: {
				credentials: {
					accessKeyId: process.env.OCI_S3_ACCESS_KEY_ID ?? 'placeholder',
					secretAccessKey: process.env.OCI_S3_SECRET_ACCESS_KEY ?? 'placeholder',
				},
				endpoint: process.env.OCI_S3_ENDPOINT ?? 'https://placeholder.endpoint.com',
				region: process.env.OCI_S3_REGION ?? 'placeholder',
				requestHandler: {
					connectionTimeout: 5_000,
					httpAgent: {
						keepAlive: false,
						maxSockets: 300,
					},
					httpsAgent: {
						keepAlive: false,
						maxSockets: 300,
					},
					requestTimeout: 30_000,
				},
			},
		}),
	],

	routes: {
		admin: '/',
	},

	secret: process.env.PAYLOAD_SECRET || 'placeholder',

	serverURL: `${getPublicVariable('server_url_backoffice').replace(/\/$/, '')}/admin`,

	sharp: sharp,

});
