/* * */

import type { CampaignFormDefinition, CampaignFormResult } from '@carrismetropolitana/website-shared-types';

import payloadConfig from '@/payload-config';
import { getCampaignFormDefinition, validateCampaignFormAnswers } from '@/schemas/Forms/submission-fields';
import { getPublicVariable } from '@carrismetropolitana/website-shared-settings';
import { type BasePayload, getPayload } from 'payload';

/* * */

interface RouteContext {
	params: Promise<{ formId: string, slug: string }>
}

const MAX_BODY_BYTES = 1024 * 1024;
const DOCUMENT_ID = /^[a-f\d]{24}$/i;
const SUBMISSION_ID = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const NOT_FOUND = 'Formulário indisponível.';
const SUBMISSION_ERROR = 'Não foi possível enviar a resposta. Tente novamente.';
const POST_LIMIT_PER_MINUTE = 20;

let rateLimitMinute = 0;
const requestsByIp = new Map<string, number>();

function rateLimitReached(request: Request) {
	const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
	if (!ip) return false;
	const minute = Math.floor(Date.now() / 60_000);
	if (minute !== rateLimitMinute) {
		requestsByIp.clear();
		rateLimitMinute = minute;
	}
	const count = requestsByIp.get(ip) ?? 0;
	if (count >= POST_LIMIT_PER_MINUTE) return true;
	requestsByIp.set(ip, count + 1);
	return false;
}

function formHeaders(): HeadersInit {
	return {
		'Access-Control-Allow-Credentials': 'true',
		'Access-Control-Allow-Headers': 'Content-Type',
		'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
		'Access-Control-Allow-Origin': getPublicVariable('server_url_frontend').replace(/\/$/, ''),
		'Cache-Control': 'private, no-store',
	};
}

function respond(data: CampaignFormDefinition | CampaignFormResult, status = 200) {
	return Response.json(data, { headers: formHeaders(), status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function campaignContainsForm(body: unknown, formId: string): boolean {
	if (!isRecord(body) || !isRecord(body.root) || !Array.isArray(body.root.children)) return false;
	return body.root.children.some((node) => {
		if (!isRecord(node) || node.type !== 'block' || !isRecord(node.fields)) return false;
		const fields = node.fields;
		switch (fields.blockType) {
			case 'accordion':
				return Array.isArray(fields.accordion) && fields.accordion.some(item => isRecord(item) && campaignContainsForm(item.content, formId));
			case 'campaign-form': return fields.form === formId;
			case 'section':
			case 'surface': return campaignContainsForm(fields.content, formId);
			case 'three-columns-text':
			case 'two-columns-text': {
				const columns = [fields.leftColumn, fields.rightColumn];
				if (fields.blockType === 'three-columns-text') columns.push(fields.centerColumn);
				return columns.some(column => campaignContainsForm(column, formId));
			}
			case 'two-columns-text-image': return campaignContainsForm(fields.text, formId);
			default: return false;
		}
	});
}

async function findPublishedCampaignForm(payload: BasePayload, campaignId: string, formId: string) {
	const campaign = await payload.findByID({
		collection: 'campaigns',
		depth: 0,
		disableErrors: true,
		id: campaignId,
		select: { _status: true, body: true },
	});
	if (campaign?._status !== 'published' || !campaignContainsForm(campaign.body, formId)) return null;

	const form = await payload.findByID({ collection: 'forms', depth: 0, disableErrors: true, id: formId });
	return form?._status === 'published' ? form : null;
}

export function OPTIONS() {
	return new Response(null, { headers: formHeaders(), status: 204 });
}

export async function GET(request: Request, { params }: RouteContext) {
	const { formId, slug: campaignId } = await params;
	if (!DOCUMENT_ID.test(formId) || !DOCUMENT_ID.test(campaignId)) return respond({ error: NOT_FOUND }, 404);

	const payload = await getPayload({ config: payloadConfig });
	const preview = new URL(request.url).searchParams.get('draft') === 'true';
	if (preview) {
		const { user } = await payload.auth({ headers: request.headers });
		if (!user) return respond({ error: NOT_FOUND }, 404);

		// Live Preview can reference a form before the campaign draft has been saved.
		const form = await payload.findByID({ collection: 'forms', depth: 0, disableErrors: true, draft: true, id: formId, overrideAccess: false, user });
		return form ? respond(getCampaignFormDefinition(form)) : respond({ error: NOT_FOUND }, 404);
	}

	const form = await findPublishedCampaignForm(payload, campaignId, formId);
	return form ? respond(getCampaignFormDefinition(form)) : respond({ error: NOT_FOUND }, 404);
}

export async function POST(request: Request, { params }: RouteContext) {
	const { formId, slug: campaignId } = await params;
	if (!DOCUMENT_ID.test(formId) || !DOCUMENT_ID.test(campaignId)) return respond({ error: NOT_FOUND }, 404);
	if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return respond({ error: 'Formato de resposta inválido.' }, 415);
	if (rateLimitReached(request)) return respond({ error: 'Demasiados pedidos. Tente novamente dentro de momentos.' }, 429);
	if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return respond({ error: 'Resposta demasiado grande.' }, 413);

	try {
		const rawBody = await request.text();
		if (Buffer.byteLength(rawBody) > MAX_BODY_BYTES) return respond({ error: 'Resposta demasiado grande.' }, 413);
		const body: unknown = JSON.parse(rawBody);
		if (!isRecord(body) || !isRecord(body.values) || typeof body.submissionId !== 'string' || !SUBMISSION_ID.test(body.submissionId)) {
			return respond({ error: 'Resposta inválida.' }, 400);
		}

		const payload = await getPayload({ config: payloadConfig });
		const form = await findPublishedCampaignForm(payload, campaignId, formId);
		if (!form) return respond({ error: NOT_FOUND }, 404);

		const message = form.confirmationMessage?.trim() || 'A sua resposta foi recebida. Obrigado!';
		const submissionKey = `${campaignId}:${formId}:${body.submissionId}`;
		const findExistingSubmission = async () => (await payload.find({
			collection: 'form-submissions',
			depth: 0,
			limit: 1,
			pagination: false,
			where: { submissionKey: { equals: submissionKey } },
		})).docs[0];
		if (await findExistingSubmission()) return respond({ message });

		const definition = getCampaignFormDefinition(form);
		if (definition.closed) return respond({ error: 'Este formulário está encerrado.' }, 409);
		if (definition.revision !== body.revision) return respond({ error: 'O formulário foi atualizado. Reveja os campos e tente novamente.' }, 409);
		const { answers, fieldErrors } = validateCampaignFormAnswers(definition.fields, body.values);
		if (Object.keys(fieldErrors).length) return respond({ error: 'Verifique os campos assinalados.', fieldErrors }, 400);

		let submission;
		try {
			submission = await payload.create({
				collection: 'form-submissions',
				data: { answers, campaign: campaignId, emailStatus: 'pending', form: formId, submissionKey },
				depth: 0,
			});
		}
		catch (error) {
			// The unique key lets a concurrent retry acknowledge the original submission.
			if (await findExistingSubmission()) return respond({ message });
			throw error;
		}

		let emailStatus: 'failed' | 'sent' = 'failed';
		try {
			const recipientId = typeof form.recipient === 'string' ? form.recipient : form.recipient?.id;
			const recipient = recipientId && await payload.findByID({ collection: 'form-recipients', depth: 0, disableErrors: true, id: recipientId });
			if (recipient) {
				await payload.sendEmail({
					subject: `Nova resposta — ${form.title.replace(/[\r\n]/g, ' ')}`,
					text: answers.map(answer => `${answer.label}\n${answer.value}`).join('\n\n'),
					to: recipient.email,
				});
				emailStatus = 'sent';
			}
		}
		catch {
			payload.logger.error({ msg: 'Failed to send campaign form notification', submissionId: submission.id });
		}

		try {
			await payload.update({ collection: 'form-submissions', data: { emailStatus }, depth: 0, id: submission.id });
		}
		catch {
			payload.logger.error({ msg: 'Failed to record campaign form email status', submissionId: submission.id });
		}
		return respond({ message }, 201);
	}
	catch (error) {
		if (error instanceof SyntaxError) return respond({ error: 'Resposta inválida.' }, 400);
		console.error('Failed to store a campaign form submission', { campaignId, formId });
		return respond({ error: SUBMISSION_ERROR }, 500);
	}
}
