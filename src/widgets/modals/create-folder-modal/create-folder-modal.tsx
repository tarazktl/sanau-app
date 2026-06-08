import { Box, Button, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { useEffect, useState } from 'react';
import { useSubscription } from 'react-stomp-hooks';

import {
	createFolder,
	updateFolder,
} from '@/entities/meter-management/api/meter-management-api';
import {
	addNodeToTreeCache,
	invalidateTree,
	updateNodeInTreeCache,
} from '@/entities/meter-management/lib/tree-cache';
import type { FolderStructure } from '@/entities/meter-management/types/meter-management-type';

import {
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { MODAL_ID_CREATE_FOLDER } from '@/shared/global-id/modal-id.constants';

interface WsSocketResponse {
	message: string;
	status: string;
	time: string;
	token: string | null;
	topic: string;
}
export interface CreateFolderProps {
	onClose?: () => void;
	parentId?: string | null;
	parentName?: string | null;
	id?: string;
	currentNodeTitle?: string | null;
	currentNodePort?: string | null;
	currentNodeIp?: string | null;
	type?: 'folder' | 'concentrator';
}

export type CreateFolderModalProps = {
	formProps?: CreateFolderProps;
};
function CreateFolderModalComponent({
	context,
	id: modalId,
	innerProps,
}: ContextModalProps<CreateFolderModalProps>) {
	const closeModal = () => context.closeModal(modalId);
	const {
		parentId,
		parentName,
		id,
		currentNodeTitle,
		currentNodePort,
		currentNodeIp,
		type,
	} = innerProps.formProps || {};
	const [deviceTypeCode] = useQueryState('deviceType');

	const [socketData, setSocketData] = useState<WsSocketResponse | null>(null); // Declare socketData state variable and setSocketData function
	const [subscribed, setSubscribed] = useState(false);
	const onClose = () => {
		closeModal();
	};

	const queryClient = useQueryClient();

	const { mutate: createFolderMutation } = useMutation({
		mutationKey: ['createFolder'],
		mutationFn: createFolder,
		onSuccess: (data: any) => {
			if (deviceTypeCode) {
				const newNode: FolderStructure = {
					id: data.id,
					parentId: data.parentId ?? null,
					type: type ?? 'folder',
					hasChild: false,
					deviceTypeCode,
					detail:
						type === 'folder'
							? { title: data.title }
							: { ip: data.ip, port: data.port ?? form.values.port },
					children: [],
				};
				addNodeToTreeCache(
					queryClient,
					deviceTypeCode,
					data.parentId ?? null,
					newNode
				);
			}

			showSuccessNotification({
				updateId: 'create-folder',
				notificationProps: {
					title: 'Успешно',
					message: 'Папка создана',
				},
			});
			if (deviceTypeCode) invalidateTree(queryClient, deviceTypeCode);
			onClose();
		},
		onError: (error) => {
			setSubscribed(false);
			showErrorNotification({
				updateId: 'create-folder',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Не удалось создать папку',
				},
			});
		},
	});

	const { mutate: updateFolderMutation } = useMutation({
		mutationKey: ['updateFolder'],
		mutationFn: updateFolder,
		onSuccess: (data: any) => {
			if (deviceTypeCode && id) {
				updateNodeInTreeCache(queryClient, deviceTypeCode, id, {
					detail:
						type === 'folder'
							? { title: data.title }
							: { ip: form.values.ip, port: form.values.port },
				});
			}

			showSuccessNotification({
				updateId: 'update-folder',
				notificationProps: {
					title: 'Успешно',
					message: 'Папка обновлена',
				},
			});
			if (deviceTypeCode) invalidateTree(queryClient, deviceTypeCode);
			onClose();
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'update-folder',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Не удалось обновить папку',
				},
			});
			setSubscribed(false);
		},
	});

	const form = useForm({
		initialValues: {
			title: currentNodeTitle ?? '',
			ip: currentNodeIp ?? '',
			port: currentNodePort ?? '',
		},
	});

	useSubscription(
		subscribed ? [`/topic/${form.values.ip}:${form.values.port}`] : [],
		(message) => {
			setSocketData(JSON.parse(message.body) as WsSocketResponse);
		}
	);

	const handleSubmit = form.onSubmit(async (values) => {
		console.log('values', values);

		showLoadingNotification({
			notificationProps: {
				id: id ? 'update-folder' : 'create-folder',
				title: id ? 'Обновление папки' : 'Создание папки',
				message: 'Пожалуйста, подождите...',
			},
		});

		if (type === 'concentrator') {
			setSubscribed(true);
		}

		if (id) {
			updateFolderMutation({
				id,
				title: values.title,
				type: type ?? 'folder',
				parentId: parentId ?? null,
				deviceTypeCode: deviceTypeCode ?? '',
				ip: values.ip,
				port: values.port,
			});
		} else {
			await createFolderMutation({
				title: values.title,
				type: type ?? 'folder',
				parentId: parentId ?? null,
				deviceTypeCode: deviceTypeCode ?? '',
				ip: values.ip,
				port: values.port,
			});
		}
	});

	useEffect(() => {
		if (!socketData) return;

		if (socketData.status === '200') {
			showLoadingNotification({
				updateId: 'create-folder',
				notificationProps: {
					message: socketData?.message,
				},
			});
		}
		if (socketData.status === '409') {
			showErrorNotification({
				updateId: 'create-folder',
				notificationProps: {
					message: 'Концентратор не найден',
				},
			});
		}
		if (socketData.status === '201') {
			showSuccessNotification({
				updateId: 'create-folder',
				notificationProps: {
					message: 'Концентратор успешно добавлен',
				},
			});
		}
	}, [socketData]);

	return (
		<Box component="form" onSubmit={handleSubmit}>
			{parentName && (
				<TextInput
					label="Название родительской папки"
					value={parentName}
					mb="md"
					disabled
				/>
			)}
			{type === 'folder' && (
				<Stack>
					<TextInput
						label="Название папки"
						placeholder="Название папки"
						{...form.getInputProps('title')}
						mb="md"
					/>
				</Stack>
			)}
			{type === 'concentrator' && (
				<>
					{currentNodeIp && (
						<TextInput
							label="IP"
							placeholder="IP"
							value={currentNodeIp}
							disabled
							mb="md"
						/>
					)}
					<TextInput
						label="Новый IP"
						placeholder="Введите новый IP"
						{...form.getInputProps('ip')}
						mb="md"
					/>
					<TextInput
						label="Порт"
						placeholder="Порт"
						{...form.getInputProps('port')}
						mb="md"
					/>
				</>
			)}
			<Button fullWidth type="submit">
				{id ? 'Обновить' : 'Создать'}
			</Button>
		</Box>
	);
}

export const CreateFolderModal = {
	id: MODAL_ID_CREATE_FOLDER,
	Component: CreateFolderModalComponent,
} as const;
