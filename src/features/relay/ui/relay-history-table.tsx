'use client';

import {
	ActionIcon,
	Button,
	Group,
	List,
	Select,
	Text,
	Tooltip,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import download from 'downloadjs';

import { useState } from 'react';

import { openAppModal } from '@/features/modal/open-app-modal';

import {
	getDownloadTemplate,
	getRelayDeviceTypes,
	getRelayHistory,
} from '@/entities/relay-history/api/relay-history-api';

import { StyledDataTable, TReactFC } from '@/shared';

import { useDefaultColumns } from '../lib/use-default-columns';

export const RelayHistoryTable: TReactFC = () => {
	const columns = useDefaultColumns();
	const { data: relayHistory, isLoading } = useQuery({
		queryKey: ['relay-history'],
		queryFn: getRelayHistory,
	});

	const { data: deviceTypes = [], isLoading: isDeviceTypesLoading } = useQuery({
		queryKey: ['relay-device-types'],
		queryFn: getRelayDeviceTypes,
	});

	const [selectedDeviceType, setSelectedDeviceType] = useState<string | null>(
		null
	);

	const handleRowClick = (record: any) => {
		if (!record?.record?.id) return;
		openAppModal('modal-id-relay-history', {
			title: 'История реле',
			innerProps: { formProps: { relayId: record.record.id } },
		});
	};

	const handleUploadedTemplate = (deviceType: string | null) => {
		if (!deviceType) return;
		openAppModal('modal-id-relay-history-upload', {
			title: 'Загрузка шаблона',
			innerProps: { deviceType },
		});
	};

	const handleDownloadTemplate = async () => {
		if (!selectedDeviceType) return;
		try {
			const blob = await getDownloadTemplate(selectedDeviceType);
			const filename = `${
				deviceTypes.find((item) => item.deviceType === selectedDeviceType)?.name
			}-шаблон.xlsx`;
			download(blob, filename);
		} catch (error) {
			console.error('Error downloading template:', error);
		}
	};

	const key = 'dynamic-relay-columns';

	// общий JSX для подсказки — используем и в Tooltip, и в модалке (по клику на мобильных)
	const hintContent = (
		<div
			style={{
				padding: 10,
			}}
		>
			<Text fw={600} mb={4}>
				Для выгрузки списка ПУ для ОТКЛ/ВКЛ:
			</Text>
			<List spacing={4}>
				<List.Item>1️⃣ Скачайте шаблон.</List.Item>
				<List.Item>
					2️⃣ Заполните его данными ПУ (укажите идентификаторы и команды).
				</List.Item>
				<List.Item>
					3️⃣ Нажмите «Загрузить», чтобы выполнить команду ОТКЛ/ВКЛ ПУ.
				</List.Item>
			</List>
		</div>
	);

	// const openHintModal = () =>
	// 	openAppModal('modal-id-relay-hint', {
	// 		title: 'Подсказка',
	// 		innerProps: { content: hintContent },
	// 	});

	return (
		<>
			<Group mb="md" justify="apart" wrap="nowrap">
				<Select
					w="100%"
					value={selectedDeviceType}
					onChange={(value) => setSelectedDeviceType(value)}
					data={deviceTypes.map((item) => ({
						value: item.deviceType,
						label: item.name,
					}))}
					placeholder="Выберите тип устройства"
					disabled={isDeviceTypesLoading}
				/>

				<Group wrap="nowrap" gap="xs">
					<Button
						onClick={handleDownloadTemplate}
						disabled={!selectedDeviceType}
					>
						Скачать шаблон
					</Button>

					<Button
						onClick={() => handleUploadedTemplate(selectedDeviceType)}
						disabled={!selectedDeviceType}
					>
						Загрузить
					</Button>

					{/* Иконка подсказки справа от кнопок */}
					<Tooltip
						label={hintContent}
						multiline
						w={320}
						withArrow
						openDelay={200}
						withinPortal
					>
						<ActionIcon
							variant="light"
							aria-label="Подсказка по ОТКЛ/ВКЛ ПУ"
							//onClick={openHintModal} // клик откроет модалку — удобно на мобильных
						>
							<IconInfoCircle size={18} />
						</ActionIcon>
					</Tooltip>
				</Group>
			</Group>

			<StyledDataTable
				columns={columns}
				records={relayHistory ?? []}
				borderRadius="xs"
				withBorder
				recordsPerPage={10}
				fetching={isLoading}
				highlightOnHover
				storeColumnsKey={key}
				onRowClick={handleRowClick}
				style={{
					height: 'calc(100vh - 150px)',
				}}
			/>
		</>
	);
};
