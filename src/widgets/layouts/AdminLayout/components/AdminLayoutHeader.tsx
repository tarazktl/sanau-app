'use client';

import classes from './AdminLayoutHeader.module.css';

import { AppShell, Box, Group } from '@mantine/core';

import { usePathname } from 'next/navigation';

import {
	ADMIN_LAYOUT_HEADER_PORTAL_ID,
	AdminLayoutBodyContainer,
} from '@/entities/admin-layout';

import { TReactFC } from '@/shared';

export const AdminLayoutHeader: TReactFC = ({ ref }) => {
	const pathname = usePathname();

	return (
		<AppShell.Header
			zIndex={99}
			className={classes.root}
			key={pathname} // пересоздание при навигации, чтобы не терялся инсет
			style={{
				paddingTop: 'var(--mantine-spacing-lg)',
				paddingBottom: 'var(--mantine-spacing-lg)',
			}}
		>
			<AdminLayoutBodyContainer withPadding>
				{/* <Group
					gap={0}
					wrap="nowrap"
					align="flex-start"
					justify="space-between"
					ref={ref}
					w="100%"
					style={{
						width: '100%',
						maxWidth: '100%',
						display: 'grid',
						gridTemplateColumns: '1fr 1fr',
						gridTemplateRows: '1fr',
						gridTemplateAreas: `
							"left right"
						`,
					}}
				> */}
				<Box ref={ref} w="100%">
					<Box id={ADMIN_LAYOUT_HEADER_PORTAL_ID} key={pathname}>
						{/* Header section */}
					</Box>
				</Box>
				{/* </Group> */}
			</AdminLayoutBodyContainer>
		</AppShell.Header>
	);
};
