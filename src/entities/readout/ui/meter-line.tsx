'use client';

import React, { useEffect, useState } from 'react';

type MeterType = 'electric' | 'water' | 'gas' | 'warm';

interface MeterTimelineProps {
	meterType: MeterType;
	checkTime?: string; // ISO date string
	//startTime?: string; // ISO date string
}

const MeterTimeline: React.FC<MeterTimelineProps> = ({
	meterType,
	checkTime,
	//startTime,
}) => {
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	// Сроки поверки в годах
	const expirationYears: Record<MeterType, number> = {
		electric: 8,
		water: 5,
		gas: 5,
		warm: 5,
	};

	// Названия счетчиков
	const meterNames: Record<MeterType, string> = {
		electric: 'Электросчетчик',
		water: 'Водосчетчик',
		gas: 'Газовый счетчик',
		warm: 'Теплосчетчик',
	};

	// Цвета для каждого типа
	const meterColors: Record<MeterType, string> = {
		electric: '#3b82f6',
		water: '#06b6d4',
		gas: '#f59e0b',
		warm: '#ef4444',
	};

	// Функция для парсинга даты (с поддержкой формата без Z)
	const parseDate = (dateString: string): Date | null => {
		try {
			// Если нет Z в конце, добавляем его
			// const normalizedDate = dateString.includes('Z')
			// 	? dateString
			// 	: `${dateString}Z`;
			const date = new Date(dateString);

			// Проверяем валидность даты
			if (isNaN(date.getTime())) {
				return null;
			}

			return date;
		} catch (error) {
			console.error('Invalid date format:', dateString);
			return null;
		}
	};

	const today = new Date();
	// const firstDateParsed = startTime
	// 	? parseDate(startTime)
	// 	: checkTime
	// 		? parseDate(checkTime)
	// 		: null;
	const secondDateParsed = checkTime ? parseDate(checkTime) : null;

	// Если даты невалидны, показываем ошибку
	// if (!secondDateParsed) {
	// 	return (
	// 		<>
	// 			<style jsx>{`
	// 				.error-container {
	// 					background: white;
	// 					border-radius: 16px;
	// 					padding: 2rem;
	// 					margin: 1rem 0;
	// 					border: 2px solid #fee2e2;
	// 					text-align: center;
	// 				}
	// 				.error-icon {
	// 					font-size: 3rem;
	// 					margin-bottom: 1rem;
	// 				}
	// 				.error-title {
	// 					font-size: 1.25rem;
	// 					font-weight: 600;
	// 					color: #dc2626;
	// 					margin-bottom: 0.5rem;
	// 				}
	// 				.error-message {
	// 					color: #6b7280;
	// 					font-size: 0.875rem;
	// 				}
	// 			`}</style>
	// 			<div className="error-container">
	// 				<div className="error-icon">⚠️</div>
	// 				<div className="error-title">Ошибка данных</div>
	// 				<div className="error-message">Некорректный формат даты</div>
	// 			</div>
	// 		</>
	// 	);
	// }

	const firstDate = parseDate(checkTime ?? '');
	const secondDate = secondDateParsed || today;

	// Вычисляем дату окончания срока
	const expirationDate = new Date(firstDate ?? new Date());
	expirationDate.setFullYear(
		expirationDate.getFullYear() + expirationYears[meterType]
	);

	// Форматирование даты
	const formatDate = (date: Date) => {
		return date.toLocaleDateString('ru-RU', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
		});
	};

	// Вычисляем прогресс (0-100%)
	const calculateProgress = () => {
		const total = expirationDate.getTime() - (firstDate?.getTime() ?? 0);
		const elapsed = today.getTime() - (firstDate?.getTime() ?? 0);
		return Math.min(100, Math.max(0, (elapsed / total) * 100));
	};

	const progress = calculateProgress();
	const daysLeft = Math.ceil(
		(expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
	);
	const isExpired = daysLeft < 0;
	const isWarning = daysLeft > 0 && daysLeft < 180; // Предупреждение за 6 месяцев

	// Определяем позиции точек на timeline
	const getPointPosition = (date: Date) => {
		const total = expirationDate.getTime() - (firstDate?.getTime() ?? 0);
		const elapsed = date.getTime() - (firstDate?.getTime() ?? 0);
		return Math.min(100, Math.max(0, (elapsed / total) * 100));
	};

	const hasCheckTime = !!checkTime;

	// Если просрочен, показываем специальный блок
	if (isExpired) {
		const daysExpired = Math.abs(daysLeft);

		return (
			<>
				<style jsx>{`
					@keyframes shake {
						0%,
						100% {
							transform: translateX(0);
						}
						10%,
						30%,
						50%,
						70%,
						90% {
							transform: translateX(-4px);
						}
						20%,
						40%,
						60%,
						80% {
							transform: translateX(4px);
						}
					}

					@keyframes warningPulse {
						0%,
						100% {
							box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
						}
						50% {
							box-shadow: 0 0 0 20px rgba(239, 68, 68, 0);
						}
					}

					.expired-container {
						background: white;
						border-radius: 20px;
						padding: 2rem;
						margin: 1rem 0;
						border: 3px solid #ef4444;
						box-shadow: 0 10px 40px rgba(239, 68, 68, 0.2);
						opacity: ${mounted ? 1 : 0};
						transform: translateY(${mounted ? 0 : 20}px);
						transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
						position: relative;
						overflow: hidden;
					}

					.expired-background {
						position: absolute;
						top: 0;
						left: 0;
						right: 0;
						bottom: 0;
						background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
						opacity: 0.5;
						z-index: 0;
					}

					.expired-content {
						position: relative;
						z-index: 1;
					}

					.expired-header {
						display: flex;
						align-items: center;
						gap: 1rem;
						margin-bottom: 1.5rem;
						padding-bottom: 1.5rem;
						border-bottom: 2px solid #fecaca;
					}

					.expired-icon-container {
						width: 70px;
						height: 70px;
						background: linear-gradient(135deg, #ef4444, #dc2626);
						border-radius: 20px;
						display: flex;
						align-items: center;
						justify-content: center;
						font-size: 2.5rem;
						animation:
							shake 3s ease-in-out infinite,
							warningPulse 2s ease-in-out infinite;
						box-shadow: 0 8px 24px rgba(239, 68, 68, 0.4);
					}

					.expired-info {
						flex: 1;
					}

					.expired-title {
						font-size: 1.5rem;
						font-weight: 700;
						color: #dc2626;
						margin-bottom: 0.25rem;
					}

					.expired-subtitle {
						font-size: 0.9rem;
						color: #991b1b;
						font-weight: 600;
					}

					.expired-badge {
						background: #dc2626;
						color: white;
						padding: 0.75rem 1.5rem;
						border-radius: 12px;
						font-weight: 700;
						font-size: 1rem;
						box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
						white-space: nowrap;
					}

					.expired-details {
						background: white;
						border-radius: 16px;
						padding: 1.5rem;
						margin-top: 1.5rem;
						border: 2px solid #fecaca;
					}

					.detail-row {
						display: flex;
						justify-content: space-between;
						align-items: center;
						padding: 0.75rem 0;
						border-bottom: 1px solid #fee2e2;
					}

					.detail-row:last-child {
						border-bottom: none;
					}

					.detail-label {
						font-size: 0.875rem;
						color: #6b7280;
						font-weight: 500;
					}

					.detail-value {
						font-size: 0.875rem;
						color: #1f2937;
						font-weight: 600;
					}

					.expired-action {
						margin-top: 1.5rem;
						display: flex;
						gap: 1rem;
					}

					.action-button {
						flex: 1;
						padding: 1rem;
						border-radius: 12px;
						font-weight: 600;
						font-size: 0.95rem;
						border: none;
						cursor: pointer;
						transition: all 0.3s ease;
						display: flex;
						align-items: center;
						justify-content: center;
						gap: 0.5rem;
					}

					.action-primary {
						background: linear-gradient(135deg, #ef4444, #dc2626);
						color: white;
						box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
					}

					.action-primary:hover {
						transform: translateY(-2px);
						box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
					}

					.action-secondary {
						background: white;
						color: #dc2626;
						border: 2px solid #fecaca;
					}

					.action-secondary:hover {
						background: #fef2f2;
						border-color: #ef4444;
					}

					@media (max-width: 768px) {
						.expired-container {
							padding: 1.5rem;
						}

						.expired-header {
							flex-wrap: wrap;
						}

						.expired-icon-container {
							width: 60px;
							height: 60px;
							font-size: 2rem;
						}

						.expired-title {
							font-size: 1.25rem;
						}

						.expired-badge {
							width: 100%;
							text-align: center;
							margin-top: 1rem;
						}

						.expired-action {
							flex-direction: column;
						}
					}
				`}</style>

				<div className="expired-container">
					<div className="expired-background" />
					<div className="expired-content">
						<div className="expired-header">
							<div className="expired-icon-container">
								{meterType === 'electric' && '⚡'}
								{meterType === 'water' && '💧'}
								{meterType === 'gas' && '🔥'}
								{meterType === 'warm' && '🌡️'}
							</div>
							<div className="expired-info">
								<div className="expired-title">{meterNames[meterType]}</div>
								<div className="expired-subtitle">Требуется поверка</div>
							</div>
							<div className="expired-badge">
								❌ Просрочен на {daysExpired}{' '}
								{daysExpired === 1 ? 'день' : daysExpired < 5 ? 'дня' : 'дней'}
							</div>
						</div>

						<div className="expired-details">
							{/* <div className="detail-row">
								<span className="detail-label">Дата установки/поверки:</span>
								<span className="detail-value">{formatDate(firstDate)}</span>
							</div> */}
							{secondDateParsed && (
								<div className="detail-row">
									<span className="detail-label">Последняя поверка:</span>
									<span className="detail-value">
										{formatDate(secondDateParsed)}
									</span>
								</div>
							)}
							<div className="detail-row">
								<span className="detail-label">Срок истёк:</span>
								<span className="detail-value">
									{formatDate(expirationDate)}
								</span>
							</div>
							<div className="detail-row">
								<span className="detail-label">Нормативный срок:</span>
								<span className="detail-value">
									{expirationYears[meterType]} лет
								</span>
							</div>
						</div>

						<div className="expired-action">
							<button className="action-button action-primary">
								<span>📞</span>
								<span>Заказать поверку</span>
							</button>
							<button className="action-button action-secondary">
								<span>📋</span>
								<span>Подробнее</span>
							</button>
						</div>
					</div>
				</div>
			</>
		);
	}

	// Обычное отображение для активных счетчиков
	return (
		<>
			<style jsx>{`
				@keyframes iconPulse {
					0%,
					100% {
						transform: scale(1);
						box-shadow: 0 0 0 0 ${meterColors[meterType]};
					}
					50% {
						transform: scale(1.05);
						box-shadow: 0 0 0 8px transparent;
					}
				}

				@keyframes warningPulse {
					0%,
					100% {
						transform: scale(1);
					}
					50% {
						transform: scale(1.05);
					}
				}

				@keyframes progressGlow {
					0%,
					100% {
						opacity: 0.8;
					}
					50% {
						opacity: 1;
					}
				}

				@keyframes todayBounce {
					0%,
					100% {
						transform: scale(1);
					}
					50% {
						transform: scale(1.15);
					}
				}

				@keyframes pulse {
					0%,
					100% {
						transform: scale(1);
						opacity: 0.3;
					}
					50% {
						transform: scale(1.8);
						opacity: 0;
					}
				}

				@keyframes fadeInUp {
					from {
						opacity: 0;
						transform: translateY(10px);
					}
					to {
						opacity: 1;
						transform: translateY(0);
					}
				}

				@keyframes fadeInDown {
					from {
						opacity: 0;
						transform: translateY(-10px);
					}
					to {
						opacity: 1;
						transform: translateY(0);
					}
				}

				.meter-timeline {
					background: white;
					border-radius: 20px;
					padding: 2rem;
					margin: 1rem 0;
					box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
					border: 1px solid #e5e7eb;
					opacity: ${mounted ? 1 : 0};
					transform: translateY(${mounted ? 0 : 20}px);
					transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
				}

				.meter-header {
					display: flex;
					align-items: center;
					gap: 1rem;
					margin-bottom: 2.5rem;
					padding-bottom: 1.5rem;
					border-bottom: 2px solid #f3f4f6;
				}

				.meter-icon {
					font-size: 2.5rem;
					width: 60px;
					height: 60px;
					display: flex;
					align-items: center;
					justify-content: center;
					background: ${meterColors[meterType]}15;
					border-radius: 16px;
					border: 2px solid ${meterColors[meterType]};
					animation: iconPulse 2s ease-in-out infinite;
				}

				.meter-info {
					flex: 1;
				}

				.meter-name {
					font-size: 1.5rem;
					font-weight: 700;
					color: #1f2937;
					margin-bottom: 0.25rem;
				}

				.meter-duration {
					font-size: 0.9rem;
					color: #6b7280;
					font-weight: 500;
				}

				.meter-status {
					display: flex;
					align-items: center;
					gap: 0.5rem;
					padding: 0.75rem 1.25rem;
					border-radius: 12px;
					font-weight: 600;
					font-size: 0.95rem;
					transition: all 0.3s ease;
					white-space: nowrap;
				}

				.meter-status.active {
					background: #d1fae5;
					color: #065f46;
					border: 2px solid #10b981;
				}

				.meter-status.warning {
					background: #fef3c7;
					color: #92400e;
					border: 2px solid #f59e0b;
					animation: warningPulse 2s ease-in-out infinite;
				}

				.status-icon {
					font-size: 1.2rem;
				}

				.timeline-wrapper {
					position: relative;
					padding: 3.5rem 0;
				}

				.timeline-track {
					position: relative;
					height: 6px;
					background: #e5e7eb;
					border-radius: 10px;
					overflow: visible;
				}

				.timeline-progress {
					position: absolute;
					left: 0;
					top: 0;
					height: 100%;
					border-radius: 10px;
					transition: width 1.5s cubic-bezier(0.16, 1, 0.3, 1);
					box-shadow: 0 0 20px ${meterColors[meterType]}50;
					animation: progressGlow 2s ease-in-out infinite;
				}

				.timeline-point {
					position: absolute;
					top: 50%;
					transform: translate(-50%, -50%);
					z-index: 10;
				}

				.point-marker {
					width: 20px;
					height: 20px;
					border-radius: 50%;
					border: 4px solid white;
					box-shadow:
						0 0 0 2px ${meterColors[meterType]},
						0 4px 12px rgba(0, 0, 0, 0.15);
					transition: all 0.3s ease;
					cursor: pointer;
				}

				.timeline-point:hover .point-marker {
					transform: scale(1.3);
					box-shadow:
						0 0 0 3px ${meterColors[meterType]},
						0 6px 20px rgba(0, 0, 0, 0.2);
				}

				.today-marker {
					width: 24px;
					height: 24px;
					background: linear-gradient(135deg, #10b981, #059669);
					border: 4px solid white;
					position: relative;
					animation: todayBounce 2s ease-in-out infinite;
					box-shadow:
						0 0 0 3px #10b981,
						0 4px 12px rgba(16, 185, 129, 0.3);
				}

				.today-pulse {
					position: absolute;
					inset: -8px;
					border-radius: 50%;
					background: #10b981;
					opacity: 0.3;
					animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
				}

				.point-label {
					position: absolute;
					white-space: nowrap;
					text-align: center;
					transition: all 0.3s ease;
					cursor: pointer;
					padding: 0.5rem;
				}

				.start-point .point-label,
				.check-point .point-label {
					top: calc(100% + 25px);
					left: 50%;
					transform: translateX(-50%);
				}

				.today-point .point-label,
				.end-point .point-label {
					bottom: calc(100% + 25px);
					left: 50%;
					transform: translateX(-50%);
				}

				.point-date {
					font-size: 0.95rem;
					font-weight: 700;
					color: #1f2937;
					margin-bottom: 0.25rem;
				}

				.point-title {
					font-size: 0.75rem;
					font-weight: 600;
					color: #6b7280;
					text-transform: uppercase;
					letter-spacing: 0.05em;
				}

				.today-label .point-date {
					color: #059669;
					font-size: 1.1rem;
				}

				.today-label .point-title {
					color: #10b981;
				}

				.start-point {
					animation: fadeInUp 0.6s ease-out 0.2s both;
				}

				.check-point {
					animation: fadeInUp 0.6s ease-out 0.4s both;
				}

				.today-point {
					animation: fadeInDown 0.6s ease-out 0.6s both;
				}

				.end-point {
					animation: fadeInDown 0.6s ease-out 0.8s both;
				}

				@media (max-width: 768px) {
					.meter-timeline {
						padding: 1.5rem;
					}

					.meter-header {
						flex-wrap: wrap;
					}

					.meter-icon {
						width: 50px;
						height: 50px;
						font-size: 2rem;
					}

					.meter-name {
						font-size: 1.25rem;
					}

					.meter-status {
						width: 100%;
						justify-content: center;
						margin-top: 1rem;
					}

					.point-date {
						font-size: 0.8rem;
					}

					.point-title {
						font-size: 0.65rem;
					}

					.timeline-wrapper {
						padding: 4rem 0;
					}
				}

				@media (max-width: 480px) {
					.point-marker {
						width: 16px;
						height: 16px;
					}

					.today-marker {
						width: 20px;
						height: 20px;
					}
				}
			`}</style>

			<div className="meter-timeline">
				<div className="meter-header">
					<div className="meter-icon">
						{meterType === 'electric' && '⚡'}
						{meterType === 'water' && '💧'}
						{meterType === 'gas' && '🔥'}
						{meterType === 'warm' && '🌡️'}
					</div>
					<div className="meter-info">
						<h3 className="meter-name">{meterNames[meterType]}</h3>
						<p className="meter-duration">
							Срок поверки: {expirationYears[meterType]} лет
						</p>
					</div>
					<div className={`meter-status ${isWarning ? 'warning' : 'active'}`}>
						{isWarning ? (
							<>
								<span className="status-icon">⚠️</span>
								<span className="status-text">
									{daysLeft}{' '}
									{daysLeft === 1 ? 'день' : daysLeft < 5 ? 'дня' : 'дней'}
								</span>
							</>
						) : (
							<>
								<span className="status-icon">✅</span>
								<span className="status-text">
									{daysLeft}{' '}
									{daysLeft === 1 ? 'день' : daysLeft < 5 ? 'дня' : 'дней'}
								</span>
							</>
						)}
					</div>
				</div>

				<div className="timeline-wrapper">
					<div className="timeline-track">
						{/* Прогресс бар */}
						<div
							className="timeline-progress"
							style={{
								width: `${progress}%`,
								background: `linear-gradient(90deg, ${meterColors[meterType]}, ${meterColors[meterType]}dd)`,
							}}
						/>

						{/* Точка: Дата начала (startTime или checkTime) */}
						<div className="timeline-point start-point" style={{ left: '0%' }}>
							<div
								className="point-marker"
								style={{ backgroundColor: meterColors[meterType] }}
							/>
							{/* <div className="point-label">
								<div className="point-date">{formatDate(firstDate)}</div>
								<div className="point-title">
									{hasStartTime ? 'Установка' : 'Поверка'}
								</div>
							</div> */}
						</div>

						{/* Точка: Дата поверки (если есть startTime) */}
						{/* {hasStartTime && hasCheckTime && secondDateParsed && (
							<div
								className="timeline-point check-point"
								style={{ left: `${getPointPosition(secondDateParsed)}%` }}
							>
								<div
									className="point-marker"
									style={{ backgroundColor: meterColors[meterType] }}
								/>
								<div className="point-label">
									<div className="point-date">
										{formatDate(secondDateParsed)}
									</div>
									<div className="point-title">Поверка</div>
								</div>
							</div>
						)} */}

						{/* Точка: Сегодня */}
						<div
							className="timeline-point today-point"
							style={{ left: `${progress}%` }}
						>
							<div className="point-marker today-marker">
								<div className="today-pulse" />
							</div>
							<div className="point-label today-label">
								<div className="point-date">Сегодня</div>
								<div className="point-title">{formatDate(today)}</div>
							</div>
						</div>

						{/* Точка: Окончание срока */}
						<div className="timeline-point end-point" style={{ left: '100%' }}>
							<div
								className="point-marker"
								style={{
									backgroundColor: isWarning
										? '#f59e0b'
										: meterColors[meterType],
								}}
							/>
							<div className="point-label">
								<div className="point-date">{formatDate(expirationDate)}</div>
								<div className="point-title">Окончание</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default MeterTimeline;
