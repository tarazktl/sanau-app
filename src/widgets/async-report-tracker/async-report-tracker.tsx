'use client';

import classes from './async-report-tracker.module.css';

import {
	ActionIcon,
	Group,
	Loader,
	Paper,
	Progress,
	Stack,
	Text,
	Transition,
} from '@mantine/core';
import { IconCheck, IconX } from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';

import { cancelAsyncTask } from '@/entities/report/api/async-report-api';
import { useAsyncReportStore } from '@/entities/report/lib/use-async-report-store';
import { ReportTask } from '@/entities/report/types/async-report';

function TaskCard({ task }: { task: ReportTask }) {
	const { updateTask, dismissTask } = useAsyncReportStore();

	const isActive = task.status === 'PENDING' || task.status === 'IN_PROGRESS';

	const { mutate: cancel, isPending: isCancelling } = useMutation({
		mutationFn: () => cancelAsyncTask(task.taskId),
		onSuccess: (data) => {
			updateTask(task.taskId, { status: data.status });
			dismissTask(task.taskId);
		},
	});

	const cardClassName = [
		classes.card,
		task.status === 'COMPLETED' && classes.cardCompleted,
		task.status === 'FAILED' && classes.cardFailed,
		task.status === 'CANCELLED' && classes.cardCancelled,
		task.status === 'EXPIRED' && classes.cardExpired,
		isActive && classes.cardActive,
	]
		.filter(Boolean)
		.join(' ');

	const handleClose = () => {
		if (isActive) {
			cancel();
			return;
		}
		dismissTask(task.taskId);
	};

	console.log('task = ', task);

	return (
		<Paper className={cardClassName}>
			<Group justify="space-between" wrap="nowrap" gap="xs" mb={4}>
				<Text size="sm" fw={500} lineClamp={1} style={{ flex: 1 }}>
					{task.reportName}
				</Text>

				{task.status === 'COMPLETED' && (
					<IconCheck size={16} color="var(--mantine-color-green-7)" />
				)}

				<ActionIcon
					size="sm"
					variant="subtle"
					color="gray"
					onClick={handleClose}
					loading={isCancelling}
					title={isActive ? 'Отменить' : 'Закрыть'}
				>
					<IconX size={14} />
				</ActionIcon>
			</Group>

			{task.status === 'PENDING' && (
				<Group gap="xs">
					<Loader size={14} />
					<Text size="xs" c="dimmed">
						Ожидание...
					</Text>
				</Group>
			)}

			{task.status === 'IN_PROGRESS' && (
				<Stack gap={4}>
					<Progress value={task.progress} size="sm" animated />
					<Text size="xs" c="dimmed" ta="right">
						{task.progress}%
					</Text>
				</Stack>
			)}

			{task.status === 'FAILED' && (
				<Text size="xs" c="red">
					{task.error ?? 'Ошибка формирования'}
				</Text>
			)}

			{task.status === 'CANCELLED' && (
				<Text size="xs" c="dimmed">
					Отменено
				</Text>
			)}

			{task.status === 'EXPIRED' && (
				<Text size="xs" c="orange">
					Файл устарел — переформируйте отчет
				</Text>
			)}

			{task.status === 'COMPLETED' && (
				<Text size="xs" c="green">
					Файл скачан
				</Text>
			)}
		</Paper>
	);
}

export function AsyncReportTracker() {
	const { tasks } = useAsyncReportStore();

	return (
		<Transition
			mounted={tasks.length > 0}
			transition="slide-left"
			duration={200}
		>
			{(styles) => (
				<div className={classes.wrapper} style={styles}>
					{tasks.map((task) => (
						<TaskCard key={task.taskId} task={task} />
					))}
				</div>
			)}
		</Transition>
	);
}
