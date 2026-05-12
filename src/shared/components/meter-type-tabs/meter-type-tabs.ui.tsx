'use client';

import { Carousel } from '@mantine/carousel';
import { Group, Loader, Tabs, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import { match } from 'ts-pattern';

import { useParams, useRouter } from 'next/navigation';

import { getCurrentUser } from '@/entities/current-user/api/current-user-api';
import { FULL_ACCESS_ROLES } from '@/entities/current-user/types/current-user-types';
import { getServiceStatus } from '@/entities/service/api/service-api';

import { IPrivileges, TReactFC } from '@/shared';

import {
	getPrivilegeContext,
	meterTypeTabOptions,
} from './lib/meter-type-tab-options';

interface MeterTypeTabsProps {
	path: string;
	finalPath?: string;
}

const hasPrivilege = (codes: string[], profilePrivileges: IPrivileges[]) => {
	return profilePrivileges.some((p) => codes.includes(p.code || ''));
};

export const MeterTypeTabs: TReactFC<MeterTypeTabsProps> = ({
	path,
	finalPath,
}) => {
	const router = useRouter();
	const { meterType } = useParams();

	const { data: serviceData, isLoading } = useQuery({
		queryKey: ['service-status'],
		queryFn: getServiceStatus,
	});

	const { data: profileData, isLoading: isProfileLoading } = useQuery({
		queryKey: ['current-user'],
		queryFn: getCurrentUser,
	});

	const isFullAccess =
		profileData?.role && FULL_ACCESS_ROLES.includes(profileData.role);

	const privilegeContext = getPrivilegeContext(path);

	const viewedTabs = serviceData?.filter((item) => item.active === true);

	const setQueryParamValue = (meterType: string) => {
		if (finalPath) {
			router.push(`/${finalPath.replace('meterType', meterType as string)}`);
		} else {
			router.push(`/${path}/${meterType}`);
		}
	};

	const isMobile = useMediaQuery('(max-width: 48em)');

	if (isMobile) {
		return (
			<Carousel
				mb="md"
				withIndicators={false}
				withControls={false}
				height={'auto'}
				slideSize="70%"
				slideGap="md"
				emblaOptions={{ loop: false, align: 'start', slidesToScroll: 1 }}
			>
				{viewedTabs?.map((item) => {
					if (item.type === 'mobile') {
						return null;
					}
					if (!isFullAccess) {
						const hasPrivilegeForTab = hasPrivilege(
							meterTypeTabOptions[item.type].privileges[privilegeContext],
							profileData?.privileges || []
						);
						if (!hasPrivilegeForTab) {
							return null;
						}
					}
					const { icon, label } = meterTypeTabOptions[item.type];
					return (
						<Carousel.Slide
							key={item.id}
							onClick={() => setQueryParamValue(item.type)}
						>
							<Group
								style={{
									borderRadius: 'var(--mantine-radius-xs)',
								}}
								p="xs"
								bg={meterType === item.type ? 'blue.0' : 'gray.0'}
								gap="xs"
								wrap="nowrap"
								align="center"
							>
								<Text size="md" fw={600}>
									{label}
								</Text>
							</Group>
						</Carousel.Slide>
					);
				})}
			</Carousel>
		);
	}

	return (
		<Tabs
			mb="md"
			value={meterType as string}
			onChange={(meterType) => meterType && setQueryParamValue(meterType)}
		>
			{match(isLoading)
				.with(true, () => (
					<Tabs.Tab
						leftSection={<Loader size="xs" />}
						disabled
						value={'loading'}
					>
						<Text size="smx">Загрузка данных приборов учета</Text>
					</Tabs.Tab>
				))
				.otherwise(() => (
					<Tabs.List>
						{viewedTabs?.map((item) => {
							if (item.type === 'mobile') {
								return null;
							}
							if (!isFullAccess) {
								const hasPrivilegew = hasPrivilege(
									meterTypeTabOptions[item.type].privileges[privilegeContext],
									profileData?.privileges || []
								);
								if (!hasPrivilegew) {
									return null;
								}
							}

							const { icon, label } = meterTypeTabOptions[item.type];
							return (
								<Tabs.Tab leftSection={icon} key={item.id} value={item.type}>
									<Text size="smx">{label}</Text>
								</Tabs.Tab>
							);
						})}
					</Tabs.List>
				))}
		</Tabs>
	);
};
