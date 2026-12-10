'use client';
/* * */

import { Section } from '@/components/layout/Section';
import { Surface } from '@/components/layout/Surface';
import { CampaignFormContext } from '@/components/payload/campaign-form';
import { useRenderLexicalNode } from '@/components/payload/lexical-renderer';
import { CampaignData } from '@/types/campaign.types';
import { getLexicalRoot } from '@/utils/getLexicalRoot';
import { Skeleton } from '@mantine/core';

/* * */

interface CampaignDetailContentProps {
	data: CampaignData
	preview?: boolean
}

export function CampaignDetailContent({ data, preview = false }: CampaignDetailContentProps) {
	//

	//
	// A. Setup variables

	const renderLexicalNode = useRenderLexicalNode();

	//
	// B. Render components

	if (!data?.body) {
		return <Skeleton height={100} />;
	}

	// Forms inside the body need to know their campaign and if this is a preview
	const body = (
		<CampaignFormContext.Provider value={{ campaignId: data.id, preview }}>
			<div key={data.slug ?? data.id} style={{ width: '100%' }}>{renderLexicalNode(getLexicalRoot(data.body))}</div>
		</CampaignFormContext.Provider>
	);

	return data.has_default_surface ? (
		<Surface>
			<Section withPadding>{body}</Section>
		</Surface>
	) : (
		<Section withPadding>{body}</Section>
	);

	//
}
