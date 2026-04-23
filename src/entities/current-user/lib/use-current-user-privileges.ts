'use client';

import { useMemo } from 'react';

import { useQuery } from '@tanstack/react-query';

import { getOperatorById } from '@/entities/operator/api/operator-api';

import { getCurrentUser } from '../api/current-user-api';
import { FULL_ACCESS_ROLES } from '../types/current-user-types';

const LEGACY_PRIVILEGE_EXPANSIONS: Record<string, string[]> = {
	READ_INDICATIONS: [
		'READ_INDICATIONS_ELECTRIC',
		'READ_INDICATIONS_WATER',
		'READ_INDICATIONS_GAS',
		'READ_INDICATIONS_WARM',
	],
	MONITOR_INDICATIONS: [
		'MONITOR_INDICATIONS_ELECTRIC',
		'MONITOR_INDICATIONS_WATER',
		'MONITOR_INDICATIONS_GAS',
		'MONITOR_INDICATIONS_WARM',
	],
	REPORTS: [
		'REPORTS_ELECTRIC',
		'REPORTS_WATER',
		'REPORTS_GAS',
		'REPORTS_WARM',
	],
	MANAGE_GROUPS: [
		'MANAGE_GROUPS_ELECTRIC',
		'MANAGE_GROUPS_WATER',
		'MANAGE_GROUPS_GAS',
		'MANAGE_GROUPS_WARM',
	],
	WATER_PU: ['MANAGE_WATER_METERS'],
	GAS_PU: ['MANAGE_GAS_METERS'],
	MANAGE_USERS: ['MANAGE_USERS', 'MANAGE_CLIENTS', 'MANAGE_ACCESS_TEMPLATES'],
	ERROR_LOG: ['ERROR_LOG', 'DEVICE_LOG', 'RELAY_LOG'],
	TECH_SUPPORT: ['TECH_SUPPORT', 'CHAT_BOT'],
};

export const useCurrentUserPrivileges = () => {
	const { data: currentUser, isLoading: isCurrentUserLoading } = useQuery({
		queryKey: ['current-user'],
		queryFn: getCurrentUser,
	});

	const hasFullAccess = !!(
		currentUser?.role && FULL_ACCESS_ROLES.includes(currentUser.role)
	);

	const { data: operator, isLoading: isOperatorLoading } = useQuery({
		queryKey: ['current-user-operator', currentUser?.id],
		queryFn: () => getOperatorById(currentUser!.id),
		enabled: !!currentUser?.id && !hasFullAccess,
	});

	const privilegeCodes = useMemo(() => {
		const codes = new Set<string>();
		operator?.privileges?.forEach((p) => {
			if (!p?.code) return;
			codes.add(p.code);
			const legacyExpansion = LEGACY_PRIVILEGE_EXPANSIONS[p.code];
			if (legacyExpansion) {
				legacyExpansion.forEach((code) => codes.add(code));
			}
		});
		return codes;
	}, [operator?.privileges]);

	const hasAnyPrivilege = (required?: string[]) => {
		if (hasFullAccess) return true;
		if (!required || required.length === 0) return true;
		return required.some((code) => privilegeCodes.has(code));
	};

	return {
		currentUser,
		operator,
		hasFullAccess,
		privilegeCodes,
		hasAnyPrivilege,
		isLoading:
			isCurrentUserLoading || (!hasFullAccess && isOperatorLoading),
	};
};
