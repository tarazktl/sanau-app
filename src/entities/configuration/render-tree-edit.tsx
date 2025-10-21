// features/config-structure/render-tree-edit.tsx
'use client';

import { TReactFC } from '@/shared';

import { useOpenConfigModals } from './lib/use-open-config-modals';
import { ConfigStructureTreeArborist } from './ui/config-structure-arborist';

// features/config-structure/render-tree-edit.tsx

interface IConfigStructureTreeProps {
	isEditable?: boolean;
}

export const RenderArboristTreeEdit: TReactFC<IConfigStructureTreeProps> = ({
	isEditable = false,
}) => {
	const { openCreateModal, openEditModal } = useOpenConfigModals();

	return (
		<ConfigStructureTreeArborist
			isEditable={isEditable}
			openCreateModal={openCreateModal}
			openEditModal={openEditModal}
			width={720}
		/>
	);
};
