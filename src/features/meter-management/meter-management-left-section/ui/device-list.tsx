'use client';

import {
	Box,
	Combobox,
	InputBase,
	Loader,
	ScrollArea,
	Text,
	Tooltip,
	useCombobox,
} from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { getDeviceTypes } from '@/entities/meter-management/api/meter-management-api';

import { SELECTED_METER, TReactFC } from '@/shared';

export const DeviceSelect: TReactFC = () => {
	const { meterType } = useParams();

	const [deviceType, setDeviceType] = useQueryState('deviceType', {
		defaultValue: '',
	});
	const [, setSelectedMeter] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});

	const { data, isLoading } = useQuery({
		queryKey: ['monitoring', meterType],
		queryFn: () => getDeviceTypes(meterType as string),
	});

	const store = useCombobox({
		onDropdownClose: () => store.resetSelectedOption(),
	});

	const options =
		data?.map((d) => (
			<Combobox.Option key={d.code} value={d.code}>
				<Box>
					{electricDevicesTooltipContent[d.code]?.description ? (
						<Tooltip
							label={electricDevicesTooltipContent[d.code]?.description}
							withArrow
							position="top"
							multiline
							w={320}
						>
							<Text size="sm">{d.title}</Text>
						</Tooltip>
					) : (
						<Text size="sm">{d.title}</Text>
					)}
				</Box>
			</Combobox.Option>
		)) ?? [];

	const handleSelect = (val: string) => {
		setDeviceType(val);
		setSelectedMeter(null);
		store.closeDropdown();
	};

	return (
		<Combobox store={store} withinPortal={true} onOptionSubmit={handleSelect}>
			<Combobox.Target>
				<InputBase
					pointer
					readOnly
					placeholder="Выберите устройство"
					value={
						data?.find((d) => d.code === deviceType)?.title || deviceType || ''
					}
					onClick={() => store.toggleDropdown()}
					leftSection={isLoading ? <Loader size="xs" /> : undefined}
				/>
			</Combobox.Target>

			<Combobox.Dropdown>
				{/* ВСЕГДА видимый скролл */}
				<ScrollArea
					h={340} // фикс. высота
					type="always" // скроллбар показывается всегда
					scrollbarSize={8}
					styles={{
						viewport: {
							// подстраховка для браузеров, где нужен 'scroll'
							overflowY: 'scroll',
							minHeight: 340, // чтобы полоса оставалась даже при 1-2 опциях
						},
					}}
				>
					<Combobox.Options>
						{options.length ? (
							options
						) : (
							<Combobox.Empty>Нет данных</Combobox.Empty>
						)}
					</Combobox.Options>
				</ScrollArea>
			</Combobox.Dropdown>
		</Combobox>
	);
};

// [
// 	{
// 			"code": "uspd",
// 			"meterType": "electric",
// 			"id": "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
// 			"title": "Соединение: SAIMAN 1000E (УСПД) — PLC TCP/IP (Сервер)",
// 			"type": "concentrator"
// 	},
// 	{
// 			"code": "gprs",
// 			"meterType": "electric",
// 			"id": "2b3c4d5e-6f7g-8h9i-0j1k-2l3m4n5o6p7q",
// 			"title": "Соединение: «Орман/Дала» PLC — TCP/IP (Сервер)",
// 			"type": "default"
// 	},
// 	{
// 			"code": "dlms-otan",
// 			"meterType": "electric",
// 			"id": "3c4d5e6f-7g8h-9i0j-1k2l-3m4n5o6p7q8r",
// 			"title": "Соединение: «Орман/Дала/Отан» — DLMS TCP/IP (PLC+RF) (Сервер)",
// 			"type": "concentrator"
// 	},
// 	{
// 			"code": "dlms-otan-dynamic",
// 			"meterType": "electric",
// 			"id": "2c4d5e6f-7g8h-9i0j-1k2l-3m4n5o6p7q8r",
// 			"title": "Соединение: «Орман/Дала/Отан» — DLMS TCP/IP (PLC+RF) (Клиент)",
// 			"type": "concentrator"
// 	},
// 	{
// 			"code": "dlms-uspd",
// 			"meterType": "electric",
// 			"id": "4d5e6f7g-8h9i-0j1k-2l3m-4n5o6p7q8r9s",
// 			"title": "Соединение: SAIMAN 1000E (УСПД) — DLMS PLC/RF V3.0 (TCP/IP Сервер)",
// 			"type": "concentrator"
// 	},
// 	{
// 			"code": "otan",
// 			"meterType": "electric",
// 			"id": "5e6f7g8h-9i0j-1k2l-3m4n-5o6p7q8r9s0t",
// 			"title": "Соединение: «Отан» — RS-485/Modem (TCP/IP Сервер)",
// 			"type": "default"
// 	},
// 	{
// 			"code": "network",
// 			"meterType": "electric",
// 			"id": "4e6f7g8h-9i0j-1k2l-3m4n-5o6p7q8r9s0t",
// 			"title": "Соединение: «Орман/Дала» (DIN-рейка) — LoRaWAN / UDP",
// 			"type": "concentrator"
// 	},
// 	{
// 			"code": "dinrail",
// 			"meterType": "electric",
// 			"id": "6f7g8h9i-0j1k-2l3m-4n5o-6p7q8r9s0t1u",
// 			"title": "Соединение: «Орман/Дала» (DIN-рейка) — TCP/IP (Сервер)",
// 			"type": "default"
// 	},
// 	{
// 			"code": "alpha",
// 			"meterType": "electric",
// 			"id": "4i0j1k2l-3m4n-5o6p-7q8r-9s0t1u2v3w4x",
// 			"title": "Соединение: «Эльстер Метроника» Альфа — TCP/IP (Сервер)",
// 			"type": "default"
// 	}
// ]

const electricDevicesTooltipContent: {
	[key: string]: {
		title: string;
		description: string | null;
	};
} = {
	uspd: {
		title: 'Соединение: SAIMAN 1000E (УСПД) — PLC TCP/IP (Сервер)',
		description: 'Подходит для префиксов: LO, LP, LQ, CU, CK, NL, NI, NT',
	},
	gprs: {
		title: 'Соединение: «Орман/Дала» PLC — TCP/IP (Сервер)',
		description: 'Подходит для префиксов: LO, LP, LQ, CU, CK, NL, NI, NT',
	},
	'dlms-otan': {
		title: 'Соединение: «Орман/Дала/Отан» — DLMS TCP/IP (PLC+RF) (Сервер)',
		description: 'Подходит для префиксов: IB, IC, IA, BQ',
	},
	'dlms-uspd': {
		title: 'Соединение: SAIMAN 1000E (УСПД) — DLMS PLC/RF V3.0 (TCP/IP Сервер)',
		description: 'Подходит для префиксов: IB, IC, IA, BQ',
	},
	otan: {
		title: 'Соединение: «Отан» — RS-485/Modem (TCP/IP Сервер)',
		description: 'Подходит для префиксов: KZ, KK, KX, KN',
	},
	network: {
		title: 'Соединение: «Орман/Дала» (DIN-рейка) — LoRaWAN / UDP',
		description: null,
	},
	dinrail: {
		title: 'Соединение: «Орман/Дала» (DIN-рейка) — TCP/IP (Сервер)',
		description: null,
	},
	alpha: {
		title: 'Соединение: «Эльстер Метроника» Альфа — TCP/IP (Сервер)',
		description: null,
	},
};
