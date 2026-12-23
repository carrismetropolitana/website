'use client';

/* * */

import { Grid } from '@/components/layout/Grid';
import { Section } from '@/components/layout/Section';
import { Surface } from '@/components/layout/Surface';
import { terminalsData } from '@/components/review-2026/_data/cards';
import { useTranslations } from 'next-intl';

import styles from './styles.module.css';

import Review2026Card from '../Review2026Card';

/* * */

export function Review2026GroupTerminal() {
	//
	const t = useTranslations('review-2026.Review2026GroupTerminal');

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
					{terminalsData.map((data, index) => <Review2026Card key={index} data={data} />)}
				</Grid>
			</Section>
		</Surface>
	);
	//
}
