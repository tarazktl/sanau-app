'use client';

import { memo, useEffect, useRef, useState } from 'react';
import type { CursorProps } from 'react-arborist';

/**
 * Оптимизированный drop cursor для больших деревьев
 * - Показывает линию только после стабилизации позиции (50ms)
 * - Использует CSS transform для GPU ускорения
 * - Не рендерит промежуточные позиции
 */
function CursorImpl({ top, left, indent }: CursorProps) {
	const [visible, setVisible] = useState(false);
	const [stableTop, setStableTop] = useState(top);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const lastTopRef = useRef(top);

	useEffect(() => {
		// Если позиция изменилась — скрываем линию и ждём стабилизации
		if (top !== lastTopRef.current) {
			lastTopRef.current = top;
			setVisible(false);

			// Очищаем предыдущий таймер
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}

			// Показываем линию только если позиция стабильна 50ms
			timeoutRef.current = setTimeout(() => {
				setStableTop(top);
				setVisible(true);
			}, 50);
		}

		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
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
				transform: 'translateZ(0)', // GPU layer
				willChange: 'top',
				zIndex: 10,
			}}
		/>
	);
}

export const ThrottledCursor = memo(CursorImpl);
