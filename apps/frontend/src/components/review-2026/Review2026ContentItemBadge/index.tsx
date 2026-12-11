/* * */

import styles from './styles.module.css';

import { Review2026BadgeToIcon, Review2026CardSchemaContentItemBadge } from '../_data/cards';
import * as Icons from '../_data/icons';

/* * */

export default function Review2026ContentItemBadge({ item }: { item: Review2026CardSchemaContentItemBadge }) {
	const IconComponent = Icons[Review2026BadgeToIcon[item.badge]];

	if (!IconComponent) {
		return null;
	}

	return (
		<div className={styles.container}>
			<IconComponent className={styles.badge} />
			<div>
				<p className={styles.contentDescription}>{item.description}</p>
				<p className={styles.contentValue}>{item.value}</p>
			</div>
		</div>
	);
}
