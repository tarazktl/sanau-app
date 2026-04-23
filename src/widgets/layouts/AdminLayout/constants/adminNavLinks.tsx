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

const READ_INDICATIONS_ALL: TMenuPrivilegeCode[] = [
	MENU_PRIVILEGE.READ_INDICATIONS_ELECTRIC,
	MENU_PRIVILEGE.READ_INDICATIONS_WATER,
	MENU_PRIVILEGE.READ_INDICATIONS_GAS,
	MENU_PRIVILEGE.READ_INDICATIONS_WARM,
];

const MONITOR_INDICATIONS_ALL: TMenuPrivilegeCode[] = [
	MENU_PRIVILEGE.MONITOR_INDICATIONS_ELECTRIC,
	MENU_PRIVILEGE.MONITOR_INDICATIONS_WATER,
	MENU_PRIVILEGE.MONITOR_INDICATIONS_GAS,
	MENU_PRIVILEGE.MONITOR_INDICATIONS_WARM,
];

const REPORTS_ALL: TMenuPrivilegeCode[] = [
	MENU_PRIVILEGE.REPORTS_ELECTRIC,
	MENU_PRIVILEGE.REPORTS_WATER,
	MENU_PRIVILEGE.REPORTS_GAS,
	MENU_PRIVILEGE.REPORTS_WARM,
];

const ANALYTICS_ALL: TMenuPrivilegeCode[] = [
	MENU_PRIVILEGE.ANALYTICS_ELECTRIC,
	MENU_PRIVILEGE.ANALYTICS_WATER,
	MENU_PRIVILEGE.ANALYTICS_GAS,
	MENU_PRIVILEGE.ANALYTICS_WARM,
];

const CONFIGURATION_ALL: TMenuPrivilegeCode[] = [
	MENU_PRIVILEGE.MANAGE_GROUPS_ELECTRIC,
	MENU_PRIVILEGE.MANAGE_GROUPS_WATER,
	MENU_PRIVILEGE.MANAGE_GROUPS_GAS,
	MENU_PRIVILEGE.MANAGE_GROUPS_WARM,
	MENU_PRIVILEGE.MANAGE_ELECTRICITY_METERS,
	MENU_PRIVILEGE.MANAGE_WATER_METERS,
	MENU_PRIVILEGE.MANAGE_GAS_METERS,
	MENU_PRIVILEGE.MANAGE_WARM_METERS,
];

const LOGS_ALL: TMenuPrivilegeCode[] = [
	MENU_PRIVILEGE.ERROR_LOG,
	MENU_PRIVILEGE.DEVICE_LOG,
	MENU_PRIVILEGE.RELAY_LOG,
];

const USERS_ALL: TMenuPrivilegeCode[] = [
	MENU_PRIVILEGE.MANAGE_USERS,
	MENU_PRIVILEGE.MANAGE_CLIENTS,
];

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
		requiredPrivileges: READ_INDICATIONS_ALL,
	},
	{
		icon: <IconFileDescription size={ICON_SIZE} stroke={1.5} />,
		label: 'Отчеты',
		requiredPrivileges: REPORTS_ALL,
		links: [
			{
				href: '/report/static/electric',
				label: 'Статичные отчеты',
				requiredPrivileges: REPORTS_ALL,
			},
			{
				href: '/report/dynamic/electric',
				label: 'Динамичные отчеты',
				requiredPrivileges: REPORTS_ALL,
			},
		],
	},
	{
		href: '/monitoring/electric',
		icon: <IconDeviceDesktopAnalytics size={ICON_SIZE} stroke={1.5} />,
		label: 'Мониторинг показаний',
		requiredPrivileges: MONITOR_INDICATIONS_ALL,
	},
	{
		href: '/relay',
		icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Управление нагрузкой',
		requiredPrivileges: [MENU_PRIVILEGE.MANAGE_RELAY],
	},
	{
		icon: <IconSettingsBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Конфигурация системы',
		requiredPrivileges: CONFIGURATION_ALL,
		links: [
			{
				href: '/configuration/electric',
				label: 'Управление группами',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_GROUPS_ELECTRIC],
			},
			{
				href: '/meter-management/electric',
				label: 'Управление ПУ электроэнергии',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_ELECTRICITY_METERS],
			},
			{
				href: '/meter-management/water',
				label: 'Управление ПУ воды',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_WATER_METERS],
			},
			{
				href: '/meter-management/gas',
				label: 'Управление ПУ газа',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_GAS_METERS],
			},
			{
				href: '/meter-management/warm',
				label: 'Управление ПУ тепла',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_WARM_METERS],
			},
		],
	},
	{
		href: '/chat-bot',
		icon: <IconRobot size={ICON_SIZE} stroke={1.5} />,
		label: 'Чат-бот',
		requiredPrivileges: [MENU_PRIVILEGE.CHAT_BOT],
	},
	{
		href: '/analytics/electric',
		icon: <IconChartArea size={ICON_SIZE} stroke={1.5} />,
		label: 'Аналитика',
		requiredPrivileges: ANALYTICS_ALL,
	},
	{
		icon: <IconLogs size={ICON_SIZE} stroke={1.5} />,
		label: 'Логи',
		requiredPrivileges: LOGS_ALL,
		links: [
			{
				href: '/logs/employee',
				label: 'Пользователи',
				requiredPrivileges: [MENU_PRIVILEGE.ERROR_LOG],
			},
			{
				href: '/logs/devices',
				label: 'Система и устройства',
				requiredPrivileges: [MENU_PRIVILEGE.DEVICE_LOG],
			},
			{
				href: '/logs/rele',
				label: 'Реле нагрузки',
				requiredPrivileges: [MENU_PRIVILEGE.RELAY_LOG],
			},
		],
	},
	{
		href: '/access-template',
		icon: <IconLock size={ICON_SIZE} stroke={1.5} />,
		label: 'Шаблоны прав доступа',
		requiredPrivileges: [MENU_PRIVILEGE.MANAGE_ACCESS_TEMPLATES],
	},
	{
		icon: <IconUsers size={ICON_SIZE} stroke={1.5} />,
		label: 'Пользователей',
		requiredPrivileges: USERS_ALL,
		links: [
			{
				href: '/operators',
				label: 'Операторы',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_USERS],
			},
			{
				href: '/clients',
				label: 'Клиенты',
				requiredPrivileges: [MENU_PRIVILEGE.MANAGE_CLIENTS],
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
		requiredPrivileges: READ_INDICATIONS_ALL,
	},
	{
		href: '/analytics/electric',
		icon: <IconChartArea size={ICON_SIZE} stroke={1.5} />,
		label: 'Аналитика',
		requiredPrivileges: ANALYTICS_ALL,
	},
];
