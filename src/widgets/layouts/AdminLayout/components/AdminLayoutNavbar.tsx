'use client';

import classes from './AdminLayoutNavbar.module.css';

import {
	ActionIcon,
	AppShellNavbar,
	AppShellSection,
	AspectRatio,
	Box,
	Divider,
	Group,
	NavLink,
	ScrollAreaAutosize,
	Stack,
	Text,
	ThemeIcon,
	Title,
} from '@mantine/core';
import { useClickOutside, useMediaQuery } from '@mantine/hooks';
import { IconX } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';

import Image from 'next/image';
import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';

import { useState } from 'react';

import { getStructureList } from '@/entities/configuration/api/configuration-api';

import { IconHome, TMeterType, TReactFC } from '@/shared';
import { useBurgerStore } from '@/shared/utils/burger-store';

import {
	ADMIN_NAV_LINKS,
	ADMIN_NAV_MOBILE_LINKS,
	TAdminNavLink,
} from '../constants';
import { isLinkActive } from '../utils';

import { NavbarActions } from './NavbarActions';

export const AdminLayoutNavbar: TReactFC = () => {
	const pathname = usePathname();
	const { opened, toggle } = useBurgerStore();
	const isMobile = useMediaQuery('(max-width: 48em)');
	const { meterType } = useParams();
	// const { data, isLoading } = useQuery({
	// 	queryKey: ['configStructure-edit', 'electric'],
	// 	queryFn: () =>
	// 		getStructureList(meterType ? (meterType as TMeterType) : 'electric'),
	// 	//enabled: !!meterType,
	// });

	return (
		<AppShellNavbar p="xs" bg="#E9EEF3" zIndex={100} pt="xs" withBorder={false}>
			<AppShellSection
				px="md"
				pt="lg"
				pr="xl"
				style={{
					backgroundColor: '#fff',
					borderTopLeftRadius: 'var(--mantine-radius-md)',
					borderTopRightRadius: 'var(--mantine-radius-md)',
				}}
			>
				<Group gap="xs" justify="space-between">
					<Image
						src="/images/main-logo.png"
						alt="logo"
						width={120}
						height={28}
					/>
					{/* <Stack align="flex-end" gap={0}>
            <Title order={3} style={{ color: "black" }}>
              SANAU
            </Title>
            <Text lh={0.5} fz={11} c="dimmed">
              SaaS
            </Text>
          </Stack> */}
					{isMobile && (
						<ActionIcon onClick={toggle} variant="light">
							<IconX />
						</ActionIcon>
					)}
				</Group>
				<Divider mt="lg" color="#E5F1FF" />
			</AppShellSection>

			<AppShellSection
				grow
				px="xs"
				style={{
					backgroundColor: '#fff',
				}}
			>
				<ScrollAreaAutosize
					h={'calc(100vh - 200px)'}
					scrollHideDelay={0}
					type="never"
				>
					<Stack align="center" pt={16} gap="xs">
						{isMobile
							? ADMIN_NAV_MOBILE_LINKS.map((link, index) => (
									<NavLinkComponent
										key={`${link.href}-${index}`}
										link={link}
										pathname={pathname}
									/>
								))
							: ADMIN_NAV_LINKS.map((link, index) => (
									<NavLinkComponent
										key={`${link.href}-${index}`}
										link={link}
										pathname={pathname}
									/>
								))}
					</Stack>
				</ScrollAreaAutosize>
			</AppShellSection>

			<AppShellSection
				px="md"
				style={{
					backgroundColor: '#fff',
					borderBottomLeftRadius: 'var(--mantine-radius-md)',
					borderBottomRightRadius: 'var(--mantine-radius-md)',
				}}
			>
				<NavbarActions />
			</AppShellSection>
		</AppShellNavbar>
	);
};

const NavLinkComponent: TReactFC<{ link: TAdminNavLink; pathname: string }> = ({
	link,
	pathname,
}) => {
	const { toggle } = useBurgerStore();
	const { push } = useRouter();
	return (
		<NavLink
			component={Link}
			key={link.href}
			href={`${link.href}`}
			active={isLinkActive(link, pathname)}
			className={classes.link}
			leftSection={
				<ThemeIcon
					size="lg"
					c={isLinkActive(link, pathname) ? '#0f0f0f' : '#737980'}
					bg={isLinkActive(link, pathname) ? '#e3f1ff' : 'transparent'}
				>
					{link.icon}
				</ThemeIcon>
			}
			label={link.label}
			fw={isLinkActive(link, pathname) ? 600 : 500}
			c={isLinkActive(link, pathname) ? '#3B3B3B' : '#737980'}
			bg={isLinkActive(link, pathname) ? '#e3f1ff' : 'transparent'}
			style={{ borderRadius: 8 }}
			childrenOffset={32}
			classNames={{
				collapse: classes.collapse,
				children: classes.children,
			}}
			onClick={(e) => {
				e.preventDefault();
				if (link.href !== undefined) {
					push(`${link.href}`);
					toggle();
					return;
				}
			}}
		>
			{link.links &&
				link.links.map((subLink) => (
					<NavLink
						childrenOffset={0}
						// component={Link}
						w={'100%'}
						fw={500}
						key={subLink.href}
						// href={`${subLink.href}`}
						active={isLinkActive(subLink, pathname)}
						label={subLink.label}
						c={isLinkActive(subLink, pathname) ? '#3B3B3B' : '#737980'}
						bg={isLinkActive(subLink, pathname) ? '#F9FCFF' : 'transparent'}
						style={{ borderRadius: 8 }}
						onClick={(e) => {
							e.preventDefault();

							push(`${subLink.href}`);
							toggle();
						}}
					/>
				))}
		</NavLink>
	);
};
