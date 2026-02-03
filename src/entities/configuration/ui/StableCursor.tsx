'use client';

import { memo, useEffect, useRef, useState } from 'react';
import type { CursorProps } from 'react-arborist';

// Время задержки перед показом линии (ms)
// Если мышка движется быстро — линия не показывается
const SHOW_DELAY = 80;

/**
 * Стабилизированный drop cursor
 * - Показывает линию только после задержки SHOW_DELAY
 * - Если мышка быстро проходит через элементы — линия скрыта
 * - Фильтрует прыжки при auto-scroll
 */
function StableCursorImpl({ top, left, indent }: CursorProps) {
	const [visible, setVisible] = useState(false);
	const [stableTop, setStableTop] = useState(top);

	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const lastTopRef = useRef(top);

	useEffect(() => {
		// Отменяем предыдущий таймер
		if (timerRef.current) {
			clearTimeout(timerRef.current);
		}

		// Скрываем линию пока не стабилизируется позиция
		setVisible(false);

		// Фильтруем большие прыжки (баг auto-scroll)
		const jump = Math.abs(top - lastTopRef.current);
		if (jump > 200) {
			// Слишком большой прыжок — игнорируем
			return;
		}

		lastTopRef.current = top;

		// Показываем линию только после задержки
		timerRef.current = setTimeout(() => {
			setStableTop(top);
			setVisible(true);
		}, SHOW_DELAY);

		return () => {
			if (timerRef.current) {
				clearTimeout(timerRef.current);
			}
		};
	}, [top]);

	if (!visible) return null;

	return (
		<div
			style={{
				position: 'absolute',
				top: stableTop,
				left: left + indent,
				right: indent,
				height: 2,
				backgroundColor: 'var(--mantine-color-blue-5, #228be6)',
				borderRadius: 1,
				pointerEvents: 'none',
				zIndex: 10,
			}}
		/>
	);
}

export const StableCursor = memo(StableCursorImpl);
