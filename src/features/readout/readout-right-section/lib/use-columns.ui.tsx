import { useDataTableColumns } from 'mantine-datatable';

import { useParams } from 'next/navigation';

import { useMemo } from 'react';

import type { IReadoutMeter } from '@/entities/readout/types';

import { TMeterType } from '@/shared';

import { useDefaultColumns } from './use-default-columns';
import { useWaterColumns } from './use-water-columns';

interface UseColumnsParams {
	page: number;
	recordsPerPage: number;
}

export const useColumns = (key: string, { page, recordsPerPage }: UseColumnsParams) => {
	const { meterType } = useParams() as { meterType: TMeterType };

	const waterColumns = useWaterColumns();
	const defaultColumns = useDefaultColumns({ page, recordsPerPage });

	// Стабилизируем выбор между water/default колонками
	const rawColumns = useMemo(
		() => (meterType === 'water' ? waterColumns : defaultColumns),
		[meterType, waterColumns, defaultColumns]
	);

	const {
		effectiveColumns,
		resetColumnsToggle,
		resetColumnsOrder,
		setColumnsToggle,
		columnsToggle,
	} = useDataTableColumns<IReadoutMeter>({
		key,
		columns: rawColumns,
	});

	return {
		columns: effectiveColumns,
		rawColumns,
		columnsToggle,
		setColumnsToggle,
		resetColumnsToggle,
		resetColumnsOrder,
	};
};
