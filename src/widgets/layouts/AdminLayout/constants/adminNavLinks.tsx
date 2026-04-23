import {
	IconBolt,
	IconBrandGoogleHome,
	IconChartArea,
	IconDeviceDesktopAnalytics,
	IconDiscount2,
	IconFileDescription,
	IconLock,
	IconLogs,
	IconRobot,
	IconSettingsBolt,
	IconUsers,
} from '@tabler/icons-react';

import { ReactNode } from 'react';

import { MENU_PRIVILEGE, TMenuPrivilegeCode } from '@/shared';

export type TAdminNavLink = {
	href?: string;
	label?: string;
	icon?: ReactNode;
	links?: TAdminNavLink[];
	requiredPrivileges?: TMenuPrivilegeCode[];
};

const ICON_SIZE = 20;

export const ADMIN_NAV_LINKS: TAdminNavLink[] = [
	{
		href: '/',
		icon: <IconBrandGoogleHome size={ICON_SIZE} stroke={1.5} />,
		label: 'Главная',
	},
	{
		href: '/readout/electric',
		icon: <IconDiscount2 size={ICON_SIZE} stroke={1.5} />,
		label: 'Считывание показаний',
		requiredPrivileges: [MENU_PRIVILEGE.READ_INDICATIONS],
	},
	{
		icon: <IconFileDescription size={ICON_SIZE} stroke={1.5} />,
		label: 'Отчеты',
		requiredPrivileges: [MENU_PRIVILEGE.REPORTS],
		links: [
			{
				href: '/report/static/electric',
				label: 'Статичные отчеты',
				requiredPrivileges: [MENU_PRIVILEGE.REPORTS],
			},
			{
				href: '/report/dynamic/electric',
				label: 'Динамичные отчеты',
				requiredPrivileges: [MENU_PRIVILEGE.REPORTS],
			},
		],
	},
	{
		href: '/monitoring/electric',
		icon: <IconDeviceDesktopAnalytics size={ICON_SIZE} stroke={1.5} />,
		label: 'Мониторинг показаний',
		requiredPrivileges: [MENU_PRIVILEGE.MONITOR_INDICATIONS],
	},
	{
		href: '/relay',
		icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Управление нагрузкой',
	},
	{
		icon: <IconSettingsBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Конфигурация системы',
		requiredPrivileges: [
			MENU_PRIVILEGE.MANAGE_GROUPS,
			MENU_PRIVILEGE.MANAGE_ELECTRICITY_METERS,
			MENU_PRIVILEGE.WATER_PU,
			MENU_PRIVILEGE.GAS_PU,
			MENU_PRIVILEGE.WARM_PU,
		],
		links: [
			{
				href: '/configuration/electric',
				label: 'Управление группами',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_GROUPS],
			},
			{
				href: '/meter-management/electric',
				label: 'Управление ПУ электроэнергии',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_ELECTRICITY_METERS],
			},
			{
				href: '/meter-management/water',
				label: 'Управление ПУ воды',
				requiredPrivileges: [MENU_PRIVILEGE.WATER_PU],
			},
			{
				href: '/meter-management/gas',
				label: 'Управление ПУ газа',
				requiredPrivileges: [MENU_PRIVILEGE.GAS_PU],
			},
			{
				href: '/meter-management/warm',
				label: 'Управление ПУ тепла',
				requiredPrivileges: [MENU_PRIVILEGE.WARM_PU],
			},
		],
	},
	{
		href: '/chat-bot',
		icon: <IconRobot size={ICON_SIZE} stroke={1.5} />,
		label: 'Чат-бот',
		requiredPrivileges: [MENU_PRIVILEGE.TECH_SUPPORT],
	},
	{
		href: '/analytics/electric',
		icon: <IconChartArea size={ICON_SIZE} stroke={1.5} />,
		label: 'Аналитика',
	},
	{
		icon: <IconLogs size={ICON_SIZE} stroke={1.5} />,
		label: 'Логи',
		requiredPrivileges: [MENU_PRIVILEGE.ERROR_LOG],
		links: [
			{
				href: '/logs/employee',
				label: 'Пользователи',
				requiredPrivileges: [MENU_PRIVILEGE.ERROR_LOG],
			},
			{
				href: '/logs/devices',
				label: 'Система и устройства',
				requiredPrivileges: [MENU_PRIVILEGE.ERROR_LOG],
			},
			{
				href: '/logs/rele',
				label: 'Реле нагрузки',
				requiredPrivileges: [MENU_PRIVILEGE.ERROR_LOG],
			},
		],
	},
	{
		href: '/access-template',
		icon: <IconLock size={ICON_SIZE} stroke={1.5} />,
		label: 'Шаблоны прав доступа',
		requiredPrivileges: [MENU_PRIVILEGE.MANAGE_USERS],
	},
	{
		icon: <IconUsers size={ICON_SIZE} stroke={1.5} />,
		label: 'Пользователей',
		requiredPrivileges: [MENU_PRIVILEGE.MANAGE_USERS],
		links: [
			{
				href: '/operators',
				label: 'Операторы',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_USERS],
			},
			{
				href: '/clients',
				label: 'Клиенты',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_USERS],
			},
		],
	},
];

export const ADMIN_NAV_MOBILE_LINKS: TAdminNavLink[] = [
	{
		href: '/',
		icon: <IconBrandGoogleHome size={ICON_SIZE} stroke={1.5} />,
		label: 'Главная',
	},
	{
		href: '/readout/electric',
		icon: <IconDiscount2 size={ICON_SIZE} stroke={1.5} />,
		label: 'Считывание показаний',
		requiredPrivileges: [MENU_PRIVILEGE.READ_INDICATIONS],
	},
	{
		href: '/analytics/electric',
		icon: <IconChartArea size={ICON_SIZE} stroke={1.5} />,
		label: 'Аналитика',
	},
];
