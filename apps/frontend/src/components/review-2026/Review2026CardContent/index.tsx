/* * */

import styles from '../Review2026Card/styles.module.css';
;
import { Review2026CardSchema } from '../_data/cards';
import { Review2026ContentGroup } from '../Review2026ContentGroup';

/* * */

export function Review2026CardContent({ cardData, isOpen }: { cardData: Review2026CardSchema, isOpen: boolean }) {
	//
	return (
		<div className={`${styles.content} ${styles.contentCollapsible}`} data-open={isOpen}>
			<p className={styles.contentDescription}>{cardData.description}</p>
			{cardData.content.map((group, index) => (
				<Review2026ContentGroup key={index} data={group} />
			))}
		</div>
	);
	//
}
