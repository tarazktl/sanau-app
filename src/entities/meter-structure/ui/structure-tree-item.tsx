import { Group } from '@mantine/core';
import { useHover } from '@mantine/hooks';
import { IconAd2, IconBolt, IconGauge } from '@tabler/icons-react';

import React from 'react';

import { IStructure } from '@/shared';

const highlightText = (text: string, search: string): React.ReactNode => {
	if (!search) return text;
	// Экранируем спецсимволы, чтобы использовать в RegExp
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

export const StructureTreeItem = ({
	node,
	search,
}: {
	node: IStructure;
	search: string;
}): React.ReactNode => {
	const titleStr = node.title?.toString() || '';
	const highlightedTitle = highlightText(titleStr, search);

	const { ref, hovered } = useHover();

	return (
		<div
			ref={ref}
			style={{
				display: 'flex',
				justifyContent: 'space-between',
				//  padding: "4px 8px",
				alignItems: 'center',
				paddingLeft: '5px',
				cursor: hovered ? 'pointer' : 'default',
				backgroundColor: hovered
					? 'var(--mantine-color-blue-light)'
					: 'transparent',
				borderBottom: '1px solid var(--mantine-color-gray-1)',
			}}
		>
			<Group gap="xs">
				{node.isFider && <IconAd2 size={16} />}
				{node.isMain && <IconGauge size={16} />}
				<div
					style={{
						maxWidth: '200px',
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
			{node.hasChild && (
				<div
					style={{
						minWidth: '58px',
						maxWidth: '58px',
						//padding: "2px",
						backgroundColor: '#f0f0f0',
						borderRadius: '4px',
						textAlign: 'center',
					}}
				>
					<p style={{ margin: 0, fontSize: '12px' }}>{node.totalMeters}</p>
				</div>
			)}
		</div>
	);
};
