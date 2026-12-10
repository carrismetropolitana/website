'use client';
/* * */

import type { CampaignFormDefinition, CampaignFormField, CampaignFormResult } from '@carrismetropolitana/website-shared-types';
import type { SubmitEvent } from 'react';

import { getPublicVariable } from '@carrismetropolitana/website-shared-settings';
import { Alert, Button, Checkbox, NativeSelect, Stack, Text, Textarea, TextInput, Title } from '@mantine/core';
import { createContext, useContext, useRef, useState } from 'react';
import useSWR from 'swr';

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
 * Campaign that the form belongs to, provided by the campaign page.
 */
export const CampaignFormContext = createContext<CampaignFormContextState | null>(null);

/* * */

/**
 * Render the input that matches the field type.
 */
function FormInput({ error, field }: FormInputProps) {
	const props = { error, label: field.label, name: field.id, required: field.required };

	switch (field.type) {
		case 'checkbox': return <Checkbox {...props} />;
		case 'number': return <TextInput {...props} step="any" type="number" />;
		case 'select': return <NativeSelect {...props} data={[{ label: 'Selecione uma opção', value: '' }, ...field.options]} />;
		case 'textarea': return <Textarea {...props} maxLength={field.maxLength} rows={4} />;
		default: return <TextInput {...props} maxLength={field.maxLength} type={field.type} />;
	}
}

/* * */

export function CampaignForm({ formId }: CampaignFormProps) {
	//

	//
	// A. Setup variables

	const context = useContext(CampaignFormContext);
	const preview = context?.preview ?? false;

	// The local preview goes through the frontend proxy (see next.config.ts)
	const base = preview && process.env.NODE_ENV === 'development'
		? '/campaigns/preview'
		: `${getPublicVariable('server_url_backoffice')}/admin/public-api/campaigns`;
	const endpoint = context?.campaignId ? `${base}/${encodeURIComponent(context.campaignId)}/forms/${encodeURIComponent(formId)}` : null;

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

	// A ref blocks double submits before the state updates
	const submitting = useRef(false);

	// Last submission ID and content, reused on retries
	const lastAttempt = useRef<null | { id: string, payload: string }>(null);

	//
	// D. Handle actions

	const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (preview || !endpoint || !form || form.closed || submitting.current || result.message) return;

		const inputs = new FormData(event.currentTarget);
		const values = Object.fromEntries(form.fields.map(field => [field.id, field.type === 'checkbox' ? inputs.has(field.id) : inputs.get(field.id)]));
		const payload = JSON.stringify({ revision: form.revision, values });

		// Keep the same ID while the answers do not change, so retries are not stored twice
		if (lastAttempt.current?.payload !== payload) lastAttempt.current = { id: crypto.randomUUID(), payload };

		submitting.current = true;
		setIsSubmitting(true);
		setResult({});

		try {
			const response = await fetch(endpoint, {
				body: JSON.stringify({ revision: form.revision, submissionId: lastAttempt.current.id, values }),
				credentials: 'omit',
				headers: { 'Content-Type': 'application/json' },
				method: 'POST',
			});

			setResult(await response.json() as CampaignFormResult);

			// The form was changed, closed or removed: reload its definition
			if (response.status === 409 || response.status === 404) await mutate();
		}
		catch {
			setResult({ error: SUBMISSION_ERROR });
		}
		finally {
			submitting.current = false;
			setIsSubmitting(false);
		}
	};

	//
	// E. Render components

	if (result.message) {
		return <Alert color="green" role="status" variant="light">{result.message}</Alert>;
	}

	if (!form) {
		if (loadError || (preview && form === null)) {
			return <Alert color="gray" role="status">Não foi possível carregar o formulário.</Alert>;
		}

		return null;
	}

	return (
		<Stack gap="md">
			<Title order={2}>{form.title}</Title>
			{form.closed && <Text>Este formulário está encerrado.</Text>}
			{(!form.closed || preview) && (
				<form onSubmit={handleSubmit}>
					<Stack gap="md">
						{form.fields.map(field => (
							<FormInput
								key={field.id}
								error={result.fieldErrors?.[field.id]}
								field={field}
							/>
						))}
						{result.error && <Alert color="red" role="alert" variant="light">{result.error}</Alert>}
						<Button
							disabled={preview}
							loading={isSubmitting}
							style={{ alignSelf: 'flex-start' }}
							type="submit"
						>
							Enviar
						</Button>
					</Stack>
				</form>
			)}
		</Stack>
	);

	//
}
