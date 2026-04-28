'use client';

import { useCallback, useEffect, useRef } from 'react';

import { showErrorNotification, showSuccessNotification } from '@/shared';

import {
	downloadAsyncReportFile,
	getAsyncTaskStatus,
	getAsyncTasks,
} from '../api/async-report-api';
import { ReportTask } from '../types/async-report';

import {
	dismissTaskId,
	getDismissedTaskIds,
	isTaskDismissed,
} from './dismissed-task-ids';
import { useAsyncReportStore } from './use-async-report-store';

const POLL_INTERVAL = 3000;
/** Через сколько мс после COMPLETED убираем карточку из трекера */
const AUTO_REMOVE_AFTER_COMPLETED = 5000;

function downloadBlob(blob: Blob, fileName: string) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = fileName;
	a.click();
	URL.revokeObjectURL(url);
}

/**
 * Глобальный хук polling-а фоновых задач.
 * Монтировать один раз в AdminLayout.
 */
export function useAsyncReportPolling() {
	const { tasks, setTasks, updateTask, removeTask, dismissTask } =
		useAsyncReportStore();

	const intervalsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(
		new Map()
	);
	/** taskId, для которых уже инициировано скачивание в этой сессии */
	const downloadingRef = useRef<Set<string>>(new Set());

	const handleCompleted = useCallback(
		async (task: ReportTask) => {
			if (!task.fileUrl) return;
			if (downloadingRef.current.has(task.taskId)) return;
			if (isTaskDismissed(task.taskId)) return;

			downloadingRef.current.add(task.taskId);

			try {
				const blob = await downloadAsyncReportFile(task.fileUrl);
				downloadBlob(blob, `${task.reportName}.xlsx`);

				showSuccessNotification({
					notificationProps: {
						title: 'Отчет сформирован',
						message: task.reportName,
					},
				});

				dismissTaskId(task.taskId);
				setTimeout(
					() => removeTask(task.taskId),
					AUTO_REMOVE_AFTER_COMPLETED
				);
			} catch {
				downloadingRef.current.delete(task.taskId);
				showErrorNotification({
					notificationProps: {
						title: 'Ошибка скачивания',
						message: `Не удалось скачать: ${task.reportName}`,
					},
				});
			}
		},
		[removeTask]
	);

	useEffect(() => {
		getAsyncTasks()
			.then((serverTasks) => {
				if (!serverTasks?.length) return;

				const dismissed = getDismissedTaskIds();

				const visible = serverTasks.filter((t) => {
					if (dismissed.has(t.taskId)) return false;
					if (t.status === 'EXPIRED') return false;
					if (t.status === 'CANCELLED') return false;
					return true;
				});

				setTasks(visible);

				for (const task of visible) {
					if (task.status === 'COMPLETED' && task.fileUrl) {
						handleCompleted(task);
					}
				}
			})
			.catch(() => {
				// бэк ещё не готов — игнорируем
			});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		const activeTasks = tasks.filter(
			(t) => t.status === 'PENDING' || t.status === 'IN_PROGRESS'
		);
		const activeIds = new Set(activeTasks.map((t) => t.taskId));

		for (const [id, interval] of intervalsRef.current) {
			if (!activeIds.has(id)) {
				clearInterval(interval);
				intervalsRef.current.delete(id);
			}
		}

		for (const task of activeTasks) {
			if (intervalsRef.current.has(task.taskId)) continue;

			const interval = setInterval(async () => {
				try {
					const updated = await getAsyncTaskStatus(task.taskId);
					updateTask(task.taskId, updated);

					if (updated.status === 'COMPLETED' && updated.fileUrl) {
						clearInterval(interval);
						intervalsRef.current.delete(task.taskId);
						handleCompleted(updated);
					}

					if (updated.status === 'FAILED') {
						clearInterval(interval);
						intervalsRef.current.delete(task.taskId);
						showErrorNotification({
							notificationProps: {
								title: 'Ошибка формирования отчета',
								message: updated.error ?? 'Не удалось сформировать отчет',
							},
						});
					}

					if (
						updated.status === 'CANCELLED' ||
						updated.status === 'EXPIRED'
					) {
						clearInterval(interval);
						intervalsRef.current.delete(task.taskId);
						dismissTask(task.taskId);
					}
				} catch {
					// сеть упала — пропускаем цикл, попробуем снова
				}
			}, POLL_INTERVAL);

			intervalsRef.current.set(task.taskId, interval);
		}

		return () => {
			for (const interval of intervalsRef.current.values()) {
				clearInterval(interval);
			}
			intervalsRef.current.clear();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tasks]);

}
