'use client';

import {
	Combobox,
	InputBase,
	Loader,
	ScrollArea,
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
				{d.title}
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
