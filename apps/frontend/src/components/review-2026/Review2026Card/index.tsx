'use client';

/* * */

import { useState } from 'react';

import styles from './styles.module.css';

import { Review2026CardSchema } from '../_data/cards';
import { Review2026CardContent } from '../Review2026CardContent';
import { Review2026CardFooter } from '../Review2026CardFooter';
import { Review2026CardHeader } from '../Review2026CardHeader';

/* * */

export default function Review2026Card({ data }: { data: Review2026CardSchema }) {
	//
	// A. Setup variables

	const [isOpen, setIsOpen] = useState(false);

	//
	// B. Handle actions

	const handleToggle = () => {
		setIsOpen(prev => !prev);
	};

	//
	// C. Render components

	return (
		<div className={styles.container} data-open={isOpen} style={{ borderColor: data.color }}>
			<Review2026CardHeader cardData={data} isOpen={isOpen} onToggle={handleToggle} />
			<Review2026CardContent cardData={data} isOpen={isOpen} />
			<Review2026CardFooter cardData={data} isOpen={isOpen} />
		</div>
	);

	//
}
