'use client';

import { Section } from '@/components/layout/Section';
import { useTranslations } from 'next-intl';

import { Review2026GroupAML } from '../Review2026GroupAML';
import { Review2026GroupArea } from '../Review2026GroupArea';
import { Review2026GroupMunicipality } from '../Review2026GroupMunicipality';
import { Review2026GroupTerminal } from '../Review2026GroupTerminal';
import { Review2026Intro } from '../Review2026Intro';

/* * */

/* * */

export function Review2026Page() {
	//

	//
	// A. Setup variables

	const t = useTranslations('review-2026.Review2026Page');

	//
	// B. Render components

	return (
		<>
			<Review2026Intro />

			<Section heading={t('heading')} withGap>
				<Review2026GroupAML />
				<Review2026GroupArea />
				<Review2026GroupMunicipality />
				<Review2026GroupTerminal />
			</Section>
		</>
	);

	//
}
