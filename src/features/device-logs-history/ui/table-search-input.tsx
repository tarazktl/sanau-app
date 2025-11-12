'use client';

import { TextInput } from '@mantine/core';
import { useDebouncedCallback } from '@mantine/hooks';

import { TReactFC } from '@/shared';

interface TableSearchInputProps {
	serialNumber: string;
	onSerialNumberChange: (value: string) => void;
}

export const TableSearchInput: TReactFC<TableSearchInputProps> = ({
	serialNumber,
	onSerialNumberChange,
}) => {
	// const debouncedChange = useDebouncedCallback((value: string) => {
	//   onSerialNumberChange(value);
	// }, 300);

	// const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
	//   debouncedChange(e.currentTarget.value);
	// };

	return (
		<TextInput
			placeholder="Поиск"
			value={serialNumber}
			onChange={(e) => onSerialNumberChange(e.currentTarget.value)}
		/>
	);
};
