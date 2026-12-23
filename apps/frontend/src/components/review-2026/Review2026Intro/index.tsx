'use client';

/* * */

import { Surface } from '@/components/layout/Surface';
import { Image } from '@mantine/core';
import { useTranslations } from 'next-intl';

import styles from './styles.module.css';

/* * */

export function Review2026Intro() {
	const t = useTranslations('review-2026.Review2026Intro');

	return (
		<Surface forceOverflow>
			<Image alt={t('alt')} className={styles.image} src="/assets/review-2026/banner_record_2026.png" />
		</Surface>
	);
}
