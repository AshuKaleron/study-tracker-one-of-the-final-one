import React, { useState, useEffect } from 'react';

export default function TimetableTab({ schedule }) {
    // 1. Determine today's default subjects
    const formatDateString = (date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    const getTodaySubjects = () => {
        const todayStr = formatDateString(new Date());
        const todayRow = schedule.find(row => row.date === todayStr && !row.isSunday);
        
        // Find first day with pending active slots if today's is Sunday or empty
        let targetRow = todayRow;
        if (!targetRow) {
            targetRow = schedule.find(row => !row.isSunday && row.slots && row.slots.length > 0);
        }

        const studySlots = targetRow ? targetRow.slots.filter(s => {
            // Skip vaulted lectures
            const isVault = (s.subject === "Polity" && s.lec_num >= 11 && s.lec_num <= 22) ||
                            (s.subject === "Economy" && s.lec_num >= 25 && s.lec_num <= 32);
            return !isVault;
        }) : [];

        // Collect unique subjects
        const uniqueSubs = [];
        studySlots.forEach(s => {
            if (s.subject && !uniqueSubs.includes(s.subject)) {
                uniqueSubs.push(s.subject);
            }
        });

        return {
            sub1: uniqueSubs[0] || "Polity",
            sub2: uniqueSubs[1] || "Economy",
            sub3: uniqueSubs[2] || "Modern History"
        };
    };

    const defaults = getTodaySubjects();

    // 2. States (persisted via localStorage, resets only on button click)
    const [wakeup, setWakeup] = useState(() => localStorage.getItem("antigravity_timetable_wakeup") || "07:00");
    const [lunchTarget, setLunchTarget] = useState(() => localStorage.getItem("antigravity_timetable_lunchTarget") || "14:00");
    const [dinnerTarget, setDinnerTarget] = useState(() => localStorage.getItem("antigravity_timetable_dinnerTarget") || "21:00");
    
    const [sub1, setSub1] = useState(defaults.sub1);
    const [sub2, setSub2] = useState(defaults.sub2);
    const [sub3, setSub3] = useState(defaults.sub3);

    const [checkedSlots, setCheckedSlots] = useState(() => {
        try {
            const saved = localStorage.getItem("antigravity_timetable_checked_slots");
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    }); // { slotId: boolean }

    // Update subjects if schedule shifts or loads
    useEffect(() => {
        const refreshedDefaults = getTodaySubjects();
        setSub1(refreshedDefaults.sub1);
        setSub2(refreshedDefaults.sub2);
        setSub3(refreshedDefaults.sub3);
    }, [schedule]);

    // Parse time string "HH:MM" to minutes
    const parseTimeToMinutes = (timeStr) => {
        const [h, m] = timeStr.split(":").map(Number);
        return h * 60 + m;
    };

    // Format minutes back to "HH:MM AM/PM"
    const formatMinutesToTime = (totalMin) => {
        const min = totalMin % 1440;
        const hr = Math.floor(min / 60) % 24;
        const m = min % 60;
        const ampm = hr >= 12 ? 'PM' : 'AM';
        let hr12 = hr % 12;
        if (hr12 === 0) hr12 = 12;
        return `${String(hr12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
    };

    // Particle effect trigger
    const triggerParticles = (e, color) => {
        if (!e || !e.target) return;
        const rect = e.target.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;

        const container = document.getElementById("particlesContainer");
        if (!container) return;

        for (let i = 0; i < 12; i++) {
            const particle = document.createElement("div");
            particle.className = "particle";
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.backgroundColor = color;
            particle.style.color = color;

            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 4;
            const xVel = Math.cos(angle) * speed * 15;
            const yVel = Math.sin(angle) * speed * 15;

            particle.style.setProperty("--x", `${xVel}px`);
            particle.style.setProperty("--y", `${yVel}px`);
            particle.style.animation = "floatParticle 0.6s cubic-bezier(0.1, 0.8, 0.3, 1) forwards";

            container.appendChild(particle);

            setTimeout(() => {
                particle.remove();
            }, 600);
        }
    };

    const handleCheckboxChange = (slotId, isChecked, e) => {
        setCheckedSlots(prev => {
            const next = {
                ...prev,
                [slotId]: isChecked
            };
            localStorage.setItem("antigravity_timetable_checked_slots", JSON.stringify(next));
            return next;
        });
        if (isChecked) {
            triggerParticles(e, "#10b981");
        }
    };

    // Reset all checkboxes to default
    const resetCheckmarks = () => {
        setCheckedSlots({});
        localStorage.removeItem("antigravity_timetable_checked_slots");
    };

    // Calculate timetable list dynamically
    const generateTimetable = () => {
        const wakeupMin = parseTimeToMinutes(wakeup);
        const lunchTargetMin = parseTimeToMinutes(lunchTarget);
        const dinnerTargetMin = parseTimeToMinutes(dinnerTarget);

        // 25 slots structure definition
        const slotsConfig = [
            { id: '1A', label: '1A', type: 'Study', activity: `Video — ${sub1} (Part 1)`, duration: 50, isStudy: true, subGroup: '1' },
            { id: 'b1', label: '—', type: 'Break', activity: 'Short break (water/stretch)', duration: 10 },
            { id: '1B', label: '1B', type: 'Study', activity: `Video — ${sub1} (Part 2)`, duration: 50, isStudy: true, subGroup: '1' },
            { id: 'b2', label: '—', type: 'Break', activity: 'Short break', duration: 10 },
            { id: '1C', label: '1C', type: 'Study', activity: `Video — ${sub1} (Part 3)`, duration: 50, isStudy: true, subGroup: '1' },
            { id: 'breakfast', label: '—', type: 'Meal', activity: '🍳 Breakfast (after 1st 3-hr block)', duration: 30 },
            { id: '2A', label: '2A', type: 'Study', activity: `Video — ${sub2} (Part 1)`, duration: 50, isStudy: true, subGroup: '2' },
            { id: 'b3', label: '—', type: 'Break', activity: 'Short break', duration: 10 },
            { id: '2B', label: '2B', type: 'Study', activity: `Video — ${sub2} (Part 2)`, duration: 50, isStudy: true, subGroup: '2' },
            { id: 'b4', label: '—', type: 'Break', activity: 'Short break', duration: 10 },
            { id: '2C', label: '2C', type: 'Study', activity: `Video — ${sub2} (Part 3)`, duration: 50, isStudy: true, subGroup: '2' },
            { id: 'pre-lunch-free', label: '—', type: 'Leisure', activity: '🛁 Pre-Lunch Free (bath, walk, breathe)', duration: null, isPreLunchFree: true },
            { id: 'lunch', label: '—', type: 'Meal', activity: '🍱 Lunch', duration: 60 },
            { id: '3A', label: '3A', type: 'Study', activity: `Video — ${sub3} (Part 1)`, duration: 50, isStudy: true, subGroup: '3' },
            { id: 'b5', label: '—', type: 'Break', activity: 'Short break', duration: 10 },
            { id: '3B', label: '3B', type: 'Study', activity: `Video — ${sub3} (Part 2)`, duration: 50, isStudy: true, subGroup: '3' },
            { id: 'b6', label: '—', type: 'Break', activity: 'Short break', duration: 10 },
            { id: '3C', label: '3C', type: 'Study', activity: `Video — ${sub3} (Part 3)`, duration: 50, isStudy: true, subGroup: '3' },
            { id: 'long-break', label: '—', type: 'Break', activity: '☕ Long Break (after 2nd 3-hr block)', duration: 30 },
            { id: 'VB', label: 'VB', type: 'Study', activity: '📹 Video Buffer (catch up any pending lectures)', duration: 60, isStudy: true, isEvening: true },
            { id: 'BM', label: 'BM', type: 'Study', activity: '📖 Book Marking (transfer notes to physical book)', duration: 60, isStudy: true, isEvening: true },
            { id: 'pre-dinner-free', label: '—', type: 'Leisure', activity: '🛁 Pre-Dinner Free (auto-flex to dinner target)', duration: null, isPreDinnerFree: true },
            { id: 'dinner', label: '—', type: 'Meal', activity: '🍽️ Dinner', duration: 30 },
            { id: 'netflix', label: '—', type: 'Leisure', activity: '📺 Netflix / Wind-down', duration: 60 },
            { id: 'REV', label: 'REV', type: 'Study', activity: "🔁 Final Revision (lock in today's learning)", duration: 60, isStudy: true, isEvening: true }
        ];

        let currentTime = wakeupMin;
        const computedSlots = [];

        slotsConfig.forEach(slot => {
            const start = currentTime;
            let duration = slot.duration;

            if (slot.isPreLunchFree) {
                duration = Math.max(0, lunchTargetMin - start);
            } else if (slot.isPreDinnerFree) {
                duration = Math.max(0, dinnerTargetMin - start);
            }

            const end = start + duration;
            currentTime = end;

            computedSlots.push({
                ...slot,
                start,
                end,
                computedDuration: duration
            });
        });

        return computedSlots;
    };

    const timetableData = generateTimetable();

    // 3. Stats calculations
    let totalStudyMins = 0;
    let completedStudyMins = 0;

    let sub1Done = 0;
    let sub2Done = 0;
    let sub3Done = 0;
    let eveningDone = 0;

    timetableData.forEach(slot => {
        if (slot.isStudy) {
            totalStudyMins += slot.computedDuration;
            if (checkedSlots[slot.id]) {
                completedStudyMins += slot.computedDuration;
                if (slot.subGroup === '1') sub1Done++;
                if (slot.subGroup === '2') sub2Done++;
                if (slot.subGroup === '3') sub3Done++;
                if (slot.isEvening) eveningDone++;
            }
        }
    });

    const hrDone = Math.floor(completedStudyMins / 60);
    const minDone = completedStudyMins % 60;
    const studyHoursFormatted = `${hrDone} hr ${minDone} min`;

    const overallStudyPercent = totalStudyMins > 0 ? Math.round((completedStudyMins / totalStudyMins) * 100) : 0;

    return (
        <div className="space-y-8 view-enter-animation">
            {/* Quick configuration forms */}
            <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)]">
                <h3 className="font-heading text-lg font-semibold mb-4 text-white">Daily Timetable Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div>
                        <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1.5 font-semibold">Wake-up Time</label>
                        <input 
                            type="time" 
                            value={wakeup} 
                            onChange={(e) => {
                                setWakeup(e.target.value);
                                localStorage.setItem("antigravity_timetable_wakeup", e.target.value);
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white font-mono focus:border-cyan-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1.5 font-semibold">Lunch Target</label>
                        <input 
                            type="time" 
                            value={lunchTarget} 
                            onChange={(e) => {
                                setLunchTarget(e.target.value);
                                localStorage.setItem("antigravity_timetable_lunchTarget", e.target.value);
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white font-mono focus:border-cyan-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1.5 font-semibold">Dinner Target</label>
                        <input 
                            type="time" 
                            value={dinnerTarget} 
                            onChange={(e) => {
                                setDinnerTarget(e.target.value);
                                localStorage.setItem("antigravity_timetable_dinnerTarget", e.target.value);
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white font-mono focus:border-cyan-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1.5 font-semibold">Subject 1 (Block 1)</label>
                        <input 
                            type="text" 
                            value={sub1} 
                            onChange={(e) => setSub1(e.target.value)}
                            placeholder="Polity"
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white font-semibold focus:border-cyan-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1.5 font-semibold">Subject 2 (Block 2)</label>
                        <input 
                            type="text" 
                            value={sub2} 
                            onChange={(e) => setSub2(e.target.value)}
                            placeholder="Economy"
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white font-semibold focus:border-cyan-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1.5 font-semibold">Subject 3 (Block 3)</label>
                        <input 
                            type="text" 
                            value={sub3} 
                            onChange={(e) => setSub3(e.target.value)}
                            placeholder="History"
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white font-semibold focus:border-cyan-500 focus:outline-none"
                        />
                    </div>
                </div>
                
                <div className="flex justify-end mt-4">
                    <button 
                        onClick={resetCheckmarks}
                        className="glass-btn secondary-btn border-red-500/20 text-red-400 text-xs px-4 py-2 hover:bg-red-500/10 cursor-pointer"
                    >
                        <i className="fa-solid fa-rotate-left"></i> Reset Checkmarks
                    </button>
                </div>
            </div>

            {/* Live Stats HUD */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {/* Total Study Done */}
                <div className="glass-panel p-5 rounded-xl border border-[var(--border-color)] relative overflow-hidden flex flex-col justify-between">
                    <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">Total Study Time</span>
                        <h4 className="font-heading text-xl font-bold mt-2 text-cyan-400 font-mono">{studyHoursFormatted}</h4>
                    </div>
                    <div className="mt-3">
                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mb-1">
                            <div className="h-full bg-cyan-400 transition-all duration-300" style={{ width: `${overallStudyPercent}%` }}></div>
                        </div>
                        <span className="text-[10px] text-[var(--text-muted)]">{overallStudyPercent}% of 10.5 hrs target</span>
                    </div>
                </div>

                {/* Subject 1 */}
                <div className="glass-panel p-5 rounded-xl border border-[var(--border-color)] flex flex-col justify-between">
                    <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">{sub1} Progress</span>
                        <h4 className="font-heading text-xl font-bold mt-2 text-white">{sub1Done} / 3 <span className="text-xs font-normal text-[var(--text-muted)]">parts</span></h4>
                    </div>
                    <span className="text-[10px] text-emerald-400 mt-2 font-semibold">
                        {sub1Done === 3 ? "✓ All parts finished!" : "In progress"}
                    </span>
                </div>

                {/* Subject 2 */}
                <div className="glass-panel p-5 rounded-xl border border-[var(--border-color)] flex flex-col justify-between">
                    <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">{sub2} Progress</span>
                        <h4 className="font-heading text-xl font-bold mt-2 text-white">{sub2Done} / 3 <span className="text-xs font-normal text-[var(--text-muted)]">parts</span></h4>
                    </div>
                    <span className="text-[10px] text-emerald-400 mt-2 font-semibold">
                        {sub2Done === 3 ? "✓ All parts finished!" : "In progress"}
                    </span>
                </div>

                {/* Subject 3 */}
                <div className="glass-panel p-5 rounded-xl border border-[var(--border-color)] flex flex-col justify-between">
                    <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">{sub3} Progress</span>
                        <h4 className="font-heading text-xl font-bold mt-2 text-white">{sub3Done} / 3 <span className="text-xs font-normal text-[var(--text-muted)]">parts</span></h4>
                    </div>
                    <span className="text-[10px] text-emerald-400 mt-2 font-semibold">
                        {sub3Done === 3 ? "✓ All parts finished!" : "In progress"}
                    </span>
                </div>

                {/* Evening Slots */}
                <div className="glass-panel p-5 rounded-xl border border-[var(--border-color)] flex flex-col justify-between">
                    <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">Evening Routine</span>
                        <h4 className="font-heading text-xl font-bold mt-2 text-white">{eveningDone} / 3 <span className="text-xs font-normal text-[var(--text-muted)]">parts</span></h4>
                    </div>
                    <span className="text-[10px] text-emerald-400 mt-2 font-semibold">
                        {eveningDone === 3 ? "✓ Evening routine completed!" : "In progress"}
                    </span>
                </div>
            </div>

            {/* Timetable Table Grid */}
            <div className="glass-panel rounded-xl border border-[var(--border-color)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/2">
                                <th className="p-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider w-16">Slot</th>
                                <th className="p-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider w-28">Start Time</th>
                                <th className="p-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider w-28">End Time</th>
                                <th className="p-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider w-24">Type</th>
                                <th className="p-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Scheduled Activity</th>
                                <th className="p-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider w-24">Min</th>
                                <th className="p-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider w-24 text-center">Done?</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-medium text-sm">
                            {timetableData.map((slot) => {
                                const isChecked = !!checkedSlots[slot.id];
                                
                                // Color variables for badge row styling
                                let typeColorClass = "text-gray-400 bg-gray-500/10 border-gray-500/20";
                                if (slot.type === "Study") {
                                    typeColorClass = "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
                                } else if (slot.type === "Meal") {
                                    typeColorClass = "text-amber-400 bg-amber-500/10 border-amber-500/20";
                                } else if (slot.type === "Leisure") {
                                    typeColorClass = "text-purple-400 bg-purple-500/10 border-purple-500/20";
                                } else if (slot.type === "Break") {
                                    typeColorClass = "text-gray-400 bg-white/5 border-white/10";
                                }

                                return (
                                    <tr 
                                        key={slot.id} 
                                        className={`transition-all hover:bg-white/2 ${isChecked ? 'bg-emerald-500/5 text-emerald-100/90' : ''}`}
                                    >
                                        <td className="p-4 font-mono font-bold text-white">{slot.label}</td>
                                        <td className="p-4 font-mono text-[var(--text-muted)]">{formatMinutesToTime(slot.start)}</td>
                                        <td className="p-4 font-mono text-[var(--text-muted)]">{formatMinutesToTime(slot.end)}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${typeColorClass}`}>
                                                {slot.type}
                                            </span>
                                        </td>
                                        <td className="p-4 text-white font-semibold">
                                            {slot.activity}
                                        </td>
                                        <td className="p-4 font-mono text-[var(--text-muted)]">
                                            {slot.computedDuration} min
                                        </td>
                                        <td className="p-4 text-center">
                                            {slot.isStudy ? (
                                                <div className="flex justify-center">
                                                    <label className="premium-checkbox-container">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={isChecked}
                                                            onChange={(e) => handleCheckboxChange(slot.id, e.target.checked, e)}
                                                        />
                                                        <span className="checkmark-custom"></span>
                                                    </label>
                                                </div>
                                            ) : (
                                                <span className="text-white/20">—</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Reset button at the bottom */}
            <div className="flex justify-center">
                <button 
                    onClick={resetCheckmarks}
                    className="px-6 py-3 bg-red-500/10 border border-red-500/25 hover:border-red-500/50 text-red-400 hover:text-red-300 hover:bg-red-500/20 font-bold rounded-xl text-sm cursor-pointer transition-all duration-200 flex items-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.05)] hover:shadow-[0_0_25px_rgba(239,68,68,0.15)]"
                >
                    <i className="fa-solid fa-rotate-left"></i> Reset Today's Checked Slots
                </button>
            </div>
            
            {/* Warning note */}
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-300 text-xs">
                <i className="fa-solid fa-circle-info mr-2"></i> Note: Checked slots in this daily timetable are persistent and will remain saved across page refreshes. Use the reset button below or in settings to clear your daily progress.
            </div>
        </div>
    );
}
