'use client';

import { TextInput } from '@mantine/core';
import { useDebouncedCallback } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { parseAsString, useQueryState } from 'nuqs';

import { useEffect, useState } from 'react';

import { TReactFC } from '@/shared';

export const ConfigurateStructureTreeSearchBar: TReactFC = () => {
	const [searchText, setSearchText] = useQueryState(
		'searchText',
		parseAsString.withDefault('')
	);

	const [localValue, setLocalValue] = useState(searchText);

	useEffect(() => {
		setSearchText(null, { shallow: true, history: 'replace' });
		setLocalValue('');
	}, []);

	const debouncedUpdate = useDebouncedCallback((value: string) => {
		setSearchText(value || null);
	}, 400);

	const handleChange = (value: string) => {
		setLocalValue(value);
		debouncedUpdate(value);
	};

	const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			debouncedUpdate.flush();
			setSearchText(localValue || null);
		}
	};

	return (
		<TextInput
			leftSection={<IconSearch size={16} />}
			mb="sm"
			placeholder="Поиск по IP / имени"
			value={localValue}
			onChange={(e) => handleChange(e.currentTarget.value)}
			onKeyDown={handleKeyDown}
			variant="filled"
		/>
	);
};
