import { dayjs } from '@/shared/utils/dayjs';

const CALENDAR = 'YYYY-MM-DD';

/**
 * API ожидает полный ISO-8601 (как у toDate с временем и Z).
 * DateInput в URL оставляет YYYY-MM-DD — границы суток в UTC.
 */
export function normalizeAttachmentDateParam(
	value: string | null | undefined,
	boundary: 'start' | 'end'
): string | null {
	if (value == null || value === '') return null;
	const trimmed = value.trim();
	if (!trimmed) return null;

	const asCalendarDay = dayjs.utc(trimmed, CALENDAR, true);
	if (asCalendarDay.isValid()) {
		const d =
			boundary === 'start'
				? asCalendarDay.startOf('day')
				: asCalendarDay.endOf('day');
		return d.toISOString();
	}

	const instant = dayjs(trimmed);
	return instant.isValid() ? instant.toISOString() : null;
}
