import { useQuery } from '@tanstack/react-query';
import { parseAsArrayOf, parseAsString, useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { useEffect, useMemo, useState } from 'react';

import { getAllMetersInStructure } from '@/entities/configuration/api/configuration-api';
import { IMeterConfig } from '@/entities/configuration/types/configuration-type';

import {
	PAGE_SIZE,
	SELECTED_METER,
	SELECTED_METERS,
	StyledDataTable,
	TReactFC,
} from '@/shared';

import { useGetColumns } from '../lib/use-get-columns';

interface MeterTableProps {
	setSelectedRecordsParent: (records: IMeterConfig[]) => void;
}

export const MeterTable: TReactFC<MeterTableProps> = ({
	setSelectedRecordsParent,
}) => {
	const { meterType } = useParams();

	const [selectedStructure] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});

	const [selectedRecords, setSelectedRecords] = useState<IMeterConfig[]>([]);

	const [querySelectedRecords, setQuerySelectedRecords] = useQueryState(
		SELECTED_METERS,
		parseAsArrayOf(parseAsString).withDefault([])
	);

	const [deviceType] = useQueryState('deviceType', {
		defaultValue: '',
	});

	const [searchText] = useQueryState('searchText', {
		defaultValue: '',
	});

	const { data, isLoading } = useQuery({
		queryKey: ['meter-table', meterType, deviceType, searchText],
		queryFn: () =>
			getAllMetersInStructure({
				type: meterType as string,
				deviceType: deviceType as string,
				title: searchText,
			}),
		enabled: !!meterType,
	});

	const selectedRecordsFromQuery: IMeterConfig[] = useMemo(() => {
		const ids = querySelectedRecords ?? [];

		if (!data?.length || !ids.length) return [];

		return data.filter((record) => ids.includes(record.id));
	}, [querySelectedRecords, data]);

	const handleSelectRecords = (nextSelected: IMeterConfig[]) => {
		setSelectedRecords(nextSelected);
		setSelectedRecordsParent(nextSelected);

		setQuerySelectedRecords(nextSelected.map((r) => r.id));
	};

	const columns = useGetColumns();

	const [page, setPage] = useState(1);
	const [records, setRecords] = useState(data?.slice(0, PAGE_SIZE));

	useEffect(() => {
		setRecords(data?.slice(0, PAGE_SIZE));
	}, [data]);

	useEffect(() => {
		const from = (page - 1) * PAGE_SIZE;
		const to = from + PAGE_SIZE;
		setRecords(data?.slice(from, to));
	}, [page]);

	return (
		<StyledDataTable
			columns={columns}
			recordsPerPage={PAGE_SIZE}
			page={page}
			records={records}
			onPageChange={(p) => setPage(p)}
			withBorder
			withColumnBorders
			totalRecords={data?.length ?? 0}
			fetching={isLoading}
			highlightOnHover
			borderRadius="xs"
			style={{
				height: 'calc(100vh - 275px)',
			}}
			selectedRecords={selectedRecords}
			onSelectedRecordsChange={handleSelectRecords}
		/>
	);
};
