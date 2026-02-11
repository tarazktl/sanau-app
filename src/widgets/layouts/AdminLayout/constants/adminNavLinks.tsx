import { IconBolt, IconBrandGoogleHome, IconCategory, IconChartArea, IconClipboardCheck, IconComponents, IconDeviceDesktopAnalytics, IconDiscount2, IconFile, IconFileCheck, IconFileDescription, IconLayoutDashboard, IconListNumbers, IconLock, IconLogs, IconNews, IconRobot, IconSettingsBolt, IconStack2, IconUserCheck, IconUsers } from '@tabler/icons-react';



import { ReactNode } from 'react';



import { IPrivilegeName, IconHome, privilege } from '@/shared';


export type TAdminNavLink = {
	href?: string;
	label?: string;
	icon?: ReactNode;
	links?: TAdminNavLink[];
	requiredPermissions?: IPrivilegeName[];
};

const ICON_SIZE = 20;

export const ADMIN_NAV_LINKS: TAdminNavLink[] = [
	{
		href: '/',
		// icon: <IconComponents size={ICON_SIZE} stroke={1.5} />,
		icon: <IconBrandGoogleHome size={ICON_SIZE} stroke={1.5} />,
		label: 'Главная',
	},
	{
		href: '/readout/electric',
		icon: <IconDiscount2 size={ICON_SIZE} stroke={1.5} />,
		label: 'Считывание показаний',
		//requiredPermissions: [privilege.EMPLOYEE_VIEW],
	},
	{
		//href: "/report/electric",
		icon: <IconFileDescription size={ICON_SIZE} stroke={1.5} />,
		label: 'Отчеты',
		//requiredPermissions: [privilege.REQUEST_VIEW],
		links: [
			{
				href: '/report/static/electric',
				label: 'Статичные отчеты',
			},
			{
				href: '/report/dynamic/electric',
				label: 'Динамичные отчеты',
			},
		],
	},
	{
		href: '/monitoring/electric',
		icon: <IconDeviceDesktopAnalytics size={ICON_SIZE} stroke={1.5} />,
		label: 'Мониторинг показаний',
		//requiredPermissions: [privilege.DEPARTMENT_VIEW],
	},
	{
		href: '/relay',
		icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Управление нагрузкой',
	},
	{
		icon: <IconSettingsBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Конфигурация системы',
		links: [
			{
				href: '/configuration/electric',
				label: 'Управление группами',
			},
			{
				href: '/meter-management/electric',
				label: 'Управление ПУ электроэнергии',
			},
			{
				href: '/meter-management/water',
				label: 'Управление ПУ воды',
			},
			{
				href: '/meter-management/gas',
				label: 'Управление ПУ газа',
			},
			{
				href: '/meter-management/warm',
				label: 'Управление ПУ тепла',
			},
		],
	},
	{
		href: '/chat-bot',
		icon: <IconRobot size={ICON_SIZE} stroke={1.5} />,
		label: 'Чат-бот',
		//requiredPermissions: [privilege.DOCUMENT_VIEW],
	},
	{
		href: '/analytics/electric',
		icon: <IconChartArea size={ICON_SIZE} stroke={1.5} />,
		label: 'Аналитика',
		//requiredPermissions: [privilege.PROJECT_VIEW],
	},
	{
		// href: "/logs",
		icon: <IconLogs size={ICON_SIZE} stroke={1.5} />,
		label: 'Логи',
		links: [
			{
				href: '/logs/employee',
				label: 'Пользователи',
			},
			{
				href: '/logs/devices',
				label: 'Система и устройства',
			},
			{
				href: '/logs/rele',
				label: 'Реле нагрузки',
			},
		],
	},
	{
		href: '/access-template',
		icon: <IconLock size={ICON_SIZE} stroke={1.5} />,
		label: 'Шаблоны прав доступа',
		//requiredPermissions: [privilege.ONBOARDING_VIEW],
	},
	{
		icon: <IconUsers size={ICON_SIZE} stroke={1.5} />,
		label: 'Пользователей',
		// requiredPermissions: [
		//   privilege.ROLE_CREATE,
		//   privilege.ROLE_UPDATE,
		//   privilege.ROLE_DELETE,
		// ],
		links: [
			{
				href: '/operators',
				label: 'Операторы',
			},
			{
				href: '/clients',
				label: 'Клиенты',
			},
		],
	},
];

export const ADMIN_NAV_MOBILE_LINKS: TAdminNavLink[] = [
	{
		href: '/',
		// icon: <IconComponents size={ICON_SIZE} stroke={1.5} />,
		icon: <IconBrandGoogleHome size={ICON_SIZE} stroke={1.5} />,
		label: 'Главная',
	},
	{
		href: '/readout/electric',
		icon: <IconDiscount2 size={ICON_SIZE} stroke={1.5} />,
		label: 'Считывание показаний',
		//requiredPermissions: [privilege.EMPLOYEE_VIEW],
	},
	{
		href: '/analytics/electric',
		icon: <IconChartArea size={ICON_SIZE} stroke={1.5} />,
		label: 'Аналитика',
		//requiredPermissions: [privilege.PROJECT_VIEW],
	},
];
