'use client';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import { MeterCountList } from '@/features/main/meter-count/meter-count-list';
import { ServiceButtons } from '@/features/main/service-buttons/service-buttons.ui';
import { UserCountList } from '@/features/main/user-count/user-count-list';
import { HeaderTitle, TReactFC } from '@/shared';
import { Box, Space } from '@mantine/core';
import { motion } from 'framer-motion';

export const MainPanel: TReactFC = () => {
	return (
		<>
			<AdminLayoutHeaderPortal>
				<HeaderTitle title="Главная панель платформы SANAU SaaS" />
			</AdminLayoutHeaderPortal>

			<motion.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.3 }}
			>
				<Box
					pb="xs"
					style={{
						position: 'sticky',
						top: 0,
						zIndex: 1,
						backgroundColor: '#e9eef3',
					}}
				>
					<ServiceButtons />
				</Box>

				<Box
					style={{
						//background: 'linear-gradient(180deg, #e9eef3 0%, #f5f7fa 100%)',
						minHeight: '100vh',
					}}
				>
					<MeterCountList />
					<Space h="xl" />
					<UserCountList />
					<Space h="xl" />
				</Box>
			</motion.div>
		</>
	);
};
