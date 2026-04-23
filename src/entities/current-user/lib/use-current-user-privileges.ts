'use client';

import { useMemo } from 'react';

import { useQuery } from '@tanstack/react-query';

import { getOperatorById } from '@/entities/operator/api/operator-api';

import { getCurrentUser } from '../api/current-user-api';
import { FULL_ACCESS_ROLES } from '../types/current-user-types';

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
			if (p?.code) {
				codes.add(p.code);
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
