'use client';

import { Button, Grid, Paper } from '@mantine/core';
import { IconSettingsAutomation } from '@tabler/icons-react';

import { ConfigList } from '@/features/config-list/config-list';
import { openAppModal } from '@/features/modal/open-app-modal';
import { ReadoutRightSection } from '@/features/readout/readout-right-section/readout-right-section';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import { RenderTreeEdit } from '@/entities/configuration/render-tree';
import { RenderArboristTreeEdit } from '@/entities/configuration/render-tree-edit';

import {
	HeaderTitle,
	ICON_SIZE,
	MeterTypeTabs,
	TReactFC,
	useMeterTypeAccessGuard,
} from '@/shared';

export const ConfigPanel: TReactFC = () => {
	useMeterTypeAccessGuard({ path: 'configuration' });

	const openAppSettingsModal = () => {
		openAppModal('modal-id-config-settings', {
			title: 'Настройки группы',
			innerProps: {
				formProps: {},
			},
		});
	};

	return (
		<>
			<AdminLayoutHeaderPortal>
				<HeaderTitle title="Управление группами" />
			</AdminLayoutHeaderPortal>
			<MeterTypeTabs path="configuration" />
			<Grid columns={13}>
				<Grid.Col span={4}>
					<Paper p="xs">
						{/* <RenderTreeEdit
              isEditable={false}
              key="config-panel-tree-not-editable"
            /> */}
						<RenderArboristTreeEdit
							isEditable={true}
							key="config-panel-tree-not-editable"
						/>
						{/* <Button
							fullWidth
							onClick={openAppSettingsModal}
							leftSection={<IconSettingsAutomation size={ICON_SIZE} />}
							variant="light"
						>
							Настройки группы
						</Button> */}
					</Paper>
				</Grid.Col>
				<Grid.Col span={9}>
					<Paper p="xs">
						<ConfigList />
					</Paper>
				</Grid.Col>
			</Grid>
		</>
	);
};
