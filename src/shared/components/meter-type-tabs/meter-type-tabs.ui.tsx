'use client';

import { Carousel } from '@mantine/carousel';
import { Group, Loader, Tabs, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { match } from 'ts-pattern';

import { useParams, useRouter } from 'next/navigation';

import { TReactFC } from '@/shared';

import { meterTypeTabOptions } from './lib/meter-type-tab-options';
import { useAccessibleMeterTypes } from './lib/use-accessible-meter-types';

interface MeterTypeTabsProps {
	path: string;
	finalPath?: string;
}

export const MeterTypeTabs: TReactFC<MeterTypeTabsProps> = ({
	path,
	finalPath,
}) => {
	const router = useRouter();
	const { meterType } = useParams();
	const { tabs, isLoading } = useAccessibleMeterTypes(path);

	const goToTab = (target: string) => {
		const url = finalPath
			? `/${finalPath.replace('meterType', target)}`
			: `/${path}/${target}`;
		router.push(url);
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
				{tabs.map((item) => {
					const { label } = meterTypeTabOptions[item.type];
					return (
						<Carousel.Slide
							key={item.id}
							onClick={() => goToTab(item.type)}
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
			onChange={(target) => target && goToTab(target)}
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
						{tabs.map((item) => {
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
