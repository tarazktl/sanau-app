'use client';

import React, { useEffect, useMemo, useState } from 'react';
import classes from './meter-line-2.module.css';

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

	// 3) ISO c Z или +05:00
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
	const cssVars = { '--meter-color': meta.color } as React.CSSProperties;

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
			<div className={classes.error} role="alert" aria-live="polite">
				<div className={classes.errorIcon}>⚠️</div>
				<div className={classes.errorTitle}>Ошибка данных</div>
				<div className={classes.errorMsg}>
					{isMissing
						? 'Не передана дата поверки (checkTime)'
						: 'Некорректный формат даты'}
				</div>
			</div>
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
			<div
				className={`${classes.expiredCard} ${mounted ? classes.mounted : ''}`}
				style={cssVars}
				role="region"
				aria-label="Срок поверки: просрочено"
			>
				<div className={classes.expiredBg} />
				<div className={classes.expiredContent}>
					<div className={classes.expiredHead}>
						<div className={classes.expiredIcon} aria-hidden="true">
							{meta.icon}
						</div>

						<div className={classes.expiredInfo}>
							<div className={classes.expiredTitle}>{meta.title}</div>
							<div className={classes.expiredSub}>Требуется поверка</div>
						</div>

						<div className={classes.expiredBadge}>
							Просрочен на {daysExpired} {pluralDaysRu(daysExpired)}
						</div>
					</div>

					<div className={classes.expiredPanel}>
						<div className={classes.expiredRow}>
							<span className={classes.expiredLabel}>Дата поверки:</span>
							<span className={classes.expiredValue}>{formatRuDate(checkDate)}</span>
						</div>
						<div className={classes.expiredRow}>
							<span className={classes.expiredLabel}>Срок истёк:</span>
							<span className={classes.expiredValue}>
								{formatRuDate(expirationDate)}
							</span>
						</div>
						<div className={classes.expiredRow}>
							<span className={classes.expiredLabel}>Нормативный срок:</span>
							<span className={classes.expiredValue}>{meta.years} лет</span>
						</div>
					</div>

					<div className={classes.actions}>
						<button className={`${classes.btn} ${classes.primary}`} type="button">
							<span aria-hidden="true">📞</span>
							<span>Заказать поверку</span>
						</button>
						<button
							className={`${classes.btn} ${classes.secondary}`}
							type="button"
						>
							<span aria-hidden="true">📋</span>
							<span>Подробнее</span>
						</button>
					</div>
				</div>
			</div>
		);
	}

	// Normal mode
	return (
		<div
			className={`${classes.card} ${mounted ? classes.mounted : ''}`}
			style={cssVars}
			role="region"
			aria-label="Срок поверки: таймлайн"
		>
			<div className={classes.header}>
				<div className={classes.icon} aria-hidden="true">
					{meta.icon}
				</div>

				<div className={classes.info}>
					<h3 className={classes.name}>{meta.title}</h3>
					<p className={classes.sub}>Срок поверки: {meta.years} лет</p>
				</div>

				<div
					className={`${classes.badge} ${isWarning ? classes.warning : classes.active}`}
					aria-label={isWarning ? 'Предупреждение' : 'Активен'}
				>
					<span aria-hidden="true">{isWarning ? '⚠️' : '✅'}</span>
					<span>
						{daysLeft} {pluralDaysRu(daysLeft)}
					</span>
				</div>
			</div>

			<div className={classes.timelineWrap}>
				<div className={classes.track}>
					<div className={classes.progress} style={{ width: `${progress}%` }} />

					{/* checkTime (start) */}
					<div
						className={`${classes.point} ${classes.anim0}`}
						style={{ left: '0%' }}
					>
						<div className={classes.marker} />
						<div className={`${classes.label} ${classes.bottom}`}>
							<div className={classes.labelInner}>
								<div className={classes.date}>{formatRuDate(checkDate)}</div>
								<div className={classes.title}>Поверка</div>
							</div>
						</div>
					</div>

					{/* today */}
					<div
						className={`${classes.point} ${classes.anim1}`}
						style={{ left: `${getPos(today)}%` }}
					>
						<div className={classes.todayMarker}>
							<div className={classes.todayPulse} />
						</div>
						<div
							className={`${classes.label} ${classes.top} ${classes.todayLabel}`}
						>
							<div className={classes.labelInner}>
								<div className={classes.date}>Сегодня</div>
								<div className={classes.title}>{formatRuDate(today)}</div>
							</div>
						</div>
					</div>

					{/* expiration */}
					<div
						className={`${classes.point} ${classes.endPoint} ${classes.anim2}`}
						style={{ left: '100%' }}
					>
						<div
							className={classes.marker}
							style={
								isWarning
									? ({ '--meter-color': '#f59e0b' } as React.CSSProperties)
									: undefined
							}
						/>
						<div className={`${classes.label} ${classes.top}`}>
							<div className={classes.labelInner}>
								<div className={classes.date}>{formatRuDate(expirationDate)}</div>
								<div className={classes.title}>Окончание</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default MeterTimeline2;
