// src/application/providers/useNativeStatusBar.client.tsx
'use client';

import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

import { useEffect } from 'react';

// src/application/providers/useNativeStatusBar.client.tsx

export function UseNativeStatusBar() {
	useEffect(() => {
		if (!Capacitor.isNativePlatform()) return;

		// 1) Вебвью не заезжает под статус-бар
		StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});

		// 2) Цвет иконок (под светлый хедер)
		StatusBar.setStyle({ style: Style.Dark }).catch(() => {});

		// 3) (необязательно) задать фон статус-бара, если нужно
		// StatusBar.setBackgroundColor({ color: "#e9eef3" }).catch(() => {});
	}, []);

	return null;
}
