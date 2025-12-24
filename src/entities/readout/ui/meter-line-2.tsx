'use client';

import React, { useEffect, useMemo, useState } from 'react';

type MeterType = 'electric' | 'water' | 'gas' | 'warm';

export interface MeterTimelineProps {
	meterType: MeterType;
	checkTime?: string; // ISO 8601 (with Z or without Z)
}

type MeterMeta = {
	title: string;
	years: number;
	color: string;
	icon: string;
};

const META: Record<MeterType, MeterMeta> = {
	electric: { title: 'Электросчетчик', years: 8, color: '#3b82f6', icon: '⚡' },
	water: { title: 'Водосчетчик', years: 5, color: '#06b6d4', icon: '💧' },
	gas: { title: 'Газовый счетчик', years: 5, color: '#f59e0b', icon: '🔥' },
	warm: { title: 'Теплосчетчик', years: 5, color: '#ef4444', icon: '🌡️' },
};

const MS_DAY = 1000 * 60 * 60 * 24;

// function parseIsoLoose(value?: string): Date | null {
// 	if (!value) return null;
// 	try {
// 		const normalized = value.includes('Z') ? value : `${value}Z`;
// 		const d = new Date(normalized);
// 		return Number.isNaN(d.getTime()) ? null : d;
// 	} catch {
// 		return null;
// 	}
// }
export function parseBackendDate(value?: string): Date | null {
	if (!value) return null;
	const s = value.trim();

	// 1) "31.07.2024, 20:09"
	{
		const m = s.match(/^(\d{2})\.(\d{2})\.(\d{4}),\s*(\d{2}):(\d{2})$/);
		if (m) {
			const [, dd, mm, yyyy, HH, MM] = m;
			const d = new Date(
				Number(yyyy),
				Number(mm) - 1,
				Number(dd),
				Number(HH),
				Number(MM),
				0,
				0
			);
			return Number.isNaN(d.getTime()) ? null : d;
		}
	}

	// 2) "2024-07-31T15:05:34.608" (или без миллисекунд)
	{
		const m = s.match(
			/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/
		);
		if (m) {
			const [, yyyy, mm, dd, HH, MM, SS = '0', MS = '0'] = m;

			// миллисекунды: "6" -> 600, "60" -> 600, "608" -> 608
			const ms =
				MS.length === 1
					? Number(MS) * 100
					: MS.length === 2
						? Number(MS) * 10
						: Number(MS);

			const d = new Date(
				Number(yyyy),
				Number(mm) - 1,
				Number(dd),
				Number(HH),
				Number(MM),
				Number(SS),
				ms
			);
			return Number.isNaN(d.getTime()) ? null : d;
		}
	}

	// 3) Если вдруг прилетит ISO c Z или +05:00 — пусть JS сам разрулит
	// (тут уже таймзона явно указана)
	{
		const d = new Date(s);
		return Number.isNaN(d.getTime()) ? null : d;
	}
}

function addYears(date: Date, years: number) {
	const d = new Date(date);
	d.setFullYear(d.getFullYear() + years);
	return d;
}

function clamp(n: number, min: number, max: number) {
	return Math.min(max, Math.max(min, n));
}

function formatRuDate(d: Date) {
	return d.toLocaleDateString('ru-RU', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
	});
}

function pluralDaysRu(n: number) {
	const abs = Math.abs(n);
	const mod10 = abs % 10;
	const mod100 = abs % 100;
	if (mod100 >= 11 && mod100 <= 14) return 'дней';
	if (mod10 === 1) return 'день';
	if (mod10 >= 2 && mod10 <= 4) return 'дня';
	return 'дней';
}

export const MeterTimeline2: React.FC<MeterTimelineProps> = ({
	meterType,
	checkTime,
}) => {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	const meta = META[meterType];

	const model = useMemo(() => {
		const today = new Date();
		const checkDate = parseBackendDate(checkTime);
		if (!checkTime) return { error: 'missing' as const };
		if (!checkDate) return { error: 'invalid' as const };

		const expirationDate = addYears(checkDate, meta.years);

		const total = expirationDate.getTime() - checkDate.getTime();
		const elapsed = today.getTime() - checkDate.getTime();
		const progress = total <= 0 ? 100 : clamp((elapsed / total) * 100, 0, 100);

		const daysLeft = Math.ceil(
			(expirationDate.getTime() - today.getTime()) / MS_DAY
		);

		const getPos = (d: Date) => {
			const t = expirationDate.getTime() - checkDate.getTime();
			if (t <= 0) return 100;
			return clamp(((d.getTime() - checkDate.getTime()) / t) * 100, 0, 100);
		};

		return {
			today,
			checkDate,
			expirationDate,
			progress,
			daysLeft,
			isExpired: daysLeft < 0,
			isWarning: daysLeft <= 180 && daysLeft >= 0,
			getPos,
		};
	}, [checkTime, meta.years]);

	// Error UI
	if ('error' in model) {
		const isMissing = model.error === 'missing';
		return (
			<>
				<style jsx>{`
					.error {
						background: #fff;
						border-radius: 16px;
						padding: 2rem;
						margin: 1rem 0;
						border: 2px solid #fee2e2;
						text-align: center;
						box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
					}
					.icon {
						font-size: 3rem;
						margin-bottom: 1rem;
					}
					.title {
						font-size: 1.25rem;
						font-weight: 700;
						color: #dc2626;
						margin-bottom: 0.5rem;
					}
					.msg {
						color: #6b7280;
						font-size: 0.95rem;
					}
				`}</style>

				<div className="error" role="alert" aria-live="polite">
					<div className="icon">⚠️</div>
					<div className="title">Ошибка данных</div>
					<div className="msg">
						{isMissing
							? 'Не передана дата поверки (checkTime)'
							: 'Некорректный формат даты'}
					</div>
				</div>
			</>
		);
	}

	const {
		today,
		checkDate,
		expirationDate,
		progress,
		daysLeft,
		isExpired,
		isWarning,
		getPos,
	} = model;

	// Expired mode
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
							box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.45);
						}
						50% {
							box-shadow: 0 0 0 22px rgba(239, 68, 68, 0);
						}
					}

					.wrap {
						background: #fff;
						border-radius: 20px;
						padding: 2rem;
						margin: 1rem 0;
						border: 3px solid #ef4444;
						box-shadow: 0 10px 40px rgba(239, 68, 68, 0.2);
						position: relative;
						overflow: hidden;

						opacity: ${mounted ? 1 : 0};
						transform: translateY(${mounted ? 0 : 16}px);
						transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
					}

					.bg {
						position: absolute;
						inset: 0;
						background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
						opacity: 0.55;
					}

					.content {
						position: relative;
						z-index: 1;
					}

					.head {
						display: flex;
						align-items: center;
						gap: 1rem;
						margin-bottom: 1.5rem;
						padding-bottom: 1.5rem;
						border-bottom: 2px solid #fecaca;
					}

					.ic {
						width: 70px;
						height: 70px;
						border-radius: 20px;
						display: grid;
						place-items: center;
						font-size: 2.5rem;
						background: linear-gradient(135deg, #ef4444, #dc2626);
						box-shadow: 0 8px 24px rgba(239, 68, 68, 0.35);
						animation:
							shake 3s ease-in-out infinite,
							warningPulse 2s ease-in-out infinite;
					}

					.info {
						flex: 1;
						min-width: 0;
					}

					.title {
						font-size: 1.5rem;
						font-weight: 800;
						color: #dc2626;
						margin-bottom: 0.25rem;
					}

					.sub {
						font-size: 0.95rem;
						font-weight: 700;
						color: #991b1b;
					}

					.badge {
						background: #dc2626;
						color: #fff;
						padding: 0.75rem 1.25rem;
						border-radius: 12px;
						font-weight: 800;
						font-size: 0.95rem;
						box-shadow: 0 4px 12px rgba(220, 38, 38, 0.28);
						white-space: nowrap;
					}

					.panel {
						background: #fff;
						border-radius: 16px;
						padding: 1.25rem 1.5rem;
						border: 2px solid #fecaca;
					}

					.row {
						display: flex;
						justify-content: space-between;
						gap: 1rem;
						padding: 0.75rem 0;
						border-bottom: 1px solid #fee2e2;
					}
					.row:last-child {
						border-bottom: none;
					}

					.label {
						color: #6b7280;
						font-weight: 600;
						font-size: 0.9rem;
					}

					.value {
						color: #1f2937;
						font-weight: 800;
						font-size: 0.9rem;
						text-align: right;
					}

					.actions {
						margin-top: 1.5rem;
						display: flex;
						gap: 1rem;
					}

					.btn {
						flex: 1;
						border-radius: 12px;
						padding: 1rem;
						font-weight: 800;
						font-size: 0.95rem;
						border: none;
						cursor: pointer;
						transition:
							transform 0.25s ease,
							box-shadow 0.25s ease,
							background 0.25s ease;
						display: inline-flex;
						align-items: center;
						justify-content: center;
						gap: 0.5rem;
					}

					.primary {
						color: #fff;
						background: linear-gradient(135deg, #ef4444, #dc2626);
						box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
					}
					.primary:hover {
						transform: translateY(-2px);
						box-shadow: 0 8px 22px rgba(239, 68, 68, 0.4);
					}

					.secondary {
						background: #fff;
						color: #dc2626;
						border: 2px solid #fecaca;
					}
					.secondary:hover {
						background: #fef2f2;
						transform: translateY(-2px);
					}

					@media (max-width: 768px) {
						.wrap {
							padding: 1.5rem;
						}
						.head {
							flex-wrap: wrap;
						}
						.ic {
							width: 60px;
							height: 60px;
							font-size: 2.1rem;
						}
						.title {
							font-size: 1.25rem;
						}
						.badge {
							width: 100%;
							text-align: center;
							margin-top: 0.75rem;
						}
						.actions {
							flex-direction: column;
						}
					}
				`}</style>

				<div
					className="wrap"
					role="region"
					aria-label="Срок поверки: просрочено"
				>
					<div className="bg" />
					<div className="content">
						<div className="head">
							<div className="ic" aria-hidden="true">
								{meta.icon}
							</div>

							<div className="info">
								<div className="title">{meta.title}</div>
								<div className="sub">Требуется поверка</div>
							</div>

							<div className="badge">
								❌ Просрочен на {daysExpired} {pluralDaysRu(daysExpired)}
							</div>
						</div>

						<div className="panel">
							<div className="row">
								<span className="label">Дата поверки:</span>
								<span className="value">{formatRuDate(checkDate)}</span>
							</div>
							<div className="row">
								<span className="label">Срок истёк:</span>
								<span className="value">{formatRuDate(expirationDate)}</span>
							</div>
							<div className="row">
								<span className="label">Нормативный срок:</span>
								<span className="value">{meta.years} лет</span>
							</div>
						</div>

						<div className="actions">
							<button className="btn primary" type="button">
								<span aria-hidden="true">📞</span>
								<span>Заказать поверку</span>
							</button>
							<button className="btn secondary" type="button">
								<span aria-hidden="true">📋</span>
								<span>Подробнее</span>
							</button>
						</div>
					</div>
				</div>
			</>
		);
	}

	// Normal mode
	const statusClass = isWarning ? 'warning' : 'active';

	return (
		<>
			<style jsx>{`
				@keyframes iconPulse {
					0%,
					100% {
						transform: scale(1);
						box-shadow: 0 0 0 0 ${meta.color};
					}
					50% {
						transform: scale(1.06);
						box-shadow: 0 0 0 8px transparent;
					}
				}

				@keyframes warningPulse {
					0%,
					100% {
						transform: scale(1);
					}
					50% {
						transform: scale(1.06);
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
						opacity: 0.32;
					}
					50% {
						transform: scale(1.9);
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

				.card {
					background: #ffffff;
					border-radius: 20px;
					padding: 2rem;
					//margin: 1rem 0;
					box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
					border: 1px solid #e5e7eb;

					opacity: ${mounted ? 1 : 0};
					transform: translateY(${mounted ? 0 : 16}px);
					transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
				}

				.header {
					display: flex;
					align-items: center;
					gap: 1rem;
					margin-bottom: 1.7rem;
					padding-bottom: 1rem;
					border-bottom: 2px solid #f3f4f6;
				}

				.icon {
					width: 40px;
					height: 40px;
					border-radius: 10px;
					display: grid;
					place-items: center;
					font-size: 1.5rem;
					background: ${meta.color}15;
					border: 2px solid ${meta.color};
					animation: iconPulse 2s ease-in-out infinite;
				}

				.info {
					flex: 1;
					min-width: 0;
				}

				.name {
					font-size: 1rem;
					font-weight: 800;
					color: #1f2937;
					margin: 0 0 0.25rem 0;
				}

				.sub {
					font-size: 0.9rem;
					font-weight: 600;
					color: #6b7280;
					margin: 0;
				}

				.badge {
					display: inline-flex;
					align-items: center;
					gap: 0.5rem;
					padding: 0.75rem 1.25rem;
					border-radius: 12px;
					font-weight: 800;
					font-size: 0.95rem;
					white-space: nowrap;
				}

				.badge.active {
					background: #d1fae5;
					color: #065f46;
					border: 2px solid #10b981;
				}

				.badge.warning {
					background: #fef3c7;
					color: #92400e;
					border: 2px solid #f59e0b;
					animation: warningPulse 2s ease-in-out infinite;
				}

				.timelineWrap {
					position: relative;
					padding: 3.5rem 0;
				}

				.track {
					position: relative;
					height: 6px;
					background: #e5e7eb;
					border-radius: 10px;
				}

				.progress {
					position: absolute;
					left: 0;
					top: 0;
					height: 100%;
					border-radius: 10px;
					width: ${progress}%;
					background: linear-gradient(90deg, ${meta.color}, ${meta.color}dd);
					box-shadow: 0 0 20px ${meta.color}50;
					transition: width 1.5s cubic-bezier(0.16, 1, 0.3, 1);
					animation: progressGlow 2s ease-in-out infinite;
				}

				.point {
					position: absolute;
					top: 50%;
					transform: translate(-50%, -50%);
					z-index: 10;
				}

				.marker {
					width: 20px;
					height: 20px;
					border-radius: 50%;
					border: 4px solid #ffffff;
					background: ${meta.color};
					box-shadow:
						0 0 0 2px ${meta.color},
						0 4px 12px rgba(0, 0, 0, 0.15);
					transition:
						transform 0.25s ease,
						box-shadow 0.25s ease;
					cursor: pointer;
				}

				.point:hover .marker {
					transform: scale(1.3);
					box-shadow:
						0 0 0 3px ${meta.color},
						0 8px 22px rgba(0, 0, 0, 0.2);
				}

				.todayMarker {
					width: 24px;
					height: 24px;
					border-radius: 50%;
					border: 4px solid #ffffff;
					background: linear-gradient(135deg, #10b981, #059669);
					box-shadow:
						0 0 0 3px #10b981,
						0 4px 12px rgba(16, 185, 129, 0.3);
					position: relative;
					animation: todayBounce 2s ease-in-out infinite;
				}

				.todayPulse {
					position: absolute;
					inset: -8px;
					border-radius: 50%;
					background: #10b981;
					animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
				}

				/* .point:hover .label {
					transform: scale(1.06);
				} */

				.labelInner {
					transition: transform 0.25s ease;
					transform-origin: center;
					will-change: transform;
				}

				.point:hover .labelInner {
					transform: scale(1.06);
				}

				.label {
					position: absolute;
					white-space: nowrap;
					text-align: center;
					padding: 0.5rem;
					cursor: pointer;
				}

				.top {
					bottom: calc(100% + 24px);
					left: 50%;
					transform: translateX(-50%);
				}

				.bottom {
					top: calc(100% + 12px);
					left: 60%;
					transform: translateX(-40%);
				}

				.endPoint .label.top {
					left: auto;
					right: 0;
					transform: translateX(0);
					text-align: right;
				}

				.endPoint .label.top .labelInner {
					transform-origin: right center;
				}

				.date {
					font-size: 0.95rem;
					font-weight: 900;
					color: #1f2937;
					margin-bottom: 0.2rem;
				}

				.title {
					font-size: 0.75rem;
					font-weight: 800;
					color: #6b7280;
					text-transform: uppercase;
					letter-spacing: 0.05em;
				}

				.todayLabel .date {
					color: #059669;
					font-size: 1.05rem;
				}
				.todayLabel .title {
					color: #10b981;
				}

				.anim0 {
					animation: fadeInUp 0.6s ease-out 0.2s both;
				}
				.anim1 {
					animation: fadeInDown 0.6s ease-out 0.6s both;
				}
				.anim2 {
					animation: fadeInDown 0.6s ease-out 0.8s both;
				}

				@media (max-width: 768px) {
					.card {
						padding: 1.5rem;
					}
					.header {
						flex-wrap: wrap;
					}
					.icon {
						width: 50px;
						height: 50px;
						font-size: 2rem;
					}
					.name {
						font-size: 1.25rem;
					}
					.badge {
						width: 100%;
						justify-content: center;
						margin-top: 0.75rem;
					}
					.timelineWrap {
						padding: 4rem 0;
					}
					.date {
						font-size: 0.82rem;
					}
					.title {
						font-size: 0.65rem;
					}
				}

				@media (max-width: 480px) {
					.marker {
						width: 16px;
						height: 16px;
					}
					.todayMarker {
						width: 20px;
						height: 20px;
					}
				}
			`}</style>

			<div className="card" role="region" aria-label="Срок поверки: таймлайн">
				<div className="header">
					<div className="icon" aria-hidden="true">
						{meta.icon}
					</div>

					<div className="info">
						<h3 className="name">{meta.title}</h3>
						<p className="sub">Срок поверки: {meta.years} лет</p>
					</div>

					<div
						className={`badge ${isWarning ? 'warning' : 'active'}`}
						aria-label={isWarning ? 'Предупреждение' : 'Активен'}
					>
						<span aria-hidden="true">{isWarning ? '⚠️' : '✅'}</span>
						<span>
							{daysLeft} {pluralDaysRu(daysLeft)}
						</span>
					</div>
				</div>

				<div className="timelineWrap">
					<div className="track">
						<div className="progress" />

						{/* checkTime (start) */}
						<div className="point anim0" style={{ left: '0%' }}>
							<div className="marker" />
							<div className="label bottom">
								<div className="labelInner">
									<div className="date">{formatRuDate(checkDate)}</div>
									<div className="title">Поверка</div>
								</div>
							</div>
						</div>

						{/* today */}
						<div className="point  anim1" style={{ left: `${getPos(today)}%` }}>
							<div className="todayMarker">
								<div className="todayPulse" />
							</div>
							<div className="label top todayLabel">
								<div className="labelInner">
									<div className="date">Сегодня</div>
									<div className="title">{formatRuDate(today)}</div>
								</div>
							</div>
						</div>

						{/* expiration */}
						<div className="point endPoint anim2" style={{ left: '100%' }}>
							<div
								className="marker"
								style={{ background: isWarning ? '#f59e0b' : meta.color }}
							/>
							<div className="label top">
								<div className="labelInner">
									<div className="date">{formatRuDate(expirationDate)}</div>
									<div className="title">Окончание</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default MeterTimeline2;
