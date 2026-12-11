/* * */

import styles from './styles.module.css';

import { Review2026CardSchemaContentGroup } from '../_data/cards';
import Review2026ContentItemBadge from '../Review2026ContentItemBadge';
import Review2026ContentItemLine from '../Review2026ContentItemLine';

/* * */

export function Review2026ContentGroup({ data }: { data: Review2026CardSchemaContentGroup }) {
	if (!data.items.length) return null;

	return (
		<div className={styles.container}>
			{data.title && <p className={styles.title}>{data.title}</p>}
			{data.items.map((item, index) => {
				return item.type === 'badge'
					? <Review2026ContentItemBadge key={index} item={item} />
					: <Review2026ContentItemLine key={index} item={item} />;
			})}
		</div>
	);
}
