'use client';

import { useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { useMemo } from 'react';

import { MonitoringList } from '@/features/monitoring/monitoring-list';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import { periodSelectData } from '@/entities/readout/lib/period-select-options';

import { HeaderTitle, TMeterType, TReactFC } from '@/shared';

// ── helpers: безопасные даты
const isValidIso = (v?: string | null) =>
	!!v && !Number.isNaN(new Date(v).getTime());

const monthAgo = (base = new Date()) => {
	const d = new Date(base);
	d.setMonth(d.getMonth() - 1);
	return d;
};

const toIsoStartOfDay = (d: Date) => {
	const x = new Date(d);
	x.setHours(0, 0, 0, 0);
	return x.toISOString();
};
const toIsoEndOfDay = (d: Date) => {
	const x = new Date(d);
	x.setHours(23, 59, 59, 999);
	return x.toISOString();
};

const normalizeRange = (
	period: string,
	rawFrom?: string | null,
	rawTo?: string | null
) => {
	const defTo = new Date();
	const defFrom = monthAgo(defTo);

	const baseFrom = isValidIso(rawFrom) ? new Date(rawFrom as string) : defFrom;
	const baseTo = isValidIso(rawTo) ? new Date(rawTo as string) : defTo;

	const from = baseFrom.getTime() <= baseTo.getTime() ? baseFrom : baseTo;
	const to = baseFrom.getTime() <= baseTo.getTime() ? baseTo : baseFrom;

	if (period === 'HOURLY' || period === 'QUARTERLY') {
		return { dateFrom: from.toISOString(), dateTo: to.toISOString() };
	}
	return { dateFrom: toIsoStartOfDay(from), dateTo: toIsoEndOfDay(to) };
};

export const MonitoringDetailPanel: TReactFC = () => {
	const { meterType } = useParams<{ meterType: TMeterType }>();

	const now = new Date();
	const monthEarlier = monthAgo(now);
	const [dateFromRaw] = useQueryState('dateFrom', {
		defaultValue: monthEarlier.toISOString(),
	});
	const [dateToRaw] = useQueryState('dateTo', {
		defaultValue: now.toISOString(),
	});

	const [period] = useQueryState('period', {
		defaultValue: periodSelectData[meterType][0].value,
	});

	const { dateFrom, dateTo } = useMemo(
		() => normalizeRange(period, dateFromRaw, dateToRaw),
		[period, dateFromRaw, dateToRaw]
	);

	const [selectedStructure] = useQueryState('selectedStructure', {
		defaultValue: '',
	});

	return (
		<>
			<AdminLayoutHeaderPortal>
				<HeaderTitle
					title="Мониторинг показаний"
					href={`/monitoring/${meterType}?dateFrom=${dateFrom}&dateTo=${dateTo}&selectedStructure=${selectedStructure}`}
				/>
			</AdminLayoutHeaderPortal>
			<MonitoringList />
		</>
	);
};
