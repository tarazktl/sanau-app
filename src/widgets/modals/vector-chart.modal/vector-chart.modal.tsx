// features/vector-chart/ui/vector-chart.modal.tsx (например)
import { Box, Group, Text } from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';

import { VectorChart } from '@/features/readout/readout-detail/ui/vector-chart';

import { TReactFC } from '@/shared';
import { MODAL_ID_VECTOR_CHART } from '@/shared/global-id/modal-id.constants';

export interface VectorChartModalInnerProps {
	meterId: string;
	deviceType: string;
}

export type VectorChartModalProps = {
	formProps: VectorChartModalInnerProps;
};

const VectorChartModalComponent: TReactFC<
	ContextModalProps<VectorChartModalProps>
> = ({ context, id: modalId, innerProps }) => {
	const closeModal = () => context.closeModal(modalId);

	const { meterId, deviceType } = innerProps.formProps;

	return (
		<Box
			p="md"
			style={{
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'center',
				height: '100%',
				width: '100%',
			}}
		>
			<VectorChart
				key="modal-vector-chart"
				meterId={meterId}
				deviceType={deviceType}
				width={550}
				height={550}
				isModal={true}
			/>
		</Box>
	);
};

export const VectorChartModal = {
	id: MODAL_ID_VECTOR_CHART,
	Component: VectorChartModalComponent,
} as const;
