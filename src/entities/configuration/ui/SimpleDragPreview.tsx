'use client';

import { memo } from 'react';

/**
 * Полностью отключаем drag preview — максимальная производительность
 * Ghost элемент не рендерится вообще
 */
export const NoDragPreview = memo(() => null);

NoDragPreview.displayName = 'NoDragPreview';
