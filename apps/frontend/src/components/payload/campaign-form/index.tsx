'use client';
/* * */

import type { CampaignFormDefinition, CampaignFormField, CampaignFormResult } from '@carrismetropolitana/website-shared-types';
import type { SubmitEvent } from 'react';

import { getPublicVariable } from '@carrismetropolitana/website-shared-settings';
import { Alert, Button, Checkbox, NativeSelect, Text, Textarea, TextInput } from '@mantine/core';
import { createContext, useContext, useState } from 'react';
import useSWR from 'swr';

import styles from './styles.module.css';

/* * */

interface CampaignFormContextState {
	campaignId: string
	preview: boolean
}

interface CampaignFormProps {
	formId: string
}

interface FormInputProps {
	error?: string
	field: CampaignFormField
}

/* * */

const SUBMISSION_ERROR = 'Não foi possível enviar a resposta. Tente novamente.';

/**
 * Field types that always take the full row of the form.
 */
const FULL_WIDTH_TYPES: CampaignFormField['type'][] = ['checkbox', 'textarea'];

/**
 * Campaign that the form belongs to, provided by the campaign page.
 */
export const CampaignFormContext = createContext<CampaignFormContextState | null>(null);

/* * */

/**
 * Render the input that matches the field type.
 */
function FormInput({ error, field }: FormInputProps) {
	const props = { error, label: field.label, name: field.id, required: field.required, size: 'md' };

	switch (field.type) {
		case 'checkbox': return <Checkbox {...props} />;
		case 'number': return <TextInput {...props} step="any" type="number" />;
		case 'select': return <NativeSelect {...props} data={[{ label: 'Selecione uma opção', value: '' }, ...field.options]} />;
		case 'textarea': return <Textarea {...props} maxLength={field.maxLength} rows={4} />;
		default: return <TextInput {...props} maxLength={field.maxLength} type={field.type} />;
	}
}

/**
 * Find the fields that take the full row of the form. Short fields share a row
 * in pairs, in display order, and a short field left without a pair takes the full row.
 */
function getFullWidthFields(fields: CampaignFormField[]) {
	const result = new Set<string>();
	let isPairOpen = false;

	fields.forEach((field, index) => {
		if (FULL_WIDTH_TYPES.includes(field.type)) {
			result.add(field.id);
			isPairOpen = false;
		}
		else if (isPairOpen) {
			isPairOpen = false;
		}
		else {
			const next = fields[index + 1];
			if (!next || FULL_WIDTH_TYPES.includes(next.type)) result.add(field.id);
			else isPairOpen = true;
		}
	});

	return result;
}

/* * */

export function CampaignForm({ formId }: CampaignFormProps) {
	//

	//
	// A. Setup variables

	const context = useContext(CampaignFormContext);
	const preview = context?.preview ?? false;

	const endpoint = context?.campaignId ? `${getPublicVariable('server_url_backoffice')}/admin/public-api/campaigns/${encodeURIComponent(context.campaignId)}/forms/${encodeURIComponent(formId)}` : null;

	//
	// B. Fetch data

	// A 404 resolves to null: the form is not available, which is not a request error.
	const { data: form, error: loadError, mutate } = useSWR<CampaignFormDefinition | null>(
		endpoint && (preview ? `${endpoint}?draft=true` : endpoint),
		async (url: string) => {
			const response = await fetch(url, { credentials: preview ? 'include' : 'omit' });
			if (response.status === 404) return null;
			if (!response.ok) throw new Error('Failed to load campaign form');
			return response.json();
		},
		{ refreshInterval: 0, revalidateOnFocus: preview },
	);

	//
	// C. Setup state

	const [result, setResult] = useState<CampaignFormResult>({});
	const [isSubmitting, setIsSubmitting] = useState(false);

	//
	// D. Handle actions

	const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (preview || !endpoint || !form || form.closed || isSubmitting || result.message) return;

		const inputs = new FormData(event.currentTarget);
		const values = Object.fromEntries(form.fields.map(field => [field.id, field.type === 'checkbox' ? inputs.has(field.id) : inputs.get(field.id)]));

		setIsSubmitting(true);
		setResult({});

		try {
			const response = await fetch(endpoint, {
				body: JSON.stringify({ values }),
				credentials: 'omit',
				headers: { 'Content-Type': 'application/json' },
				method: 'POST',
			});

			setResult(await response.json() as CampaignFormResult);

			// The form was closed or removed: reload its definition
			if (response.status === 409 || response.status === 404) await mutate();
		}
		catch {
			setResult({ error: SUBMISSION_ERROR });
		}
		finally {
			setIsSubmitting(false);
		}
	};

	//
	// E. Render components

	if (result.message) {
		return (
			<section className={styles.container}>
				{form && <h2 className={styles.title}>{form.title}</h2>}
				<Alert color="green" role="status" variant="light">{result.message}</Alert>
			</section>
		);
	}

	if (!form) {
		if (loadError || (preview && form === null)) {
			return <Alert color="gray" role="status">Não foi possível carregar o formulário.</Alert>;
		}

		return null;
	}

	const fullWidthFields = getFullWidthFields(form.fields);

	return (
		<section className={styles.container}>
			<h2 className={styles.title}>{form.title}</h2>
			{form.closed && <Text>Este formulário está encerrado.</Text>}
			{(!form.closed || preview) && (
				<form className={styles.form} onSubmit={handleSubmit}>
					{form.fields.map(field => (
						<div key={field.id} className={styles.field} data-full-width={fullWidthFields.has(field.id)}>
							<FormInput
								error={result.fieldErrors?.[field.id]}
								field={field}
							/>
						</div>
					))}
					{result.error && <Alert className={styles.field} color="red" role="alert" variant="light" data-full-width>{result.error}</Alert>}
					<Button
						className={styles.button}
						disabled={preview}
						loading={isSubmitting}
						size="compact-lg"
						type="submit"
						variant="primary"
					>
						Enviar
					</Button>
				</form>
			)}
		</section>
	);

	//
}
