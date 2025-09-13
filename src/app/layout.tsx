//import "rc-tree/assets/index.css";
import './layout.css';
import '@mantine/carousel/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/core/styles.css';
import '@mantine/core/styles.layer.css';
import '@mantine/dates/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/notifications/styles.css';
import 'mantine-contextmenu/styles.layer.css';
import 'mantine-datatable/styles.css';
import 'react-photo-view/dist/react-photo-view.css';

import { ColorSchemeScript } from '@mantine/core';
import 'dayjs/locale/ru';

import type { Viewport } from 'next';

import React, { FC, Ref } from 'react';

import { AppProvider } from '@/application/providers/app.provider';
import { UseNativeStatusBar } from '@/application/providers/useNativeStatusBar.client';

import favicon from '../../public/favicon.ico';

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	viewportFit: 'cover',
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html suppressHydrationWarning>
			<head>
				<ColorSchemeScript />
				<meta
					name="viewport"
					content="width=device-width, initial-scale=1, viewport-fit=cover, minimum-scale=1, user-scalable=no"
				/>
			
				<link rel="icon" href={favicon.src} type="image/x-icon" />
			</head>
			<body>
				<AppProvider>
					<UseNativeStatusBar />
					{children}
				</AppProvider>
			</body>
		</html>
	);
}
