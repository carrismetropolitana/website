/* * */

import type { Block, Field, RichTextField } from 'payload';

import { galleryFields } from '@/fields/gallery';
import { linkFields } from '@/fields/link';
import { createSectionFields } from '@/fields/section';
import { spacerFields } from '@/fields/spacer';
import { createSurfaceFields } from '@/fields/surface';
import { videoFields } from '@/fields/video';
import { BackgroundColorFeature } from '@/lexical/backgroundColor/feature.server';
import { HeadingAnchorFeature } from '@/lexical/headingAnchor/feature.server';
import { MailtoAutoLinkFeature } from '@/lexical/mailto-autolink/feature.server';
import { MentionFeature } from '@/lexical/mention/feature.server';
import { BlocksFeature, EXPERIMENTAL_TableFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical';

/* * */

function createLexicalFeatures(blocks: readonly Block[]) {
	return ({ defaultFeatures }) => ([
		...defaultFeatures.filter(f => f.key !== 'heading'),
		BlocksFeature({ blocks: [...blocks] }),
		HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
		HeadingAnchorFeature(),
		BackgroundColorFeature(),
		EXPERIMENTAL_TableFeature(),
		MentionFeature(),
		MailtoAutoLinkFeature(),
	]);
}

function createLexicalFeaturesNoBlocks() {
	return ({ defaultFeatures }) => ([
		...defaultFeatures.filter(f => f.key !== 'heading'),
		HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
		HeadingAnchorFeature(),
		BackgroundColorFeature(),
		EXPERIMENTAL_TableFeature(),
		MentionFeature(),
		MailtoAutoLinkFeature(),
	]);
}

/* * */

const nestedRichTextEditorNoBlocks = lexicalEditor({
	features: createLexicalFeaturesNoBlocks(),
});

const SAFE_NESTED_BLOCKS: Block[] = [
	{
		fields: spacerFields,
		slug: 'spacer',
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
		fields: [
			{
				editor: nestedRichTextEditorNoBlocks,
				label: 'Coluna esquerda',
				name: 'leftColumn',
				required: true,
				type: 'richText',
			},
			{
				editor: nestedRichTextEditorNoBlocks,
				label: 'Coluna centro',
				name: 'centerColumn',
				required: true,
				type: 'richText',
			},
			{
				editor: nestedRichTextEditorNoBlocks,
				label: 'Coluna direita',
				name: 'rightColumn',
				required: true,
				type: 'richText',
			},
		] as Field[],
		labels: {
			plural: 'Três colunas',
			singular: 'Três colunas',
		},
		slug: 'three-columns-text',
	},
	{
		admin: { group: 'Layout' },
		fields: [
			{
				editor: nestedRichTextEditorNoBlocks,
				label: 'Coluna esquerda',
				name: 'leftColumn',
				required: true,
				type: 'richText',
			},
			{
				editor: nestedRichTextEditorNoBlocks,
				label: 'Coluna direita',
				name: 'rightColumn',
				required: true,
				type: 'richText',
			},
		] as Field[],
		labels: {
			plural: 'Duas colunas',
			singular: 'Duas colunas',
		},
		slug: 'two-columns-text',
	},
	{
		admin: { group: 'Layout' },
		fields: [
			{
				editor: nestedRichTextEditorNoBlocks,
				label: 'Texto',
				name: 'text',
				required: true,
				type: 'richText',
			},
			{
				filterOptions: () => ({
					mimeType: {
						in: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
					},
				}),
				label: 'Imagem',
				name: 'image',
				relationTo: 'media',
				required: true,
				type: 'relationship',
			},
			{
				defaultValue: 'right',
				label: 'Posição da imagem',
				name: 'imagePosition',
				options: [
					{ label: 'Esquerda', value: 'left' },
					{ label: 'Direita', value: 'right' },
				],
				type: 'radio',
			},
		] as Field[],
		labels: {
			plural: 'Duas colunas (texto + imagem)',
			singular: 'Duas colunas (texto + imagem)',
		},
		slug: 'two-columns-text-image',
	},
	{
		admin: { group: 'Layout' },
		fields: [
			{
				admin: {
					components: {
						Field: '@/components/ButtonColorField#ButtonColorField',
					},
				},
				defaultValue: '#ffdd01',
				label: 'Cor da borda (hex/rgb)',
				name: 'borderColor',
				type: 'text',
			},
			{
				admin: {
					components: {
						Field: '@/components/ButtonColorField#ButtonColorField',
					},
				},
				defaultValue: '#ffdd01',
				label: 'Cor primária (hex/rgb)',
				name: 'primaryColor',
				type: 'text',
			},
			{
				admin: {
					components: {
						Field: '@/components/ButtonColorField#ButtonColorField',
					},
				},
				defaultValue: '#000000',
				label: 'Cor do título e número (hex/rgb)',
				name: 'titleColor',
				type: 'text',
			},
			{
				admin: {
					components: {
						Field: '@/components/ButtonColorField#ButtonColorField',
					},
				},
				defaultValue: '#000000',
				label: 'Cor da descrição (hex/rgb)',
				name: 'textColor',
				type: 'text',
			},
			{
				admin: {
					initCollapsed: false,
				},
				defaultValue: [],
				fields: [
					{
						label: 'Título do cartão',
						name: 'title',
						required: true,
						type: 'text',
					},
					{
						label: 'Número (opcional, ex: 25)',
						name: 'number',
						type: 'text',
					},
					{
						label: 'Imagem (opcional)',
						name: 'image',
						relationTo: 'media',
						type: 'relationship',
					},
					{
						label: 'Texto no conteúdo (opcional)',
						name: 'description',
						type: 'textarea',
					},
				] as Field[],
				label: 'Cartões da Stack',
				minRows: 1,
				name: 'cards',
				type: 'array',
			},
		] as Field[],
		labels: {
			plural: 'Card',
			singular: 'Card',
		},
		slug: 'card',
	},
];

// Layout blocks with their own rich text columns
const COLUMN_LAYOUT_SLUGS = ['three-columns-text', 'two-columns-text', 'two-columns-text-image'];

/**
 * Replace the editor of every rich text field, including nested ones.
 */
export function withRichTextEditor(fields: Field[], editor: RichTextField['editor']): Field[] {
	return fields.map((field) => {
		if (field.type === 'richText') return { ...field, editor };
		if ('fields' in field) return { ...field, fields: withRichTextEditor(field.fields, editor) };
		return field;
	});
}

/**
 * Create the editor used inside blocks, with optional extra blocks available at every level.
 */
export function createNestedLexicalEditorConfig(additionalBlocks: readonly Block[] = []) {
	//

	//
	// A. Setup the editor factory

	const createEditor = (blocks: Block[]) => lexicalEditor({
		features: ({ defaultFeatures }) => ([
			...createLexicalFeaturesNoBlocks()({ defaultFeatures }),
			BlocksFeature({ blocks: [...blocks, ...additionalBlocks] }),
		]),
	});

	//
	// B. Columns cannot hold other column layouts, to avoid endless recursion

	const columnEditor = createEditor(SAFE_NESTED_BLOCKS.filter(block => !COLUMN_LAYOUT_SLUGS.includes(block.slug)));
	const safeBlocks = SAFE_NESTED_BLOCKS.map(block => COLUMN_LAYOUT_SLUGS.includes(block.slug)
		? { ...block, fields: withRichTextEditor(block.fields, columnEditor) }
		: block);
	const safeEditor = createEditor(safeBlocks);

	//
	// C. Add the blocks that can hold other blocks

	return createEditor([
		...safeBlocks,
		{
			fields: [
				{
					admin: {
						initCollapsed: false,
					},
					defaultValue: [],
					fields: [
						{
							label: 'Título',
							name: 'title',
							required: true,
							type: 'text',
						},
						{
							editor: safeEditor,
							label: 'Conteúdo',
							name: 'content',
							required: true,
							type: 'richText',
						},
					],
					label: 'Accordion',
					name: 'accordion',
					type: 'array',
				},
			],
			slug: 'accordion',
		},
		{
			admin: { group: 'Layout' },
			fields: createSectionFields(safeEditor),
			slug: 'section',
		},
		{
			admin: { group: 'Layout' },
			fields: createSurfaceFields(safeEditor),
			slug: 'surface',
		},
	]);

	//
}

export function createLexicalConfig(blocks: readonly Block[]) {
	return lexicalEditor({
		features: createLexicalFeatures(blocks),
	});
}

export const lexicalEditorConfig = createNestedLexicalEditorConfig();

export const lexicalEditorConfigColumn = lexicalEditorConfig;
