/* ==========================================================================
   ANTIGRAVITY ANALYTICS ENGINE & CHARTING SYSTEM
   ========================================================================== */

let lineChartInstance = null;
let barChartInstance = null;

// Initialize all charts and forecast indicators
function initAnalyticsCharts() {
    // 1. Run forecast engine first
    runAIStudyForecast();
    
    // 2. Build Cumulative Line Chart
    renderLineChart();
    
    // 3. Build Subject Bar Chart
    renderBarChart();
    
    // 4. Build Per-Subject Forecast Cards
    renderSubjectForecasts();
}

/* ==========================================================================
   AI VELOCITY & COMPLETION FORECAST ENGINE
   ========================================================================== */

function runAIStudyForecast() {
    let totalLectures = 0;
    let completedLectures = 0;
    
    // Count days active (days where at least one slot is checked completed)
    let activeDaysCount = 0;
    
    state.schedule.forEach(row => {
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
    
    // Baseline scheduler speed
    const totalScheduledDays = state.schedule.filter(row => !row.isSunday).length;
    const baselineSpeed = totalScheduledDays > 0 ? (totalLectures / totalScheduledDays) : 2.8;
    
    // Calculate actual user study speed (lectures completed per active study day)
    let userSpeed = baselineSpeed;
    if (activeDaysCount > 0 && completedLectures > 0) {
        userSpeed = completedLectures / activeDaysCount;
    } else if (completedLectures > 0) {
        userSpeed = completedLectures;
    }
    
    // Cap user speed reasonably
    userSpeed = Math.max(0.5, Math.min(10, userSpeed));
    
    // Display actual speed in UI
    document.getElementById("forecastSpeed").innerText = userSpeed.toFixed(1);
    
    // Calculate remaining lectures
    const remainingLectures = totalLectures - completedLectures;
    
    // Display remaining count
    const remainingEl = document.getElementById("forecastRemaining");
    if (remainingEl) {
        remainingEl.innerText = remainingLectures;
    }
    
    // Forecast remaining study days needed
    const estStudyDaysNeeded = Math.ceil(remainingLectures / userSpeed);
    
    // Project completion date by advancing calendar days, skipping Sundays
    let projectedDate = new Date();
    projectedDate.setHours(0, 0, 0, 0);
    
    let daysProjected = 0;
    while (daysProjected < estStudyDaysNeeded) {
        projectedDate.setDate(projectedDate.getDate() + 1);
        if (projectedDate.getDay() !== 0) {
            daysProjected++;
        }
    }
    
    // If syllabus is fully completed, projected date is the latest completion stamp
    if (remainingLectures === 0) {
        let latestDate = new Date(state.settings.startDate);
        state.schedule.forEach(row => {
            row.slots.forEach(slot => {
                if (slot.completedDate) {
                    const cDate = new Date(slot.completedDate);
                    if (cDate > latestDate) latestDate = cDate;
                }
            });
        });
        projectedDate = latestDate;
    }
    
    // Format projected date
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    const dateStr = projectedDate.toLocaleDateString('en-US', options);
    document.getElementById("forecastProjectedDate").innerText = dateStr;
    
    // Calculate delay/ahead compared to original scheduled target
    const lastStudyRow = [...state.schedule].filter(r => !r.isSunday).pop();
    const originalEndDateStr = lastStudyRow?.date;
    
    if (originalEndDateStr) {
        const originalEndDate = new Date(originalEndDateStr);
        originalEndDate.setHours(0, 0, 0, 0);
        
        const timeDiff = projectedDate.getTime() - originalEndDate.getTime();
        const daysDiff = Math.round(timeDiff / (1000 * 60 * 60 * 24));
        
        const offsetLabel = document.getElementById("forecastDaysOffset");
        
        if (remainingLectures === 0) {
            offsetLabel.innerText = "✅ Completed all syllabus scheduled goals!";
            offsetLabel.style.color = "var(--color-success)";
        } else if (daysDiff === 0) {
            offsetLabel.innerText = "On track (matching original timeline)";
            offsetLabel.style.color = "var(--text-muted)";
        } else if (daysDiff < 0) {
            offsetLabel.innerText = `On Track (${Math.abs(daysDiff)} days AHEAD of target)`;
            offsetLabel.style.color = "var(--color-success)";
        } else {
            offsetLabel.innerText = `Behind Schedule (${daysDiff} days DELAYED from target)`;
            offsetLabel.style.color = "var(--color-danger)";
        }
    }
}

/* ==========================================================================
   PER-SUBJECT COMPLETION FORECASTS
   ========================================================================== */

function renderSubjectForecasts() {
    const grid = document.getElementById("subjectForecastGrid");
    if (!grid) return;
    grid.innerHTML = "";
    
    const subjects = Object.keys(state.subjects).filter(s => s !== "Leisure");
    
    // Calculate global user speed for projection
    let globalCompleted = 0;
    let activeDaysCount = 0;
    
    state.schedule.forEach(row => {
        if (row.isSunday) return;
        let dayHasCompletion = false;
        row.slots.forEach(slot => {
            if (slot.done === "Done") {
                globalCompleted++;
                dayHasCompletion = true;
            }
        });
        if (dayHasCompletion) activeDaysCount++;
    });
    
    const totalScheduledDays = state.schedule.filter(r => !r.isSunday).length;
    const baselineSpeed = totalScheduledDays > 0 ? (globalCompleted > 0 ? globalCompleted / Math.max(activeDaysCount, 1) : 2.0) : 2.0;
    
    subjects.forEach(subName => {
        const meta = state.subjects[subName];
        
        let total = 0;
        let completed = 0;
        let lastScheduledDate = null;
        
        // Gather per-subject stats from the schedule
        state.schedule.forEach(row => {
            if (row.isSunday) return;
            row.slots.forEach(slot => {
                if (slot.subject === subName) {
                    total++;
                    if (slot.done === "Done") {
                        completed++;
                    }
                }
            });
            // Track the last day this subject appears in the schedule
            if (row.slots.some(s => s.subject === subName)) {
                lastScheduledDate = row.date;
            }
        });
        
        const remaining = total - completed;
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        // Calculate per-subject speed: lectures of this subject completed per active day
        let subjectSpeed = 0;
        let subActiveDays = 0;
        state.schedule.forEach(row => {
            if (row.isSunday) return;
            let dayHasSubCompletion = false;
            row.slots.forEach(slot => {
                if (slot.subject === subName && slot.done === "Done") {
                    dayHasSubCompletion = true;
                }
            });
            if (dayHasSubCompletion) subActiveDays++;
        });
        
        if (subActiveDays > 0 && completed > 0) {
            subjectSpeed = completed / subActiveDays;
        }
        
        // Determine the projected finish date
        let projectedFinishStr = "";
        let statusClass = "";
        let statusLabel = "";
        
        if (remaining === 0) {
            projectedFinishStr = "✅ Completed!";
            statusClass = "forecast-done";
            statusLabel = "All lectures finished";
        } else if (lastScheduledDate) {
            // The subject's last scheduled date is the baseline target
            const lastDateObj = new Date(lastScheduledDate + "T00:00:00");
            const opts = { day: 'numeric', month: 'short', year: 'numeric' };
            
            // If user has been studying, project using their speed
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
                    statusClass = "forecast-ahead";
                    statusLabel = `${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''} ahead`;
                } else {
                    statusClass = "forecast-behind";
                    statusLabel = `${diffDays} day${diffDays !== 1 ? 's' : ''} behind`;
                }
            } else {
                // No study data yet, show the scheduled target date
                projectedFinishStr = lastDateObj.toLocaleDateString('en-US', opts);
                statusClass = "forecast-pending";
                statusLabel = "Based on schedule (no data yet)";
            }
        } else {
            projectedFinishStr = "—";
            statusClass = "forecast-pending";
            statusLabel = "Not yet scheduled";
        }
        
        const glowColor = meta.color.replace(")", ", 0.15)").replace("hsl", "hsla");
        
        const card = document.createElement("div");
        card.className = `subject-forecast-card glass-panel ${statusClass}`;
        card.style.setProperty("--sub-accent", meta.color);
        card.style.setProperty("--sub-glow", glowColor);
        
        card.innerHTML = `
            <div class="sfc-header">
                <div class="sfc-icon-wrap">
                    <i class="${meta.icon}"></i>
                </div>
                <div class="sfc-title-wrap">
                    <h4 class="sfc-name">${subName}</h4>
                    <span class="sfc-progress-label">${completed} / ${total} lectures (${pct}%)</span>
                </div>
            </div>
            <div class="sfc-bar-track">
                <div class="sfc-bar-fill" style="width: ${pct}%;"></div>
            </div>
            <div class="sfc-details">
                <div class="sfc-detail-row">
                    <span class="sfc-lbl">Remaining</span>
                    <span class="sfc-val ${remaining > 0 ? 'text-crimson' : ''}">${remaining} lectures</span>
                </div>
                <div class="sfc-detail-row">
                    <span class="sfc-lbl">Your Speed</span>
                    <span class="sfc-val">${subjectSpeed > 0 ? subjectSpeed.toFixed(1) + ' lec/day' : '—'}</span>
                </div>
                <div class="sfc-detail-row">
                    <span class="sfc-lbl">Projected Finish</span>
                    <span class="sfc-val sfc-date">${projectedFinishStr}</span>
                </div>
                <div class="sfc-status-tag ${statusClass}">${statusLabel}</div>
            </div>
        `;
        
        grid.appendChild(card);
    });
}

/* ==========================================================================
   CHART.JS NEON GRAPH GENERATION
   ========================================================================== */

function getThemeColors() {
    const isLight = document.body.classList.contains("light-theme");
    return {
        gridColor: isLight ? "rgba(0, 0, 0, 0.05)" : "rgba(255, 255, 255, 0.05)",
        tickColor: isLight ? "#64748b" : "#8b92b6",
        tooltipBg: isLight ? "#ffffff" : "#0f0f1b",
        tooltipBorder: isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.08)",
        tooltipText: isLight ? "#1e2238" : "#f1f3f9"
    };
}

// Line Chart: Cumulative Actual vs Cumulative Planned Progress
function renderLineChart() {
    const ctx = document.getElementById("progressLineChart").getContext("2d");
    const colors = getThemeColors();
    
    if (lineChartInstance) {
        lineChartInstance.destroy();
    }
    
    // Extract chart data
    const labels = [];
    const plannedData = [];
    const actualData = [];
    
    let runningPlanned = 0;
    let runningActual = 0;
    
    // Sort schedule rows by day number (excluding Sunday leisure rows)
    const sortedDays = [...state.schedule].filter(row => !row.isSunday).sort((a, b) => a.day - b.day);
    
    sortedDays.forEach(row => {
        labels.push(`Day ${row.day}`);
        
        const rowSlotsCount = row.slots.length;
        runningPlanned += rowSlotsCount;
        plannedData.push(runningPlanned);
        
        let completedInDay = 0;
        row.slots.forEach(slot => {
            if (slot.done === "Done") {
                completedInDay++;
            }
        });
        runningActual += completedInDay;
        actualData.push(runningActual);
    });
    
    // Create Chart gradient overlays
    const plannedGrad = ctx.createLinearGradient(0, 0, 0, 400);
    plannedGrad.addColorStop(0, "rgba(79, 172, 254, 0.15)");
    plannedGrad.addColorStop(1, "rgba(79, 172, 254, 0)");
    
    const actualGrad = ctx.createLinearGradient(0, 0, 0, 400);
    actualGrad.addColorStop(0, "rgba(16, 185, 129, 0.15)");
    actualGrad.addColorStop(1, "rgba(16, 185, 129, 0)");
    
    lineChartInstance = new Chart(ctx, {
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
                    pointHoverRadius: 6,
                    shadowBlur: 10,
                    shadowColor: 'rgba(16, 185, 129, 0.6)'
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
                        color: colors.tickColor,
                        font: { family: 'Plus Jakarta Sans', size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: colors.tooltipBg,
                    borderColor: colors.tooltipBorder,
                    borderWidth: 1,
                    titleColor: colors.tooltipText,
                    bodyColor: colors.tooltipText,
                    titleFont: { family: 'Outfit', weight: '700' },
                    bodyFont: { family: 'Plus Jakarta Sans' },
                    padding: 12
                }
            },
            scales: {
                x: {
                    grid: { color: colors.gridColor },
                    ticks: {
                        color: colors.tickColor,
                        maxTicksLimit: 12,
                        font: { family: 'Plus Jakarta Sans', size: 10 }
                    }
                },
                y: {
                    grid: { color: colors.gridColor },
                    ticks: {
                        color: colors.tickColor,
                        font: { family: 'Plus Jakarta Sans', size: 10 }
                    }
                }
            }
        }
    });
}

// Horizontal Bar Chart: Subject completed vs Target lectures ratio
function renderBarChart() {
    const ctx = document.getElementById("subjectBarChart").getContext("2d");
    const colors = getThemeColors();
    
    if (barChartInstance) {
        barChartInstance.destroy();
    }
    
    // Filter out "Leisure" from the plotted subjects list
    const subjects = Object.keys(state.subjects).filter(subName => subName !== "Leisure");
    const targetData = [];
    const completedData = [];
    const barColors = [];
    
    subjects.forEach(subName => {
        const meta = state.subjects[subName];
        barColors.push(meta.color);
        
        let total = 0;
        let completed = 0;
        
        state.schedule.forEach(row => {
            row.slots.forEach(slot => {
                if (slot.subject === subName) {
                    total++;
                    if (slot.done === "Done") {
                        completed++;
                    }
                }
            });
        });
        
        targetData.push(total);
        completedData.push(completed);
    });
    
    barChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subjects,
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
                        color: colors.tickColor,
                        font: { family: 'Plus Jakarta Sans', size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: colors.tooltipBg,
                    borderColor: colors.tooltipBorder,
                    borderWidth: 1,
                    titleColor: colors.tooltipText,
                    bodyColor: colors.tooltipText,
                    titleFont: { family: 'Outfit', weight: '700' },
                    bodyFont: { family: 'Plus Jakarta Sans' },
                    padding: 12
                }
            },
            scales: {
                x: {
                    grid: { color: colors.gridColor },
                    ticks: {
                        color: colors.tickColor,
                        font: { family: 'Plus Jakarta Sans', size: 10 }
                    }
                },
                y: {
                    grid: { display: false },
                    ticks: {
                        color: colors.tickColor,
                        font: { family: 'Plus Jakarta Sans', size: 11, weight: '600' }
                    }
                }
            }
        }
    });
}
