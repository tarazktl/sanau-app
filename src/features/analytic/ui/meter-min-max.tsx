import { Box, Group, Image, Stack, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import NextImage from 'next/image';

import { IconDown } from '@/shared/components/icons';
import { IconUp } from '@/shared/components/icons';
import { TReactFC } from '@/shared/types';

import imageSrc from '../../../../public/images/chart.png';

interface IMinMaxProps {
	meterName: string;
	meterType: string;
	percentageDirection: 'up' | 'down';
	title: string;
	percentage: number;
}

export const MeterMinMax: TReactFC<IMinMaxProps> = ({
	meterName,
	meterType,
	percentageDirection,
	title,
	percentage,
}) => {
	const isMobile = useMediaQuery('(max-width: 768px)');
	return (
		<Box
			bg={
				percentageDirection === 'up' && percentage !== 0 ? '#FFE5E5' : '#E6F2E5'
			}
			p={isMobile ? 12 : 30}
			style={{
				borderRadius: 20,
				padding: isMobile ? '30px 20px 30px 20px' : '30px 20px 30px 20px',
				boxShadow: '0px 5px 20px 0px #0000000D',
				cursor: 'pointer',
			}}
		>
			<Text fz={isMobile ? 14 : 18} c="#7C8FAC" mb={isMobile ? 13 : 13}>
				{title}
			</Text>
			<Group justify="space-between" align={isMobile ? 'center' : 'start'}>
				<Stack gap={8}>
					<Text fz={isMobile ? 18 : 18} c="#2A3547" fw={700}>
						{meterName}
					</Text>
					<Group gap={4}>
						{percentageDirection === 'up' && percentage !== 0 ? (
							<IconUp />
						) : (
							<IconDown />
						)}
						<Text fz={isMobile ? 12 : 12} c="#7C8FAC">
							{meterType.toUpperCase()}
						</Text>
					</Group>
				</Stack>
				<Image
					component={NextImage}
					src={imageSrc}
					width={isMobile ? 110 : 110}
					height={isMobile ? 47 : 47}
					alt="chart"
				/>
			</Group>
		</Box>
	);
};
