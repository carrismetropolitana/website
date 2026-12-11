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

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

const DOCUMENT_ID = /^[a-f\d]{24}$/i; // Payload document IDs (MongoDB ObjectId)

const NOT_FOUND = 'Formulário indisponível.';

const SUBMISSION_ERROR = 'Não foi possível enviar a resposta. Tente novamente.';

const POST_LIMIT_PER_MINUTE = 20;

/**
 * Rate limit counters for the current minute.
 * Kept in memory, so each server instance counts on its own.
 */
let rateLimitMinute = 0;
const requestsByIp = new Map<string, number>();

/* * */

function rateLimitReached(request: Request) {
	const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();

	// Requests without a client IP header are not limited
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

/**
 * CORS headers: only the public frontend origin is allowed, and responses are never cached.
 */
function formHeaders(): HeadersInit {
	return {
		'Access-Control-Allow-Credentials': 'true',
		'Access-Control-Allow-Headers': 'Content-Type',
		'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
		'Access-Control-Allow-Origin': getPublicVariable('server_url_frontend').replace(/\/$/, ''),
		'Cache-Control': 'private, no-store',
	};
}

/**
 * The campaign preview runs on the frontend and sends the admin session cookie.
 * The frontend is not in Payload's csrf allowlist, so only this route accepts the
 * cookie from it: requests from the frontend origin are authenticated as if they
 * came from the backoffice. Any other origin is left for Payload to check.
 */
function getPreviewAuthHeaders(requestHeaders: Headers): Headers {
	const frontendOrigin = getPublicVariable('server_url_frontend').replace(/\/$/, '');

	if (requestHeaders.get('origin') !== frontendOrigin) return requestHeaders;

	const headers = new Headers(requestHeaders);
	headers.set('origin', getPublicVariable('server_url_backoffice').replace(/\/$/, ''));
	return headers;
}

function respond(data: CampaignFormDefinition | CampaignFormResult, status = 200) {
	return Response.json(data, { headers: formHeaders(), status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

/**
 * Check if the campaign body uses the form, including inside layout blocks.
 * This prevents a form from being reached through a campaign that does not include it.
 */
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

/**
 * Get a form only if both the campaign and the form are published and the campaign uses it.
 */
async function findPublishedCampaignForm(payload: BasePayload, campaignId: string, formId: string) {
	const campaign = await payload.findByID({
		collection: 'campaigns',
		depth: 0,
		disableErrors: true,
		id: campaignId,
		select: { _status: true, body: true },
	});

	if (campaign?._status !== 'published' || !campaignContainsForm(campaign.body, formId)) return null;

	const form = await payload.findByID({
		collection: 'forms',
		depth: 0,
		disableErrors: true,
		id: formId,
	});

	return form?._status === 'published' ? form : null;
}

/* * */

export function OPTIONS() {
	return new Response(null, { headers: formHeaders(), status: 204 });
}

/* * */

export async function GET(request: Request, { params }: RouteContext) {
	//

	//
	// A. Validate the document IDs

	const { formId, slug: campaignId } = await params;

	if (!DOCUMENT_ID.test(formId) || !DOCUMENT_ID.test(campaignId)) {
		return respond({ error: NOT_FOUND }, 404);
	}

	//
	// B. Setup Payload

	const payload = await getPayload({ config: payloadConfig });
	const preview = new URL(request.url).searchParams.get('draft') === 'true';

	//
	// C. Preview: serve the draft form to authenticated users only

	if (preview) {
		const { user } = await payload.auth({ headers: getPreviewAuthHeaders(request.headers) });

		if (!user) {
			return respond({ error: NOT_FOUND }, 404);
		}

		// Live Preview can reference a form before the campaign draft has been saved.
		const form = await payload.findByID({
			collection: 'forms',
			depth: 0,
			disableErrors: true,
			draft: true,
			id: formId,
			overrideAccess: false,
			user,
		});

		return form ? respond(getCampaignFormDefinition(form)) : respond({ error: NOT_FOUND }, 404);
	}

	//
	// D. Public: serve the published form

	const form = await findPublishedCampaignForm(payload, campaignId, formId);

	return form ? respond(getCampaignFormDefinition(form)) : respond({ error: NOT_FOUND }, 404);

	//
}

/* * */

export async function POST(request: Request, { params }: RouteContext) {
	//

	//
	// A. Guard: IDs, content type, rate limit and body size

	const { formId, slug: campaignId } = await params;

	if (!DOCUMENT_ID.test(formId) || !DOCUMENT_ID.test(campaignId)) {
		return respond({ error: NOT_FOUND }, 404);
	}

	if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
		return respond({ error: 'Formato de resposta inválido.' }, 415);
	}

	if (rateLimitReached(request)) {
		return respond({ error: 'Demasiados pedidos. Tente novamente dentro de momentos.' }, 429);
	}

	if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
		return respond({ error: 'Resposta demasiado grande.' }, 413);
	}

	try {
		//
		// B. Parse and validate the request body

		const rawBody = await request.text();

		if (Buffer.byteLength(rawBody) > MAX_BODY_BYTES) {
			return respond({ error: 'Resposta demasiado grande.' }, 413);
		}

		const body: unknown = JSON.parse(rawBody);

		if (!isRecord(body) || !isRecord(body.values)) {
			return respond({ error: 'Resposta inválida.' }, 400);
		}

		//
		// C. Find the published form

		const payload = await getPayload({ config: payloadConfig });
		const form = await findPublishedCampaignForm(payload, campaignId, formId);

		if (!form) {
			return respond({ error: NOT_FOUND }, 404);
		}

		//
		// D. Validate the answers against the current form

		const definition = getCampaignFormDefinition(form);

		if (definition.closed) {
			return respond({ error: 'Este formulário está encerrado.' }, 409);
		}

		const { answers, fieldErrors } = validateCampaignFormAnswers(definition.fields, body.values);

		if (Object.keys(fieldErrors).length) {
			return respond({ error: 'Verifique os campos assinalados.', fieldErrors }, 400);
		}

		//
		// E. Store the submission

		const submission = await payload.create({
			collection: 'form-submissions',
			data: {
				answers,
				campaign: campaignId,
				emailStatus: 'pending',
				form: formId,
			},
			depth: 0,
		});

		//
		// F. Notify the recipient by email

		// A failed email does not fail the request, since the answers are already stored.
		let emailStatus: 'failed' | 'sent' = 'failed';

		try {
			const recipientId = typeof form.recipient === 'string' ? form.recipient : form.recipient?.id;
			const recipient = recipientId && await payload.findByID({
				collection: 'form-recipients',
				depth: 0,
				disableErrors: true,
				id: recipientId,
			});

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

		//
		// G. Record the email status and confirm

		try {
			await payload.update({
				collection: 'form-submissions',
				data: { emailStatus },
				depth: 0,
				id: submission.id,
			});
		}
		catch {
			payload.logger.error({ msg: 'Failed to record campaign form email status', submissionId: submission.id });
		}

		const message = form.confirmationMessage?.trim() || 'A sua resposta foi recebida. Obrigado!';

		return respond({ message }, 201);
	}
	catch (error) {
		if (error instanceof SyntaxError) {
			return respond({ error: 'Resposta inválida.' }, 400);
		}

		// Log only the IDs, never the submitted answers
		console.error('Failed to store a campaign form submission', { campaignId, formId });
		return respond({ error: SUBMISSION_ERROR }, 500);
	}

	//
}
