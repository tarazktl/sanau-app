'use client';

import {
	Box,
	Group,
	Paper,
	Switch,
	Text,
	ThemeIcon,
} from '@mantine/core';
import { openConfirmModal } from '@mantine/modals';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
	IconBolt,
	IconDroplet,
	IconFlame,
	IconTemperature,
	IconDeviceMobile,
} from '@tabler/icons-react';
import { motion } from 'framer-motion';

import { updateServiceStatus } from '@/entities/service/api/service-api';
import { IServiceStatus } from '@/entities/service/types/service-status';

import {
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';

interface IServiceButtonProps {
	service: IServiceStatus;
	index?: number;
}

const serviceIcons: Record<string, any> = {
	electric: IconBolt,
	water: IconDroplet,
	gas: IconFlame,
	warm: IconTemperature,
	mobile: IconDeviceMobile,
};

const serviceGradients: Record<string, { from: string; to: string }> = {
	electric: { from: '#667eea', to: '#764ba2' },
	water: { from: '#4facfe', to: '#00f2fe' },
	gas: { from: '#fa709a', to: '#fee140' },
	warm: { from: '#f093fb', to: '#f5576c' },
	mobile: { from: '#11998e', to: '#38ef7d' },
};

export const ServiceButton: TReactFC<IServiceButtonProps> = ({
	service,
	index = 0,
}) => {
	const queryClient = useQueryClient();

	const Icon = serviceIcons[service.type] || IconBolt;
	const gradient = serviceGradients[service.type] || serviceGradients.electric;

	const { mutate } = useMutation({
		mutationFn: () => updateServiceStatus(service.id),
		onSuccess: (data) => {
			showSuccessNotification({
				updateId: 'update-service-status',
				notificationProps: {
					title: 'Изменение статуса сервиса',
					message:
						(data?.message ?? service.active)
							? 'Сервис включен'
							: 'Сервис отключен',
				},
			});
			queryClient.invalidateQueries({
				queryKey: ['service-status'],
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'update-service-status',
				notificationProps: {
					title: 'Изменение статуса сервиса',
					message: error.message ?? 'Ошибка при изменении статуса сервиса',
				},
			});
		},
	});

	const handleChange = () => {
		showLoadingNotification({
			notificationProps: {
				id: 'update-service-status',
				title: 'Изменение статуса сервиса',
				message: 'Пожалуйста, подождите...',
			},
		});
		mutate();
	};

	const onOpenConfirmModal = () => {
		openConfirmModal({
			title: 'Вы уверены?',
			children: service.active
				? 'Вы уверены, что хотите отключить сервис?'
				: 'Вы уверены, что хотите включить сервис?',
			onConfirm: handleChange,
			labels: {
				confirm: service.active ? 'Отключить' : 'Включить',
				cancel: 'Отмена',
			},
		});
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 20, scale: 0.95 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			transition={{
				duration: 0.4,
				delay: index * 0.05,
				ease: [0.25, 0.46, 0.45, 0.94],
			}}
			whileHover={{ y: -3, transition: { duration: 0.2 } }}
		>
			<Paper
				p="sm"
				radius="lg"
				style={{
					background: '#fff',
					boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
					border: '1px solid rgba(0, 0, 0, 0.04)',
					position: 'relative',
					overflow: 'hidden',
				}}
			>
				{/* Top gradient line */}
				<Box
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						height: 3,
						background: service.active
							? `linear-gradient(90deg, ${gradient.from}, ${gradient.to})`
							: '#e2e8f0',
						transition: 'background 0.3s ease',
					}}
				/>

				<Group justify="space-between" wrap="nowrap" gap="xs">
					<Group gap="xs" wrap="nowrap">
						<motion.div
							initial={{ scale: 0 }}
							animate={{ scale: 1 }}
							transition={{
								duration: 0.4,
								delay: index * 0.05 + 0.1,
								type: 'spring',
							}}
						>
							<ThemeIcon
								size={32}
								radius="md"
								variant={service.active ? 'gradient' : 'light'}
								gradient={service.active ? gradient : undefined}
								color={service.active ? undefined : 'gray'}
								style={{
									transition: 'all 0.3s ease',
									boxShadow: service.active
										? `0 2px 8px ${gradient.from}40`
										: 'none',
								}}
							>
								<Icon size={16} stroke={1.5} />
							</ThemeIcon>
						</motion.div>
						<Box>
							<Text size="xs" fw={600} c={service.active ? 'dark' : 'dimmed'}>
								{service.nameRu === 'Мобильный сервис'
									? 'Моб.сервис'
									: service.nameRu}
							</Text>
							<Text size="xs" c="dimmed">
								{service.active ? 'Активен' : 'Отключен'}
							</Text>
						</Box>
					</Group>
					<Switch
						color="teal"
						size="sm"
						checked={service.active}
						onChange={() => {}}
						onClick={onOpenConfirmModal}
						styles={{
							track: {
								cursor: 'pointer',
							},
						}}
					/>
				</Group>
			</Paper>
		</motion.div>
	);
};
