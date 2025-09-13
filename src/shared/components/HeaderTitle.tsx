'use client';

import { ActionIcon, Burger, Group, Title } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconChevronLeft } from '@tabler/icons-react';

import Link from 'next/link';

import { TReactFC } from '../types';
import { useBurgerStore } from '../utils/burger-store';

interface HeaderTitleProps {
	title: string;
	href?: string;
}

export const HeaderTitle: TReactFC<HeaderTitleProps> = ({ title, href }) => {
	const isMobile = useMediaQuery('(max-width: 992px)');
	const { opened, toggle } = useBurgerStore();
	return (
		<Group gap="xs" wrap="nowrap">
			{isMobile && (
				<Burger opened={opened} onClick={toggle} hiddenFrom="md" size="sm" />
			)}
			{href && (
				<ActionIcon
					component={Link}
					href={href}
					variant="transparent"
					size="sm"
				>
					<IconChevronLeft size={16} />
				</ActionIcon>
			)}

			<Title order={isMobile ? 3 : 2} lineClamp={1} title={title}>
				{title}
			</Title>
		</Group>
	);
};
