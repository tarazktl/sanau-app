'use client';

import classes from './AdminLayout.module.css';

import { AppShell, Burger, Group, UnstyledButton } from '@mantine/core';
import { useElementSize, useMediaQuery } from '@mantine/hooks';

import { TReactFC } from '@/shared';
import { useBurgerStore } from '@/shared/utils/burger-store';

import { useAsyncReportPolling } from '@/entities/report/lib/use-async-report-polling';
import { AsyncReportTracker } from '@/widgets/async-report-tracker/async-report-tracker';

import { AdminLayoutHeader } from './AdminLayoutHeader';
import { AdminLayoutNavbar } from './AdminLayoutNavbar';

export const AdminLayout: TReactFC = ({ children }) => {
	const { opened, toggle } = useBurgerStore();
	const isMobile = useMediaQuery('(max-width: 48em)');
	const { ref, width, height } = useElementSize();

	useAsyncReportPolling();

	return (
		<AppShell
			layout="alt"
			header={{ height: isMobile ? height + 30 : 72 }}
			withBorder={false}
			navbar={{ width: 260, breakpoint: 'sm', collapsed: { mobile: !opened } }}
		>
			<AdminLayoutNavbar />
			<AdminLayoutHeader ref={ref} />

			<AppShell.Main
				className={classes.main}
				style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom))' }}
			>
				{children}
			</AppShell.Main>

			<AsyncReportTracker />
		</AppShell>
	);
};
