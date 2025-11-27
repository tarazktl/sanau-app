'use client';

import { TextInput } from '@mantine/core';
import { useDebouncedCallback } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { parseAsString, useQueryState } from 'nuqs';

import { useEffect, useState } from 'react';

import { TReactFC } from '@/shared';

export const ConfigurateStructureTreeSearchBar: TReactFC = () => {
	// URL-параметр (но не используем его для ввода)
	const [searchText, setSearchText] = useQueryState(
		'searchText',
		parseAsString.withDefault('')
	);

	// Локальный стейт для мгновенного UI (как у сеньора)
	const [localValue, setLocalValue] = useState(searchText);

	// Сбрасываем состояние только 1 раз при заходе на страницу
	useEffect(() => {
		setSearchText(null, { shallow: true, history: 'replace' });
		setLocalValue('');
	}, []);

	// 🔥 Делаем debounce 800–1000ms, как у сеньора (не будет лагов)
	const debouncedSearch = useDebouncedCallback((value: string) => {
		setSearchText(value || null);
	}, 1000); // было 400 → лаги

	const handleChange = (value: string) => {
		setLocalValue(value); // моментальный ввод, как у сеньора
		debouncedSearch(value); // запрос идёт только через паузу
	};

	const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			debouncedSearch.flush(); // моментально отправляем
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
