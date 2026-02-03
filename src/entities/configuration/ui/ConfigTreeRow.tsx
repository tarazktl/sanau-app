'use client';

import { Box, Group, Menu, Text } from '@mantine/core';
import { IconDotsVertical, IconFolder, IconPlus, IconPointFilled, IconTrash } from '@tabler/icons-react';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { NodeRendererProps } from 'react-arborist';

import { OptionsMenuButton } from '@/shared';
import type { IConfigType } from '../types/configuration-type';
import { Caret } from './IconCaret';

// Статические стили — не пересоздаются
const dragHandleStyle: React.CSSProperties = {
	cursor: 'grab',
	userSelect: 'none',
	padding: '0 2px',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
};

const leafIconStyle: React.CSSProperties = {
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
};

// Стиль для текста — CSS truncate вместо JS width
const textContainerStyle: React.CSSProperties = {
	flexGrow: 1,
	minWidth: 0, // важно для truncate в flex
};

const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

type RowProps = NodeRendererProps<IConfigType> & {
	selectedKey?: string | null;
	onAddGroup: (parentKey: string | null) => void;
	onEditGroup: (name: string | null, key: string, icon: string | null) => void;
	onDeleteNode: (key: string, parentKey: string | null) => void;
	isMatch?: boolean;
};

// Время задержки перед показом подсветки drop (ms)
const DROP_HIGHLIGHT_DELAY = 80;

function RowImpl(props: RowProps) {
	const { node, style, dragHandle, selectedKey, onAddGroup, onDeleteNode, onEditGroup, isMatch = false } = props;
	const s = node.data;
	const nodeKey = s.key;
	const isGroup = s.isGroup;
	const hasChildren = Array.isArray(s.children) && s.children.length > 0;
	const isSelected = selectedKey === nodeKey;

	// Debounced willReceiveDrop — подсветка только после задержки
	const [showDropHighlight, setShowDropHighlight] = useState(false);
	const dropTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		if (dropTimerRef.current) {
			clearTimeout(dropTimerRef.current);
			dropTimerRef.current = null;
		}

		if (node.willReceiveDrop) {
			// Показываем подсветку только после задержки
			dropTimerRef.current = setTimeout(() => {
				setShowDropHighlight(true);
			}, DROP_HIGHLIGHT_DELAY);
		} else {
			// Убираем сразу
			setShowDropHighlight(false);
		}

		return () => {
			if (dropTimerRef.current) {
				clearTimeout(dropTimerRef.current);
			}
		};
	}, [node.willReceiveDrop]);

	// Мемоизированные стили
	const rowStyle = useMemo(
		() => ({
			...style,
			display: 'flex' as const,
			alignItems: 'center' as const,
			gap: 2,
			borderRadius: 8,
			backgroundColor: showDropHighlight
				? 'rgba(33,150,243,0.08)'
				: isSelected
					? 'var(--mantine-color-gray-0)'
					: isMatch
						? 'rgba(255, 230, 150, 0.35)'
						: 'transparent',
		}),
		[style, showDropHighlight, isSelected, isMatch]
	);

	// Авто-раскрытие при drag-hover
	useEffect(() => {
		if (!node.isInternal || node.isOpen || !node.willReceiveDrop || !hasChildren) return;
		const t = setTimeout(() => node.open(), 500);
		return () => clearTimeout(t);
	}, [node, hasChildren]);

	const parentId = (node.parent?.id as string | undefined) ?? null;

	return (
		<div style={rowStyle} onClick={(e) => node.handleClick(e)}>
			<span ref={dragHandle} style={dragHandleStyle} onMouseDown={stopPropagation} aria-label="Drag" title="Перетащить">
				⋮⋮
			</span>

			{node.isInternal && isGroup && (
				<Caret open={node.isOpen} hasChildren={hasChildren} onToggle={() => node.toggle()} />
			)}

			<Group wrap="nowrap" gap={4} style={textContainerStyle} py={3}>
				{!isGroup && (
					<Box w={18} style={leafIconStyle}>
						<IconPointFilled size={14} />
					</Box>
				)}
				<Text size="sm" truncate="end" style={{ minWidth: 0 }}>
					{s.title}
				</Text>
			</Group>

			<Group gap={0} wrap="nowrap" onClick={stopPropagation} onMouseDown={stopPropagation}>
				{isGroup && (
					<OptionsMenuButton
						trigger="click"
						buttonSize="sm"
						icon={<IconPlus size={14} />}
						menuItems={
							<Menu.Item leftSection={<IconFolder size={16} />} onClick={() => onAddGroup(nodeKey)}>
								Добавить подгруппу
							</Menu.Item>
						}
					/>
				)}
				<OptionsMenuButton
					trigger="click"
					buttonSize="sm"
					icon={<IconDotsVertical size={14} />}
					menuItems={
						<>
							<Menu.Item onClick={() => onEditGroup(s.title, nodeKey, s.icon ?? null)}>
								Редактировать
							</Menu.Item>
							<Menu.Item
								color="red"
								leftSection={<IconTrash size={16} />}
								onClick={() => onDeleteNode(nodeKey, parentId)}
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

// Кастомная функция сравнения — ключевая оптимизация
function arePropsEqual(prev: RowProps, next: RowProps): boolean {
	return (
		prev.node === next.node &&
		prev.style === next.style &&
		prev.selectedKey === next.selectedKey &&
		prev.isMatch === next.isMatch &&
		prev.node.isOpen === next.node.isOpen &&
		prev.node.willReceiveDrop === next.node.willReceiveDrop && // нужно для useEffect
		prev.node.data.key === next.node.data.key &&
		prev.node.data.title === next.node.data.title &&
		// Callbacks сравниваем по ссылке — должны быть стабильными
		prev.onAddGroup === next.onAddGroup &&
		prev.onEditGroup === next.onEditGroup &&
		prev.onDeleteNode === next.onDeleteNode
	);
}

export const ConfigTreeRow = memo(RowImpl, arePropsEqual);
