'use client';

/* * */

import { Grid } from '@/components/layout/Grid';
import { Section } from '@/components/layout/Section';
import { Surface } from '@/components/layout/Surface';
import { useTranslations } from 'next-intl';

import styles from './styles.module.css';

import { amlData } from '../_data/cards';
import Review2026Card from '../Review2026Card';

/* * */

export function Review2026GroupAML() {
	//
	const t = useTranslations('review-2026.Review2026GroupAML');

	return (
		<Surface forceOverflow>
			<Section withPadding="desktop" withGap>
				<div className={styles.headingWrapper}>
					<h2 className={styles.heading}>{t('heading')}</h2>
					<h5 className={styles.subheading}>{t('subheading')}</h5>
				</div>
			</Section>
			<Section withGap withPadding>
				<Grid columns="abc" withGap>
					{amlData.map((data, index) => <Review2026Card key={index} data={data} />)}
				</Grid>
			</Section>
		</Surface>
	);
	//
}
