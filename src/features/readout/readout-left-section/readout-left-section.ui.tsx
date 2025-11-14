import { Paper, ScrollAreaAutosize } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';

import { RCStructureTree } from '@/entities/meter-structure/structure-tree';
import { StructureTreeSearchBar } from '@/entities/meter-structure/ui/structure-tree-search-bar.ui';
import { StructureTreeStatusFilterBar } from '@/entities/meter-structure/ui/structure-tree-status-filter-bar.ui';

import { TReactFC } from '@/shared';

interface IReadoutLeftSectionProps {
	isEditable?: boolean;
}

export const ReadoutLeftSection: TReactFC<IReadoutLeftSectionProps> = ({
	isEditable = false,
}) => {
	const { height, width } = useViewportSize();

	const origin = typeof window !== 'undefined' ? window.location.origin : '';
	//http://192.168.1.225:3001
	const isOjtServer = origin === 'http://192.168.1.225:30011';

	return (
		<Paper p="xs" h={'100%'}>
			<StructureTreeStatusFilterBar />

			<StructureTreeSearchBar />

			{/* <ScrollAreaAutosize
				h={'calc(100vh - 320px)'}
				scrollbarSize={10}
				scrollHideDelay={0}
			> */}
			<RCStructureTree
				key={'readout-left-section-structure-tree'}
				withMeters={isOjtServer ? true : false}
				isEditable={isEditable}
				height={height - 270}
			/>
			{/* </ScrollAreaAutosize> */}
		</Paper>
	);
};
