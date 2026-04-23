'use client';

import classes from './AdminLayoutNavbar.module.css';

import {
	ActionIcon,
	AppShellNavbar,
	AppShellSection,
	Box,
	Divider,
	Group,
	NavLink,
	ScrollAreaAutosize,
	Stack,
	Text,
	ThemeIcon,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconX } from '@tabler/icons-react';
import { motion } from 'framer-motion';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { useMemo } from 'react';

import { useCurrentUserPrivileges } from '@/entities/current-user/lib/use-current-user-privileges';
import { TReactFC } from '@/shared';
import { useBurgerStore } from '@/shared/utils/burger-store';

import {
	ADMIN_NAV_LINKS,
	ADMIN_NAV_MOBILE_LINKS,
	TAdminNavLink,
} from '../constants';
import { isLinkActive } from '../utils';

import { NavbarActions } from './NavbarActions';

const filterNavLinksByPrivileges = (
	links: TAdminNavLink[],
	hasAnyPrivilege: (required?: string[]) => boolean
): TAdminNavLink[] => {
	return links.reduce<TAdminNavLink[]>((acc, link) => {
		const filteredSubLinks = link.links
			? filterNavLinksByPrivileges(link.links, hasAnyPrivilege)
			: undefined;

		const hasChildren = !!link.links && link.links.length > 0;
		const hasVisibleChildren = !!filteredSubLinks && filteredSubLinks.length > 0;

		if (hasChildren && !hasVisibleChildren) {
			return acc;
		}

		if (!hasAnyPrivilege(link.requiredPrivileges)) {
			return acc;
		}

		acc.push({ ...link, links: filteredSubLinks });
		return acc;
	}, []);
};

export const AdminLayoutNavbar: TReactFC = () => {
	const pathname = usePathname();
	const { toggle } = useBurgerStore();
	const isMobile = useMediaQuery('(max-width: 48em)');
	const { hasAnyPrivilege, isLoading: isPrivilegesLoading } =
		useCurrentUserPrivileges();

	const visibleLinks = useMemo(() => {
		const source = isMobile ? ADMIN_NAV_MOBILE_LINKS : ADMIN_NAV_LINKS;
		if (isPrivilegesLoading) return [];
		return filterNavLinksByPrivileges(source, hasAnyPrivilege);
	}, [isMobile, isPrivilegesLoading, hasAnyPrivilege]);

	return (
		<AppShellNavbar
			p="xs"
			bg="#e9eef3"
			zIndex={100}
			pt="xs"
			withBorder={false}
		>
			{/* Logo Section */}
			<AppShellSection
				px="md"
				pt="lg"
				pr="xl"
				className={classes.logoSection}
			>
				<Group gap="xs" justify="space-between">
					<motion.div
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5 }}
					>
						<Group gap={6} align="end">
							<Image
								src="/images/main-logo.png"
								alt="logo"
								width={120}
								height={28}
							/>
							<Text size="10px" c="dimmed" fw={500} lh={1}>
								v{process.env.APP_VERSION}
							</Text>
						</Group>
					</motion.div>
					{isMobile && (
						<ActionIcon
							onClick={toggle}
							variant="subtle"
							color="gray"
							radius="lg"
						>
							<IconX size={18} />
						</ActionIcon>
					)}
				</Group>
				<Divider mt="lg" color="rgba(0,0,0,0.06)" />
			</AppShellSection>

			{/* Navigation Links */}
			<AppShellSection grow px="xs" className={classes.navSection}>
				<ScrollAreaAutosize
					h={'calc(100vh - 200px)'}
					scrollHideDelay={0}
					type="never"
				>
					<Stack align="stretch" pt={16} gap={4}>
						{visibleLinks.map((link, index) => (
							<motion.div
								key={`${link.href}-${index}`}
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ duration: 0.3, delay: index * 0.05 }}
							>
								<NavLinkComponent
									link={link}
									pathname={pathname}
									index={index}
								/>
							</motion.div>
						))}
					</Stack>
				</ScrollAreaAutosize>
			</AppShellSection>

			{/* Bottom Actions */}
			<AppShellSection px="md" className={classes.actionsSection}>
				<NavbarActions />
			</AppShellSection>
		</AppShellNavbar>
	);
};

const NavLinkComponent: TReactFC<{
	link: TAdminNavLink;
	pathname: string;
	index: number;
}> = ({ link, pathname, index }) => {
	const { toggle } = useBurgerStore();
	const { push } = useRouter();
	const isActive = isLinkActive(link, pathname);

	return (
		<NavLink
			component={Link}
			key={link.href}
			href={`${link.href}`}
			active={isActive}
			className={classes.link}
			leftSection={
				<ThemeIcon
					size="md"
					radius="md"
					variant={isActive ? 'gradient' : 'subtle'}
					gradient={isActive ? { from: '#3b82f6', to: '#2563eb' } : undefined}
					color={isActive ? undefined : 'gray'}
					style={{
						boxShadow: isActive ? '0 2px 8px rgba(59, 130, 246, 0.3)' : 'none',
						transition: 'all 0.2s ease',
					}}
				>
					{link.icon}
				</ThemeIcon>
			}
			label={
				<Text size="sm" fw={isActive ? 600 : 500}>
					{link.label}
				</Text>
			}
			c={isActive ? '#1e293b' : '#64748b'}
			bg={isActive ? 'rgba(59, 130, 246, 0.08)' : 'transparent'}
			style={{
				borderRadius: 12,
				transition: 'all 0.2s ease',
			}}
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
				link.links.map((subLink, subIndex) => (
					<NavLink
						key={subLink.href}
						childrenOffset={0}
						w={'100%'}
						fw={isLinkActive(subLink, pathname) ? 600 : 500}
						active={isLinkActive(subLink, pathname)}
						label={
							<Text size="xs" fw={isLinkActive(subLink, pathname) ? 600 : 500}>
								{subLink.label}
							</Text>
						}
						c={isLinkActive(subLink, pathname) ? '#1e293b' : '#64748b'}
						bg={
							isLinkActive(subLink, pathname)
								? 'rgba(59, 130, 246, 0.06)'
								: 'transparent'
						}
						style={{
							borderRadius: 8,
							transition: 'all 0.2s ease',
						}}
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
