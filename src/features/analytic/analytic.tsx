import { getAnalytics } from '@/entities/analytics/api/analytic-api';

import { Card, Grid, Group, Paper, Select, Skeleton, Stack } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useQueryState } from 'nuqs';
import { motion } from 'framer-motion';

import { useParams, useRouter } from 'next/navigation';

import { TReactFC } from '@/shared';
import {
	GROUP_BY,
	GROUP_ID,
	PERIOD_TYPE,
} from '@/shared/constants/url-query/analytic-query';

import { AllMeters } from './ui/all-meters';
import { Chart } from './ui/chart';
import { MeterMinMax } from './ui/meter-min-max';
import { MinMax } from './ui/min-max';
import { TopMeterTable } from './ui/top-meter-table';
import { UnpolledMeters } from './ui/unpolled-meters';

export const Analytic: TReactFC = () => {
	const { push } = useRouter();
	const { meterType } = useParams();

	const [periodType, setPeriodTypeQuery] = useQueryState(PERIOD_TYPE, {
		defaultValue: 'week',
	});
	const [groupBy, setGroupByQuery] = useQueryState(GROUP_BY, {
		defaultValue: 'meter',
	});

	const [groupId, setGroupIdQuery] = useQueryState(GROUP_ID, {
		defaultValue: 'all',
	});
	const { data: analyticData, isLoading: isAnalyticLoading } = useQuery({
		queryKey: ['analyticData', meterType, periodType, groupId],
		queryFn: () =>
			getAnalytics({
				type: meterType as string,
				periodType,
				...(groupBy === 'group' ? { groupId } : {}),
			}),
	});

	const meterTypeOptions = [
		{
			value: 'electric',
			label: 'Электричество',
		},
		{
			value: 'water',
			label: 'Вода',
		},
		{
			value: 'gas',
			label: 'Газ',
		},
	];

	const groupByOptions = [
		{
			value: 'group',
			label: 'По группам ',
		},
		{
			value: 'meter',
			label: 'По приборам учетам',
		},
	];

	const periodOptions = [
		{
			value: 'day',
			label: 'За вчерашний день',
		},
		{
			value: 'week',
			label: 'Последняя неделя ',
		},
		{
			value: 'month',
			label: 'За месяц',
		},
	];

	const isMobile = useMediaQuery('(max-width: 768px)');

	return (
		<>
			<motion.div
				initial={{ opacity: 0, y: -20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4 }}
				style={{
					position: 'sticky',
					top: 0,
					zIndex: 100,
					marginBottom: 15,
				}}
			>
				<Paper
					p="sm"
					style={{
						backgroundColor: 'white',
						boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
					}}
					radius="md"
				>
					<Grid columns={12}>
					<Grid.Col span={4}>
						<Select
							variant="filled"
							data={meterTypeOptions}
							value={meterType as string}
							onChange={(value) => {
								push(`/analytics/${value}`);
							}}
						/>
					</Grid.Col>

					<Grid.Col span={4}>
						<Select
							variant="filled"
							data={groupByOptions}
							value={groupBy as string}
							onChange={(value) => {
								setGroupByQuery(value);
							}}
						/>
					</Grid.Col>

					<Grid.Col span={4}>
						<Select
							variant="filled"
							data={periodOptions}
							value={periodType as string}
							onChange={(value) => {
								setPeriodTypeQuery(value);
							}}
						/>
					</Grid.Col>

					{/* {groupBy === "group" && (
            <Grid.Col span={4}>
              <StructureSelect
              placeholder="Выберите группу"
              autoComplete="off"
              defaultValue={(query.groupId as string) ?? ""}
              type={(query.meterType as string) ?? "electric"}
              name="test"
              value={query.groupId as string}
              onChange={(value) => {
                push({
                  query: {
                    ...query,
                    groupId: value,
                  },
                });
              }}
            />
            </Grid.Col>
          )} */}
					</Grid>
				</Paper>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.1 }}
			>
				<Paper
					style={{
						borderRadius: 20,
						boxShadow: '0px 5px 20px 0px #0000000D',
						padding: '34px 30px 40px 30px',
					}}
					mb={15}
				>
					{isAnalyticLoading ? (
						<Grid columns={12}>
							{[1, 2, 3].map((i) => (
								<Grid.Col key={i} span={{ base: 12, md: 4, lg: 4, xl: 4 }}>
									<Stack gap="md">
										<Skeleton height={20} width="70%" />
										<Skeleton height={40} width="50%" />
										<Skeleton height={16} width="40%" />
										<Skeleton height={12} width="60%" />
									</Stack>
								</Grid.Col>
							))}
						</Grid>
					) : analyticData ? (
						<Grid columns={12}>
							<Grid.Col
								span={{
									base: 12,
									md: 4,
									lg: 4,
									xl: 4,
								}}
							>
								<MinMax
									isBorder={true}
									date={`${dayjs(analyticData?.total.from).format(
										'DD.MM.YYYY'
									)} - ${dayjs(analyticData?.total.to).format('DD.MM.YYYY')}`}
									diff={analyticData?.total.total}
									title={
										meterType === 'gas' || meterType === 'water'
											? 'Cуммарное потребление за период'
											: 'Общий расход '
									}
									percentageDirection={
										analyticData?.total.percentageInfo.percentageDirection
									}
									percentage={analyticData?.total.percentageInfo.percentage}
								/>
							</Grid.Col>
							{analyticData.max.meterName !== null && (
								<Grid.Col
									span={{
										base: 12,
										md: 4,
										lg: 4,
										xl: 4,
									}}
								>
									<MinMax
										isBorder={true}
										date={dayjs(analyticData?.max.date).format('DD.MM.YYYY')}
										diff={analyticData?.max.diff}
										title={
											meterType === 'gas' || meterType === 'water'
												? 'Максимальное потребление'
												: 'Максимальный расход'
										}
										percentageDirection={
											analyticData?.max.percentageInfo.percentageDirection
										}
										percentage={analyticData?.max.percentageInfo.percentage}
									/>
								</Grid.Col>
							)}

							{analyticData.min.meterName !== null && (
								<Grid.Col
									span={{
										base: 12,
										md: 4,
										lg: 4,
										xl: 4,
									}}
								>
									<MinMax
										isBorder={true}
										date={dayjs(analyticData?.min.date).format('DD.MM.YYYY')}
										diff={analyticData?.min.diff}
										title={
											meterType === 'gas' || meterType === 'water'
												? 'Минимальное потребление'
												: 'Минимальный расход'
										}
										percentageDirection={
											analyticData?.min.percentageInfo.percentageDirection
										}
										percentage={analyticData?.min.percentageInfo.percentage}
									/>
								</Grid.Col>
							)}
						</Grid>
					) : null}
				</Paper>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.2 }}
			>
				<Grid columns={12} mb={15}>
					<Grid.Col
						span={{
							base: 12,
							md: 8,
							lg: 8,
							xl: 8,
						}}
					>
						{isAnalyticLoading ? (
							<Paper p="lg" radius="lg" withBorder>
								<Skeleton height={24} width="40%" mb="md" />
								{[1, 2, 3, 4, 5].map((i) => (
									<Group key={i} justify="space-between" mb="sm">
										<Skeleton height={16} width="30%" />
										<Skeleton height={16} width="20%" />
										<Skeleton height={16} width="15%" />
									</Group>
								))}
							</Paper>
						) : (
							<TopMeterTable />
						)}
					</Grid.Col>
					<Grid.Col
						span={{
							base: 12,
							md: 4,
							lg: 4,
							xl: 4,
						}}
					>
						{isAnalyticLoading ? (
							<Stack gap={20}>
								<Paper p="lg" radius="lg" withBorder>
									<Skeleton height={20} width="70%" mb="md" />
									<Skeleton height={16} width="50%" mb="xs" />
									<Skeleton height={14} width="40%" />
								</Paper>
								<Paper p="lg" radius="lg" withBorder>
									<Skeleton height={20} width="70%" mb="md" />
									<Skeleton height={16} width="50%" mb="xs" />
									<Skeleton height={14} width="40%" />
								</Paper>
							</Stack>
						) : analyticData ? (
							isMobile ? (
								<Group gap={20} wrap="nowrap">
									{analyticData.max.meterName !== null && (
										<MeterMinMax
											meterName={analyticData?.max.meterName}
											meterType={analyticData?.max.meterType}
											percentageDirection={
												analyticData?.max.percentageInfo.percentageDirection
											}
											title={
												meterType === 'gas' || meterType === 'water'
													? 'Прибор с максимальным потреблением '
													: 'Cчетчик с максимальным расходом'
											}
											percentage={analyticData?.max.percentageInfo.percentage}
										/>
									)}
									{analyticData?.min.meterName !== null && (
										<MeterMinMax
											meterName={analyticData?.min.meterName}
											meterType={analyticData?.min.meterType}
											percentageDirection={
												analyticData?.min.percentageInfo.percentageDirection
											}
											title={
												meterType === 'gas' || meterType === 'water'
													? 'Прибор с наименьшим потреблением '
													: 'Cчетчик с минимальным расходом'
											}
											percentage={analyticData?.min.percentageInfo.percentage}
										/>
									)}
								</Group>
							) : (
								<Card style={{
									height: '100%'
								}}>
								<Stack gap={20}>
									{analyticData.max.meterName !== null && (
										<MeterMinMax
											meterName={analyticData?.max.meterName}
											meterType={analyticData?.max.meterType}
											percentageDirection={
												analyticData?.max.percentageInfo.percentageDirection
											}
											title={
												meterType === 'gas' || meterType === 'water'
													? 'Прибор с максимальным потреблением '
													: 'Cчетчик с максимальным расходом'
											}
											percentage={analyticData?.max.percentageInfo.percentage}
										/>
									)}
									{analyticData?.min.meterName !== null && (
										<MeterMinMax
											meterName={analyticData?.min.meterName}
											meterType={analyticData?.min.meterType}
											percentageDirection={
												analyticData?.min.percentageInfo.percentageDirection
											}
											title={
												meterType === 'gas' || meterType === 'water'
													? 'Прибор с наименьшим потреблением '
													: 'Cчетчик с минимальным расходом'
											}
											percentage={analyticData?.min.percentageInfo.percentage}
										/>
									)}
								</Stack>
								</Card>
							)
						) : null}
					</Grid.Col>
				</Grid>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.3 }}
			>
				<AllMeters />
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.5 }}

			>
				<UnpolledMeters />
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.4 }}
			>
				<Chart />
			</motion.div>


		</>
	);
};
