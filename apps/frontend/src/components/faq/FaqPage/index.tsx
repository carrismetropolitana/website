'use client';

/* * */

import type { FaqTopicGroup } from '@/types/faq.types';

// import allFaqData from '@/components/faq/_data/faq.json';
import { FaqList } from '@/components/faq/FaqList';
import { Section } from '@/components/layout/Section';
import { Surface } from '@/components/layout/Surface';
import { useFaqsContext } from '@/contexts/Faqs.context';
import { Button } from '@mantine/core';
import { IconPhoneCheck } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

/* * */

export function FaqPage() {
	//

	//
	// A. Setup variables

	const faqsContext = useFaqsContext();
	const faqGroups: FaqTopicGroup[] = faqsContext.data.raw;
	const t = useTranslations('faq.Page');

	//
	// B. Render components

	return (
		<>
			<Surface>
				<Section heading={t('heading')} subheading={t('subheading')} withPadding>
					<Button component={Link} href="/contacts" leftSection={<IconPhoneCheck size={18} />}>{t('contacts')}</Button>
				</Section>
			</Surface>
			<FaqList data={faqGroups} />
		</>
	);

	//
}
