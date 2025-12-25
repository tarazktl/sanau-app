import { useParams } from 'next/navigation';

import {
	electricParamOptions,
	gasParamOptions,
	warmParamOptions,
	waterParamOptions,
} from '@/entities/readout/lib';

import { TMeterType } from '@/shared';

export const useParamOptions = () => {
	const { meterType } = useParams() as { meterType: TMeterType };

	if (meterType === 'water') {
		return waterParamOptions;
	}

	if (meterType === 'warm') {
		return warmParamOptions;
	}

	if (meterType === 'gas') {
		return gasParamOptions;
	}

	return electricParamOptions;
};
