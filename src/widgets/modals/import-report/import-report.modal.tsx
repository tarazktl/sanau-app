// src/features/meter-management/import-report/ImportReportModal.tsx
import { Badge, Box, Group, Text } from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';

import { StyledDataTable } from '@/shared';
import { MODAL_ID_IMPORT_REPORT } from '@/shared/global-id/modal-id.constants';

// import type { ImportReportResponse, ImportRow } from "@/entities/meter-management/types/import-report.types";

export type ImportRow = {
	serial: string | null;
	message: string | null;
	status: boolean; // true=добавлено, false=ошибка
};

export type ImportReportResponse = {
	totalCount: number;
	success: number;
	meters?: ImportRow[];
};

type ImportReportModalProps = {
	formProps?: {
		response: ImportReportResponse;
	};
};

function ImportReportModalComponent({
	context,
	id: modalId,
	innerProps,
}: ContextModalProps<ImportReportModalProps>) {
	const closeModal = () => context.closeModal(modalId);
	const response = innerProps.formProps?.response;

	const total = response?.totalCount ?? 0;
	const ok = response?.success ?? 0;
	const fail = total - ok;

	const columns = [
		{
			accessor: 'serial',
			title: 'Серийный номер',
			render: (r: ImportRow) => <Text size="xs">{r.serial ?? '-'}</Text>,
		},
		{
			accessor: 'message',
			title: 'Сообщение от сервера',
			render: (r: ImportRow) => <Text size="xs">{r.message ?? '-'}</Text>,
		},
		{
			accessor: 'status',
			title: 'Статус',
			render: (r: ImportRow) => (
				<Badge color={r.status ? 'green' : 'red'}>
					{r.status ? 'Добавлено' : 'Ошибка при добавлении'}
				</Badge>
			),
		},
	];

	return (
		<Box>
			<Group gap="xl" mb="sm">
				<Text size="sm">
					<b>Всего:</b> {total}
				</Text>
				<Text size="sm">
					<b>Успешно:</b> {ok}
				</Text>
				<Text size="sm">
					<b>Не успешно:</b> {fail}
				</Text>
			</Group>

			<StyledDataTable
				columns={columns}
				records={response?.meters ?? []}
				borderRadius="xs"
				style={{ height: 'calc(100vh - 290px)' }}
				withBorder
				recordsPerPage={10}
				highlightOnHover
				storeColumnsKey="import-report-columns"
			/>
		</Box>
	);
}

export const ImportReportModal = {
	id: MODAL_ID_IMPORT_REPORT,
	Component: ImportReportModalComponent,
} as const;
