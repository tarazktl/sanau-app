import { DonutChart } from '@mantine/charts';
import {
	Box,
	ColorSwatch,
	Grid,
	Group,
	Progress,
	Space,
	Stack,
	Text,
	Title,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import { IUserDashboardInfo } from '@/entities/service/types/main-counts';

import { TReactFC } from '@/shared/types/react';

const RingProgressTitle: any = {
	ROLE_USER: 'Физические лица',
	ROLE_OPERATOR: 'Операторы',
	ROLE_ADMIN: 'Юридические лица',
	ROLE_LEGAL: 'Сотрудники юр.лиц',
};
export const UserCountCard: TReactFC<{
	role: any;
	totalCount: {
		count: any;
		title: string;
		type: string;
	}[];
	active: any;
	total: any;
	nonActive: any;
	deactivated: any;
	blocked: any;
}> = ({ active, blocked, deactivated, nonActive, role, total }) => {
	const isMobile = useMediaQuery('(max-width: 48em)');

	return (
		<Box
			p={isMobile ? 'sm' : 'md'}
			style={{
				backgroundColor: '#effeff',
				borderRadius: '10px',
				boxShadow: '0px 0px 10px 0px rgba(0,0,0,0.1)',
			}}
		>
			<Stack gap={isMobile ? 'xs' : 'sm'}>
				<Grid>
					<Grid.Col
						span={{
							base: 12,
							sm: 6,
							md: 6,
							lg: 6,
							xl: 6,
						}}
					>
						<Space h={isMobile ? 'sm' : 'xl'} />
						<Stack gap={isMobile ? 'xs' : 'sm'}>
							<Title ml={isMobile ? 'xs' : 'xl'} order={isMobile ? 3 : 2}>
								{RingProgressTitle[role]}{' '}
							</Title>
							<Box ml={isMobile ? 'xs' : 'xl'}>
								<Title order={isMobile ? 5 : 3}> Количество </Title>
								<Text> {total} </Text>
							</Box>
						</Stack>
					</Grid.Col>
					<Grid.Col
						span={{
							base: 12,
							sm: 6,
							md: 6,
							lg: 6,
							xl: 6,
						}}
					>
						{!isMobile && (
							<DonutChart
								data={[
									{
										value: active,
										color: 'var(--mantine-color-green-5)',
										name: 'Активные',
									},
									{
										value: nonActive,
										color: 'var(--mantine-color-gray-5)',
										name: 'Неактивные',
									},
									{
										value: blocked,
										color: 'var(--mantine-color-red-5)',
										name: 'Заблокированные',
									},
									{
										value: deactivated,
										color: 'var(--mantine-color-blue-5)',
										name: 'Деактивированные',
									},
								]}
								size={isMobile ? 80 : undefined}
								thickness={isMobile ? 15 : undefined}
								style={{
									width: '100%',
									height: '100%',
								}}
							/>
						)}
					</Grid.Col>
				</Grid>
				<Grid>
					<Grid.Col
						span={{
							base: 12,
							sm: 3,
							md: 3,
							lg: 3,
							xl: 3,
						}}
					>
						<StatusText
							status="Активные"
							count={active}
							color="var(--mantine-color-green-5)"
						/>
					</Grid.Col>
					<Grid.Col
						span={{
							base: 12,
							sm: 3,
							md: 3,
							lg: 3,
							xl: 3,
						}}
					>
						<StatusText
							status="Неактивные"
							count={nonActive}
							color="var(--mantine-color-gray-5)"
						/>
					</Grid.Col>
					<Grid.Col
						span={{
							base: 12,
							sm: 3,
							md: 3,
							lg: 3,
							xl: 3,
						}}
					>
						<StatusText
							status="Заблокированные"
							count={blocked}
							color="var(--mantine-color-red-5)"
						/>
					</Grid.Col>
					<Grid.Col
						span={{
							base: 12,
							sm: 3,
							md: 3,
							lg: 3,
							xl: 3,
						}}
					>
						<StatusText
							status="Деактивированные"
							count={deactivated}
							color="var(--mantine-color-blue-5)"
						/>
					</Grid.Col>
				</Grid>
			</Stack>
		</Box>
	);
};

const StatusText: TReactFC<{
	status: string;
	count: number;
	color: string;
}> = ({ status, count, color }) => {
	const isMobile = useMediaQuery('(max-width: 48em)');

	if (isMobile) {
		return (
			<Group justify="space-between">
				<Group>
					<ColorSwatch size={14} color={color} />
					<Text fz="sm" c={'gray'}>
						{status}
					</Text>
				</Group>
				<Text fz="md"> {count} </Text>
			</Group>
		);
	}

	return (
		<Stack align={'center'}>
			<Text fz="sm" c={'gray'}>
				{status}
			</Text>
			<Group>
				<ColorSwatch size={14} color={color} />
				<Text fz="md"> {count} </Text>
			</Group>
		</Stack>
	);
};
