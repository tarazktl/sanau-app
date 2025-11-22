// src/entities/report/ui/selected-structures-summary.tsx
'use client';

import {
	ActionIcon,
	Anchor,
	Badge,
	Group,
	Popover,
	ScrollArea,
	Stack,
	Text,
} from '@mantine/core';
import { IconListDetails } from '@tabler/icons-react';

import { useMemo, useState } from 'react';

import { useTreeStore } from '@/entities/meter-structure/lib/use-tree-rc-store';

// src/entities/report/ui/selected-structures-summary.tsx

// src/entities/report/ui/selected-structures-summary.tsx

// src/entities/report/ui/selected-structures-summary.tsx

// src/entities/report/ui/selected-structures-summary.tsx

// src/entities/report/ui/selected-structures-summary.tsx

// src/entities/report/ui/selected-structures-summary.tsx

export const SelectedStructuresSummary = () => {
	const { checkedNodes } = useTreeStore();
	const [opened, setOpened] = useState(false);

	const total = checkedNodes.length;

	const { preview, restCount } = useMemo(() => {
		const maxPreview = 3;
		const preview = checkedNodes.slice(0, maxPreview);
		const restCount = Math.max(total - maxPreview, 0);
		return { preview, restCount };
	}, [checkedNodes, total]);

	if (!total) return null;

	return (
		<Group justify="space-between" mt="xs" mb="xs" gap="xs">
			<Group gap="xs" wrap="wrap">
				<Text size="sm" fw={500}>
					Выбраны структуры:
				</Text>

				{/* Превью из нескольких имён */}
				{preview.map((node) => (
					<Badge key={node.id} size="sm" variant="light">
						{node.name}
					</Badge>
				))}

				{restCount > 0 && (
					<Popover
						opened={opened}
						onChange={setOpened}
						width={320}
						position="bottom-end"
						withArrow
						shadow="md"
					>
						<Popover.Target>
							<Anchor
								size="sm"
								td="underline"
								c="blue"
								fw={600}
								onClick={() => setOpened((o) => !o)}
							>
								и ещё {restCount}
							</Anchor>
						</Popover.Target>

						<Popover.Dropdown>
							<Stack gap="xs">
								<Group justify="space-between">
									<Text size="sm" fw={500}>
										Выбрано {total} структур
									</Text>
								</Group>

								<ScrollArea.Autosize mah={260} type="auto" offsetScrollbars>
									<Stack gap={4}>
										{checkedNodes.map((node, index) => (
											<Group
												key={node.id}
												gap="xs"
												wrap="nowrap"
												style={{ minWidth: 0 }}
											>
												<Text size="xs" c="dimmed" w={26}>
													{index + 1}.
												</Text>
												<Text size="xs" lineClamp={1} style={{ flex: 1 }}>
													{node.name}
												</Text>
											</Group>
										))}
									</Stack>
								</ScrollArea.Autosize>
							</Stack>
						</Popover.Dropdown>
					</Popover>
				)}
			</Group>

			{/* Поповер со всем списком */}
		</Group>
	);
};
