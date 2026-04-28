'use client';

/**
 * Хранит ID асинхронных задач, которые пользователь уже "увидел"
 * (скачал файл / закрыл уведомление об ошибке / отмене).
 *
 * Нужно чтобы после Ctrl+R старые завершённые задачи не появлялись
 * снова в трекере и файл не скачивался повторно.
 *
 * Бэк удаляет задачи через 24ч после терминального статуса —
 * локальный список постепенно становится мусором, поэтому ограничен MAX.
 */

const STORAGE_KEY = 'sanau:async-report:dismissed-ids';
const MAX_ENTRIES = 200;

function read(): string[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
	} catch {
		return [];
	}
}

function write(ids: string[]): void {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
	} catch {
		// quota exceeded или приватный режим — игнорируем
	}
}

export function getDismissedTaskIds(): Set<string> {
	return new Set(read());
}

export function isTaskDismissed(taskId: string): boolean {
	return read().includes(taskId);
}

export function dismissTaskId(taskId: string): void {
	const ids = read();
	if (ids.includes(taskId)) return;
	ids.push(taskId);
	if (ids.length > MAX_ENTRIES) {
		ids.splice(0, ids.length - MAX_ENTRIES);
	}
	write(ids);
}
