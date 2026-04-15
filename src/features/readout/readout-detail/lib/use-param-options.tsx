import { useParams } from 'next/navigation';

import {
	electricParamOptions,
	gasParamOptions,
	primaryElectricParamOptions,
	warmParamOptions,
	waterParamOptions,
} from '@/entities/readout/lib';

import { TMeterType } from '@/shared';

export const useParamOptions = (hasPrimaryEnergy?: boolean) => {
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

	if (hasPrimaryEnergy) {
		return [...electricParamOptions, ...primaryElectricParamOptions];
	}

	return electricParamOptions;
};
