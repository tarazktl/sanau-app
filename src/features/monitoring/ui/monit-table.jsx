import { useEffect, useMemo, useRef, useState } from 'react';

// Type definitions (for reference)
// type MonitoringList = {
//   meterId: string;
//   name: string;
//   serialNumber: string | null;
//   type: string;
//   data: Array<{
//     date: string; // YYYY-MM-DD
//     meterData: Array<{
//       date: string;
//       parentDate: string;
//       qtyOfCorrectData: number;
//       qtyOfInvalidData: number;
//       qtyOfUnreadData: number;
//       time: string;
//       indicationDayPercentageInfo: {
//         date: string;
//         info: string;
//         time: string;
//       };
//     }>;
//   }>;
// };

// Helper function to determine cell background color
const getBgColor = (qtyCorrect, qtyInvalid) => {
	const total = qtyCorrect + qtyInvalid;
	if (total === 0) return '#ef4444'; // red - no data
	const successRate = (qtyCorrect / total) * 100;
	if (successRate >= 60) return '#10b981'; // green - 60-100% success
	return '#ef4444'; // red - below 60%
};

// Format date for display
const formatDate = (dateStr) => {
	const date = new Date(dateStr);
	return date.toLocaleDateString('ru-RU', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		// hour: '2-digit',
		// minute: '2-digit',
	});
};

// Format month name
const formatMonth = (year, month) => {
	const monthNames = [
		'января',
		'февраля',
		'марта',
		'апреля',
		'мая',
		'июня',
		'июля',
		'августа',
		'сентября',
		'октября',
		'ноября',
		'декабря',
	];
	return `${monthNames[month - 1]} ${year}`;
};

// Short month name for navigation
const shortMonthName = (year, month) => {
	const monthNames = [
		'Янв',
		'Фев',
		'Мар',
		'Апр',
		'Май',
		'Июн',
		'Июл',
		'Авг',
		'Сен',
		'Окт',
		'Ноя',
		'Дек',
	];
	return `${monthNames[month - 1]} ${year}`;
};

export const MonitoringTable2 = ({ meters, dateRange }) => {
	const scrollContainerRef = useRef(null);
	const tableRef = useRef(null);
	const [activeMonth, setActiveMonth] = useState(null);
	const [hoveredCell, setHoveredCell] = useState(null);
	const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

	// Build timeline from all meters' data (union of all dates)
	const timeline = useMemo(() => {
		if (!meters || meters.length === 0) return [];

		const datesSet = new Set();
		meters.forEach((meter) => {
			meter.data.forEach((day) => {
				datesSet.add(day.date);
			});
		});

		const sortedDates = Array.from(datesSet).sort();
		return sortedDates.map((date) => ({ date }));
	}, [meters]);

	// Group days by months and calculate positions
	const monthGroups = useMemo(() => {
		if (timeline.length === 0) return [];

		const groups = [];
		let currentMonth = null;
		let currentGroup = null;
		let dayIndex = 0;

		timeline.forEach((day) => {
			const date = new Date(day.date);
			const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

			if (monthKey !== currentMonth) {
				if (currentGroup) {
					groups.push(currentGroup);
				}
				currentGroup = {
					monthKey,
					year: date.getFullYear(),
					month: date.getMonth() + 1,
					days: [],
					startIndex: dayIndex,
					startOffset: 0, // Will be calculated after render
				};
				currentMonth = monthKey;
			}

			currentGroup.days.push(day);
			dayIndex++;
		});

		if (currentGroup) {
			groups.push(currentGroup);
		}

		return groups;
	}, [timeline]);

	// Calculate month offsets for navigation
	useEffect(() => {
		if (!tableRef.current || monthGroups.length === 0) return;

		const SERIAL_WIDTH = 130;
		const NAME_WIDTH = 150;
		const DAY_CELL_WIDTH = 32;
		const STICKY_OFFSET = SERIAL_WIDTH + NAME_WIDTH;

		monthGroups.forEach((group, index) => {
			group.startOffset = STICKY_OFFSET + group.startIndex * DAY_CELL_WIDTH;
		});
	}, [monthGroups]);

	// Handle scroll to update active month
	useEffect(() => {
		const container = scrollContainerRef.current;
		if (!container) return;

		const handleScroll = () => {
			const scrollLeft = container.scrollLeft;

			const SERIAL_WIDTH = 130;
			const NAME_WIDTH = 150;
			const DAY_CELL_WIDTH = 32;
			const STICKY_OFFSET = SERIAL_WIDTH + NAME_WIDTH;

			// Calculate which month is in the center of the viewport
			// Add sticky offset to account for fixed columns
			const viewportCenter =
				scrollLeft +
				STICKY_OFFSET +
				(container.clientWidth - STICKY_OFFSET) / 2;

			// Find which month is currently in view
			for (let i = 0; i < monthGroups.length; i++) {
				const group = monthGroups[i];
				const monthStart = STICKY_OFFSET + group.startIndex * DAY_CELL_WIDTH;
				const monthEnd = monthStart + group.days.length * DAY_CELL_WIDTH;

				if (viewportCenter >= monthStart && viewportCenter < monthEnd) {
					setActiveMonth(group.monthKey);
					break;
				}
			}
		};

		container.addEventListener('scroll', handleScroll);
		handleScroll(); // Initial check

		return () => container.removeEventListener('scroll', handleScroll);
	}, [monthGroups]);

	// Navigate to month
	const scrollToMonth = (monthKey) => {
		const group = monthGroups.find((g) => g.monthKey === monthKey);
		if (!group || !scrollContainerRef.current) return;

		const SERIAL_WIDTH = 130;
		const NAME_WIDTH = 150;
		const STICKY_OFFSET = SERIAL_WIDTH + NAME_WIDTH;

		// Scroll to month start minus the sticky columns width
		// This ensures the first day is visible and not hidden behind sticky columns
		scrollContainerRef.current.scrollTo({
			left: group.startOffset - STICKY_OFFSET,
			behavior: 'smooth',
		});
	};

	// Get data for specific meter and date
	const getMeterData = (meter, dateStr) => {
		const dayData = meter.data.find((d) => d.date === dateStr);
		if (!dayData || !dayData.meterData || dayData.meterData.length === 0) {
			return null;
		}

		// Aggregate data for the day
		const totals = dayData.meterData.reduce(
			(acc, reading) => ({
				correct: acc.correct + (reading.qtyOfCorrectData || 0),
				invalid: acc.invalid + (reading.qtyOfInvalidData || 0),
				unread: acc.unread + (reading.qtyOfUnreadData || 0),
			}),
			{ correct: 0, invalid: 0, unread: 0 }
		);

		return totals;
	};

	// Handle cell hover for tooltip
	const handleCellMouseEnter = (e, date, data) => {
		const rect = e.target.getBoundingClientRect();
		setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
		setHoveredCell({ date, data });
	};

	const handleCellMouseLeave = () => {
		setHoveredCell(null);
	};

	// Calculate statistics from all meters and timeline
	const statistics = useMemo(() => {
		let totalQueried = 0;
		let totalSuccessful = 0;
		let totalFailed = 0;

		meters.forEach((meter) => {
			meter.data.forEach((day) => {
				if (day.meterData && day.meterData.length > 0) {
					totalQueried++;

					const dayTotals = day.meterData.reduce(
						(acc, reading) => ({
							correct: acc.correct + (reading.qtyOfCorrectData || 0),
							invalid: acc.invalid + (reading.qtyOfInvalidData || 0),
						}),
						{ correct: 0, invalid: 0 }
					);

					const total = dayTotals.correct + dayTotals.invalid;
					if (total > 0) {
						const successRate = (dayTotals.correct / total) * 100;
						if (successRate >= 60) {
							totalSuccessful++;
						} else {
							totalFailed++;
						}
					} else {
						totalFailed++;
					}
				}
			});
		});

		return {
			totalQueried,
			totalSuccessful,
			totalFailed,
		};
	}, [meters]);

	if (!meters || meters.length === 0) {
		return (
			<div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
				Нет данных
			</div>
		);
	}

	const currentVisibleMonth = monthGroups.find(
		(g) => g.monthKey === activeMonth
	);

	return (
		<div
			style={{
				fontFamily:
					'"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
				//background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
				//	minHeight: '100vh',
				//padding: '32px',
				color: '#e2e8f0',
			}}
		>
			{/* Header Section */}
			<div
				style={{
					marginBottom: '10px',
					background: 'rgba(255, 255, 255, 0.03)',
					borderRadius: '16px',
					padding: '28px 32px',
					backdropFilter: 'blur(10px)',
					border: '1px solid rgba(255, 255, 255, 0.08)',
					boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
					background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
				}}
			>
				{/* <h1
					style={{
						margin: '0 0 20px 0',
						fontSize: '32px',
						fontWeight: '700',
						letterSpacing: '-0.02em',
						background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)',
						WebkitBackgroundClip: 'text',
						WebkitTextFillColor: 'transparent',
						backgroundClip: 'text',
					}}
				>
					Мониторинг показаний
				</h1> */}

				<div>
					{dateRange && (
						<p
							style={{
								margin: '0 0 24px 0',
								fontSize: '15px',
								color: '#94a3b8',
								letterSpacing: '0.01em',
							}}
						>
							Данные с{' '}
							<span style={{ color: '#cbd5e1', fontWeight: '500' }}>
								{formatDate(dateRange.from)}
							</span>{' '}
							по{' '}
							<span style={{ color: '#cbd5e1', fontWeight: '500' }}>
								{formatDate(dateRange.to)}
							</span>
						</p>
					)}

					{/* Legend */}
					<div
						style={{
							display: 'flex',
							gap: '24px',
							fontSize: '14px',
							alignItems: 'center',
							marginBottom: '24px',
						}}
					>
						{/* <div style={{ color: '#94a3b8', fontWeight: '500' }}></div> */}
						<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
							<div
								style={{
									width: '20px',
									height: '20px',
									background: '#10b981',
									borderRadius: '4px',
									boxShadow: '0 0 12px rgba(16, 185, 129, 0.4)',
								}}
							/>
							<span style={{ color: '#cbd5e1' }}>60–100% успешно</span>
						</div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
							<div
								style={{
									width: '20px',
									height: '20px',
									background: '#ef4444',
									borderRadius: '4px',
									boxShadow: '0 0 12px rgba(239, 68, 68, 0.4)',
								}}
							/>
							<span style={{ color: '#cbd5e1' }}>Нет данных &lt;60%</span>
						</div>
					</div>

					{/* Month Navigation */}
					<div
						style={{
							display: 'flex',
							gap: '8px',
							overflowX: 'auto',
							padding: '4px 0',
							scrollbarWidth: 'thin',
							scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
						}}
					>
						{monthGroups.map((group) => (
							<button
								key={group.monthKey}
								onClick={() => scrollToMonth(group.monthKey)}
								style={{
									padding: '10px 20px',
									background:
										activeMonth === group.monthKey
											? 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)'
											: 'rgba(255, 255, 255, 0.05)',
									border:
										activeMonth === group.monthKey
											? '1px solid rgba(59, 130, 246, 0.5)'
											: '1px solid rgba(255, 255, 255, 0.1)',
									borderRadius: '10px',
									color: activeMonth === group.monthKey ? '#fff' : '#cbd5e1',
									cursor: 'pointer',
									fontSize: '14px',
									fontWeight: '600',
									whiteSpace: 'nowrap',
									transition: 'all 0.2s ease',
									boxShadow:
										activeMonth === group.monthKey
											? '0 4px 16px rgba(59, 130, 246, 0.4)'
											: 'none',
									fontFamily: 'inherit',
								}}
								onMouseEnter={(e) => {
									if (activeMonth !== group.monthKey) {
										e.target.style.background = 'rgba(255, 255, 255, 0.08)';
										e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)';
									}
								}}
								onMouseLeave={(e) => {
									if (activeMonth !== group.monthKey) {
										e.target.style.background = 'rgba(255, 255, 255, 0.05)';
										e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
									}
								}}
							>
								{shortMonthName(group.year, group.month)}
							</button>
						))}
					</div>
				</div>
				<div
					style={{
						marginLeft: 'auto',
						background: 'rgba(255, 255, 255, 0.05)',
						border: '1px solid rgba(255, 255, 255, 0.1)',
						borderRadius: '12px',
						padding: '16px 20px',
						minWidth: '280px',
					}}
				>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: '8px',
							marginBottom: '12px',
							color: '#cbd5e1',
							fontSize: '14px',
							fontWeight: '600',
						}}
					>
						<div
							style={{
								width: '20px',
								height: '20px',
								background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
								borderRadius: '4px',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								fontSize: '12px',
							}}
						>
							📊
						</div>
						Статистика за период
					</div>
					<div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center',
								fontSize: '13px',
							}}
						>
							<span style={{ color: '#94a3b8' }}>Выбрано ПУ:</span>
							<span
								style={{
									color: '#cbd5e1',
									fontWeight: '600',
									fontSize: '15px',
								}}
							>
								{meters.length}
							</span>
						</div>
						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center',
								fontSize: '13px',
							}}
						>
							<div
								style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
							>
								<div
									style={{
										width: '10px',
										height: '10px',
										background: '#10b981',
										borderRadius: '50%',
										boxShadow: '0 0 8px rgba(16, 185, 129, 0.5)',
									}}
								/>
								<span style={{ color: '#94a3b8' }}>Опрошено:</span>
							</div>
							<span
								style={{
									color: '#10b981',
									fontWeight: '600',
									fontSize: '15px',
								}}
							>
								{statistics.totalSuccessful}
							</span>
						</div>
						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center',
								fontSize: '13px',
							}}
						>
							<div
								style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
							>
								<div
									style={{
										width: '10px',
										height: '10px',
										background: '#ef4444',
										borderRadius: '50%',
										boxShadow: '0 0 8px rgba(239, 68, 68, 0.5)',
									}}
								/>
								<span style={{ color: '#94a3b8' }}>Не опрошено:</span>
							</div>
							<span
								style={{
									color: '#ef4444',
									fontWeight: '600',
									fontSize: '15px',
								}}
							>
								{statistics.totalFailed}
							</span>
						</div>
					</div>
				</div>
			</div>

			{/* Table Container */}
			<div
				style={{
					//background: 'rgba(255, 255, 255, 0.02)',
					borderRadius: '12px',
					border: '1px solid rgba(255, 255, 255, 0.08)',
					overflow: 'hidden',
					position: 'relative',
					background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
				}}
			>
				<div
					ref={scrollContainerRef}
					style={{
						overflowX: 'auto',
						overflowY: 'auto',
						maxHeight: 'calc(100vh - 320px)',
						scrollbarWidth: 'thin',
						scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
					}}
				>
					<table
						ref={tableRef}
						style={{
							width: 'max-content',
							minWidth: '100%',
							borderCollapse: 'separate',
							borderSpacing: 0,
							position: 'relative',
						}}
					>
						<thead>
							{/* Month groups header */}
							<tr
								style={{
									position: 'sticky',
									top: currentVisibleMonth ? '0px' : 0,
									zIndex: 24,
									background: 'rgba(15, 23, 42, 0.98)',
									backdropFilter: 'blur(10px)',
								}}
							>
								<th
									style={{
										position: 'sticky',
										left: 0,
										width: '130px',
										padding: '14px 16px',
										textAlign: 'left',
										fontSize: '13px',
										fontWeight: '600',
										color: '#94a3b8',
										background: 'rgba(15, 23, 42, 0.98)',
										borderBottom: '2px solid rgba(59, 130, 246, 0.3)',
										zIndex: 26,
										letterSpacing: '0.03em',
										textTransform: 'uppercase',
									}}
								>
									Серийный №
								</th>
								<th
									style={{
										position: 'sticky',
										left: '130px',
										width: '150px',
										padding: '14px 16px',
										textAlign: 'left',
										fontSize: '13px',
										fontWeight: '600',
										color: '#94a3b8',
										background: 'rgba(15, 23, 42, 0.98)',
										borderBottom: '2px solid rgba(59, 130, 246, 0.3)',
										zIndex: 26,
										letterSpacing: '0.03em',
										textTransform: 'uppercase',
									}}
								>
									Наименование ПУ
								</th>
								{monthGroups.map((group) => (
									<th
										key={group.monthKey}
										colSpan={group.days.length}
										style={{
											padding: '14px 8px',
											textAlign: 'center',
											fontSize: '14px',
											fontWeight: '600',
											color: '#cbd5e1',
											background: 'rgba(15, 23, 42, 0.98)',
											borderBottom: '2px solid rgba(59, 130, 246, 0.3)',
											borderLeft: '1px solid rgba(255, 255, 255, 0.05)',
											letterSpacing: '0.01em',
										}}
									>
										Показания за {formatMonth(group.year, group.month)}
									</th>
								))}
							</tr>

							{/* Days header */}
							<tr
								style={{
									position: 'sticky',
									top: currentVisibleMonth ? '70px' : '70px',
									zIndex: 23,
									background: 'rgba(15, 23, 42, 0.98)',
									backdropFilter: 'blur(10px)',
									boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
								}}
							>
								<th
									style={{
										position: 'sticky',
										left: 0,
										background: 'rgba(15, 23, 42, 0.98)',
										borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
										zIndex: 26,
										padding: '8px 4px',
									}}
								/>
								<th
									style={{
										position: 'sticky',
										left: '130px',
										background: 'rgba(15, 23, 42, 0.98)',
										borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
										zIndex: 26,
										padding: '8px 4px',
									}}
								/>
								{timeline.map((day, index) => {
									const date = new Date(day.date);
									const dayNum = date.getDate();

									return (
										<th
											key={day.date}
											style={{
												width: '32px',
												minWidth: '32px',
												padding: '8px 4px',
												textAlign: 'center',
												fontSize: '12px',
												fontWeight: '500',
												color: '#94a3b8',
												background: 'rgba(15, 23, 42, 0.98)',
												borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
												borderLeft:
													dayNum === 1
														? '1px solid rgba(255, 255, 255, 0.1)'
														: 'none',
											}}
										>
											{dayNum}
										</th>
									);
								})}
							</tr>
						</thead>

						<tbody>
							{meters.map((meter, meterIndex) => (
								<tr
									key={meter.meterId}
									style={{
										background:
											meterIndex % 2 === 0
												? 'rgba(255, 255, 255, 0.02)'
												: 'rgba(255, 255, 255, 0.04)',
									}}
								>
									<td
										style={{
											position: 'sticky',
											left: 0,
											width: '130px',
											padding: '12px 16px',
											fontSize: '13px',
											color: '#cbd5e1',
											background:
												meterIndex % 2 === 0
													? 'rgba(15, 23, 42, 0.95)'
													: 'rgba(30, 41, 59, 0.95)',
											borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
											zIndex: 10,
											fontWeight: '500',
											fontVariantNumeric: 'tabular-nums',
										}}
									>
										{meter.serialNumber || '—'}
									</td>
									<td
										style={{
											position: 'sticky',
											left: '130px',
											width: '150px',
											padding: '12px 16px',
											fontSize: '13px',
											color: '#cbd5e1',
											background:
												meterIndex % 2 === 0
													? 'rgba(15, 23, 42, 0.95)'
													: 'rgba(30, 41, 59, 0.95)',
											borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
											zIndex: 10,
											whiteSpace: 'nowrap',
											overflow: 'hidden',
											textOverflow: 'ellipsis',
										}}
									>
										{meter.name}
									</td>
									{timeline.map((day) => {
										const date = new Date(day.date);
										const dayNum = date.getDate();
										const data = getMeterData(meter, day.date);

										if (!data) {
											return (
												<td
													key={day.date}
													style={{
														width: '32px',
														minWidth: '32px',
														padding: '8px 4px',
														textAlign: 'center',
														fontSize: '13px',
														color: '#475569',
														borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
														borderLeft:
															dayNum === 1
																? '1px solid rgba(255, 255, 255, 0.08)'
																: 'none',
													}}
												>
													—
												</td>
											);
										}

										const bgColor = getBgColor(data.correct, data.invalid);

										return (
											<td
												key={day.date}
												onMouseEnter={(e) =>
													handleCellMouseEnter(e, day.date, data)
												}
												onMouseLeave={handleCellMouseLeave}
												style={{
													width: '32px',
													minWidth: '32px',
													padding: '4px',
													textAlign: 'center',
													borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
													borderLeft:
														dayNum === 1
															? '1px solid rgba(255, 255, 255, 0.08)'
															: 'none',
													cursor: 'pointer',
												}}
											>
												<div
													style={{
														width: '24px',
														height: '24px',
														margin: '0 auto',
														background: bgColor,
														borderRadius: '4px',
														transition: 'all 0.15s ease',
														boxShadow:
															bgColor === '#10b981'
																? '0 0 8px rgba(16, 185, 129, 0.3)'
																: '0 0 8px rgba(239, 68, 68, 0.3)',
													}}
													onMouseEnter={(e) => {
														e.target.style.transform = 'scale(1.15)';
														e.target.style.boxShadow =
															bgColor === '#10b981'
																? '0 0 16px rgba(16, 185, 129, 0.6)'
																: '0 0 16px rgba(239, 68, 68, 0.6)';
													}}
													onMouseLeave={(e) => {
														e.target.style.transform = 'scale(1)';
														e.target.style.boxShadow =
															bgColor === '#10b981'
																? '0 0 8px rgba(16, 185, 129, 0.3)'
																: '0 0 8px rgba(239, 68, 68, 0.3)';
													}}
												/>
											</td>
										);
									})}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>

			{/* Tooltip */}
			{hoveredCell && (
				<div
					style={{
						position: 'fixed',
						left: `${tooltipPos.x}px`,
						top: `${tooltipPos.y - 10}px`,
						transform: 'translate(-50%, -100%)',
						background: 'rgba(15, 23, 42, 0.98)',
						backdropFilter: 'blur(12px)',
						border: '1px solid rgba(59, 130, 246, 0.3)',
						borderRadius: '10px',
						padding: '12px 16px',
						fontSize: '13px',
						color: '#e2e8f0',
						pointerEvents: 'none',
						zIndex: 1000,
						boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
						minWidth: '200px',
					}}
				>
					<div
						style={{
							marginBottom: '8px',
							fontWeight: '600',
							color: '#60a5fa',
							fontSize: '14px',
						}}
					>
						{new Date(hoveredCell.date).toLocaleDateString('ru-RU', {
							day: '2-digit',
							month: 'long',
							year: 'numeric',
						})}
					</div>
					<div
						style={{
							display: 'grid',
							gap: '4px',
							fontSize: '13px',
						}}
					>
						<div style={{ display: 'flex', justifyContent: 'space-between' }}>
							<span style={{ color: '#94a3b8' }}>Корректные:</span>
							<span style={{ fontWeight: '600', color: '#10b981' }}>
								{hoveredCell.data.correct}
							</span>
						</div>
						<div style={{ display: 'flex', justifyContent: 'space-between' }}>
							<span style={{ color: '#94a3b8' }}>Некорректные:</span>
							<span style={{ fontWeight: '600', color: '#ef4444' }}>
								{hoveredCell.data.invalid}
							</span>
						</div>
						<div style={{ display: 'flex', justifyContent: 'space-between' }}>
							<span style={{ color: '#94a3b8' }}>Не считалось:</span>
							<span style={{ fontWeight: '600', color: '#64748b' }}>
								{hoveredCell.data.unread}
							</span>
						</div>
					</div>
				</div>
			)}

			<style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
        
        *::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        *::-webkit-scrollbar-track {
          background: transparent;
        }
        
        *::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }
        
        *::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
		</div>
	);
};

/**
 * Converts real API data to the format expected by MonitoringTable
 * @param {Array} apiData - Array of meter objects from API
 * @returns {Object} - Object with meters array and dateRange
 */
const convertApiDataToTableFormat = (apiData) => {
	if (!apiData || apiData.length === 0) {
		return { meters: [], dateRange: null };
	}

	// Convert each meter from API format
	const meters = apiData.map((apiMeter) => {
		// Flatten the nested structure: data[].meterData[] -> data[]
		const flattenedData = [];

		if (apiMeter.data && Array.isArray(apiMeter.data)) {
			apiMeter.data.forEach((monthGroup) => {
				if (monthGroup.meterData && Array.isArray(monthGroup.meterData)) {
					monthGroup.meterData.forEach((dayData) => {
						flattenedData.push({
							date: dayData.date,
							meterData: [dayData], // Wrap in array to match expected format
						});
					});
				}
			});
		}

		// Sort by date to ensure chronological order
		flattenedData.sort((a, b) => new Date(a.date) - new Date(b.date));

		return {
			meterId: apiMeter.meterId,
			serialNumber: apiMeter.serialNumber,
			name: apiMeter.name,
			type: apiMeter.type,
			data: flattenedData,
		};
	});

	// Calculate date range from all meters
	let minDate = null;
	let maxDate = null;

	meters.forEach((meter) => {
		meter.data.forEach((day) => {
			const date = new Date(day.date);
			if (!minDate || date < minDate) minDate = date;
			if (!maxDate || date > maxDate) maxDate = date;
		});
	});

	return {
		meters,
		dateRange:
			minDate && maxDate
				? {
						from: minDate.toISOString(),
						to: maxDate.toISOString(),
					}
				: null,
	};
};

// Sample data generator for testing
const generateSampleData = () => {
	const startDate = new Date('2025-09-01');
	const endDate = new Date('2025-12-31');

	const meters = [
		{
			meterId: 'm1',
			serialNumber: '12345678',
			name: 'Счётчик воды №1',
			type: 'water',
		},
		{
			meterId: 'm2',
			serialNumber: '23456789',
			name: 'Счётчик электроэнергии',
			type: 'electricity',
		},
		{
			meterId: 'm3',
			serialNumber: '34567890',
			name: 'Счётчик газа основной',
			type: 'gas',
		},
		{
			meterId: 'm4',
			serialNumber: '45678901',
			name: 'Счётчик тепла №2',
			type: 'heat',
		},
		{
			meterId: 'm5',
			serialNumber: null,
			name: 'Счётчик холодной воды',
			type: 'water',
		},
	].map((meter) => {
		const data = [];

		for (
			let d = new Date(startDate);
			d <= endDate;
			d.setDate(d.getDate() + 1)
		) {
			const hasData = Math.random() > 0.15; // 85% chance of having data
			const dateStr = d.toISOString().split('T')[0];

			if (!hasData) {
				data.push({ date: dateStr, meterData: [] });
				continue;
			}

			const correct = Math.floor(Math.random() * 20) + 5;
			const invalid = Math.random() > 0.7 ? Math.floor(Math.random() * 5) : 0;
			const unread = Math.floor(Math.random() * 3);

			data.push({
				date: dateStr,
				meterData: [
					{
						date: dateStr,
						parentDate: dateStr,
						qtyOfCorrectData: correct,
						qtyOfInvalidData: invalid,
						qtyOfUnreadData: unread,
						time: '12:00:00',
						indicationDayPercentageInfo: {
							date: dateStr,
							info: `${Math.round((correct / (correct + invalid)) * 100)}%`,
							time: '12:00:00',
						},
					},
				],
			});
		}

		return {
			...meter,
			data,
		};
	});

	return {
		meters,
		dateRange: {
			from: startDate.toISOString(),
			to: endDate.toISOString(),
		},
	};
};
