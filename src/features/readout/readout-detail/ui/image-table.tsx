import { useQuery } from '@tanstack/react-query';
import { parseAsInteger, useQueryState } from 'nuqs';

import { getAttachments } from '@/entities/meter-attachment/api/meter-attachment-api';
import {
	METER_ATTACHMENT_DATE_FROM,
	METER_ATTACHMENT_DATE_TO,
} from '@/entities/meter-attachment/lib/date-query';
import { getStableAttachmentDateDefaults } from '@/entities/meter-attachment/lib/attachment-date-defaults';
import { normalizeAttachmentDateParam } from '@/entities/meter-attachment/lib/normalize-attachment-date';

import {
	ACTIVE_SELECTED_METER_ID,
	PAGE_SIZE,
	StyledDataTable,
	TReactFC,
} from '@/shared';

import { useGetImagesColumns } from '../lib/use-get-images-column';

const attachmentDefaults = getStableAttachmentDateDefaults();

export const ImageTable: TReactFC = () => {
	const [dateFrom] = useQueryState(METER_ATTACHMENT_DATE_FROM, {
		defaultValue: attachmentDefaults.from,
	});
	const [dateTo] = useQueryState(METER_ATTACHMENT_DATE_TO, {
		defaultValue: attachmentDefaults.to,
	});
	const [page, setPage] = useQueryState(
		'image-page',
		parseAsInteger.withDefault(1)
	);

	const [activeSelectedMeterId] = useQueryState(ACTIVE_SELECTED_METER_ID);

	const fromDateIso = normalizeAttachmentDateParam(dateFrom, 'start');
	const toDateIso = normalizeAttachmentDateParam(dateTo, 'end');

	const { data } = useQuery({
		queryKey: [
			'image-table',
			activeSelectedMeterId,
			dateFrom,
			dateTo,
			page,
		],
		queryFn: () =>
			getAttachments({
				id: activeSelectedMeterId as string,
				fromDate: fromDateIso,
				toDate: toDateIso,
				type: 'img',
				page: page - 1,
			}),
	});

	const columns = useGetImagesColumns();

	return (
		<>
			<StyledDataTable
				page={page}
				//setPage={setPage}
				recordsPerPage={PAGE_SIZE}
				onPageChange={(page) => setPage(page)}
				columns={columns}
				totalRecords={data?.totalElements}
				style={{
					height: 'calc(100vh - 140px)',
				}}
				withBorder
				records={data?.content}
			/>
		</>
	);
};
