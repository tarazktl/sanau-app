import { dayjs } from '@/shared/utils/dayjs';

/** Стабильные значения на сессию страницы — nuqs не должен получать новый defaultValue каждый рендер. */
let cached: { from: string; to: string } | null = null;

export function getStableAttachmentDateDefaults() {
	if (!cached) {
		cached = {
			from: dayjs().subtract(1, 'month').toISOString(),
			to: dayjs().toISOString(),
		};
	}
	return cached;
}
