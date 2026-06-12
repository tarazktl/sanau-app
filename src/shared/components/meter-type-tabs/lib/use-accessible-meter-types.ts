'use client';

import { useQuery } from '@tanstack/react-query';

import { useMemo } from 'react';

import { getCurrentUser } from '@/entities/current-user/api/current-user-api';
import { FULL_ACCESS_ROLES } from '@/entities/current-user/types/current-user-types';
import { getServiceStatus } from '@/entities/service/api/service-api';

import { IPrivileges, TMeterType } from '@/shared';

import {
	PrivilegeContext,
	getPrivilegeContext,
	meterTypeTabOptions,
} from './meter-type-tab-options';

export interface AccessibleMeterTypeTab {
	id: number | string;
	type: TMeterType;
}

const hasPrivilege = (codes: string[], profilePrivileges: IPrivileges[]) =>
	profilePrivileges.some((p) => codes.includes(p.code || ''));

export const useAccessibleMeterTypes = (path: string) => {
	const { data: serviceData, isLoading: isServiceLoading } = useQuery({
		queryKey: ['service-status'],
		queryFn: getServiceStatus,
	});

	const { data: profileData, isLoading: isProfileLoading } = useQuery({
		queryKey: ['current-user'],
		queryFn: getCurrentUser,
	});

	const privilegeContext: PrivilegeContext = getPrivilegeContext(path);

	const isFullAccess = Boolean(
		profileData?.role && FULL_ACCESS_ROLES.includes(profileData.role)
	);

	const tabs = useMemo<AccessibleMeterTypeTab[]>(() => {
		const active = (serviceData ?? []).filter((item) => item.active === true);
		return active
			.filter((item) => {
				if (item.type === 'mobile') return false;
				if (isFullAccess) return true;
				return hasPrivilege(
					meterTypeTabOptions[item.type].privileges[privilegeContext],
					profileData?.privileges || []
				);
			})
			.map((item) => ({ id: item.id, type: item.type as TMeterType }));
	}, [serviceData, isFullAccess, privilegeContext, profileData?.privileges]);

	return {
		tabs,
		isLoading: isServiceLoading || isProfileLoading,
	};
};
