'use client';

import { getUsersCount } from '@/entities/service/api/service-api';
import { TReactFC } from '@/shared/types/react';
import { Box, Grid, Group, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { UserCountCard } from './ui/user-count-card';
import { IconUsers } from '@tabler/icons-react';

export const UserCountList: TReactFC = () => {
	const { data: userData } = useQuery({
		queryKey: ['user-count'],
		queryFn: getUsersCount,
	});

	const userCount = useMemo(() => {
		return (
			userData?.map((obj: any) => {
				const totalCount = [];

				for (const key in obj) {
					if (
						key === 'active' ||
						key === 'blocked' ||
						key === 'deactivated' ||
						key === 'nonActive'
					) {
						const type = key.replace(/Percent$/, '');
						totalCount.push({ count: obj[key], title: key, type });
					}
				}

				return {
					role: obj.role,
					totalCount,
					active: obj.active,
					total: obj.total,
					nonActive: obj.nonActive,
					deactivated: obj.deactivated,
					blocked: obj.blocked,
				};
			}) || []
		);
	}, [userData]);

	return (
		<Box>
			{/* Section Header */}
			<motion.div
				initial={{ opacity: 0, x: -20 }}
				animate={{ opacity: 1, x: 0 }}
				transition={{ duration: 0.5, delay: 0.3 }}
			>
				<Group mb="lg" gap="sm">
					<motion.div
						initial={{ scale: 0, rotate: -180 }}
						animate={{ scale: 1, rotate: 0 }}
						transition={{ duration: 0.6, delay: 0.4, type: 'spring' }}
					>
						<Box
							style={{
								background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
								borderRadius: 12,
								padding: 8,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							<IconUsers size={24} color="white" />
						</Box>
					</motion.div>
					<Box>
						<Title order={4} fw={600}>
							Пользователи
						</Title>
						<Text size="sm" c="dimmed">
							Статистика по категориям пользователей
						</Text>
					</Box>
				</Group>
			</motion.div>

			<Grid columns={12} gutter="md">
				{userCount.map((item, index) => {
					return (
						<Grid.Col
							span={{
								base: 12,
								sm: 6,
								md: 6,
								lg: 6,
								xl: 6,
							}}
							key={index}
						>
							<UserCountCard {...item} index={index} />
						</Grid.Col>
					);
				})}
			</Grid>
		</Box>
	);
};
