'use client';

import { Button, Space } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

import { CreateFolderModal } from '@/widgets/modals/create-folder-modal/create-folder-modal';

import { openAppModal } from '@/features/modal/open-app-modal';

import { RenderFolderTreeEdit } from '@/entities/meter-management/render-tree';
import { ConcentratorInfoDrawer } from '@/entities/meter-management/ui/concentrator-info-drawer';
import { StructureTreeSearchBar } from '@/entities/meter-structure/ui/structure-tree-search-bar.ui';

import { TReactFC } from '@/shared';

import { ConfigurateStructureTreeSearchBar } from './ui/ConfigurateStructureTreeSearchBar';
import { CreateFolderButton } from './ui/create-folder-button';
import { DeviceSelect } from './ui/device-list';

export const MeterManagementLeftSection: TReactFC = () => {
	return (
		<>
			<DeviceSelect />
			<Space h={10} />
			<ConfigurateStructureTreeSearchBar />
			<ConcentratorInfoDrawer />
			<RenderFolderTreeEdit />
			<CreateFolderButton variant="default" />
		</>
	);
};
