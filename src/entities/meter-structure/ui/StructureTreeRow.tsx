'use client';

import { Badge, Checkbox, Group, Loader, Text, ThemeIcon, Tooltip } from '@mantine/core';
import {
	IconAd2,
	IconBolt,
	IconBuildings,
	IconCaretDown,
	IconCaretRight,
	IconDroplet,
	IconFlame,
	IconFolder,
	IconGauge,
	IconTemperatureSun,
	IconTransformPoint,
} from '@tabler/icons-react';



import { useParams } from 'next/navigation';



import { memo, useCallback, useMemo, useState } from 'react';
import type { NodeRendererProps } from 'react-arborist';



import { IStructure } from '@/shared';


// Row height for consistent spacing
const ROW_HEIGHT = 36;
const INDENT_WIDTH = 24;
const LINE_COLOR = 'var(--mantine-color-gray-3)';

type StructureTreeRowProps = NodeRendererProps<IStructure> & {
	selectedKey?: string | null;
	searchText?: string;
	checkable?: boolean;
	checkedKeys?: string[];
	onCheck?: (key: string, checked: boolean) => void;
	onLoadChildren?: (nodeId: string) => Promise<void>;
	isLoading?: boolean;
	selectionMode?: 'cascade' | 'individual';
};

// Highlight search text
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
							borderRadius: 2,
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

function RowImpl(props: StructureTreeRowProps) {
	const {
		node,
		style,
		selectedKey,
		searchText = '',
		checkable = false,
		checkedKeys = [],
		onCheck,
		onLoadChildren,
		isLoading = false,
		selectionMode = 'cascade',
	} = props;

	const s = node.data;
	const nodeId = String(s.key);
	const isGroup = s.icon === 'map' || s.icon === 'feeder' || s.icon === 'substation';
	const hasChildren = s.hasChild || (Array.isArray(s.children) && s.children.length > 0);
	const isSelected = selectedKey === nodeId;
	const isChecked = checkedKeys.includes(nodeId);
	const { meterType } = useParams();

	const [isNodeLoading, setIsNodeLoading] = useState(false);

	// Calculate depth and sibling info
	const depth = node.level;
	const isLastChild = node.nextSibling === null;

	// Build ancestor info for tree lines
	const ancestorIsLast: boolean[] = useMemo(() => {
		const result: boolean[] = [];
		let current = node.parent;
		while (current && current.level >= 0) {
			result.unshift(current.nextSibling === null);
			current = current.parent;
		}
		return result;
	}, [node]);

	// Row styles - increased height
	const rowStyle = useMemo(
		() => ({
			...style,
			height: ROW_HEIGHT,
			display: 'flex' as const,
			alignItems: 'center' as const,
			gap: 6,
			borderRadius: 8,
			padding: '0 8px',
			cursor: 'pointer',
			backgroundColor: isSelected
				? 'var(--mantine-color-blue-light)'
				: 'transparent',
			transition: 'background-color 0.15s ease',
			marginLeft: depth * INDENT_WIDTH,
			position: 'relative' as const,
		}),
		[style, isSelected, depth]
	);

	// Load children on toggle
	const handleToggle = useCallback(async () => {
		if (!node.isOpen && hasChildren && onLoadChildren) {
			const childrenLoaded = Array.isArray(s.children) && s.children.length > 0;
			if (!childrenLoaded) {
				setIsNodeLoading(true);
				try {
					await onLoadChildren(nodeId);
				} finally {
					setIsNodeLoading(false);
				}
			}
		}
		node.toggle();
	}, [node, hasChildren, onLoadChildren, nodeId, s.children]);

	// Handle checkbox change
	const handleCheckChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			e.stopPropagation();
			onCheck?.(nodeId, e.target.checked);
		},
		[nodeId, onCheck]
	);

	// Render icon based on icon type from structure
	const renderIcon = () => {
		// All icon types: 'feeder' | 'gas' | 'water' | 'substation' | 'electric' | 'warm' | 'map'
		const iconConfig: Record<string, { icon: React.ReactNode; variant: 'light' | 'gradient'; color?: string; gradient?: { from: string; to: string } }> = {
			map: {
				icon: <IconBuildings size={16} />,
				variant: 'light',
				color: 'blue',
			},
			substation: {
				icon: <IconTransformPoint size={16} />,
				variant: 'light',
				color: 'violet',
			},
			feeder: {
				icon: <IconFolder size={16} />,
				variant: 'light',
				color: 'grape',
			},
			electric: {
				icon: <IconBolt size={16} />,
				variant: 'gradient',
				gradient: { from: '#667eea', to: '#764ba2' },
			},
			water: {
				icon: <IconDroplet size={16} />,
				variant: 'gradient',
				gradient: { from: '#4facfe', to: '#00f2fe' },
			},
			gas: {
				icon: <IconFlame size={16} />,
				variant: 'gradient',
				gradient: { from: '#fa709a', to: '#fee140' },
			},
			warm: {
				icon: <IconTemperatureSun size={16} />,
				variant: 'gradient',
				gradient: { from: '#f093fb', to: '#f5576c' },
			},
		};

		// Use s.icon if available, fallback to meterType param for meters without explicit icon
		const iconType = s.icon || (meterType as string) || 'electric';
		const config = iconConfig[iconType] || iconConfig.electric;

		if (config.variant === 'gradient' && config.gradient) {
			return (
				<ThemeIcon variant="gradient" gradient={config.gradient} size={26} radius="md">
					{config.icon}
				</ThemeIcon>
			);
		}

		return (
			<ThemeIcon variant="light" color={config.color} size={26} radius="md">
				{config.icon}
			</ThemeIcon>
		);
	};

	// Render tree connector lines
	const renderTreeLines = () => {
		if (depth === 0) return null;

		const lines: React.ReactNode[] = [];

		// Vertical lines for ancestors (continuing lines)
		for (let i = 0; i < depth - 1; i++) {
			if (!ancestorIsLast[i]) {
				lines.push(
					<div
						key={`vline-${i}`}
						style={{
							position: 'absolute',
							left: -(depth - i - 1) * INDENT_WIDTH + INDENT_WIDTH / 2,
							top: 0,
							bottom: 0,
							width: 1,
							backgroundColor: LINE_COLOR,
						}}
					/>
				);
			}
		}

		// Horizontal line from parent to this node
		lines.push(
			<div
				key="hline"
				style={{
					position: 'absolute',
					left: -INDENT_WIDTH / 2,
					top: ROW_HEIGHT / 2,
					width: INDENT_WIDTH / 2 - 4,
					height: 1,
					backgroundColor: LINE_COLOR,
				}}
			/>
		);

		// Vertical line from parent down to this node
		lines.push(
			<div
				key="vline-parent"
				style={{
					position: 'absolute',
					left: -INDENT_WIDTH / 2,
					top: 0,
					height: isLastChild ? ROW_HEIGHT / 2 : ROW_HEIGHT,
					width: 1,
					backgroundColor: LINE_COLOR,
				}}
			/>
		);

		return lines;
	};

	// Render caret
	const renderCaret = () => {
		if (isNodeLoading || isLoading) {
			return <Loader size={16} />;
		}

		if (!hasChildren) {
			return <div style={{ width: 20 }} />;
		}

		return (
			<div
				onClick={(e) => {
					e.stopPropagation();
					handleToggle();
				}}
				style={{
					cursor: 'pointer',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					padding: 2,
					width: 20,
					height: 20,
					borderRadius: 4,
					transition: 'background-color 0.15s ease',
				}}
				onMouseEnter={(e) => {
					(e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--mantine-color-gray-2)';
				}}
				onMouseLeave={(e) => {
					(e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent';
				}}
			>
				{node.isOpen ? (
					<IconCaretDown size={16} style={{ color: 'var(--mantine-color-gray-6)' }} />
				) : (
					<IconCaretRight size={16} style={{ color: 'var(--mantine-color-gray-6)' }} />
				)}
			</div>
		);
	};

	const titleStr = typeof s.title === 'string' ? s.title : String(s.key);
	const displayTitle = searchText ? highlightText(titleStr, searchText) : titleStr;

	return (
		<div
			style={rowStyle}
			onClick={(e) => {
				node.handleClick(e);
				if (hasChildren) {
					handleToggle();
				}
			}}
			onMouseEnter={(e) => {
				(e.currentTarget as HTMLDivElement).style.backgroundColor = isSelected
					? 'var(--mantine-color-blue-light)'
					: 'rgba(0, 0, 0, 0.04)';
			}}
			onMouseLeave={(e) => {
				(e.currentTarget as HTMLDivElement).style.backgroundColor = isSelected
					? 'var(--mantine-color-blue-light)'
					: 'transparent';
			}}
		>
			{/* Tree connector lines */}
			{renderTreeLines()}

			{/* Caret */}
			{renderCaret()}

			{/* Checkbox */}
			{checkable && (
				<Checkbox
					size="sm"
					checked={isChecked}
					onChange={handleCheckChange}
					onClick={(e) => e.stopPropagation()}
					styles={{
						input: { cursor: 'pointer' },
					}}
				/>
			)}

			{/* Icon */}
			{renderIcon()}

			{/* Special icons */}
			{s.isFider && (
				<Tooltip label="Фидер" withArrow>
					<IconAd2 size={16} color="var(--mantine-color-orange-6)" />
				</Tooltip>
			)}
			{s.isMain && (
				<Tooltip label="Главный" withArrow>
					<IconGauge size={16} color="var(--mantine-color-green-6)" />
				</Tooltip>
			)}

			{/* Title */}
			<Group gap={6} style={{ flex: 1, minWidth: 0 }} wrap="nowrap">
				<Tooltip label={titleStr} withArrow openDelay={500} disabled={titleStr.length < 30}>
					<Text
						size="sm"
						fw={isGroup ? 600 : 400}
						truncate="end"
						style={{ minWidth: 0, lineHeight: 1.4 }}
					>
						{displayTitle}
					</Text>
				</Tooltip>
			</Group>

			{/* Meter count badge */}
			{isGroup && s.totalMeters > 0 && (
				<Badge
					size="sm"
					variant="light"
					color="gray"
					radius="md"
					style={{ fontWeight: 500 }}
				>
					{s.totalMeters}
				</Badge>
			)}
		</div>
	);
}

function arePropsEqual(prev: StructureTreeRowProps, next: StructureTreeRowProps): boolean {
	return (
		prev.node === next.node &&
		prev.style === next.style &&
		prev.selectedKey === next.selectedKey &&
		prev.searchText === next.searchText &&
		prev.checkable === next.checkable &&
		prev.isLoading === next.isLoading &&
		prev.selectionMode === next.selectionMode &&
		prev.node.isOpen === next.node.isOpen &&
		prev.node.data.key === next.node.data.key &&
		JSON.stringify(prev.checkedKeys) === JSON.stringify(next.checkedKeys)
	);
}

export const StructureTreeRow = memo(RowImpl, arePropsEqual);
