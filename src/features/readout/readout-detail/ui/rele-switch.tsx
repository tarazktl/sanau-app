import { Group, Loader, Switch, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { parseAsBoolean, useQueryState } from 'nuqs';

import { useMemo } from 'react';

import { openAppModal } from '@/features/modal/open-app-modal';

import { getMeterInfoByMeterIds } from '@/entities/readout/api';
import { getRelayInfoById } from '@/entities/rele/api/rele-api';

import { IS_SELECTED_ALL, TElectricDeviceType, TReactFC } from '@/shared';
import { MODAL_ID_RELAY_UPDATE } from '@/shared/global-id/modal-id.constants';

interface RelaySwitchProps {
	deviceType: string;
	activeSelectedMeterId: string;
}

export const RelaySwitch: TReactFC<RelaySwitchProps> = ({
	deviceType,
	activeSelectedMeterId,
}) => {
	console.log('activeMeterDeviceType = ', deviceType);
	console.log(activeSelectedMeterId);

	const [isSelectAll] = useQueryState(
		IS_SELECTED_ALL,
		parseAsBoolean.withDefault(false)
	);

	const { data } = useQuery({
		queryKey: ['rele-switch', activeSelectedMeterId],
		queryFn: () =>
			getRelayInfoById(
				activeSelectedMeterId,
				deviceType === 'uspdMeter'
					? 'uspd'
					: (deviceType as unknown as TElectricDeviceType)
			),
		enabled: !!activeSelectedMeterId || !!deviceType,
	});

	const { data: metersInfo, isLoading } = useQuery({
		queryKey: ['meters-info-by-id', activeSelectedMeterId],
		queryFn: () => getMeterInfoByMeterIds(activeSelectedMeterId as string),
		enabled: !!activeSelectedMeterId,
	});

	const showRelaySwitch = useMemo(() => {
		const activeMeterInfo = metersInfo?.find(
			(meter) => meter.id === activeSelectedMeterId
		);

		if (!activeMeterInfo) return false;

		return (
			activeMeterInfo.type === 'alpha-meter' ||
			activeMeterInfo.type === 'gprs' ||
			activeMeterInfo.type === 'uspdMeter' ||
			activeMeterInfo.type === 'lorawan' ||
			activeMeterInfo.type === 'dlms-uspd' ||
			activeMeterInfo.type === 'networkServerMeter'
		);
	}, [activeSelectedMeterId, metersInfo]);

	const updateRelay = () => {
		openAppModal(MODAL_ID_RELAY_UPDATE, {
			title: 'Подтверждение обновления реле',
			innerProps: {
				id: activeSelectedMeterId,
				deviceType: deviceType,
				type: data?.relay ? 'relayOff' : 'relayOn',
			},
		});
	};

	if (isLoading)
		return (
			<Group justify="space-between">
				<Text fz={13}>Состояние реле:</Text>
				<Loader size="xs" />{' '}
			</Group>
		);

	if (!showRelaySwitch) return <></>;

	// if (data?.relay === null) return <></>;

	return (
		<Group justify="space-between">
			<Text fz={13}>Состояние реле:</Text>
			<Switch
				color="green"
				onClick={updateRelay}
				disabled={isSelectAll || data?.relay === null}
				checked={Boolean(data?.relay)}
				label={
					<Text fz={13} c="dimmed">
						{data?.relay === null
							? 'Неизвестно'
							: data?.relay
								? 'Включено'
								: 'Выключено'}
					</Text>
				}
			/>
		</Group>
	);
};
