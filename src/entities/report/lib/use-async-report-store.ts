'use client';

import { create } from 'zustand';

import { ReportTask } from '../types/async-report';

import { dismissTaskId } from './dismissed-task-ids';

interface AsyncReportState {
	tasks: ReportTask[];
	addTask: (task: ReportTask) => void;
	updateTask: (taskId: string, updates: Partial<ReportTask>) => void;
	removeTask: (taskId: string) => void;
	setTasks: (tasks: ReportTask[]) => void;
	/**
	 * Помечает задачу как "увиденную пользователем" и убирает из трекера.
	 * После этого она больше не появится в трекере даже после Ctrl+R.
	 */
	dismissTask: (taskId: string) => void;
}

export const useAsyncReportStore = create<AsyncReportState>((set) => ({
	tasks: [],

	addTask: (task) =>
		set((state) => {
			if (state.tasks.some((t) => t.taskId === task.taskId)) {
				return state;
			}
			return { tasks: [...state.tasks, task] };
		}),

	updateTask: (taskId, updates) =>
		set((state) => ({
			tasks: state.tasks.map((t) =>
				t.taskId === taskId ? { ...t, ...updates } : t
			),
		})),

	removeTask: (taskId) =>
		set((state) => ({
			tasks: state.tasks.filter((t) => t.taskId !== taskId),
		})),

	setTasks: (tasks) => set({ tasks }),

	dismissTask: (taskId) => {
		dismissTaskId(taskId);
		set((state) => ({
			tasks: state.tasks.filter((t) => t.taskId !== taskId),
		}));
	},
}));
