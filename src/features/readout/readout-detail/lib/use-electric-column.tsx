import { Text } from '@mantine/core';
import dayjs from 'dayjs';
import { useQueryState } from 'nuqs';

import { ElectricParamType, IElectricReadout } from '@/entities/readout/types';

export const useElectricColumns = (
	paramType: ElectricParamType | string,
	hasPrimaryEnergy?: boolean
) => {
	const [period] = useQueryState('period');

	const defaultColumn = {
		id: 'meter',
		title: (
			<Text fz={13} ta="center">
				Счетчик
			</Text>
		),
		columns: [
			{
				accessor: 'deviceId',
				title: 'Серийный номер',
				textAlignment: 'center',
			},
			{
				accessor: 'fixedAt',
				title: 'Дата',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'HOURLY' || period === 'QUARTERLY'
								? dayjs(record.fixedAt).format('DD.MM.YYYY HH:mm')
								: dayjs(record.fixedAt).format('DD.MM.YYYY')}
						</>
					);
				},
			},
		],
	};
	const positiveActiveEnergy = {
		id: 'positiveActiveEnergy',
		title: (
			<Text fz={13} ta="center">
				Активная энергия +, кВт*ч
			</Text>
		),
		columns: [
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'diff1',
							title: 'Расход за период',
							key: 'diff1',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return (
									<>
										{period === 'QUARTERLY'
											? record.positiveActiveEnergy?.diff === 0
												? '0.0'
												: record.positiveActiveEnergy?.diff
											: record.positiveActiveEnergy?.diff || '-'}
									</>
								);
							},
						},
					]
				: []),
			{
				accessor: 'total',
				title: 'Всего',
				key: 't1-1',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.positiveActiveEnergy?.total === 0
									? '0.0'
									: record.positiveActiveEnergy?.total
								: record.positiveActiveEnergy?.total || '-'}
						</>
					);
				},
			},
			{
				accessor: 't1',
				title: period === 'QUARTERLY' ? 'Q1' : 'Т1',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.positiveActiveEnergy?.t1 === 0
									? '0.0'
									: record.positiveActiveEnergy?.t1
								: record.positiveActiveEnergy?.t1 || '-'}{' '}
						</>
					);
				},
			},
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 't2',
							title: 'Т2',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.positiveActiveEnergy?.t2 || '-'} </>;
							},
						},
						{
							accessor: 't3',
							title: 'Т3',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.positiveActiveEnergy?.t3 || '-'} </>;
							},
						},
					]
				: []),

			{
				accessor: 't4',
				title: period === 'QUARTERLY' ? 'Q4' : 'Т4',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.positiveActiveEnergy?.t4 === 0
									? '0.0'
									: record.positiveActiveEnergy?.t4
								: record.positiveActiveEnergy?.t4 || '-'}
						</>
					);
				},
			},
		],
	};
	const reverseActiveEnergy = {
		id: 'reverseActiveEnergy',
		title: (
			<Text fz={13} ta="center">
				{' '}
				Активная энергия -, кВт*ч
			</Text>
		),
		columns: [
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'diff2',
							title: 'Расход за период',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return (
									<>
										{period === 'QUARTERLY'
											? record.reverseActiveEnergy?.diff === 0
												? '0.0'
												: record.reverseActiveEnergy?.diff
											: record.reverseActiveEnergy?.diff || '-'}
									</>
								);
							},
						},
					]
				: []),

			{
				accessor: 'total12',
				title: 'Всего',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.reverseActiveEnergy?.total === 0
									? '0.0'
									: record.reverseActiveEnergy?.total
								: record.reverseActiveEnergy?.total || '-'}
						</>
					);
				},
			},
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 't12',
							title: 'Т1',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.reverseActiveEnergy?.t1 || '-'} </>;
							},
						},
					]
				: []),

			{
				accessor: 't22',
				title: period === 'QUARTERLY' ? 'Q2' : 'Т2',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.reverseActiveEnergy?.t2 === 0
									? '0.0'
									: record.reverseActiveEnergy?.t2
								: record.reverseActiveEnergy?.t2 || '-'}
						</>
					);
				},
			},
			{
				accessor: 't32',
				title: period === 'QUARTERLY' ? 'Q3' : 'Т3',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.reverseActiveEnergy?.t3 === 0
									? '0.0'
									: record.reverseActiveEnergy?.t3
								: record.reverseActiveEnergy?.t3 || '-'}
						</>
					);
				},
			},

			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 't42',
							title: 'Т4',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.reverseActiveEnergy?.t4 || '-'} </>;
							},
						},
					]
				: []),
		],
	};
	const positiveReactiveEnergy = {
		id: 'positiveReactiveEnergy',
		title: (
			<Text fz={13} ta="center">
				Реактивная энергия +, кВт*ч
			</Text>
		),
		columns: [
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'diff3',
							title: 'Расход за период',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return (
									<>
										{period === 'QUARTERLY'
											? record.positiveReactiveEnergy?.diff === 0
												? '0.0'
												: record.positiveReactiveEnergy?.diff
											: record.positiveReactiveEnergy?.diff || '-'}
									</>
								);
							},
						},
					]
				: []),

			{
				accessor: 'total13',
				title: 'Всего',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.positiveReactiveEnergy?.total === 0
									? '0.0'
									: record.positiveReactiveEnergy?.total
								: record.positiveReactiveEnergy?.total || '-'}
						</>
					);
				},
			},
			{
				accessor: 't13',
				title: period === 'QUARTERLY' ? 'Q1' : 'Т1',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.positiveReactiveEnergy?.t1 === 0
									? '0.0'
									: record.positiveReactiveEnergy?.t1
								: record.positiveReactiveEnergy?.t1 || '-'}
						</>
					);
				},
			},
			{
				accessor: 't23',
				textAlignment: 'center',
				title: period === 'QUARTERLY' ? 'Q2' : 'Т2',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.positiveReactiveEnergy?.t2 === 0
									? '0.0'
									: record.positiveReactiveEnergy?.t2
								: record.positiveReactiveEnergy?.t2 || '-'}
						</>
					);
				},
			},
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 't33',
							title: 'Т3',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.positiveReactiveEnergy?.t3 || '-'} </>;
							},
						},
						{
							accessor: 't43',
							title: 'Т4',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.positiveReactiveEnergy?.t4 || '-'} </>;
							},
						},
					]
				: []),
		],
	};
	const reverseReactiveEnergy = {
		id: 'reverseReactiveEnergy',
		title: (
			<Text fz={13} ta="center">
				Реактивная энергия -, кВт*ч
			</Text>
		),

		columns: [
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'diff4',
							title: 'Расход за период',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.reverseReactiveEnergy?.diff || '-'} </>;
							},
						},
					]
				: []),
			{
				accessor: 'total14',
				title: 'Всего',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.reverseReactiveEnergy?.total === 0
									? '0.0'
									: record.reverseReactiveEnergy?.total
								: record.reverseReactiveEnergy?.total || '-'}
						</>
					);
				},
			},

			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 't14',
							title: 'Т1',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.reverseReactiveEnergy?.t1 || '-'} </>;
							},
						},
						{
							accessor: 't24',
							title: 'Т2',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <> {record.reverseReactiveEnergy?.t2 || '-'} </>;
							},
						},
					]
				: []),
			{
				accessor: 't34',
				title: period === 'QUARTERLY' ? 'Q3' : 'Т3',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.reverseReactiveEnergy?.t3 === 0
									? '0.0'
									: record.reverseReactiveEnergy?.t3
								: record.reverseReactiveEnergy?.t3 || '-'}
						</>
					);
				},
			},
			{
				accessor: 't44',
				title: period === 'QUARTERLY' ? 'Q4' : 'Т4',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return (
						<>
							{period === 'QUARTERLY'
								? record.reverseReactiveEnergy?.t4 === 0
									? '0.0'
									: record.reverseReactiveEnergy?.t4
								: record.reverseReactiveEnergy?.t4 || '-'}
						</>
					);
				},
			},
		],
	};
	const power = {
		id: 'power',
		title: (
			<Text fz={13} ta="center">
				Мощность, Вт
			</Text>
		),
		columns: [
			{
				accessor: 'activePower',
				title: 'Активная',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.power?.activePower || '-'} </>;
				},
			},
			{
				accessor: 'reactivePower',
				title: 'Реактивная',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.power?.reactivePower || '-'} </>;
				},
			},
			{
				accessor: 'fullPower',
				title: 'Общая',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.power?.fullPower || '-'} </>;
				},
			},
			{
				accessor: 'coefficient',
				title: 'Коэффициент',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.power?.coefficient || '-'} </>;
				},
			},
			{
				accessor: 'frequency',
				title: 'Частота',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.power?.frequency || '-'} </>;
				},
			},
		],
	};
	const voltage = {
		id: 'voltage',
		title: (
			<Text fz={13} ta="center">
				{' '}
				Напряжение, В
			</Text>
		),
		columns: [
			{
				accessor: 'phaseA',
				textAlignment: 'center',
				title: 'Фаза А',
				render: (record: IElectricReadout) => {
					return <> {record.voltage?.phaseA || '-'} </>;
				},
			},
			{
				accessor: 'phaseB',
				title: 'Фаза B',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.voltage?.phaseB || '-'} </>;
				},
			},
			{
				accessor: 'phaseC',
				title: 'Фаза C',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.voltage?.phaseC || '-'} </>;
				},
			},
		],
	};
	const amperage = {
		id: 'amperage',
		title: (
			<Text fz={13} ta="center">
				Ток, А
			</Text>
		),
		columns: [
			{
				accessor: 'phaseA2',
				title: 'Фаза А',
				render: (record: IElectricReadout) => {
					return <> {record.amperage?.phaseA || '-'} </>;
				},
				textAlignment: 'center',
			},
			{
				accessor: 'phaseB2',
				title: 'Фаза B',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.amperage?.phaseB || '-'} </>;
				},
			},
			{
				accessor: 'phaseC2',
				title: 'Фаза C',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <> {record.amperage?.phaseC || '-'} </>;
				},
			},
		],
	};

	// ── Первичные энергии (показываются только при hasPrimaryEnergy) ──

	const primaryPositiveActiveEnergy = {
		id: 'primaryPositiveActiveEnergy',
		title: (
			<Text fz={13} ta="center">
				Перв. активная энергия +, кВт*ч
			</Text>
		),
		columns: [
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_diff1',
							title: 'Расход за период',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryPositiveActiveEnergy?.diff || '-'}</>;
							},
						},
					]
				: []),
			{
				accessor: 'p_total1',
				title: 'Всего',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPositiveActiveEnergy?.total || '-'}</>;
				},
			},
			{
				accessor: 'p_t1_1',
				title: period === 'QUARTERLY' ? 'Q1' : 'Т1',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPositiveActiveEnergy?.t1 || '-'}</>;
				},
			},
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_t2_1',
							title: 'Т2',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryPositiveActiveEnergy?.t2 || '-'}</>;
							},
						},
						{
							accessor: 'p_t3_1',
							title: 'Т3',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryPositiveActiveEnergy?.t3 || '-'}</>;
							},
						},
					]
				: []),
			{
				accessor: 'p_t4_1',
				title: period === 'QUARTERLY' ? 'Q4' : 'Т4',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPositiveActiveEnergy?.t4 || '-'}</>;
				},
			},
		],
	};

	const primaryReverseActiveEnergy = {
		id: 'primaryReverseActiveEnergy',
		title: (
			<Text fz={13} ta="center">
				Перв. активная энергия -, кВт*ч
			</Text>
		),
		columns: [
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_diff2',
							title: 'Расход за период',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryReverseActiveEnergy?.diff || '-'}</>;
							},
						},
					]
				: []),
			{
				accessor: 'p_total2',
				title: 'Всего',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryReverseActiveEnergy?.total || '-'}</>;
				},
			},
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_t1_2',
							title: 'Т1',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryReverseActiveEnergy?.t1 || '-'}</>;
							},
						},
					]
				: []),
			{
				accessor: 'p_t2_2',
				title: period === 'QUARTERLY' ? 'Q2' : 'Т2',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryReverseActiveEnergy?.t2 || '-'}</>;
				},
			},
			{
				accessor: 'p_t3_2',
				title: period === 'QUARTERLY' ? 'Q3' : 'Т3',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryReverseActiveEnergy?.t3 || '-'}</>;
				},
			},
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_t4_2',
							title: 'Т4',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryReverseActiveEnergy?.t4 || '-'}</>;
							},
						},
					]
				: []),
		],
	};

	const primaryPositiveReactiveEnergy = {
		id: 'primaryPositiveReactiveEnergy',
		title: (
			<Text fz={13} ta="center">
				Перв. реактивная энергия +, кВт*ч
			</Text>
		),
		columns: [
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_diff3',
							title: 'Расход за период',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryPositiveReactiveEnergy?.diff || '-'}</>;
							},
						},
					]
				: []),
			{
				accessor: 'p_total3',
				title: 'Всего',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPositiveReactiveEnergy?.total || '-'}</>;
				},
			},
			{
				accessor: 'p_t1_3',
				title: period === 'QUARTERLY' ? 'Q1' : 'Т1',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPositiveReactiveEnergy?.t1 || '-'}</>;
				},
			},
			{
				accessor: 'p_t2_3',
				title: period === 'QUARTERLY' ? 'Q2' : 'Т2',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPositiveReactiveEnergy?.t2 || '-'}</>;
				},
			},
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_t3_3',
							title: 'Т3',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryPositiveReactiveEnergy?.t3 || '-'}</>;
							},
						},
						{
							accessor: 'p_t4_3',
							title: 'Т4',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryPositiveReactiveEnergy?.t4 || '-'}</>;
							},
						},
					]
				: []),
		],
	};

	const primaryReverseReactiveEnergy = {
		id: 'primaryReverseReactiveEnergy',
		title: (
			<Text fz={13} ta="center">
				Перв. реактивная энергия -, кВт*ч
			</Text>
		),
		columns: [
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_diff4',
							title: 'Расход за период',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryReverseReactiveEnergy?.diff || '-'}</>;
							},
						},
					]
				: []),
			{
				accessor: 'p_total4',
				title: 'Всего',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryReverseReactiveEnergy?.total || '-'}</>;
				},
			},
			...(period !== 'QUARTERLY'
				? [
						{
							accessor: 'p_t1_4',
							title: 'Т1',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryReverseReactiveEnergy?.t1 || '-'}</>;
							},
						},
						{
							accessor: 'p_t2_4',
							title: 'Т2',
							textAlignment: 'center',
							render: (record: IElectricReadout) => {
								return <>{record.primaryReverseReactiveEnergy?.t2 || '-'}</>;
							},
						},
					]
				: []),
			{
				accessor: 'p_t3_4',
				title: period === 'QUARTERLY' ? 'Q3' : 'Т3',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryReverseReactiveEnergy?.t3 || '-'}</>;
				},
			},
			{
				accessor: 'p_t4_4',
				title: period === 'QUARTERLY' ? 'Q4' : 'Т4',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryReverseReactiveEnergy?.t4 || '-'}</>;
				},
			},
		],
	};

	const primaryPower = {
		id: 'primaryPower',
		title: (
			<Text fz={13} ta="center">
				Перв. мощность, Вт
			</Text>
		),
		columns: [
			{
				accessor: 'p_activePower',
				title: 'Активная',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPower?.activePower || '-'}</>;
				},
			},
			{
				accessor: 'p_reactivePower',
				title: 'Реактивная',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPower?.reactivePower || '-'}</>;
				},
			},
			{
				accessor: 'p_fullPower',
				title: 'Общая',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPower?.fullPower || '-'}</>;
				},
			},
			{
				accessor: 'p_coefficient',
				title: 'Коэффициент',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPower?.coefficient || '-'}</>;
				},
			},
			{
				accessor: 'p_frequency',
				title: 'Частота',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryPower?.frequency || '-'}</>;
				},
			},
		],
	};

	const primaryVoltage = {
		id: 'primaryVoltage',
		title: (
			<Text fz={13} ta="center">
				Перв. напряжение, В
			</Text>
		),
		columns: [
			{
				accessor: 'p_phaseA_v',
				title: 'Фаза А',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryVoltage?.phaseA || '-'}</>;
				},
			},
			{
				accessor: 'p_phaseB_v',
				title: 'Фаза B',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryVoltage?.phaseB || '-'}</>;
				},
			},
			{
				accessor: 'p_phaseC_v',
				title: 'Фаза C',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryVoltage?.phaseC || '-'}</>;
				},
			},
		],
	};

	const primaryAmperage = {
		id: 'primaryAmperage',
		title: (
			<Text fz={13} ta="center">
				Перв. ток, А
			</Text>
		),
		columns: [
			{
				accessor: 'p_phaseA_a',
				title: 'Фаза А',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryAmperage?.phaseA || '-'}</>;
				},
			},
			{
				accessor: 'p_phaseB_a',
				title: 'Фаза B',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryAmperage?.phaseB || '-'}</>;
				},
			},
			{
				accessor: 'p_phaseC_a',
				title: 'Фаза C',
				textAlignment: 'center',
				render: (record: IElectricReadout) => {
					return <>{record.primaryAmperage?.phaseC || '-'}</>;
				},
			},
		],
	};

	// ── Сборка колонок ──

	const primaryGroups = hasPrimaryEnergy
		? [
				primaryPositiveActiveEnergy,
				primaryReverseActiveEnergy,
				primaryPositiveReactiveEnergy,
				primaryReverseReactiveEnergy,
				primaryPower,
				primaryVoltage,
				primaryAmperage,
			]
		: [];

	switch (paramType) {
		case 'primaryPositiveActiveEnergy':
			return [defaultColumn, primaryPositiveActiveEnergy];
		case 'primaryReverseActiveEnergy':
			return [defaultColumn, primaryReverseActiveEnergy];
		case 'primaryPositiveReactiveEnergy':
			return [defaultColumn, primaryPositiveReactiveEnergy];
		case 'primaryReverseReactiveEnergy':
			return [defaultColumn, primaryReverseReactiveEnergy];
		case 'primaryPower':
			return [defaultColumn, primaryPower];
		case 'primaryVoltage':
			return [defaultColumn, primaryVoltage];
		case 'primaryAmperage':
			return [defaultColumn, primaryAmperage];
		case 'positiveActiveEnergy':
			return [
				defaultColumn,
				positiveActiveEnergy,
				...(hasPrimaryEnergy ? [primaryPositiveActiveEnergy] : []),
			];
		case 'positiveReactiveEnergy':
			return [
				defaultColumn,
				positiveReactiveEnergy,
				...(hasPrimaryEnergy ? [primaryPositiveReactiveEnergy] : []),
			];
		case 'power':
			return [
				defaultColumn,
				power,
				...(hasPrimaryEnergy ? [primaryPower] : []),
			];
		case 'reverseActiveEnergy':
			return [
				defaultColumn,
				reverseActiveEnergy,
				...(hasPrimaryEnergy ? [primaryReverseActiveEnergy] : []),
			];
		case 'reverseReactiveEnergy':
			return [
				defaultColumn,
				reverseReactiveEnergy,
				...(hasPrimaryEnergy ? [primaryReverseReactiveEnergy] : []),
			];
		case 'voltage':
			return [
				defaultColumn,
				voltage,
				...(hasPrimaryEnergy ? [primaryVoltage] : []),
			];
		case 'amperage':
			return [
				defaultColumn,
				amperage,
				...(hasPrimaryEnergy ? [primaryAmperage] : []),
			];

		default:
			return [
				defaultColumn,
				...(hasPrimaryEnergy ? primaryGroups : []),
				positiveActiveEnergy,
				reverseActiveEnergy,
				positiveReactiveEnergy,
				reverseReactiveEnergy,
				power,
				voltage,
				amperage,
			];
	}
};
