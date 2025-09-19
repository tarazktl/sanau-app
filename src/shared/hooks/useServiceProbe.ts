// useServiceProbe.ts
import { useEffect, useMemo, useState } from 'react';

type ProbeResult = {
	reachable: boolean; // удалось достучаться?
	status?: number; // HTTP status
	contentType?: string; // из заголовка
	server?: string; // Server header (если доступен)
	title?: string; // <title> если это HTML
	latencyMs?: number; // задержка
	corsBlocked?: boolean; // уперлись в CORS
	error?: string; // текст ошибки
};

export function useServiceProbe(
	rawUrl: string | null,
	opts?: { timeoutMs?: number }
) {
	const url = useMemo(() => {
		if (!rawUrl) return null;
		try {
			return new URL(rawUrl).toString();
		} catch {
			return null;
		}
	}, [rawUrl]);

	const [data, setData] = useState<ProbeResult | null>(null);

	useEffect(() => {
		if (!url) {
			setData(null);
			return;
		}

		let aborted = false;
		const controller = new AbortController();
		const timeout = setTimeout(
			() => controller.abort(),
			opts?.timeoutMs ?? 5000
		);

		async function run() {
			const t0 = performance.now();
			try {
				// 1) HEAD быстрее, если не поддерживается —fallback на GET
				let res = await fetch(url!, {
					method: 'HEAD',
					signal: controller.signal,
				});
				const t1 = performance.now();

				const contentType = res.headers.get('content-type') || undefined;
				const server = res.headers.get('server') || undefined;

				setData({
					reachable: true,
					status: res.status,
					contentType,
					server,
					latencyMs: Math.round(t1 - t0),
					corsBlocked: false,
				});

				// Для HTML можно дополнительно вытянуть <title>
				if (contentType?.includes('text/html')) {
					const res2 = await fetch(url!, {
						method: 'GET',
						signal: controller.signal,
					});
					const html = await res2.text();
					const m = /<title[^>]*>([^<]*)<\/title>/i.exec(html);
					if (!aborted)
						setData((prev) =>
							prev ? { ...prev, title: m?.[1]?.trim() } : prev
						);
				}
			} catch (e: any) {
				// CORS “opaque”/TypeError: Failed to fetch — попробуем img-пинг
				const corsSuspect =
					e?.name === 'TypeError' || e?.message?.includes('fetch');
				// 2) ping через <img> — не читает тело, но показывает reachability (200/404)
				await new Promise<void>((resolve) => {
					const img = new Image();
					const onEnd = (ok: boolean) => {
						if (!aborted) {
							setData({
								reachable: ok, // onload = ок (обычно 200), onerror = недоступно
								corsBlocked: corsSuspect,
								error: corsSuspect ? 'CORS или сетевой запрет' : String(e),
							});
						}
						resolve();
					};
					img.onload = () => onEnd(true);
					img.onerror = () => onEnd(false);
					// пробуем favicon — чаще существует
					img.src = url!.replace(/\/+$/, '') + '/favicon.ico?_=' + Date.now();
				});
			} finally {
				clearTimeout(timeout);
			}
		}

		run();
		return () => {
			aborted = true;
			controller.abort();
			clearTimeout(timeout);
		};
	}, [url, opts?.timeoutMs]);

	return data;
}
