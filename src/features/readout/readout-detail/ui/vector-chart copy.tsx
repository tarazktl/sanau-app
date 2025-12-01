import { Box, Group } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';

import { useEffect, useRef, useState } from 'react';

import { getPieGraph } from '@/entities/readout/api/readout-api';

import { TReactFC } from '@/shared';

interface VectorDto {
	degreeUA: number;
	degreeUB: number;
	degreeUC: number;
	degreeIA: number;
	degreeIB: number;
	degreeIC: number;
	ua: number;
	ub: number;
	uc: number;
	ia: number;
	ib: number;
	ic: number;
}

interface VectorChartProps {
	baseUDegree?: 'degreeUA' | 'degreeUB' | 'degreeUC';
	baseIDegree?: 'degreeIA' | 'degreeIB' | 'degreeIC';
	scaleDifference?: number;
	width?: number;
	height?: number;
	meterId: string;
	deviceType: string;
}

type VectorItem = {
	label: string;
	degree: number;
	value: number;
	color: string;
	type: 'U' | 'I';
};

export const VectorChart: TReactFC<VectorChartProps> = ({
	baseUDegree = 'degreeUA',
	baseIDegree = 'degreeIA',
	scaleDifference = 0.4,
	width = 270,
	height = 270,
	meterId,
	deviceType,
}) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

	const { data } = useQuery<VectorDto>({
		queryKey: ['pie-graph', meterId],
		queryFn: () =>
			getPieGraph({
				meterId,
				deviceType,
			}),
	});

	useEffect(() => {
		if (!canvasRef.current || !data) return;

		const canvas = canvasRef.current;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const centerX = width / 2;
		const centerY = height / 2;
		const radius = Math.min(centerX, centerY) - 30;

		const uValues: VectorItem[] = [
			{
				label: 'Ua',
				degree: data[baseUDegree] || 0,
				value: data.ua,
				color: '#ffcc00',
				type: 'U',
			},
			{
				label: 'Ub',
				degree: (data[baseUDegree] || 0) + (data.degreeUB - data.degreeUA),
				value: data.ub,
				color: '#5abf6c',
				type: 'U',
			},
			{
				label: 'Uc',
				degree: (data[baseUDegree] || 0) + (data.degreeUC - data.degreeUA),
				value: data.uc,
				color: '#ff3c00',
				type: 'U',
			},
		];

		const iValues: VectorItem[] = [
			{
				label: 'Ia',
				degree: data[baseIDegree] || 0,
				value: data.ia,
				color: '#ffd900',
				type: 'I',
			},
			{
				label: 'Ib',
				degree: (data[baseIDegree] || 0) + (data.degreeIB - data.degreeIA),
				value: data.ib,
				color: '#78df77',
				type: 'I',
			},
			{
				label: 'Ic',
				degree: (data[baseIDegree] || 0) + (data.degreeIC - data.degreeIA),
				value: data.ic,
				color: '#ff6e00',
				type: 'I',
			},
		];

		const vectors = [...uValues, ...iValues];

		const maxU = Math.max(...uValues.map((u) => u.value || 0), 1);
		const maxI = Math.max(...iValues.map((i) => i.value || 0), 1);

		const scaleU = radius / maxU;
		const scaleI = (radius / maxI) * (1 - scaleDifference);

		const polarToCartesian = (degree: number, length: number) => {
			const radians = (degree - 90) * (Math.PI / 180);
			const x = centerX + length * Math.cos(radians);
			const y = centerY + length * Math.sin(radians);
			return { x, y };
		};

		const clear = () => {
			ctx.clearRect(0, 0, width, height);
		};

		const drawBaseCircle = () => {
			// круг
			ctx.beginPath();
			ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
			ctx.strokeStyle = '#ccc';
			ctx.lineWidth = 1;
			ctx.stroke();

			// оси X/Y
			ctx.beginPath();
			ctx.moveTo(centerX, centerY - radius);
			ctx.lineTo(centerX, centerY + radius);
			ctx.moveTo(centerX - radius, centerY);
			ctx.lineTo(centerX + radius, centerY);
			ctx.strokeStyle = '#000';
			ctx.lineWidth = 1;
			ctx.stroke();
		};

		const drawArrow = (
			degree: number,
			length: number,
			label: string,
			color: string,
			value: number,
			isActive: boolean,
			dimmed: boolean
		) => {
			const arrowLength = length - 10;
			const { x, y } = polarToCartesian(degree, arrowLength);
			const { x: outerX, y: outerY } = polarToCartesian(degree, length);

			const opacity = dimmed ? 0.2 : 1;

			ctx.save();
			ctx.globalAlpha = opacity;

			// линия стрелки
			ctx.beginPath();
			ctx.moveTo(centerX, centerY);
			ctx.lineTo(x, y);
			ctx.strokeStyle = color;
			ctx.lineWidth = isActive ? 3 : 2;
			ctx.stroke();

			// наконечник
			const headLength = 8;
			const radians = (degree - 90) * (Math.PI / 180);

			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(
				x - headLength * Math.cos(radians - Math.PI / 6),
				y - headLength * Math.sin(radians - Math.PI / 6)
			);
			ctx.lineTo(
				x - headLength * Math.cos(radians + Math.PI / 6),
				y - headLength * Math.sin(radians + Math.PI / 6)
			);
			ctx.closePath();
			ctx.fillStyle = color;
			ctx.fill();

			// значение на стрелке
			const valueX = (centerX + x) / 2;
			const valueY = (centerY + y) / 2;
			ctx.font = isActive ? 'bold 12px Arial' : '12px Arial';
			ctx.fillStyle = color;
			ctx.fillText(value.toFixed(2), valueX, valueY);

			// подпись снаружи
			ctx.font = isActive ? 'bold 12px Arial' : '12px Arial';
			ctx.fillText(label, outerX, outerY);

			ctx.restore();
		};

		clear();
		drawBaseCircle();

		vectors.forEach((v) => {
			const isActive = hoveredLabel === v.label;
			const dimmed = !!hoveredLabel && hoveredLabel !== v.label;
			const scale = v.type === 'U' ? scaleU : scaleI;
			drawArrow(
				v.degree,
				v.value * scale,
				v.label,
				v.color,
				v.value,
				isActive,
				dimmed
			);
		});
	}, [
		data,
		baseUDegree,
		baseIDegree,
		scaleDifference,
		width,
		height,
		hoveredLabel,
	]);

	if (!data) {
		return (
			<Box
				style={{
					width,
					height,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				Нет данных
			</Box>
		);
	}

	// те же данные, что и в useEffect, но уже для легенды
	const uValues: VectorItem[] = [
		{
			label: 'Ua',
			degree: data[baseUDegree] || 0,
			value: data.ua,
			color: '#ffcc00',
			type: 'U',
		},
		{
			label: 'Ub',
			degree: (data[baseUDegree] || 0) + (data.degreeUB - data.degreeUA),
			value: data.ub,
			color: '#5abf6c',
			type: 'U',
		},
		{
			label: 'Uc',
			degree: (data[baseUDegree] || 0) + (data.degreeUC - data.degreeUA),
			value: data.uc,
			color: '#ff3c00',
			type: 'U',
		},
	];

	const iValues: VectorItem[] = [
		{
			label: 'Ia',
			degree: data[baseIDegree] || 0,
			value: data.ia,
			color: '#ffd900',
			type: 'I',
		},
		{
			label: 'Ib',
			degree: (data[baseIDegree] || 0) + (data.degreeIB - data.degreeIA),
			value: data.ib,
			color: '#78df77',
			type: 'I',
		},
		{
			label: 'Ic',
			degree: (data[baseIDegree] || 0) + (data.degreeIC - data.degreeIA),
			value: data.ic,
			color: '#ff6e00',
			type: 'I',
		},
	];

	const legendItems = [...uValues, ...iValues];

	return (
		<Box style={{ position: 'relative', width, height }}>
			<canvas ref={canvasRef} width={width} height={height} />

			{/* Легенда поверх canvas */}
			<Group
				gap={6}
				justify="center"
				wrap="wrap"
				style={{
					position: 'absolute',
					bottom: 4,
					left: '50%',
					transform: 'translateX(-50%)',
					pointerEvents: 'auto',
				}}
			>
				{legendItems.map((item) => (
					<Box
						key={item.label}
						onMouseEnter={() => setHoveredLabel(item.label)}
						onMouseLeave={() => setHoveredLabel(null)}
						px={8}
						py={3}
						style={{
							borderRadius: 999,
							border: `1px solid ${item.color}`,
							background:
								hoveredLabel === item.label
									? 'rgba(255,255,255,0.95)'
									: 'rgba(255,255,255,0.7)',
							cursor: 'pointer',
							fontSize: 11,
							display: 'flex',
							alignItems: 'center',
							gap: 4,
						}}
					>
						<span
							style={{
								width: 8,
								height: 8,
								borderRadius: '50%',
								backgroundColor: item.color,
							}}
						/>
						<span>{item.label}</span>
					</Box>
				))}
			</Group>
		</Box>
	);
};
