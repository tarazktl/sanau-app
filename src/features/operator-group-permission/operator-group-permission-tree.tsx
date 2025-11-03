import { ScrollAreaAutosize } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';

import { useEffect } from 'react';

import { useTreeStore } from '@/entities/meter-structure/lib/use-tree-rc-store';
import { RCStructureTree } from '@/entities/meter-structure/structure-tree';
import { getAccessibleGroups } from '@/entities/operator/api/operator-api';

import { TReactFC } from '@/shared';

export const OperatorGroupPermissionTree: TReactFC<{ login: string }> = ({
	login,
}) => {
	const { setCheckedKeys, checkedKeys } = useTreeStore();
	const { height, width } = useViewportSize();
	const { data: groups } = useQuery({
		queryKey: ['groups'],
		queryFn: () => getAccessibleGroups(login),
		enabled: !!login && login.length > 0,
	});

	useEffect(() => {
		if (groups) {
			setCheckedKeys(groups);
		}
	}, [groups]);

	return (
		<>
			<RCStructureTree
				key={'operator-group-permission-tree'}
				isEditable={false}
				checkable={true}
				height={height - 200}
			/>
		</>
	);
};
