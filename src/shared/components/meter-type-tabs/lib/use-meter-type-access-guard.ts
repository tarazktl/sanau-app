'use client';

import { useParams, useRouter } from 'next/navigation';

import { useEffect } from 'react';

import { useAccessibleMeterTypes } from './use-accessible-meter-types';

export interface UseMeterTypeAccessGuardOptions {
	path: string;
	finalPath?: string;
}

const buildTabUrl = (
	target: string,
	{ path, finalPath }: UseMeterTypeAccessGuardOptions
) =>
	finalPath
		? `/${finalPath.replace('meterType', target)}`
		: `/${path}/${target}`;

export const useMeterTypeAccessGuard = ({
	path,
	finalPath,
}: UseMeterTypeAccessGuardOptions) => {
	const router = useRouter();
	const { meterType } = useParams();
	const { tabs, isLoading } = useAccessibleMeterTypes(path);

	useEffect(() => {
		if (isLoading || tabs.length === 0) return;
		const currentType = typeof meterType === 'string' ? meterType : '';
		if (tabs.some((t) => t.type === currentType)) return;
		router.replace(buildTabUrl(tabs[0].type, { path, finalPath }));
	}, [isLoading, tabs, meterType, path, finalPath, router]);
};
