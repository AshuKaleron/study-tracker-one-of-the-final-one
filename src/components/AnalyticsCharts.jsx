import React, { useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto';

export default function AnalyticsCharts({ schedule, subjects, settings }) {
    const lineCanvasRef = useRef(null);
    const barCanvasRef = useRef(null);
    const lineChartInstance = useRef(null);
    const barChartInstance = useRef(null);

    // Helpers
    const formatDateString = (date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    // Calculate Week-based Sunday Date (YYYY-MM-DD)
    const getSundayOfDate = (dateStr) => {
        const d = new Date(dateStr.split(" ")[0] + "T00:00:00");
        const day = d.getDay();
        const sundayOffset = day === 0 ? 0 : 7 - day;
        const sunday = new Date(d);
        sunday.setDate(d.getDate() + sundayOffset);
        return formatDateString(sunday);
    };

    // 1. Forecast Calculations
    let totalLectures = 0;
    let completedLectures = 0;
    let activeDaysCount = 0;

    schedule.forEach(row => {
        if (row.isSunday) return;
        let dayHasCompletion = false;
        row.slots.forEach(slot => {
            totalLectures++;
            if (slot.done === "Done") {
                completedLectures++;
                dayHasCompletion = true;
            }
        });
        if (dayHasCompletion) {
            activeDaysCount++;
        }
    });

    const totalScheduledDays = schedule.filter(row => !row.isSunday).length;
    const baselineSpeed = totalScheduledDays > 0 ? (totalLectures / totalScheduledDays) : 2.8;

    let userSpeed = baselineSpeed;
    if (activeDaysCount > 0 && completedLectures > 0) {
        userSpeed = completedLectures / activeDaysCount;
    } else if (completedLectures > 0) {
        userSpeed = completedLectures;
    }
    userSpeed = Math.max(0.5, Math.min(10, userSpeed));

    const remainingLectures = totalLectures - completedLectures;
    const estStudyDaysNeeded = Math.ceil(remainingLectures / userSpeed);

    let projectedDate = new Date();
    projectedDate.setHours(0, 0, 0, 0);

    let daysProjected = 0;
    while (daysProjected < estStudyDaysNeeded) {
        projectedDate.setDate(projectedDate.getDate() + 1);
        if (projectedDate.getDay() !== 0) {
            daysProjected++;
        }
    }

    if (remainingLectures === 0) {
        let latestDate = new Date(settings.startDate);
        schedule.forEach(row => {
            row.slots.forEach(slot => {
                if (slot.completedDate) {
                    const cDate = new Date(slot.completedDate);
                    if (cDate > latestDate) latestDate = cDate;
                }
            });
        });
        projectedDate = latestDate;
    }

    const optionsReadable = { day: 'numeric', month: 'short', year: 'numeric' };
    const projectedDateStr = projectedDate.toLocaleDateString('en-US', optionsReadable);

    // Calculate delay/ahead offset
    const lastStudyRow = [...schedule].filter(r => !r.isSunday).pop();
    const originalEndDateStr = lastStudyRow?.date;

    let offsetText = "On track (matching original timeline)";
    let offsetColorClass = "text-[var(--text-muted)]";

    if (originalEndDateStr) {
        const originalEndDate = new Date(originalEndDateStr);
        originalEndDate.setHours(0, 0, 0, 0);
        
        const timeDiff = projectedDate.getTime() - originalEndDate.getTime();
        const daysDiff = Math.round(timeDiff / (1000 * 60 * 60 * 24));
        
        if (remainingLectures === 0) {
            offsetText = "✅ Completed all syllabus scheduled goals!";
            offsetColorClass = "text-emerald-400";
        } else if (daysDiff === 0) {
            offsetText = "On track (matching original timeline)";
            offsetColorClass = "text-gray-400";
        } else if (daysDiff < 0) {
            offsetText = `On Track (${Math.abs(daysDiff)} days AHEAD of target)`;
            offsetColorClass = "text-emerald-400 font-semibold";
        } else {
            offsetText = `Behind Schedule (${daysDiff} days DELAYED from target)`;
            offsetColorClass = "text-red-400 font-semibold";
        }
    }

    // Charting effect
    useEffect(() => {
        const isLight = document.body.classList.contains("light-theme");
        const themeColors = {
            gridColor: isLight ? "rgba(0, 0, 0, 0.05)" : "rgba(255, 255, 255, 0.05)",
            tickColor: isLight ? "#64748b" : "#8b92b6",
            tooltipBg: isLight ? "#ffffff" : "#0f0f1b",
            tooltipBorder: isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.08)",
            tooltipText: isLight ? "#1e2238" : "#f1f3f9"
        };

        // LINE CHART
        if (lineCanvasRef.current) {
            const ctx = lineCanvasRef.current.getContext('2d');
            
            if (lineChartInstance.current) {
                lineChartInstance.current.destroy();
            }

            const labels = [];
            const plannedData = [];
            const actualData = [];
            let runningPlanned = 0;
            let runningActual = 0;

            const sortedDays = [...schedule].filter(row => !row.isSunday).sort((a, b) => a.day - b.day);

            sortedDays.forEach(row => {
                labels.push(`Day ${row.day}`);
                runningPlanned += row.slots.length;
                plannedData.push(runningPlanned);

                let completedInDay = 0;
                row.slots.forEach(slot => {
                    if (slot.done === "Done") completedInDay++;
                });
                runningActual += completedInDay;
                actualData.push(runningActual);
            });

            const plannedGrad = ctx.createLinearGradient(0, 0, 0, 400);
            plannedGrad.addColorStop(0, "rgba(79, 172, 254, 0.15)");
            plannedGrad.addColorStop(1, "rgba(79, 172, 254, 0)");

            const actualGrad = ctx.createLinearGradient(0, 0, 0, 400);
            actualGrad.addColorStop(0, "rgba(16, 185, 129, 0.15)");
            actualGrad.addColorStop(1, "rgba(16, 185, 129, 0)");

            lineChartInstance.current = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: 'Scheduled Baseline',
                            data: plannedData,
                            borderColor: '#4facfe',
                            borderWidth: 2,
                            backgroundColor: plannedGrad,
                            fill: true,
                            tension: 0.1,
                            pointRadius: 0,
                            pointHoverRadius: 5
                        },
                        {
                            label: 'Actual Progress',
                            data: actualData,
                            borderColor: '#10b981',
                            borderWidth: 3,
                            backgroundColor: actualGrad,
                            fill: true,
                            tension: 0.2,
                            pointRadius: 0,
                            pointHoverRadius: 6
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top',
                            labels: {
                                color: themeColors.tickColor,
                                font: { family: 'Plus Jakarta Sans', size: 12 }
                            }
                        },
                        tooltip: {
                            backgroundColor: themeColors.tooltipBg,
                            borderColor: themeColors.tooltipBorder,
                            borderWidth: 1,
                            titleColor: themeColors.tooltipText,
                            bodyColor: themeColors.tooltipText,
                            titleFont: { family: 'Outfit', weight: '700' },
                            bodyFont: { family: 'Plus Jakarta Sans' },
                            padding: 12
                        }
                    },
                    scales: {
                        x: {
                            grid: { color: themeColors.gridColor },
                            ticks: {
                                color: themeColors.tickColor,
                                maxTicksLimit: 12,
                                font: { family: 'Plus Jakarta Sans', size: 10 }
                            }
                        },
                        y: {
                            grid: { color: themeColors.gridColor },
                            ticks: {
                                color: themeColors.tickColor,
                                font: { family: 'Plus Jakarta Sans', size: 10 }
                            }
                        }
                    }
                }
            });
        }

        // BAR CHART
        if (barCanvasRef.current) {
            const ctx = barCanvasRef.current.getContext('2d');

            if (barChartInstance.current) {
                barChartInstance.current.destroy();
            }

            const activeSubs = Object.keys(subjects).filter(s => s !== "Leisure");
            const targetData = [];
            const completedData = [];
            const barColors = [];

            activeSubs.forEach(subName => {
                const meta = subjects[subName];
                barColors.push(meta.color);

                let total = 0;
                let completed = 0;

                schedule.forEach(row => {
                    row.slots.forEach(slot => {
                        if (slot.subject === subName) {
                            total++;
                            if (slot.done === "Done") completed++;
                        }
                    });
                });

                targetData.push(total);
                completedData.push(completed);
            });

            barChartInstance.current = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: activeSubs,
                    datasets: [
                        {
                            label: 'Completed Lectures',
                            data: completedData,
                            backgroundColor: barColors,
                            borderRadius: 6,
                            borderWidth: 0,
                            barThickness: 16
                        },
                        {
                            label: 'Total Syllabus Target',
                            data: targetData,
                            backgroundColor: barColors.map(c => c.replace(')', ', 0.08)').replace('hsl', 'hsla')),
                            borderRadius: 6,
                            borderWidth: 1,
                            borderColor: barColors.map(c => c.replace(')', ', 0.25)').replace('hsl', 'hsla')),
                            barThickness: 16
                        }
                    ]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top',
                            labels: {
                                color: themeColors.tickColor,
                                font: { family: 'Plus Jakarta Sans', size: 12 }
                            }
                        },
                        tooltip: {
                            backgroundColor: themeColors.tooltipBg,
                            borderColor: themeColors.tooltipBorder,
                            borderWidth: 1,
                            titleColor: themeColors.tooltipText,
                            bodyColor: themeColors.tooltipText,
                            titleFont: { family: 'Outfit', weight: '700' },
                            bodyFont: { family: 'Plus Jakarta Sans' },
                            padding: 12
                        }
                    },
                    scales: {
                        x: {
                            grid: { color: themeColors.gridColor },
                            ticks: {
                                color: themeColors.tickColor,
                                font: { family: 'Plus Jakarta Sans', size: 10 }
                            }
                        },
                        y: {
                            grid: { display: false },
                            ticks: {
                                color: themeColors.tickColor,
                                font: { family: 'Plus Jakarta Sans', size: 11, weight: '600' }
                            }
                        }
                    }
                }
            });
        }

        return () => {
            if (lineChartInstance.current) lineChartInstance.current.destroy();
            if (barChartInstance.current) barChartInstance.current.destroy();
        };
    }, [schedule, subjects]);

    // Subject wise Forecast Cards Generator
    const renderSubjectForecastCards = () => {
        const activeSubs = Object.keys(subjects).filter(s => s !== "Leisure");

        return activeSubs.map(subName => {
            const meta = subjects[subName];
            let total = 0;
            let completed = 0;
            let lastScheduledDate = null;

            schedule.forEach(row => {
                if (row.isSunday) return;
                row.slots.forEach(slot => {
                    if (slot.subject === subName) {
                        total++;
                        if (slot.done === "Done") completed++;
                    }
                });
                if (row.slots.some(s => s.subject === subName)) {
                    lastScheduledDate = row.date;
                }
            });

            const remaining = total - completed;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

            // Calculate sub-speed
            let subActiveDays = 0;
            schedule.forEach(row => {
                if (row.isSunday) return;
                let dayHasSubCompletion = false;
                row.slots.forEach(slot => {
                    if (slot.subject === subName && slot.done === "Done") {
                        dayHasSubCompletion = true;
                    }
                });
                if (dayHasSubCompletion) subActiveDays++;
            });

            let subjectSpeed = 0;
            if (subActiveDays > 0 && completed > 0) {
                subjectSpeed = completed / subActiveDays;
            }

            let projectedFinishStr = "";
            let statusClass = "text-gray-400 bg-gray-500/10";
            let statusLabel = "";

            if (remaining === 0) {
                projectedFinishStr = "✅ Completed!";
                statusClass = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                statusLabel = "All lectures finished";
            } else if (lastScheduledDate) {
                const lastDateObj = new Date(lastScheduledDate + "T00:00:00");
                const opts = { day: 'numeric', month: 'short', year: 'numeric' };

                if (subjectSpeed > 0) {
                    const daysNeeded = Math.ceil(remaining / subjectSpeed);
                    let projDate = new Date();
                    projDate.setHours(0, 0, 0, 0);
                    let counted = 0;
                    while (counted < daysNeeded) {
                        projDate.setDate(projDate.getDate() + 1);
                        if (projDate.getDay() !== 0) counted++;
                    }
                    projectedFinishStr = projDate.toLocaleDateString('en-US', opts);

                    const diffMs = projDate.getTime() - lastDateObj.getTime();
                    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

                    if (diffDays <= 0) {
                        statusClass = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                        statusLabel = `${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''} ahead`;
                    } else {
                        statusClass = "text-red-400 bg-red-500/10 border-red-500/20";
                        statusLabel = `${diffDays} day${diffDays !== 1 ? 's' : ''} behind`;
                    }
                } else {
                    projectedFinishStr = lastDateObj.toLocaleDateString('en-US', opts);
                    statusClass = "text-amber-400 bg-amber-500/10 border-amber-500/20";
                    statusLabel = "Scheduled target (no data)";
                }
            } else {
                projectedFinishStr = "—";
                statusClass = "text-gray-400 bg-gray-500/10";
                statusLabel = "Not yet scheduled";
            }

            const subAccent = meta.color;
            const subGlow = meta.color.replace(")", ", 0.15)").replace("hsl", "hsla");

            return (
                <div 
                    key={subName} 
                    className="glass-panel p-6 relative overflow-hidden group rounded-xl border border-[var(--border-color)] transition-all hover:translate-y-[-2px]"
                    style={{ '--sub-accent': subAccent, '--sub-glow': subGlow }}
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-[var(--sub-accent)]/10 to-transparent blur-2xl opacity-60 pointer-events-none"></div>
                    
                    <div className="flex items-center gap-4 mb-4">
                        <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                            style={{ backgroundColor: `${subAccent}20`, color: subAccent }}
                        >
                            <i className={`fa-solid ${meta.icon}`}></i>
                        </div>
                        <div>
                            <h4 className="font-heading text-lg font-semibold tracking-wide text-white">{subName}</h4>
                            <span className="text-xs text-[var(--text-muted)]">{completed} / {total} lectures ({pct}%)</span>
                        </div>
                    </div>

                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-4">
                        <div 
                            className="h-full rounded-full transition-all duration-500" 
                            style={{ width: `${pct}%`, backgroundColor: subAccent, boxShadow: `0 0 8px ${subAccent}` }}
                        ></div>
                    </div>

                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-[var(--text-muted)]">Remaining</span>
                            <span className={remaining > 0 ? "text-red-400 font-mono" : "text-[var(--text-muted)] font-mono"}>{remaining} lectures</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[var(--text-muted)]">Your Speed</span>
                            <span className="text-white font-mono">{subjectSpeed > 0 ? `${subjectSpeed.toFixed(1)} lec/day` : '—'}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/5 pt-2 mt-2">
                            <span className="text-[var(--text-muted)]">Projected Finish</span>
                            <span className="text-white font-mono font-semibold">{projectedFinishStr}</span>
                        </div>
                    </div>

                    <div className={`mt-4 text-xs font-semibold px-2.5 py-1 rounded-md border text-center ${statusClass}`}>
                        {statusLabel}
                    </div>
                </div>
            );
        });
    };

    return (
        <div className="space-y-8 view-enter-animation">
            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Completion Date */}
                <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden rounded-xl border border-[var(--border-color)]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-cyan-500/10 to-transparent blur-2xl opacity-60"></div>
                    <div>
                        <span className="text-xs text-[var(--text-muted)] tracking-wider uppercase font-semibold">Estimated Syllabus Finish</span>
                        <h3 className="font-heading text-2xl md:text-3xl font-extrabold mt-2 text-cyan-400 text-glow leading-none font-mono">
                            {projectedDateStr}
                        </h3>
                    </div>
                    <p className={`text-xs mt-4 ${offsetColorClass}`}>
                        {offsetText}
                    </p>
                </div>

                {/* Velocity */}
                <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden rounded-xl border border-[var(--border-color)]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-purple-500/10 to-transparent blur-2xl opacity-60"></div>
                    <div>
                        <span className="text-xs text-[var(--text-muted)] tracking-wider uppercase font-semibold">Actual Study Velocity</span>
                        <h3 className="font-heading text-3xl font-extrabold mt-2 text-purple-400 text-glow leading-none font-mono">
                            {userSpeed.toFixed(1)} <span className="text-sm font-normal text-[var(--text-muted)]">lec/day</span>
                        </h3>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-4">
                        Baseline scheduled speed: <span className="font-mono">{baselineSpeed.toFixed(1)}</span>
                    </p>
                </div>

                {/* Remaining */}
                <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden rounded-xl border border-[var(--border-color)]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-emerald-500/10 to-transparent blur-2xl opacity-60"></div>
                    <div>
                        <span className="text-xs text-[var(--text-muted)] tracking-wider uppercase font-semibold">Pending Lectures</span>
                        <h3 className="font-heading text-3xl font-extrabold mt-2 text-emerald-400 text-glow leading-none font-mono">
                            {remainingLectures} <span className="text-sm font-normal text-[var(--text-muted)]">left</span>
                        </h3>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-4">
                        Out of <span className="font-mono">{totalLectures}</span> total modules
                    </p>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)] flex flex-col">
                    <h3 className="font-heading text-lg font-semibold mb-4 text-white">Syllabus Cumulative Progress</h3>
                    <div className="h-[300px] relative">
                        <canvas ref={lineCanvasRef}></canvas>
                    </div>
                </div>

                <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)] flex flex-col">
                    <h3 className="font-heading text-lg font-semibold mb-4 text-white">Lectures Completed By Subject</h3>
                    <div className="h-[300px] relative">
                        <canvas ref={barCanvasRef}></canvas>
                    </div>
                </div>
            </div>

            {/* Per Subject Forecasts */}
            <div>
                <h3 className="font-heading text-xl font-bold mb-6 text-white border-l-4 border-cyan-400 pl-3">Subject Completion Projections</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {renderSubjectForecastCards()}
                </div>
            </div>
        </div>
    );
}
