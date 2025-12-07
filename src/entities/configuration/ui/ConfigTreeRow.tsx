// entities/configuration/ui/ConfigTreeRow.tsx
'use client';

import { Box, Group, Menu, Text } from '@mantine/core';
import {
	IconDotsVertical,
	IconFolder,
	IconFolderOpen,
	IconPlus,
	IconPointFilled,
	IconTrash,
} from '@tabler/icons-react';

import { memo, useEffect } from 'react';
import type { NodeRendererProps } from 'react-arborist';

import { OptionsMenuButton } from '@/shared';

import type { IConfigType } from '../types/configuration-type';

import { Caret } from './IconCaret';

// entities/configuration/ui/ConfigTreeRow.tsx

// entities/configuration/ui/ConfigTreeRow.tsx

// entities/configuration/ui/ConfigTreeRow.tsx

// entities/configuration/ui/ConfigTreeRow.tsx

// entities/configuration/ui/ConfigTreeRow.tsx

// entities/configuration/ui/ConfigTreeRow.tsx

// entities/configuration/ui/ConfigTreeRow.tsx

// ты уже его показал — используй тот же

type RowProps = NodeRendererProps<IConfigType> & {
	width: number;
	selectedKey?: string | null;
	onAddGroup: (parentKey: string | null) => void;
	onEditGroup: (name: string | null, key: string, icon: string | null) => void;
	onDeleteNode: (key: string, parentKey: string | null) => void;

	__searchMatchSet?: Set<string>; // ⬅️ добавили
};

function RowImpl(props: RowProps) {
	const {
		node,
		style,
		dragHandle,
		width,
		selectedKey,
		onAddGroup,
		onDeleteNode,
		onEditGroup,
		__searchMatchSet,
	} = props;
	const s = node.data;

	const hasChildren = Array.isArray(s.children) && s.children.length > 0;
	const isMatch = __searchMatchSet?.has(s.key) ?? false;

	// авто-раскрытие при drag-hover (удобно)
	useEffect(() => {
		if (!node.isInternal || node.isOpen || !node.willReceiveDrop) return;
		const t = setTimeout(() => node.open(), 400);
		return () => clearTimeout(t);
	}, [node.isInternal, node.isOpen, node.willReceiveDrop]);

	return (
		<div
			style={{
				...style,
				display: 'flex',
				alignItems: 'center',
				gap: 2,
				borderRadius: 8,
				backgroundColor: node.willReceiveDrop
					? 'rgba(33,150,243,0.08)'
					: selectedKey === s.key
						? 'var(--mantine-color-gray-0)'
						: isMatch
							? 'rgba(255, 230, 150, 0.35)' // лёглая подсветка результата
							: 'transparent',
			}}
			onClick={(e) => {
				node.handleClick(e); // toggle/select по-умолчанию
			}}
		>
			{/* drag handle */}
			<span
				ref={dragHandle}
				style={{
					cursor: 'grab',
					userSelect: 'none',
					padding: '0 2px',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
				onMouseDown={(e) => e.stopPropagation()}
				aria-label="Drag"
				title="Перетащить"
			>
				{/* своя иконка-«ручка» можешь поставить IconGripVertical */}
				⋮⋮
			</span>

			{node.isInternal && s.isGroup && (
				<Caret
					open={node.isOpen}
					hasChildren={hasChildren}
					onToggle={() => node.toggle()}
				/>
			)}

			<Group wrap="nowrap" gap={4} style={{ flexGrow: 1 }} py={3}>
				{/* маркер для листьев (как у тебя в rc-tree) */}
				{!s.isGroup && (
					<Box
						w={18}
						style={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						<IconPointFilled size={14} />
					</Box>
				)}
				<Text size="sm" maw={width - 160} truncate="end">
					{s.title}
				</Text>
			</Group>

			{/* actions */}
			<Group
				gap={0}
				wrap="nowrap"
				onClick={(e) => e.stopPropagation()}
				onMouseDown={(e) => e.stopPropagation()}
			>
				{s.isGroup && (
					<OptionsMenuButton
						trigger="click"
						buttonSize="sm"
						icon={<IconPlus size={14} />}
						menuItems={
							<>
								<Menu.Item
									leftSection={<IconFolder size={16} />}
									onClick={() => onAddGroup(s.key)}
								>
									Добавить подгруппу
								</Menu.Item>
								{/* тут при желании пункты для дочерних "счётчиков" и т.п. */}
							</>
						}
					/>
				)}
				<OptionsMenuButton
					trigger="click"
					buttonSize="sm"
					icon={<IconDotsVertical size={14} />}
					menuItems={
						<>
							<Menu.Item
								onClick={() => onEditGroup(s.title, s.key, s.icon ?? null)}
							>
								Редактировать
							</Menu.Item>
							<Menu.Item
								color="red"
								leftSection={<IconTrash size={16} />}
								onClick={() =>
									onDeleteNode(
										s.key,
										(node.parent?.id as string | undefined) ?? null // ← parentId тут
									)
								}
							>
								Удалить
							</Menu.Item>
						</>
					}
				/>
			</Group>
		</div>
	);
}

export const ConfigTreeRow = memo(RowImpl);
