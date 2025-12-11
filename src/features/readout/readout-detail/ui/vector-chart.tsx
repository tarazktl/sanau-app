import { ActionIcon, Box } from '@mantine/core';
import { IconEye } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';

import { useEffect, useMemo, useRef, useState } from 'react';

import { openAppModal } from '@/features/modal/open-app-modal';

import { getPieGraph } from '@/entities/readout/api/readout-api';

import { TReactFC } from '@/shared';
import { MODAL_ID_VECTOR_CHART } from '@/shared/global-id/modal-id.constants';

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

const toScreenAngle = (angle: number) => {
	let a = (angle + 90) % 360;
	return a < 0 ? a + 360 : a;
};

const phaseDiff = (a: number, b: number) => {
	let d = Math.abs(a - b) % 360;
	return d > 180 ? 360 - d : d;
};

interface VectorChartProps {
	baseUDegree?: 'degreeUA' | 'degreeUB' | 'degreeUC';
	baseIDegree?: 'degreeIA' | 'degreeIB' | 'degreeIC';
	scaleDifference?: number; // насколько короче I относительно U
	width?: number;
	height?: number;
	meterId: string;
	deviceType: string;

	isModal?: boolean;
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
	scaleDifference = 0.35,
	width = 400,
	height = 400,
	meterId,
	deviceType,

	isModal = false,
}) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

	const { data } = useQuery<VectorDto>({
		queryKey: ['pie-graph', meterId],
		queryFn: () => getPieGraph({ meterId, deviceType }),
	});

	// const vectors = useMemo<VectorItem[]>(() => {
	// 	if (!data) return [];

	// 	return [
	// 		// U
	// 		{
	// 			label: 'Ua',
	// 			degree: data[baseUDegree] || 0,
	// 			value: data.ua,
	// 			color: '#FFC800',
	// 			type: 'U',
	// 		},
	// 		{
	// 			label: 'Ub',
	// 			degree: (data[baseUDegree] || 0) + (data.degreeUB - data.degreeUA),
	// 			value: data.ub,
	// 			color: '#44B96B',
	// 			type: 'U',
	// 		},
	// 		{
	// 			label: 'Uc',
	// 			degree: (data[baseUDegree] || 0) + (data.degreeUC - data.degreeUA),
	// 			value: data.uc,
	// 			color: '#FF4C2E',
	// 			type: 'U',
	// 		},

	// 		// I
	// 		{
	// 			label: 'Ia',
	// 			degree: data[baseIDegree] || 0,
	// 			value: data.ia,
	// 			color: '#FFD900',
	// 			type: 'I',
	// 		},
	// 		{
	// 			label: 'Ib',
	// 			degree: (data[baseIDegree] || 0) + (data.degreeIB - data.degreeIA),
	// 			value: data.ib,
	// 			color: '#78DF77',
	// 			type: 'I',
	// 		},
	// 		{
	// 			label: 'Ic',
	// 			degree: (data[baseIDegree] || 0) + (data.degreeIC - data.degreeIA),
	// 			value: data.ic,
	// 			color: '#FF6E00',
	// 			type: 'I',
	// 		},
	// 	];
	// }, [data, baseUDegree, baseIDegree]);

	const vectors = useMemo<VectorItem[]>(() => {
		if (!data) return [];

		const {
			degreeUA,
			degreeUB,
			degreeUC,
			degreeIA,
			degreeIB,
			degreeIC,
			ua,
			ub,
			uc,
			ia,
			ib,
			ic,
		} = data;

		// Поворачиваем всё на +90°, как в ТЗ
		const uaAngle = toScreenAngle(degreeUA ?? 0);
		const ubAngle = toScreenAngle(degreeUB ?? 0);
		const ucAngle = toScreenAngle(degreeUC ?? 0);

		const iaAngle = toScreenAngle(degreeIA ?? 0);
		const ibAngle = toScreenAngle(degreeIB ?? 0);
		const icAngle = toScreenAngle(degreeIC ?? 0);

		return [
			// -------- Напряжения --------
			{
				label: 'Ua',
				degree: uaAngle,
				value: ua,
				color: '#FFC800',
				type: 'U',
			},
			{
				label: 'Ub',
				degree: ubAngle,
				value: ub,
				color: '#44B96B',
				type: 'U',
			},
			{
				label: 'Uc',
				degree: ucAngle,
				value: uc,
				color: '#FF4C2E',
				type: 'U',
			},

			// -------- Токи (только по своим углам!) --------
			{
				label: 'Ia',
				degree: iaAngle,
				value: ia,
				color: '#FFD900',
				type: 'I',
			},
			{
				label: 'Ib',
				degree: ibAngle,
				value: ib,
				color: '#78DF77',
				type: 'I',
			},
			{
				label: 'Ic',
				degree: icAngle,
				value: ic,
				color: '#FF6E00',
				type: 'I',
			},
		];
	}, [data]);

	useEffect(() => {
		if (!canvasRef.current || !data) return;

		const canvas = canvasRef.current;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		// retina
		const dpr = window.devicePixelRatio || 1;
		canvas.style.width = `${width}px`;
		canvas.style.height = `${height}px`;
		canvas.width = width * dpr;
		canvas.height = height * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

		const centerX = width / 2;
		const centerY = height / 2;
		const radius = Math.min(centerX, centerY) - 30;

		const uVectors = vectors.filter((v) => v.type === 'U' && v.value > 0);
		const iVectors = vectors.filter((v) => v.type === 'I' && v.value > 0);

		const getMinMax = (items: VectorItem[]) => {
			if (!items.length) return { min: 0, max: 0 };

			const values = items.map((v) => v.value);
			const max = Math.max(...values);
			const nonZero = values.filter((v) => v > 0);
			const min = nonZero.length ? Math.min(...nonZero) : 0;
			return { min, max };
		};

		const { min: minU, max: maxU } = getMinMax(uVectors);
		const { min: minI, max: maxI } = getMinMax(iVectors);

		const maxLenU = radius;
		const minLenU = radius * 0.4;

		const maxLenI = radius * (1 - scaleDifference);
		const minLenI = maxLenI * 0.4;

		const calcLength = (
			value: number,
			min: number,
			max: number,
			minLen: number,
			maxLen: number
		) => {
			if (value <= 0) return 0;
			if (max <= 0 || max === min) return maxLen; // все одинаковые → одна длина

			const t = (value - min) / (max - min || 1); // [0,1]
			const clamped = Math.max(0, Math.min(1, t));
			return minLen + clamped * (maxLen - minLen);
		};

		// const polarToCartesian = (degree: number, length: number) => {
		// 	const radians = (degree - 90) * (Math.PI / 180);
		// 	const x = centerX + length * Math.cos(radians);
		// 	const y = centerY + length * Math.sin(radians);
		// 	return { x, y };
		// };

		const polarToCartesian = (degree: number, length: number) => {
			const radians = (degree * Math.PI) / 180;
			const x = centerX + length * Math.cos(radians);
			const y = centerY - length * Math.sin(radians); // минус, т.к. в Canvas ось Y направлена вниз
			return { x, y };
		};

		const clear = () => {
			ctx.clearRect(0, 0, width, height);
		};

		const drawGrid = () => {
			const step = 24; // размер клетки

			ctx.save();
			ctx.beginPath();
			ctx.strokeStyle = '#F3F4F7';
			ctx.lineWidth = 1;

			for (let x = 0; x <= width; x += step) {
				ctx.moveTo(x, 0);
				ctx.lineTo(x, height);
			}
			for (let y = 0; y <= height; y += step) {
				ctx.moveTo(0, y);
				ctx.lineTo(width, y);
			}
			ctx.stroke();
			ctx.restore();
		};

		const drawBaseCircle = () => {
			// круг
			ctx.beginPath();
			ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
			ctx.strokeStyle = '#E2E5EA';
			ctx.lineWidth = 1;
			ctx.stroke();

			// оси
			ctx.beginPath();
			ctx.moveTo(centerX, centerY - radius);
			ctx.lineTo(centerX, centerY + radius);
			ctx.moveTo(centerX - radius, centerY);
			ctx.lineTo(centerX + radius, centerY);
			ctx.strokeStyle = '#8F939B';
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
			if (length <= 0) return;

			const arrowLength = length - 10;
			const { x, y } = polarToCartesian(degree, arrowLength);
			const { x: outerX, y: outerY } = polarToCartesian(degree, length);

			const opacity = dimmed ? 0.18 : 1;

			ctx.save();
			ctx.globalAlpha = opacity;

			if (isActive) {
				ctx.shadowColor = color;
				ctx.shadowBlur = 6;
			}

			// линия
			ctx.beginPath();
			ctx.moveTo(centerX, centerY);
			ctx.lineTo(x, y);
			ctx.strokeStyle = color;
			ctx.lineWidth = isActive ? 3 : 2;
			ctx.stroke();

			// наконечник
			const headLength = 8;
			// const radians = (degree - 90) * (Math.PI / 180);
			const radians = (degree * Math.PI) / 180;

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

			// ----------- ЗНАЧЕНИЕ НА СТРЕЛКЕ -----------
			const valueX = (centerX + x) / 2;
			const valueY = (centerY + y) / 2;
			const labelText = value.toFixed(2);

			ctx.font = '13px system-ui, -apple-system, sans-serif';
			const paddingX = 4;
			const paddingY = 2;
			const textWidth = ctx.measureText(labelText).width;

			const bgX = valueX - textWidth / 2 - paddingX;
			const bgY = valueY - 10;
			const bgWidth = textWidth + paddingX * 2;
			const bgHeight = 14;
			const radiusBg = 6;

			// --- вычисляем стиль плашки в зависимости от цвета стрелки ---
			const isLightColor = color === '#FFC800' || color === '#FFD900'; // Ua/Ia
			const bubbleBg = 'rgba(255,255,255,0.96)'; // всегда почти белый
			const bubbleBorder = isLightColor ? color : 'rgba(0,0,0,0.06)';
			const textColor = isLightColor ? '#3A3A3A' : color;

			// фон + бордер
			ctx.save();
			ctx.globalAlpha = dimmed ? 0.7 : 0.9;
			ctx.beginPath();
			ctx.moveTo(bgX + radiusBg, bgY);
			ctx.lineTo(bgX + bgWidth - radiusBg, bgY);
			ctx.quadraticCurveTo(bgX + bgWidth, bgY, bgX + bgWidth, bgY + radiusBg);
			ctx.lineTo(bgX + bgWidth, bgY + bgHeight - radiusBg);
			ctx.quadraticCurveTo(
				bgX + bgWidth,
				bgY + bgHeight,
				bgX + bgWidth - radiusBg,
				bgY + bgHeight
			);
			ctx.lineTo(bgX + radiusBg, bgY + bgHeight);
			ctx.quadraticCurveTo(bgX, bgY + bgHeight, bgX, bgY + bgHeight - radiusBg);
			ctx.lineTo(bgX, bgY + radiusBg);
			ctx.quadraticCurveTo(bgX, bgY, bgX + radiusBg, bgY);
			ctx.fillStyle = bubbleBg;
			ctx.fill();
			ctx.strokeStyle = bubbleBorder;
			ctx.lineWidth = 1;
			ctx.stroke();
			ctx.restore();

			// сам текст
			ctx.fillStyle = textColor;
			ctx.fillText(labelText, valueX - textWidth / 2, bgY + 10);

			// подпись снаружи
			ctx.font = isActive
				? 'bold 14px system-ui, -apple-system, sans-serif'
				: '14px system-ui, -apple-system, sans-serif';
			ctx.fillStyle = color;
			ctx.fillText(label, outerX, outerY);

			ctx.restore();
		};

		clear();
		drawGrid();
		drawBaseCircle();

		vectors.forEach((v) => {
			const isActive = hoveredLabel === v.label;
			const dimmed = !!hoveredLabel && hoveredLabel !== v.label;

			const len =
				v.type === 'U'
					? calcLength(v.value, minU, maxU, minLenU, maxLenU)
					: calcLength(v.value, minI, maxI, minLenI, maxLenI);

			drawArrow(v.degree, len, v.label, v.color, v.value, isActive, dimmed);
		});
	}, [
		data,
		vectors,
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
					color: '#888',
					fontSize: 14,
				}}
			>
				Нет данных
			</Box>
		);
	}

	return (
		<Box
			style={{
				position: 'relative',
				width,
				height,
			}}
		>
			<canvas ref={canvasRef} />
			{!isModal ? (
				<ActionIcon
					variant="transparent"
					size="sm"
					color="gray"
					aria-label="Показать векторную диаграмму"
					style={{
						position: 'absolute',
						top: 4,
						right: 4,
						pointerEvents: 'auto',
						zIndex: 10,
						cursor: 'pointer',
						transition: 'opacity 0.2s ease',
						opacity: 0.8,
						'&:hover': {
							opacity: 1,
						},
					}}
					onClick={() => {
						openAppModal(MODAL_ID_VECTOR_CHART, {
							title: 'Векторная диаграмма',
							innerProps: {
								formProps: {
									meterId,
									deviceType,
								},
							},
						});
					}}
				>
					<IconEye size={20} />
				</ActionIcon>
			) : null}

			{/* Легенда 2x3, как на макете */}
			<Box
				style={{
					position: 'absolute',
					left: '50%',
					transform: 'translateX(-50%)',
					bottom: 4,
					// display: 'grid',
					// gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
					// gap: 6,
					display: 'flex',
					flexWrap: 'nowrap',
					justifyContent: 'center',
					gap: 6,
					pointerEvents: 'auto',
				}}
			>
				{vectors.map((item) => {
					const isActive = hoveredLabel === item.label;

					return (
						<Box
							key={item.label}
							onMouseEnter={() => setHoveredLabel(item.label)}
							onMouseLeave={() => setHoveredLabel(null)}
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: 6,
								padding: '4px 10px',
								borderRadius: 999,
								border: `1px solid ${item.color}`,
								backgroundColor: isActive
									? 'rgba(255,255,255,0.96)'
									: 'rgba(255,255,255,0.86)',
								boxShadow: isActive
									? '0 0 0 1px rgba(0,0,0,0.04), 0 4px 10px rgba(0,0,0,0.08)'
									: '0 0 0 1px rgba(0,0,0,0.02)',
								cursor: 'pointer',
								fontSize: 12,
								fontWeight: isActive ? 600 : 500,
								color: '#13141A',
								userSelect: 'none',
								transition:
									'transform 120ms ease, box-shadow 120ms ease, background-color 120ms ease',
								transform: isActive ? 'translateY(-1px)' : 'translateY(0)',
							}}
						>
							<span
								style={{
									width: 10,
									height: 10,
									borderRadius: '50%',
									backgroundColor: item.color,
									flexShrink: 0,
								}}
							/>
							<span>{item.label}</span>
						</Box>
					);
				})}
			</Box>
		</Box>
	);
};
