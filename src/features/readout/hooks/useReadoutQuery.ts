// features/readout/hooks/useReadoutQuery.ts
'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';

import { useMemo } from 'react';

// features/readout/hooks/useReadoutQuery.ts

type ReadoutQuery = {
	meterType: string;
	meterStatus: string;
	selectedStructure: string | null;
	period: string;
	param: string;
	dateFrom: string | null;
	dateTo: string | null;
	searchText?: string;
	searchField?: string;
	page?: string;
	activeSelectedMeterId?: string;
	isSelectAll?: string;
};

export function useReadoutQuery(defaults: Partial<ReadoutQuery>) {
	const params = useSearchParams();
	const router = useRouter();
	const routeParams = useParams();

	const values = useMemo<ReadoutQuery>(() => {
		const get = (k: string, fallback: string = '') =>
			params.get(k) ??
			(defaults[k as keyof ReadoutQuery] as string) ??
			fallback;

		return {
			meterType: String(routeParams.meterType ?? defaults.meterType ?? ''),
			meterStatus: get('meterStatus', 'ALL'),
			selectedStructure: params.get('selectedStructure'),
			period: get('period'),
			param: get('param'),
			dateFrom: get('period') === 'CURRENT' ? null : get('dateFrom'),
			dateTo: get('period') === 'CURRENT' ? null : get('dateTo'),
			searchText: params.get('searchText') ?? undefined,
			searchField: params.get('searchField') ?? undefined,
			page: params.get('page') ?? undefined,
			activeSelectedMeterId: params.get('activeSelectedMeterId') ?? undefined,
			isSelectAll: params.get('isSelectAll') ?? undefined,
		};
	}, [params, routeParams, defaults]);

	const setMany = (patch: Partial<ReadoutQuery>, replace = true) => {
		const sp = new URLSearchParams(params.toString());
		Object.entries(patch).forEach(([k, v]) => {
			if (v === undefined || v === null || v === '') sp.delete(k);
			else sp.set(k, String(v));
		});
		router[replace ? 'replace' : 'push'](`?${sp.toString()}`);
	};

	const setOne = (
		key: keyof ReadoutQuery,
		val?: string | null,
		replace = true
	) => setMany({ [key]: val ?? '' } as Partial<ReadoutQuery>, replace);

	return { values, setMany, setOne };
}
