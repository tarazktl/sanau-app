'use client';

import { useMemo } from 'react';

import { useQuery } from '@tanstack/react-query';

import { getOperatorById } from '@/entities/operator/api/operator-api';

import { getCurrentUser } from '../api/current-user-api';

export const useCurrentUserPrivileges = () => {
	const {
		data: currentUser,
		isLoading: isCurrentUserLoading,
	} = useQuery({
		queryKey: ['current-user'],
		queryFn: getCurrentUser,
	});

	const {
		data: operator,
		isLoading: isOperatorLoading,
	} = useQuery({
		queryKey: ['current-user-operator', currentUser?.id],
		queryFn: () => getOperatorById(currentUser!.id),
		enabled: !!currentUser?.id,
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
		if (!required || required.length === 0) return true;
		return required.some((code) => privilegeCodes.has(code));
	};

	return {
		currentUser,
		operator,
		privilegeCodes,
		hasAnyPrivilege,
		isLoading: isCurrentUserLoading || isOperatorLoading,
	};
};
