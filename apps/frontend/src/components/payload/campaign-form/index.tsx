'use client';

/* * */

import type { CampaignFormDefinition, CampaignFormField, CampaignFormResult } from '@carrismetropolitana/website-shared-types';
import type { SubmitEvent } from 'react';

import { getPublicVariable } from '@carrismetropolitana/website-shared-settings';
import { Alert, Button, Checkbox, NativeSelect, Stack, Text, Textarea, TextInput, Title } from '@mantine/core';
import { createContext, useContext, useRef, useState } from 'react';
import useSWR from 'swr';

/* * */

export const CampaignFormContext = createContext<null | { campaignId: string, preview: boolean }>(null);

const SUBMISSION_ERROR = 'Não foi possível enviar a resposta. Tente novamente.';

function FormInput({ error, field }: { error?: string, field: CampaignFormField }) {
	const props = { error, label: field.label, name: field.id, required: field.required };
	switch (field.type) {
		case 'checkbox': return <Checkbox {...props} />;
		case 'number': return <TextInput {...props} step="any" type="number" />;
		case 'select': return <NativeSelect {...props} data={[{ label: 'Selecione uma opção', value: '' }, ...field.options]} />;
		case 'textarea': return <Textarea {...props} maxLength={field.maxLength} rows={4} />;
		default: return <TextInput {...props} maxLength={field.maxLength} type={field.type} />;
	}
}

export function CampaignForm({ formId }: { formId: string }) {
	const context = useContext(CampaignFormContext);
	const preview = context?.preview ?? false;
	const base = preview && process.env.NODE_ENV === 'development'
		? '/campaigns/preview'
		: `${getPublicVariable('server_url_backoffice')}/admin/public-api/campaigns`;
	const endpoint = context?.campaignId ? `${base}/${encodeURIComponent(context.campaignId)}/forms/${encodeURIComponent(formId)}` : null;
	const { data: form, error: loadError, mutate } = useSWR<CampaignFormDefinition | null>(endpoint && (preview ? `${endpoint}?draft=true` : endpoint), async (url: string) => {
		const response = await fetch(url, { credentials: preview ? 'include' : 'omit' });
		if (response.status === 404) return null;
		if (!response.ok) throw new Error('Failed to load campaign form');
		return response.json();
	}, { refreshInterval: 0, revalidateOnFocus: preview });
	const [result, setResult] = useState<CampaignFormResult>({});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const submitting = useRef(false);
	const lastAttempt = useRef<null | { id: string, payload: string }>(null);

	const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (preview || !endpoint || !form || form.closed || submitting.current || result.message) return;

		const inputs = new FormData(event.currentTarget);
		const values = Object.fromEntries(form.fields.map(field => [field.id, field.type === 'checkbox' ? inputs.has(field.id) : inputs.get(field.id)]));
		const payload = JSON.stringify({ revision: form.revision, values });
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

	if (result.message) return <Alert color="green" role="status" variant="light">{result.message}</Alert>;
	if (!form) {
		if (loadError || (preview && form === null)) return <Alert color="gray" role="status">Não foi possível carregar o formulário.</Alert>;
		return null;
	}

	return (
		<Stack gap="md">
			<Title order={2}>{form.title}</Title>
			{form.closed && <Text>Este formulário está encerrado.</Text>}
			{(!form.closed || preview) && (
				<form onSubmit={handleSubmit}>
					<Stack gap="md">
						{form.fields.map(field => <FormInput key={field.id} error={result.fieldErrors?.[field.id]} field={field} />)}
						{result.error && <Alert color="red" role="alert" variant="light">{result.error}</Alert>}
						<Button disabled={preview} loading={isSubmitting} style={{ alignSelf: 'flex-start' }} type="submit">Enviar</Button>
					</Stack>
				</form>
			)}
		</Stack>
	);
}
