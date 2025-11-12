import { TMeterType } from '@/shared';

import {
	DatePeriodType,
	ElectricParamType,
	OptionParamType,
	SelectOption,
	WarmParamType,
	WaterParamType,
} from '../types/filter-types';

export const defaultPeriodOptions: {
	value: DatePeriodType;
	label: string;
}[] = [
	{
		value: 'DAILY',
		label: 'По суткам',
	},
	{
		value: 'HOURLY',
		label: 'По часам',
	},
	{
		value: 'MONTHLY',
		label: 'По месяцам',
	},
	{
		value: 'CURRENT',
		label: 'Мгновенные показания',
	},
	{
		value: 'QUARTERLY',
		label: '15-минутные показания',
	},
];

export const alphaElectricOptions: {
	value: DatePeriodType;
	label: string;
}[] = [
	{
		value: 'DAILY',
		label: 'По суткам',
	},
	{
		value: 'HOURLY',
		label: 'По часам',
	},
	{
		value: 'MONTHLY',
		label: 'По месяцам',
	},
	{
		value: 'CURRENT',
		label: 'Мгновенные показания',
	},
	{
		value: 'QUARTERLY',
		label: 'По 15 минут',
	},
];

export const waterPeriodOptions: {
	value: Exclude<DatePeriodType, 'QUARTERLY' | 'CURRENT' | 'MONTHLY'>;
	label: string;
}[] = [
	{
		value: 'DAILY',
		label: 'По суткам',
	},
	{
		value: 'HOURLY',
		label: 'По часам',
	},
];

export const gasPeriodOptions: {
	value: Exclude<DatePeriodType, 'QUARTERLY' | 'CURRENT'>;
	label: string;
}[] = [
	{
		value: 'DAILY',
		label: 'По суткам',
	},
	{
		value: 'HOURLY',
		label: 'По часам',
	},
	{
		value: 'MONTHLY',
		label: 'По месяцам',
	},
];

export const warmParamOptions: {
	value: Exclude<DatePeriodType, 'QUARTERLY' | 'CURRENT' | 'HOURLY'>;
	label: string;
}[] = [
	{
		value: 'DAILY',
		label: 'По суткам',
	},

	{
		value: 'MONTHLY',
		label: 'По месяцам',
	},
];

export const periodSelectData: {
	[key in TMeterType]: SelectOption<
		| OptionParamType<WarmParamType | ElectricParamType | WaterParamType>
		| DatePeriodType
	>[];
} = {
	water: waterPeriodOptions,
	electric: defaultPeriodOptions,
	warm: warmParamOptions,
	gas: gasPeriodOptions,
};

export const monitoringOptions = [
	{
		value: 'DAILY',
		label: 'По суткам',
	},
	{
		value: 'HOURLY',
		label: 'По часам',
	},
];
