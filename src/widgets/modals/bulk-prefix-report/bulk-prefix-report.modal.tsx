import { Badge, Box, Group, Text } from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';

import { StyledDataTable } from '@/shared';
import { MODAL_ID_BULK_PREFIX_REPORT } from '@/shared/global-id/modal-id.constants';

export type BulkPrefixRow = {
	serialWithoutPrefix: string | null;
	serialWithPrefix: string | null;
	status: boolean;
	message: string | null;
};

export type BulkPrefixReportResponse = {
	totalCount: number;
	success: number;
	error: number;
	meters?: BulkPrefixRow[];
};

type BulkPrefixReportModalProps = {
	formProps?: {
		response: BulkPrefixReportResponse;
	};
};

function BulkPrefixReportModalComponent({
	context,
	id: modalId,
	innerProps,
}: ContextModalProps<BulkPrefixReportModalProps>) {
	const closeModal = () => context.closeModal(modalId);
	const response = innerProps.formProps?.response;

	const total = response?.totalCount ?? 0;
	const ok = response?.success ?? 0;
	const fail = response?.error ?? total - ok;

	const columns = [
		{
			accessor: 'serialWithoutPrefix',
			title: 'Серийный номер (без префикса)',
			render: (r: BulkPrefixRow) => (
				<Text size="xs">{r.serialWithoutPrefix ?? '-'}</Text>
			),
		},
		{
			accessor: 'serialWithPrefix',
			title: 'Серийный номер (с префиксом)',
			render: (r: BulkPrefixRow) => (
				<Text size="xs">{r.serialWithPrefix ?? '-'}</Text>
			),
		},
		{
			accessor: 'status',
			title: 'Статус',
			width: 100,
			render: (r: BulkPrefixRow) => (
				<Badge color={r.status ? 'green' : 'red'}>
					{r.status ? 'Успешно' : 'Ошибка'}
				</Badge>
			),
		},
		{
			accessor: 'message',
			title: 'Сообщение',
			render: (r: BulkPrefixRow) => <Text size="xs">{r.message ?? '-'}</Text>,
		},
	];

	return (
		<Box>
			<Group gap="xl" mb="sm">
				<Text size="sm">
					<b>Всего:</b> {total}
				</Text>
				<Text size="sm" c="green">
					<b>Успешно:</b> {ok}
				</Text>
				<Text size="sm" c="red">
					<b>Ошибки:</b> {fail}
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
				storeColumnsKey="bulk-prefix-report-columns"
			/>
		</Box>
	);
}

export const BulkPrefixReportModal = {
	id: MODAL_ID_BULK_PREFIX_REPORT,
	Component: BulkPrefixReportModalComponent,
} as const;
