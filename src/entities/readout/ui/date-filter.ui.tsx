'use client';

import { DateInput, DateTimePicker, DateValue } from '@mantine/dates';
import { useQueryState } from 'nuqs';

import { useMemo } from 'react';

import type { TReactFC } from '@/shared';

// аккуратно прибавляем/вычитаем месяц с учётом конца месяца
function addMonthsClamped(d: Date, months: number) {
	const date = new Date(d);
	const day = date.getDate();
	date.setDate(1);
	date.setMonth(date.getMonth() + months);
	const lastDay = new Date(
		date.getFullYear(),
		date.getMonth() + 1,
		0
	).getDate();
	date.setDate(Math.min(day, lastDay));
	return date;
}

type DateKey =
	| 'dateFrom'
	| 'dateTo'
	| 'meterAttachmentDateFrom'
	| 'meterAttachmentDateTo'
	| 'reportDateFrom'
	| 'reportDateTo';

function getSiblingDateQueryKey(queryKey: DateKey): DateKey {
	const pairs: Record<DateKey, DateKey> = {
		dateFrom: 'dateTo',
		dateTo: 'dateFrom',
		meterAttachmentDateFrom: 'meterAttachmentDateTo',
		meterAttachmentDateTo: 'meterAttachmentDateFrom',
		reportDateFrom: 'reportDateTo',
		reportDateTo: 'reportDateFrom',
	};
	return pairs[queryKey];
}

interface DateFilterProps {
	label: string;
	queryKey: DateKey;
	defaultValue: string | null;
	minDate?: Date | undefined; // глобальные границы (опционально)
	maxDate?: Date | undefined;
}

export const DateFilter: TReactFC<DateFilterProps> = ({
	label,
	queryKey,
	defaultValue,
	minDate = undefined,
	maxDate = undefined,
}) => {
	const [periodType] = useQueryState('period', { defaultValue: 'DAILY' });

	const [selfISO, setSelfISO] = useQueryState(queryKey, {
		defaultValue: defaultValue ?? '',
	});
	const siblingKey = getSiblingDateQueryKey(queryKey);
	const [siblingISO, setSiblingISO] = useQueryState(siblingKey, {
		defaultValue: '',
	});

	const selfDate = useMemo(
		() => (selfISO ? new Date(selfISO) : null),
		[selfISO]
	);
	const siblingDate = useMemo(
		() => (siblingISO ? new Date(siblingISO) : null),
		[siblingISO]
	);

	// === ДИНАМИЧЕСКИЕ ОГРАНИЧЕНИЯ ДЛЯ DISABLED-ДАТ ===
	// Окно ровно 1 календарный месяц вокруг соседней даты

	const onChange = (val: DateValue) => {
		if (!val) {
			setSelfISO('');
			return;
		}
		const pickingTo =
			queryKey === 'dateTo' ||
			queryKey === 'meterAttachmentDateTo' ||
			queryKey === 'reportDateTo';
		const picked = val as string;

		setSelfISO(picked);

		// // базовый порядок
		// if (pickingTo && siblingDate && picked < siblingDate) {
		//   setSiblingISO(picked.toISOString());
		// }
		// if (!pickingTo && siblingDate && picked > siblingDate) {
		//   setSiblingISO(picked.toISOString());
		// }

		// clampPairOnSelect(picked, pickingTo);
	};

	const valueFormat =
		periodType === 'HOURLY' || periodType === 'QUARTERLY'
			? 'DD.MM.YYYY HH:mm'
			: 'DD.MM.YYYY';
	const Picker =
		periodType === 'HOURLY' || periodType === 'QUARTERLY'
			? DateTimePicker
			: (DateInput as typeof DateInput);

	const disabled = periodType === 'CURRENT';

	return (
		<Picker
			clearable
			minDate={minDate}
			maxDate={maxDate}
			variant="filled"
			disabled={disabled}
			valueFormat={valueFormat}
			placeholder={label}
			value={selfDate}
			onChange={onChange}
		/>
	);
};
