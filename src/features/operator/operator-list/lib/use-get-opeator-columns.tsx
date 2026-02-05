import { Menu, Text, Tooltip } from '@mantine/core';
import { openConfirmModal } from '@mantine/modals';
import { IconEdit, IconLock, IconTrash } from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DataTableColumn } from 'mantine-datatable';

import Link from 'next/link';

import { IOperator } from '@/entities/operator';
import { deleteOperator } from '@/entities/operator/api/operator-api';

import {
	CustomBadge,
	OptionsMenuButton,
	formatDateWithTime,
	showErrorNotification,
	showLoadingNotification,
} from '@/shared';
import { convertToMyPhoneNumberType } from '@/shared/utils/convertPhoneNumber';

export const useGetOperatorColumns = (): DataTableColumn<IOperator>[] => {
	const queryClient = useQueryClient();

	const { mutate: deleteOperatorMutation } = useMutation({
		mutationFn: (id: string) => deleteOperator(id),

		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: ['operators'],
				exact: false,
			});

			showLoadingNotification({
				updateId: 'delete-operator',
				notificationProps: {
					title: 'Удаление оператора',
					message: 'Оператор успешно удален',
					loading: false,
					autoClose: 2000,
				},
			});
		},

		onError: (error: any) => {
			showErrorNotification({
				updateId: 'delete-operator',
				notificationProps: {
					title: 'Удаление оператора',
					message: error?.message ?? 'Ошибка при удалении оператора',
					loading: false,
					autoClose: 4000,
				},
			});
		},
	});

	const handleDeleteOperator = (id: string) => {
		showLoadingNotification({
			notificationProps: {
				id: 'delete-operator',
				title: 'Удаление оператора',
				message: 'Удаление оператора...',
				loading: true,
				autoClose: false,
			},
		});

		deleteOperatorMutation(id);
	};

	const confirmDeleteOperator = (id: string) => {
		openConfirmModal({
			title: 'Удаление оператора',
			children: 'Вы уверены, что хотите удалить оператора?',
			onConfirm: () => handleDeleteOperator(id),
			labels: {
				confirm: 'Удалить',
				cancel: 'Отменить',
			},
		});
	};

	const columns: DataTableColumn<IOperator>[] = [
		{
			accessor: 'fullName',
			title: 'ФИО',
		},
		{
			accessor: 'login',
			title: 'Логин',
		},
		{
			accessor: 'status',
			title: 'Статус',
			width: 150,
			render: ({ status }) => {
				const isActive = status === 'active';

				return (
					<CustomBadge
						boxColor={isActive ? '#58A337' : '#FF4243'}
						label={isActive ? 'Активен' : 'Не активен'}
						color={isActive ? '#CCF4B8' : '#FFE8E4'}
					/>
				);
			},
		},
		{
			accessor: 'position',
			title: 'Должность',
		},
		{
			accessor: 'phoneNumber',
			title: 'Телефон',
			render: (record: IOperator) => (
				<Text size="xs" truncate>
					{record.phoneNumber && convertToMyPhoneNumberType(record.phoneNumber)}
				</Text>
			),
		},
		{
			accessor: 'email',
			title: 'Email',
			width: 150,
			render: (record: IOperator) => (
				<Tooltip label={record.email}>
					<Text size="xs" truncate>
						{record.email}
					</Text>
				</Tooltip>
			),
		},
		{
			accessor: 'createdAt',
			title: 'Дата рег-ции',
			render: ({ createdAt }) => (
				<>{createdAt && formatDateWithTime(createdAt)}</>
			),
		},
		{
			accessor: 'actions',
			title: 'Действия',
			width: 100,
			render: (record: IOperator) => (
				<OptionsMenuButton
					menuItems={
						<>
							<Menu.Item
								component={Link}
								href={`/operators/edit/${record.id}`}
								passHref
								leftSection={<IconEdit size={14} />}
							>
								Редактировать
							</Menu.Item>

							<Menu.Item
								component={Link}
								href={`/operators/electric/group-permission/${record.id}`}
								passHref
								leftSection={<IconLock size={14} />}
							>
								Доступы к группам
							</Menu.Item>

							<Menu.Item
								onClick={() => confirmDeleteOperator(record.id)}
								leftSection={<IconTrash size={14} />}
							>
								Удалить
							</Menu.Item>
						</>
					}
				/>
			),
		},
	];

	return columns;
};
