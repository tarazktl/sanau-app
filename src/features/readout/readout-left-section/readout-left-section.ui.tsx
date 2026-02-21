import { Paper } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';

import { useState } from 'react';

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
	const { height } = useViewportSize();
	const [treeContainerEl, setTreeContainerEl] = useState<HTMLDivElement | null>(
		null
	);

	const origin = typeof window !== 'undefined' ? window.location.origin : '';
	const isOjtServer = origin === 'http://192.168.1.225:30011';

	return (
		<Paper p="xs" h={'100%'}>
			<StructureTreeStatusFilterBar />

			<StructureTreeSearchBar />

			{/* dndRootElement ограничивает react-dnd дерева этим div'ом — иначе перетаскивание колонок в таблице справа не работает. */}
			<div
				ref={setTreeContainerEl}
				style={{
					position: 'relative',
					overflow: 'hidden',
					contain: 'layout paint',
					minHeight: 0,
				}}
			>
				<RCStructureTree
					key={`readout-left-section-structure-tree-${treeContainerEl ? 'ready' : 'init'}`}
					withMeters={isOjtServer ? true : false}
					isEditable={isEditable}
					height={height - 270}
					dndRootElement={treeContainerEl}
				/>
			</div>
		</Paper>
	);
};
