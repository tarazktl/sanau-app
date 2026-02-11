import {
	ActionIcon,
	Box,
	Button,
	FileButton,
	Group,
	InputBase,
	Select,
	Stack,
	Text,
	TextInput,
} from '@mantine/core';
import { DatePickerInput, DateValue } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';
import { IconFileText, IconUpload, IconX } from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { useParams, useRouter } from 'next/navigation';

import { ChangeEvent, useRef, useState } from 'react';
import { IMaskInput } from 'react-imask';

import {
	addStructure,
	updateStructure,
} from '@/entities/configuration/api/configuration-api';
import { useConfigTreeStore } from '@/entities/configuration/lib/config-structure-tree';
import { useConfigTreeRefresh } from '@/entities/configuration/lib/use-config-tree-refresh';
import {
	uploadDocument,
	uploadPhoto,
} from '@/entities/meter-attachment/api/meter-attachment-api';
import { ATTACHMENT_TYPE } from '@/entities/meter-attachment/lib/segmented-control-query';

import {
	ACTIVE_SELECTED_METER_ID,
	AcceptedImageMimeTypes,
	FileDropzone,
	ImagePreview,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import {
	MODAL_ID_ADD_ATTACHMENT,
	MODAL_ID_CONFIG_SETTINGS,
	MODAL_ID_EDIT_CONFIG_STRUCTURE,
} from '@/shared/global-id/modal-id.constants';

export interface EditConfigStructureProps {
	onClose?: () => void;
	parentId?: string | null;
	parentName?: string | null;
	structureName?: string | null;
	key?: string | null;
	icon?: string | null;
}

export type EditConfigStructureModalProps = {
	formProps?: EditConfigStructureProps;
};
function EditConfigStructureModalComponent({
	context,
	id: modalId,
	innerProps,
}: ContextModalProps<EditConfigStructureModalProps>) {
	const closeModal = () => context.closeModal(modalId);
	const queryClient = useQueryClient();

	const { meterType } = useParams();

	const { parentId, parentName, structureName, key, icon } =
		innerProps.formProps || {};
	const refresh = useConfigTreeRefresh();

	const { mutate: addNewStructure } = useMutation({
		mutationKey: ['addStructure'],
		mutationFn: addStructure,
		onError: (error) => {
			showErrorNotification({
				updateId: 'add-meter-group',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Не удалось добавить группу',
				},
			});
		},
		onSuccess: (data: any) => {
			useConfigTreeStore.getState().addNode({
				key: data.key,
				title: form.values.title as string,
				parentKey: parentId ? parentId : null,
			});

			showSuccessNotification({
				updateId: 'add-meter-group',
				notificationProps: {
					title: 'Успешно',
					message: 'Группа добавлена',
				},
			});
			refresh({
				type: 'add',
				parentKey: parentId ? parentId : null,
				node: {
					...data, // важно: shape как у IConfigType
					icon: form.values.icon ?? 'map',
					title: form.values.title as string,
					children: [],
					isGroup: true, // если это группа
				},
				selectId: data.key,
			});
			queryClient.invalidateQueries({
				queryKey: ['configStructure-edit', meterType],
			});
			onClose();
		},
	});

	const { mutate: updateStructureMutate } = useMutation({
		mutationKey: ['updateGroup'],
		mutationFn: updateStructure,
		onError: (error) => {
			showErrorNotification({
				updateId: 'add-meter-group',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Не удалось обновить группу',
				},
			});
		},
		onSuccess: (data: any) => {
			console.log('updateStructureMutate', data);
			showSuccessNotification({
				updateId: 'add-meter-group',
				notificationProps: {
					title: 'Успешно',
					message: 'Группа обновлена',
				},
			});

			refresh({
				type: 'update',
				key: data.key ?? key,
				newTitle: form.values.title,
				selectId: data.key ?? key,
			});

			useConfigTreeStore
				.getState()
				.updateNodeInTree(
					data.key ? data.key : key,
					form.values.title as string
				);

			queryClient.invalidateQueries({
				queryKey: ['configStructure-edit', meterType],
			});
			onClose();
		},
	});

	const form = useForm({
		initialValues: {
			title: structureName ? structureName : '',
			icon: icon ? icon : 'map',
		},
	});

	console.log('edddddiit', form);

	const onClose = () => {
		closeModal();
	};

	const submitHandler = form.onSubmit(async (values) => {
		showLoadingNotification({
			notificationProps: {
				id: 'add-meter-group',
			},
		});

		if (key) {
			await updateStructureMutate({
				key,
				title: values.title,
				parentId: parentId ? parentId : null,
				icon: values.icon ?? 'map',
			});
		} else {
			await addNewStructure({
				title: values.title,
				type: (meterType as string) ?? '',
				parentId: parentId ? parentId : null,
				icon: values.icon ?? 'map',
			});
		}

		onClose();
	});

	return (
		<Box component="form" onSubmit={submitHandler}>
			{parentId && parentName && (
				<TextInput
					label="Родительская группа"
					value={parentName}
					disabled
					mb="sm"
				/>
			)}
			<TextInput
				label="Наименование"
				placeholder="Введите название группы"
				{...form.getInputProps('title')}
				mb="sm"
			/>

			<Select
				data={[
					{ value: 'map', label: '📁 Папка' },
					{ value: 'substation', label: '🔌 ТП (Подстанция)' },
					{ value: 'feeder', label: '📂 Фидер' },
					// { value: 'electric', label: '⚡ Электричество' },
					// { value: 'water', label: '💧 Вода' },
					// { value: 'gas', label: '🔥 Газ' },
					// { value: 'warm', label: '🌡️ Тепло' },
				]}
				{...form.getInputProps('icon')}
				label="Выберите тип"
				placeholder="Выберите тип"
				mb="md"
			/>

			<Group grow>
				<Button variant="default" onClick={onClose}>
					Отмена
				</Button>
				<Button type="submit" variant="filled">
					Сохранить
				</Button>
			</Group>
		</Box>
	);
}

export const EditConfigStructureModal = {
	id: MODAL_ID_EDIT_CONFIG_STRUCTURE,
	Component: EditConfigStructureModalComponent,
} as const;
