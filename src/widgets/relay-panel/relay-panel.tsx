'use client';

import { Group } from '@mantine/core';
import { parseAsString, useQueryStates } from 'nuqs';

import { Relay } from '@/features/relay/relay.ui';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import { getRelayHistory } from '@/entities/relay-history/api/relay-history-api';

import { HeaderTitle, MeterTypeTabs, TReactFC } from '@/shared';

export const RelayPanel: TReactFC = () => {
	return (
		<>
			<AdminLayoutHeaderPortal>
				<HeaderTitle title="Реле выгрузка" />
			</AdminLayoutHeaderPortal>
			<Relay />
		</>
	);
};
