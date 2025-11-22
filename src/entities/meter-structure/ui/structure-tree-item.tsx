import { Group } from '@mantine/core';
import { IconAd2, IconBolt, IconGauge } from '@tabler/icons-react';

import React from 'react';

import { IStructure } from '@/shared';

const highlightText = (text: string, search: string): React.ReactNode => {
	if (!search) return text;
	const escapedSearch = search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
	const regex = new RegExp(`(${escapedSearch})`, 'gi');
	const parts = text.split(regex);

	return (
		<>
			{parts.map((part, index) =>
				part.toLowerCase() === search.toLowerCase() ? (
					<span
						key={index}
						style={{
							color: 'var(--mantine-color-blue-8)',
							backgroundColor: 'var(--mantine-color-blue-light)',
							padding: '0 2px',
						}}
					>
						{part}
					</span>
				) : (
					<span key={index}>{part}</span>
				)
			)}
		</>
	);
};

type Props = {
	node: IStructure;
	search: string;
};

export const StructureTreeItem: React.FC<Props> = ({ node, search }) => {
	const titleStr = node.title?.toString() || '';
	const highlightedTitle = highlightText(titleStr, search);

	return (
		<Group
			justify="space-between"
			gap="xs"
			wrap="nowrap"
			style={{ width: '100%' }}
		>
			{/* левая часть: иконки + название */}
			<Group gap={6} wrap="nowrap" style={{ minWidth: 0 }}>
				{node.isFider && <IconAd2 size={16} />}
				{node.isMain && <IconGauge size={16} />}
				{/* если нужны другие иконки типа "молния" — тут же добавляешь */}
				{/* {node.meterType === 'electric' && <IconBolt size={16} />} */}

				<div
					style={{
						minWidth: 0,
						maxWidth: 260,
						overflow: 'hidden',
						textOverflow: 'ellipsis',
						whiteSpace: 'nowrap',
						fontWeight: 500,
					}}
					title={titleStr}
				>
					{search ? highlightedTitle : titleStr}
				</div>
			</Group>

			{/* правая часть: бейдж с количеством */}
			{node.hasChild && (
				<div
					style={{
						minWidth: 56,
						maxWidth: 56,
						padding: '2px 8px',
						backgroundColor: 'var(--mantine-color-gray-1)',
						borderRadius: 6,
						textAlign: 'center',
					}}
				>
					<p style={{ margin: 0, fontSize: 12, fontWeight: 500 }}>
						{node.totalMeters}
					</p>
				</div>
			)}
		</Group>
	);
};
