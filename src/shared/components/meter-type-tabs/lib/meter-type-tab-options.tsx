import { TMeterType } from '@/shared';

export type PrivilegeContext =
	| 'readout'
	| 'monitoring'
	| 'report'
	| 'configuration'
	| 'groups'
	| 'analytics';

type IMeterTypeTabOptions = {
	[key in TMeterType]: {
		icon?: React.ReactNode;
		label: string;
		privileges: Record<PrivilegeContext, string[]>;
	};
};

export const meterTypeTabOptions: IMeterTypeTabOptions = {
	electric: {
		//icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Приборы учета электроэнергии',
		privileges: {
			readout: ['READ_INDICATIONS_ELECTRIC'],
			monitoring: ['MONITOR_INDICATIONS_ELECTRIC'],
			report: ['REPORTS_ELECTRIC'],
			configuration: ['MANAGE_ELECTRICITY_METERS', 'MANAGE_GROUPS_ELECTRIC'],
			groups: ['MANAGE_GROUPS_ELECTRIC'],
			analytics: ['ANALYTICS_ELECTRIC'],
		},
	},

	water: {
		//icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Приборы учета воды',
		privileges: {
			readout: ['READ_INDICATIONS_WATER'],
			monitoring: ['MONITOR_INDICATIONS_WATER'],
			report: ['REPORTS_WATER'],
			configuration: ['MANAGE_GROUPS_WATER'],
			groups: ['MANAGE_GROUPS_WATER'],
			analytics: ['ANALYTICS_WATER'],
		},
	},

	gas: {
		//icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Приборы учета газа',
		privileges: {
			readout: ['READ_INDICATIONS_GAS'],
			monitoring: ['MONITOR_INDICATIONS_GAS'],
			report: ['REPORTS_GAS'],
			configuration: ['MANAGE_GROUPS_GAS'],
			groups: ['MANAGE_GROUPS_GAS'],
			analytics: ['ANALYTICS_GAS'],
		},
	},

	warm: {
		//icon: <IconBolt size={ICON_SIZE} stroke={1.5} />,
		label: 'Приборы учета тепла',
		privileges: {
			readout: ['READ_INDICATIONS_WARM'],
			monitoring: ['MONITOR_INDICATIONS_WARM'],
			report: ['REPORTS_WARM'],
			configuration: ['MANAGE_GROUPS_WARM'],
			groups: ['MANAGE_GROUPS_WARM'],
			analytics: ['ANALYTICS_WARM'],
		},
	},
};

export const getPrivilegeContext = (path: string): PrivilegeContext => {
	if (path.includes('readout')) return 'readout';
	if (path.includes('monitoring')) return 'monitoring';
	if (path.includes('report')) return 'report';
	if (path.includes('configuration')) return 'configuration';
	if (path.includes('group-permission')) return 'groups';
	if (path.includes('analytics')) return 'analytics';
	return 'readout';
};
