import React, { useState, useEffect } from 'react';
import { EXCEL_DEFAULT_DATA } from './data';
import AnalyticsCharts from './components/AnalyticsCharts';
import TimetableTab from './components/TimetableTab';

// Helper: Format Date object to YYYY-MM-DD
const formatDateString = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

// Check if slot is vault slot
const isVaultSlot = (slot) => {
    return slot.isVault === true;
};

export default function App() {
    // Initial state setup
    const [schedule, setSchedule] = useState([]);
    const [subjects, setSubjects] = useState({
        "Polity": { target: 147, icon: "fa-scale-balanced", color: "hsl(210, 100%, 60%)" },
        "Economy": { target: 58, icon: "fa-leaf", color: "hsl(150, 100%, 45%)" },
        "Modern History": { target: 44, icon: "fa-book-bookmark", color: "hsl(35, 100%, 55%)" },
        "Geography": { target: 81, icon: "fa-globe", color: "hsl(275, 100%, 65%)" },
        "Leisure": { target: 0, icon: "fa-mug-hot", color: "hsl(145, 80%, 50%)" }
    });
    const [settings, setSettings] = useState({
        startDate: "2026-05-08"
    });
    const [activeView, setActiveView] = useState("dashboard");
    const [theme, setTheme] = useState("dark"); // dark or light
    const [vaultCollapsed, setVaultCollapsed] = useState(true);
    const [currentSelectedSlot, setCurrentSelectedSlot] = useState(null); // { day, slot_idx }
    
    // UI layout states
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [collapsedDays, setCollapsedDays] = useState({});
    const [allExpanded, setAllExpanded] = useState(false);

    // Syllabus Tracker Filters
    const [filterSearch, setFilterSearch] = useState("");
    const [filterSubject, setFilterSubject] = useState("all");
    const [filterPhase, setFilterPhase] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");

    // Drawer inputs
    const [drawerLectureName, setDrawerLectureName] = useState("");
    const [drawerNotes, setDrawerNotes] = useState("");

    // Subject library Form states
    const [libEditSubject, setLibEditSubject] = useState("new");
    const [libName, setLibName] = useState("");
    const [libColor, setLibColor] = useState("hsl(210, 100%, 60%)");
    const [libIcon, setLibIcon] = useState("fa-leaf");
    const [libTarget, setLibTarget] = useState("");

    // Initial load and migration check
    useEffect(() => {
        const savedState = localStorage.getItem("antigravity_study_state");
        let initialSchedule = [];
        let initialSubjects = subjects;
        let initialSettings = settings;

        if (savedState) {
            try {
                const parsed = JSON.parse(savedState);
                initialSchedule = parsed.schedule || [];
                initialSubjects = parsed.subjects || subjects;
                initialSettings = parsed.settings || settings;
                if (parsed.activeView) setActiveView(parsed.activeView);
                if (parsed.vaultCollapsed !== undefined) setVaultCollapsed(parsed.vaultCollapsed);
            } catch (e) {
                console.error("Error loading localStorage state. Using Excel defaults.", e);
                initialSchedule = loadDefaultsFromExcel();
            }
        } else {
            initialSchedule = loadDefaultsFromExcel();
        }

        // --- Data Migration for Strict Sequential System ---
        for (const subName in initialSubjects) {
            if (!initialSubjects[subName].lectures) {
                initialSubjects[subName].lectures = {};
            }
        }

        let needsSave = false;
        initialSchedule = initialSchedule.map(row => {
            if (row.slots && Array.isArray(row.slots)) {
                const slots = row.slots.map(slot => {
                    const isOldVault = (slot.subject === "Polity" && slot.lec_num >= 11 && slot.lec_num <= 22) ||
                                       (slot.subject === "Economy" && slot.lec_num >= 25 && slot.lec_num <= 32);
                    
                    if (isOldVault && slot.isVault !== true) {
                        slot.isVault = true;
                        needsSave = true;
                    }
                    
                    if (slot.lec_num && (slot.customName || slot.notes)) {
                        const sub = slot.subject;
                        if (sub && initialSubjects[sub]) {
                            if (!initialSubjects[sub].lectures[slot.lec_num]) {
                                initialSubjects[sub].lectures[slot.lec_num] = {
                                    customName: slot.customName || "",
                                    notes: slot.notes || ""
                                };
                            }
                        }
                    }

                    const s = { ...slot };
                    if (s.customName !== undefined || s.notes !== undefined) {
                        delete s.customName;
                        delete s.notes;
                        needsSave = true;
                    }
                    return s;
                });
                return { ...row, slots };
            }
            return row;
        });
        // --------------------------------------------------

        // Cascade recalculation to align dates properly
        const recalculated = recalculateCalendar(initialSchedule, initialSettings.startDate);
        setSchedule(recalculated);
        setSubjects(initialSubjects);
        setSettings(initialSettings);
        
        // Save back
        localStorage.setItem("antigravity_study_state", JSON.stringify({
            schedule: recalculated,
            subjects: initialSubjects,
            settings: initialSettings,
            activeView: parsedActiveView(savedState),
            vaultCollapsed: true
        }));
    }, []);

    const parsedActiveView = (saved) => {
        if (!saved) return "dashboard";
        try {
            return JSON.parse(saved).activeView || "dashboard";
        } catch {
            return "dashboard";
        }
    };

    // Load defaults directly
    const loadDefaultsFromExcel = () => {
        const todayStr = "2026-05-21";
        const todayTimestamp = todayStr + " 00:00:00";
        
        return EXCEL_DEFAULT_DATA.schedule.map(row => {
            const slots = row.slots.map(slot => {
                const s = { ...slot, customName: slot.customName || "", notes: slot.notes || "" };
                
                // Add static tagging for vault slots
                const isOldVault = (s.subject === "Polity" && s.lec_num >= 11 && s.lec_num <= 22) ||
                                   (s.subject === "Economy" && s.lec_num >= 25 && s.lec_num <= 32);
                if (isOldVault) {
                    s.isVault = true;
                }
                
                // Vault-eligible slots marked Done → stamp with today's date
                if (s.isVault && s.done === "Done") {
                    s.completedDate = todayTimestamp;
                    return s;
                }
                
                // All other slots → pending
                s.done = s.done === "Done" ? "Done" : null;
                s.completedDate = s.done === "Done" ? todayTimestamp : null;
                return s;
            });
            return { ...row, slots };
        });
    };

    // Derived State Engine
    const getDerivedSchedule = (rawSchedule, currentSubjects) => {
        const baseLec = {};
        rawSchedule.forEach(row => {
            if (row.slots && !row.isSunday) {
                row.slots.forEach(s => {
                    if (s.subject && baseLec[s.subject] === undefined) {
                        baseLec[s.subject] = s.lec_num || 1;
                    }
                });
            }
        });

        const currentLec = { ...baseLec };
        let weeklyTarget = {};
        let weeklyCompleted = {};

        const resetWeeklyCounts = () => {
            weeklyTarget = {};
            weeklyCompleted = {};
            for (const sub in currentSubjects) {
                weeklyTarget[sub] = 0;
                weeklyCompleted[sub] = 0;
            }
        };
        resetWeeklyCounts();

        return rawSchedule.map(row => {
            if (row.isSunday) {
                const sundaySlots = [];
                const leisureSlot = row.slots.find(s => s.subject === "Leisure") || {
                    slot_idx: 1, subject: "Leisure", lec_num: null, done: "Done",
                    completedDate: row.date + " 00:00:00",
                    customName: "Sunday Leisure Lecture Day — Recharge, Review, and Clear Debts",
                    notes: "Sunday is for leisure, revision, and catching up on weekly study debt."
                };
                sundaySlots.push({ ...leisureSlot });

                let slotIdxCounter = 2;
                for (const sub in currentSubjects) {
                    if (sub === "Leisure") continue;

                    const targetVal = weeklyTarget[sub] || 0;
                    const completedVal = weeklyCompleted[sub] || 0;
                    const debtCount = Math.max(0, targetVal - completedVal);

                    if (debtCount > 0) {
                        const rawRowSlots = row.slots || [];
                        const completedDebtCount = rawRowSlots.filter(
                            s => s.subject === sub && s.isDebt && s.done === "Done"
                        ).length;

                        for (let dIdx = 0; dIdx < debtCount; dIdx++) {
                            const isDone = dIdx < completedDebtCount;
                            const lNum = currentLec[sub] || 1;
                            const customLectures = currentSubjects[sub]?.lectures || {};
                            const lecDetail = customLectures[lNum] || {};

                            const slotObj = {
                                slot_idx: slotIdxCounter++, subject: sub, lec_num: lNum, isDebt: true,
                                isDebtSlotIdx: dIdx, done: isDone ? "Done" : null,
                                completedDate: isDone 
                                    ? (rawRowSlots.find(s => s.subject === sub && s.isDebt && s.done === "Done")?.completedDate || (row.date + " 12:00:00"))
                                    : null,
                                customName: lecDetail.customName || `Lec ${lNum}: (Debt Recovery)`,
                                notes: lecDetail.notes || ""
                            };

                            if (isDone) {
                                currentLec[sub] = (currentLec[sub] || 1) + 1;
                            }
                            sundaySlots.push(slotObj);
                        }
                    }
                }
                resetWeeklyCounts();
                return { ...row, slots: sundaySlots };
            } else {
                const slots = (row.slots || []).map(s => {
                    const sub = s.subject;
                    if (!sub) return s;

                    const lNum = currentLec[sub] || 1;
                    const customLectures = currentSubjects[sub]?.lectures || {};
                    const lecDetail = customLectures[lNum] || {};

                    const updatedSlot = {
                        ...s, lec_num: lNum, customName: lecDetail.customName || `Lec ${lNum}`, notes: lecDetail.notes || ""
                    };

                    weeklyTarget[sub] = (weeklyTarget[sub] || 0) + 1;
                    if (s.done === "Done") {
                        weeklyCompleted[sub] = (weeklyCompleted[sub] || 0) + 1;
                        currentLec[sub] = (currentLec[sub] || 1) + 1;
                    }
                    return updatedSlot;
                });
                return { ...row, slots };
            }
        });
    };

    // Recalculate helper
    const recalculateCalendar = (currentSchedule, startDate) => {
        let studyDays = currentSchedule.filter(row => !row.isSunday && row.slots && row.slots.length > 0);
        studyDays.sort((a, b) => a.day - b.day);
        
        const start = new Date(startDate + "T00:00:00");
        let currentDate = new Date(start);
        
        const newSchedule = [];
        let studyDayCount = 1;
        let sundayCount = 1;
        
        studyDays.forEach(row => {
            while (currentDate.getDay() === 0) {
                const sundayStr = formatDateString(currentDate);
                newSchedule.push({
                    row_idx: 9000 + sundayCount,
                    day: null,
                    date: sundayStr,
                    isSunday: true,
                    phase: "Leisure & Debt Recovery",
                    slots: [
                        {
                            slot_idx: 1,
                            subject: "Leisure",
                            lec_num: null,
                            done: "Done",
                            completedDate: sundayStr + " 00:00:00",
                            customName: "Sunday Leisure Lecture Day — Recharge, Review, and Clear Debts",
                            notes: "Sunday is for leisure, revision, and catching up on weekly study debt."
                        }
                    ]
                });
                sundayCount++;
                currentDate.setDate(currentDate.getDate() + 1);
            }
            
            row.day = studyDayCount;
            row.date = formatDateString(currentDate);
            
            row.slots.forEach((s, idx) => {
                s.slot_idx = idx + 1;
            });
            
            newSchedule.push(row);
            studyDayCount++;
            currentDate.setDate(currentDate.getDate() + 1);
        });
        
        return newSchedule;
    };

    // Theme toggler
    const toggleTheme = () => {
        const nextTheme = theme === "dark" ? "light" : "dark";
        setTheme(nextTheme);
        if (nextTheme === "light") {
            document.body.classList.add("light-theme");
        } else {
            document.body.classList.remove("light-theme");
        }
    };

    // Save helper
    const saveState = (newSchedule, newSubjects = subjects, newSettings = settings, newActiveView = activeView) => {
        setSchedule(newSchedule);
        setSubjects(newSubjects);
        setSettings(newSettings);
        localStorage.setItem("antigravity_study_state", JSON.stringify({
            schedule: newSchedule,
            subjects: newSubjects,
            settings: newSettings,
            activeView: newActiveView,
            vaultCollapsed
        }));
    };

    // Dynamic Navigation Routing
    const navigateTo = (viewId) => {
        setActiveView(viewId);
        setMobileMenuOpen(false);
        saveState(schedule, subjects, settings, viewId);
    };

    // Toggle Sunday Debt
    const toggleSundayDebt = (rowDate, subject, isChecked, e) => {
        const updated = schedule.map(row => {
            if (row.isSunday && row.date === rowDate) {
                let slots = [...(row.slots || [])];
                if (isChecked) {
                    const now = new Date();
                    const y = now.getFullYear();
                    const m = String(now.getMonth() + 1).padStart(2, '0');
                    const d = String(now.getDate()).padStart(2, '0');
                    const hr = String(now.getHours()).padStart(2, '0');
                    const min = String(now.getMinutes()).padStart(2, '0');
                    const sec = String(now.getSeconds()).padStart(2, '0');
                    const completedDate = `${y}-${m}-${d} ${hr}:${min}:${sec}`;
                    
                    slots.push({
                        subject,
                        isDebt: true,
                        done: "Done",
                        completedDate
                    });
                    if (e) triggerParticlesEffect(e, "#10b981");
                } else {
                    const idx = slots.findIndex(s => s.subject === subject && s.isDebt && s.done === "Done");
                    if (idx !== -1) {
                        slots.splice(idx, 1);
                    }
                }
                return { ...row, slots };
            }
            return row;
        });
        saveState(updated);
    };

    // Toggle complete
    const toggleSlotCompletion = (dayNum, slotIdx, isChecked, e) => {
        const updated = schedule.map(row => {
            if (row.day === dayNum) {
                const slots = row.slots.map(slot => {
                    if (slot.slot_idx === slotIdx) {
                        const s = { ...slot };
                        if (isChecked) {
                            s.done = "Done";
                            if (isVaultSlot(s)) {
                                s.completedDate = "2026-05-21 00:00:00";
                            } else {
                                const now = new Date();
                                const y = now.getFullYear();
                                const m = String(now.getMonth() + 1).padStart(2, '0');
                                const d = String(now.getDate()).padStart(2, '0');
                                const hr = String(now.getHours()).padStart(2, '0');
                                const min = String(now.getMinutes()).padStart(2, '0');
                                const sec = String(now.getSeconds()).padStart(2, '0');
                                s.completedDate = `${y}-${m}-${d} ${hr}:${min}:${sec}`;
                            }
                            // Trigger particles visual effect
                            if (e) triggerParticlesEffect(e, "#10b981");
                        } else {
                            s.done = null;
                            s.completedDate = null;
                        }
                        return s;
                    }
                    return slot;
                });
                return { ...row, slots };
            }
            return row;
        });
        saveState(updated);
    };

    const handleCheckboxChange = (row, slot, isChecked, e) => {
        if (row.isSunday) {
            toggleSundayDebt(row.date, slot.subject, isChecked, e);
        } else {
            toggleSlotCompletion(row.day, slot.slot_idx, isChecked, e);
        }
    };

    // Toggle debt status
    const toggleSlotDebt = (dayNum, slotIdx, e) => {
        const updated = schedule.map(row => {
            if (row.day === dayNum) {
                const slots = row.slots.map(slot => {
                    if (slot.slot_idx === slotIdx) {
                        const s = { ...slot };
                        if (s.done === "Not Done") {
                            s.done = null;
                        } else {
                            s.done = "Not Done";
                            s.completedDate = null;
                            triggerParticlesEffect(e, "#ef4444");
                        }
                        return s;
                    }
                    return slot;
                });
                return { ...row, slots };
            }
            return row;
        });
        saveState(updated);
    };

    // Particle Visual Bursts
    const triggerParticlesEffect = (e, color) => {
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
            setTimeout(() => particle.remove(), 600);
        }
    };

    // Open detail drawer
    const openDrawer = (row, slot) => {
        setCurrentSelectedSlot({ 
            day: row.day, 
            date: row.date,
            isSunday: row.isSunday,
            slot_idx: slot.slot_idx, 
            phase: row.phase, 
            subject: slot.subject, 
            lec_num: slot.lec_num, 
            done: slot.done, 
            completedDate: slot.completedDate 
        });
        setDrawerLectureName(slot.customName || "");
        setDrawerNotes(slot.notes || "");
    };

    // Save Drawer details
    const saveDrawerDetails = () => {
        if (!currentSelectedSlot) return;
        const sub = currentSelectedSlot.subject;
        const lNum = currentSelectedSlot.lec_num;
        
        if (sub && lNum && subjects[sub]) {
            const updatedSubjects = { ...subjects };
            if (!updatedSubjects[sub].lectures) {
                updatedSubjects[sub].lectures = {};
            }
            updatedSubjects[sub].lectures[lNum] = {
                customName: drawerLectureName.trim(),
                notes: drawerNotes.trim()
            };
            
            saveState(schedule, updatedSubjects);
        }
        
        setCurrentSelectedSlot(null);
    };

    // Total Debt Count
    const calculateTotalDebtCount = (sched) => {
        let debt = 0;
        sched.forEach(row => {
            if (row.isSunday && row.slots) {
                debt += row.slots.filter(s => s.isDebt && s.done !== "Done").length;
            }
        });
        return debt;
    };

    const calculateWeekDebt = (sundayDateStr, sched) => {
        let count = 0;
        const sundayRow = sched.find(r => r.isSunday && r.date === sundayDateStr);
        if (sundayRow && sundayRow.slots) {
            count = sundayRow.slots.filter(s => s.isDebt && s.done !== "Done").length;
        }
        return count;
    };

    const getCalendarWeekNumber = (dateStr, startDateStr) => {
        const start = new Date(startDateStr + "T00:00:00");
        const current = new Date(dateStr + "T00:00:00");
        
        const startDay = start.getDay();
        const startMonday = new Date(start);
        const startMondayOffset = startDay === 0 ? -6 : 1 - startDay;
        startMonday.setDate(start.getDate() + startMondayOffset);
        startMonday.setHours(0, 0, 0, 0);
        
        const currentDay = current.getDay();
        const currentMonday = new Date(current);
        const currentMondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
        currentMonday.setDate(current.getDate() + currentMondayOffset);
        currentMonday.setHours(0, 0, 0, 0);
        
        const diffTime = currentMonday - startMonday;
        const diffWeeks = Math.round(diffTime / (1000 * 60 * 60 * 24 * 7));
        return diffWeeks + 1;
    };

    const getSundayOfDate = (dateStr) => {
        const d = new Date(dateStr.split(" ")[0] + "T00:00:00");
        const day = d.getDay();
        const sundayOffset = day === 0 ? 0 : 7 - day;
        const sunday = new Date(d);
        sunday.setDate(d.getDate() + sundayOffset);
        return formatDateString(sunday);
    };

    const isCompletedOnSunday = (completedDate) => {
        if (!completedDate) return false;
        try {
            const dateStr = typeof completedDate === 'string' ? completedDate : String(completedDate);
            const datePart = dateStr.split(" ")[0];
            if (!datePart) return false;
            const dateObj = new Date(datePart + "T00:00:00");
            return dateObj.getDay() === 0;
        } catch (e) {
            return false;
        }
    };

    // Library strategy forms edits
    useEffect(() => {
        if (libEditSubject === "new") {
            setLibName("");
            setLibColor("hsl(210, 100%, 60%)");
            setLibIcon("fa-leaf");
            setLibTarget("");
        } else {
            const meta = subjects[libEditSubject];
            if (meta) {
                setLibName(libEditSubject);
                setLibColor(meta.color);
                setLibIcon(meta.icon);
                setLibTarget(meta.target || "");
            }
        }
    }, [libEditSubject]);

    // Handle Rename & Dynamic Distribution Rescheduling
    const handleLibrarySubmit = (e) => {
        e.preventDefault();
        const updatedSubjects = { ...subjects };
        const numTarget = parseInt(libTarget) || 0;

        if (libName.trim() === "" || numTarget <= 0) {
            alert("Please provide a valid subject name and target number of lectures.");
            return;
        }

        updatedSubjects[libName] = {
            target: numTarget,
            color: libColor,
            icon: libIcon,
            lectures: {}
        };

        saveState(schedule, updatedSubjects);
        alert(`Subject '${libName}' created successfully with ${numTarget} target lectures!`);

        // Reset
        setLibName("");
        setLibTarget("");
        setLibColor("hsl(210, 100%, 60%)");
        setLibIcon("fa-leaf");
    };

    // Delete subject
    const deleteSubject = (subName) => {
        if (window.confirm(`Are you sure you want to delete '${subName}'? This will delete all scheduled slots of this subject across the tracker!`)) {
            let updatedSubjects = { ...subjects };
            delete updatedSubjects[subName];

            let updatedSchedule = schedule.map(row => {
                return {
                    ...row,
                    slots: row.slots ? row.slots.filter(slot => slot.subject !== subName) : []
                };
            }).filter(row => (row.slots && row.slots.length > 0) || row.isSunday);

            const finalRecalculated = recalculateCalendar(updatedSchedule, settings.startDate);
            saveState(finalRecalculated, updatedSubjects);
        }
    };

    // System Settings adjustment
    const changeStartDate = (newDateStr) => {
        const updatedSettings = { ...settings, startDate: newDateStr };
        const finalRecalculated = recalculateCalendar(schedule, newDateStr);
        saveState(finalRecalculated, subjects, updatedSettings);
    };

    // Backup download
    const exportBackup = () => {
        const savedTimetableChecked = localStorage.getItem("antigravity_timetable_checked_slots");
        const timetableCheckedSlots = savedTimetableChecked ? JSON.parse(savedTimetableChecked) : {};
        const timetableWakeup = localStorage.getItem("antigravity_timetable_wakeup");
        const timetableLunchTarget = localStorage.getItem("antigravity_timetable_lunchTarget");
        const timetableDinnerTarget = localStorage.getItem("antigravity_timetable_dinnerTarget");

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ 
            schedule, 
            subjects, 
            settings,
            timetableCheckedSlots,
            timetableWakeup,
            timetableLunchTarget,
            timetableDinnerTarget
        }));
        const dlAnchor = document.createElement('a');
        dlAnchor.setAttribute("href", dataStr);
        dlAnchor.setAttribute("download", `antigravity_study_state_backup.json`);
        document.body.appendChild(dlAnchor);
        dlAnchor.click();
        dlAnchor.remove();
    };

    // Backup upload
    const handleImportFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const imported = JSON.parse(event.target.result);
                if (imported.schedule) {
                    const finalRecalculated = recalculateCalendar(imported.schedule, imported.settings?.startDate || "2026-05-08");
                    saveState(finalRecalculated, imported.subjects || subjects, imported.settings || settings);
                    
                    // Import timetable states if they exist
                    if (imported.timetableCheckedSlots) {
                        localStorage.setItem("antigravity_timetable_checked_slots", JSON.stringify(imported.timetableCheckedSlots));
                    }
                    if (imported.timetableWakeup) {
                        localStorage.setItem("antigravity_timetable_wakeup", imported.timetableWakeup);
                    }
                    if (imported.timetableLunchTarget) {
                        localStorage.setItem("antigravity_timetable_lunchTarget", imported.timetableLunchTarget);
                    }
                    if (imported.timetableDinnerTarget) {
                        localStorage.setItem("antigravity_timetable_dinnerTarget", imported.timetableDinnerTarget);
                    }

                    alert("Backup imported successfully!");
                    window.location.reload();
                } else {
                    alert("Invalid backup file format. Missing schedule.");
                }
            } catch (err) {
                alert("Error parsing backup JSON file.");
            }
        };
        reader.readAsText(file);
    };

    // Factory reset
    const factoryReset = () => {
        if (window.confirm("CAUTION: This will wipe all checkmark history, note logs, custom subjects, and reset to original Excel default values. Are you sure?")) {
            const defaults = loadDefaultsFromExcel();
            const finalRecalculated = recalculateCalendar(defaults, "2026-05-08");
            saveState(finalRecalculated, {
                "Polity": { target: 147, icon: "fa-scale-balanced", color: "hsl(210, 100%, 60%)" },
                "Economy": { target: 58, icon: "fa-leaf", color: "hsl(150, 100%, 45%)" },
                "Modern History": { target: 44, icon: "fa-book-bookmark", color: "hsl(35, 100%, 55%)" },
                "Geography": { target: 81, icon: "fa-globe", color: "hsl(275, 100%, 65%)" },
                "Leisure": { target: 0, icon: "fa-mug-hot", color: "hsl(145, 80%, 50%)" }
            }, { startDate: "2026-05-08" });

            // Clear timetable states
            localStorage.removeItem("antigravity_timetable_checked_slots");
            localStorage.removeItem("antigravity_timetable_wakeup");
            localStorage.removeItem("antigravity_timetable_lunchTarget");
            localStorage.removeItem("antigravity_timetable_dinnerTarget");

            window.location.reload();
        }
    };

    // Find Active Phase based on current date
    const getActivePhaseName = () => {
        const todayStr = formatDateString(new Date());
        let activeRow = schedule.find(row => row.date === todayStr);
        if (activeRow) {
            if (activeRow.isSunday) {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayRow = schedule.find(row => row.date === formatDateString(yesterday));
                return yesterdayRow ? yesterdayRow.phase : activeRow.phase;
            }
            return activeRow.phase;
        }
        return "Phase 1: Economy + Polity";
    };

    const globalActivePhase = getActivePhaseName();

    // Toggle expand/collapse all accordions
    const toggleExpandAllDays = () => {
        const nextState = !allExpanded;
        setAllExpanded(nextState);
        const map = {};
        schedule.forEach(row => {
            const collapseKey = row.isSunday ? `sun-${row.date}` : row.day;
            map[collapseKey] = !nextState;
        });
        setCollapsedDays(map);
    };

    // Toggle single day accordion collapse
    const toggleDayAccordion = (key) => {
        setCollapsedDays(prev => ({
            ...prev,
            [key]: prev[key] === undefined ? false : !prev[key]
        }));
    };

    // Render stats calculation
    const renderSchedule = getDerivedSchedule(schedule, subjects);
    let totalScheduledLectures = 0;
    let totalCompletedLectures = 0;
    renderSchedule.forEach(row => {
        if (row.isSunday) return;
        row.slots.forEach(slot => {
            totalScheduledLectures++;
            if (slot.done === "Done") {
                totalCompletedLectures++;
            }
        });
    });
    const overallProgressPercent = totalScheduledLectures > 0 ? Math.round((totalCompletedLectures / totalScheduledLectures) * 100) : 0;

    return (
        <div className="flex min-h-screen text-[var(--text-primary)] font-sans antialiased relative">
            {/* Particles burst overlay */}
            <div id="particlesContainer"></div>

            {/* Sidebar drawer navigation (Responsive) */}
            <aside className={`fixed lg:sticky top-0 left-0 h-screen z-50 bg-[var(--bg-sidebar)] border-r border-[var(--border-color)] flex flex-col transition-all duration-300 w-[var(--sidebar-width)] ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                {/* Sidebar logo header */}
                <div className="h-[80px] px-6 flex items-center justify-between border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-2.5">
                        <i className="fa-solid fa-plane-up text-cyan-400 text-glow text-lg"></i>
                        <span className="font-heading text-lg font-extrabold text-white tracking-widest text-glow">ANTIGRAVITY</span>
                    </div>
                    <button className="lg:hidden text-white/50 hover:text-white cursor-pointer" onClick={() => setMobileMenuOpen(false)}>
                        <i className="fa-solid fa-xmark text-lg"></i>
                    </button>
                </div>

                {/* Profile card area */}
                <div className="p-6 border-b border-[var(--border-color)] bg-white/2">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
                            U
                        </div>
                        <div>
                            <span className="block text-sm font-bold text-white tracking-wide">UPSC COMMANDER</span>
                            <span className="block text-[10px] text-[var(--text-muted)] font-semibold truncate max-w-[150px]">{globalActivePhase}</span>
                        </div>
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="flex-1 p-4 overflow-y-auto space-y-1.5 sidebar-nav">
                    {[
                        { id: 'dashboard', label: 'Command Center', icon: 'fa-gauge-high' },
                        { id: 'tracker', label: 'Syllabus Tracker', icon: 'fa-list-check' },
                        { id: 'timetable', label: 'Daily Timetable', icon: 'fa-calendar-day' },
                        { id: 'sunday-makeup', label: 'Sunday Debt Recovery', icon: 'fa-mug-hot', badge: calculateTotalDebtCount(renderSchedule) },
                        { id: 'analytics', label: 'AI Analytics', icon: 'fa-chart-line' },
                        { id: 'subject-library', label: 'Subject Library', icon: 'fa-book-open-reader' },
                        { id: 'settings', label: 'System Settings', icon: 'fa-sliders' }
                    ].map(link => (
                        <button 
                            key={link.id} 
                            onClick={() => navigateTo(link.id)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer ${activeView === link.id ? 'bg-cyan-500/15 border border-cyan-500/30 text-white shadow-[0_0_12px_rgba(6,182,212,0.15)] font-semibold' : 'text-[var(--text-muted)] hover:text-white hover:bg-white/2 border border-transparent'}`}
                        >
                            <div className="flex items-center gap-3">
                                <i className={`fa-solid ${link.icon} w-5 text-center`}></i>
                                <span>{link.label}</span>
                            </div>
                            {link.badge > 0 && (
                                <span className="bg-red-500/20 text-red-400 font-semibold px-2 py-0.5 rounded-full text-[10px] border border-red-500/30">
                                    {link.badge}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>

                {/* Footer theme switch */}
                <div className="p-4 border-t border-[var(--border-color)]">
                    <button 
                        onClick={toggleTheme}
                        className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border border-[var(--border-color)] text-xs font-semibold text-[var(--text-muted)] hover:text-white bg-white/2 cursor-pointer transition-all"
                    >
                        <i className={`fa-solid ${theme === 'dark' ? 'fa-sun text-yellow-400' : 'fa-moon text-indigo-400'}`}></i>
                        <span>{theme === 'dark' ? 'Switch Light Mode' : 'Switch Cyber Dark'}</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)}></div>
            )}

            {/* Main Application Body */}
            <div className="flex-1 min-h-screen flex flex-col min-w-0 bg-[var(--bg-dark)]">
                {/* Header Topbar */}
                <header className="h-[80px] border-b border-[var(--border-color)] px-6 md:px-8 flex items-center justify-between bg-[var(--bg-sidebar)]/30 backdrop-blur-md sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button className="lg:hidden text-white/70 hover:text-white mr-2 cursor-pointer" onClick={() => setMobileMenuOpen(true)}>
                            <i className="fa-solid fa-bars text-xl"></i>
                        </button>
                        <div>
                            <h2 className="font-heading text-lg md:text-xl font-extrabold text-white tracking-wide leading-none capitalize">
                                {activeView === "dashboard" ? "Command Center" : activeView.replace("-", " ")}
                            </h2>
                            <span className="text-[11px] text-[var(--text-muted)] mt-1.5 block font-semibold">
                                {activeView === "dashboard" && "Strategic progress monitor and focus items."}
                                {activeView === "tracker" && "Detailed day-by-day checklist database."}
                                {activeView === "timetable" && "Cascading time scheduler with dynamic target lunch/dinner buffers."}
                                {activeView === "sunday-makeup" && "Auto-calculated weekly study debts."}
                                {activeView === "analytics" && "Visual study speed metrics and finish forecasts."}
                                {activeView === "subject-library" && "Manage modules and dynamically insert content placeholders."}
                                {activeView === "settings" && "Shifting calendars, exporting progress, and factory resets."}
                            </span>
                        </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-4">
                        <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[10px] font-bold py-1 px-3 rounded-full">
                            PHASE ACCELERATOR ACTIVE
                        </span>
                    </div>
                </header>

                {/* Subview container */}
                <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-[1400px] w-full mx-auto">
                    
                    {/* 1. DASHBOARD COMMAND CENTER VIEW */}
                    {activeView === "dashboard" && (
                        <div className="space-y-8 view-enter-animation">
                            {/* Radial Progress Hero */}
                            <div className="glass-panel p-6 md:p-8 rounded-xl border border-[var(--border-color)] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-radial from-cyan-500/5 to-transparent blur-3xl opacity-50 pointer-events-none"></div>
                                <div className="space-y-3 text-center md:text-left">
                                    <span className="bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 font-bold px-3 py-1 rounded-full text-xs tracking-wider uppercase inline-block">Syllabus Completion</span>
                                    <h3 className="font-heading text-2xl md:text-3xl font-extrabold text-white leading-tight">Your UPSC Preparedness</h3>
                                    <p className="text-sm text-[var(--text-muted)] max-w-md">Track completed modules and forecast calendar milestones. Keep studying consistently to speed up the finish date.</p>
                                    <div className="flex flex-wrap gap-4 justify-center md:justify-start pt-2">
                                        <div className="text-xs py-1 px-3 bg-white/2 rounded-lg border border-white/5 font-mono"><strong className="text-white">{totalCompletedLectures}</strong> Completed</div>
                                        <div className="text-xs py-1 px-3 bg-white/2 rounded-lg border border-white/5 font-mono"><strong className="text-white">{totalScheduledLectures - totalCompletedLectures}</strong> Remaining</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    {/* SVG Radial progress ring */}
                                    <div className="relative w-36 h-36 flex items-center justify-center">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="72" cy="72" r="60" stroke="rgba(255,255,255,0.03)" strokeWidth="10" fill="transparent" />
                                            <circle cx="72" cy="72" r="60" stroke="url(#cyanGrad)" strokeWidth="10" fill="transparent" 
                                                strokeDasharray="376.99"
                                                strokeDashoffset={376.99 * (1 - overallProgressPercent / 100)}
                                                strokeLinecap="round"
                                            />
                                            <defs>
                                                <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                                    <stop offset="0%" stopColor="#06b6d4" />
                                                    <stop offset="100%" stopColor="#3b82f6" />
                                                </linearGradient>
                                            </defs>
                                        </svg>
                                        <div className="absolute flex flex-col items-center">
                                            <span className="font-heading text-3xl font-black text-white leading-none font-mono">{overallProgressPercent}%</span>
                                            <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold mt-1">Finished</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Today's Focus Card */}
                            <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)]">
                                <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/5">
                                    <div className="flex items-center gap-3">
                                        <i className="fa-solid fa-bullseye text-cyan-400 text-lg"></i>
                                        <h3 className="font-heading text-lg font-bold text-white">Focus Agenda</h3>
                                    </div>
                                    <span className="font-mono text-xs text-[var(--text-muted)] font-semibold">
                                        {formatDateString(new Date())}
                                    </span>
                                </div>

                                {/* Today focus items list */}
                                <div className="space-y-3">
                                    {(() => {
                                        const todayStr = formatDateString(new Date());
                                        let targetRow = renderSchedule.find(row => row.date === todayStr);
                                        
                                        const hasPendingActiveSlots = (row) => {
                                            if (!row) return false;
                                            if (row.isSunday) {
                                                // Sunday has pending if there are uncompleted debt slots
                                                return (row.slots || []).some(s => s.isDebt && s.done !== "Done");
                                            }
                                            return (row.slots || []).some(slot => slot.done === null && !isVaultSlot(slot));
                                        };

                                        if (!targetRow || !hasPendingActiveSlots(targetRow)) {
                                            targetRow = renderSchedule.find(row => hasPendingActiveSlots(row));
                                        }

                                        if (!targetRow) {
                                            return (
                                                <div className="p-8 text-center text-[var(--text-muted)] text-sm">
                                                    <i className="fa-solid fa-crown text-amber-400 text-3xl mb-3 block"></i>
                                                    Congratulations! All scheduled syllabus slots are completed!
                                                </div>
                                            );
                                        }

                                        if (targetRow.isSunday) {
                                            const debtSlots = (targetRow.slots || []).filter(s => s.isDebt);
                                            const totalDebt = debtSlots.length;
                                            const completedDebt = debtSlots.filter(s => s.done === "Done").length;
                                            
                                            return (
                                                <div className="space-y-3">
                                                    <div className="p-4 bg-purple-950/20 border border-purple-500/20 rounded-xl">
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div className="flex items-center gap-2">
                                                                <span className="bg-purple-500/10 text-purple-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border border-purple-500/20">SUNDAY DEBT RECOVERY</span>
                                                                <span className="text-[10px] text-[var(--text-muted)] font-mono">{targetRow.date}</span>
                                                            </div>
                                                            <span className="font-mono text-xs font-bold">
                                                                <span className="text-emerald-400">{completedDebt}</span>
                                                                <span className="text-white/30">/{totalDebt}</span>
                                                            </span>
                                                        </div>
                                                        {totalDebt === 0 && (
                                                            <p className="text-xs text-emerald-400 font-semibold"><i className="fa-solid fa-circle-check mr-1"></i>No debts this week — enjoy your Sunday!</p>
                                                        )}
                                                        {totalDebt > 0 && (
                                                            <p className="text-xs text-[var(--text-muted)] mb-3">You missed {totalDebt} lecture{totalDebt > 1 ? 's' : ''} this week. Complete them below to stay on track.</p>
                                                        )}
                                                    </div>
                                                    
                                                    {debtSlots.map(slot => {
                                                        const subMeta = subjects[slot.subject] || { color: "hsl(210, 100%, 60%)", icon: "fa-book" };
                                                        const isChecked = slot.done === "Done";
                                                        
                                                        return (
                                                            <div 
                                                                key={`debt-${slot.subject}-${slot.isDebtSlotIdx}`}
                                                                className={`flex items-center justify-between p-3.5 border rounded-xl transition-all cursor-pointer group ${isChecked ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-white/2 hover:bg-white/4 border-white/5 hover:border-white/10'}`}
                                                                style={{ borderLeftWidth: '4px', borderLeftColor: subMeta.color }}
                                                            >
                                                                <div className="space-y-0.5">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="bg-red-500/10 text-red-400 text-[9px] font-bold px-1.5 py-0.5 rounded border border-red-500/20">DEBT</span>
                                                                        <span className="text-xs font-bold text-white">{slot.subject} — Lec {slot.lec_num}</span>
                                                                    </div>
                                                                    <span className="text-xs text-[var(--text-muted)] block max-w-md truncate">{slot.customName || `Lec ${slot.lec_num}: (Debt Recovery)`}</span>
                                                                </div>
                                                                <label className="premium-checkbox-container" onClick={e => e.stopPropagation()}>
                                                                    <input 
                                                                        type="checkbox" 
                                                                        checked={isChecked}
                                                                        onChange={(e) => handleCheckboxChange(targetRow, slot, e.target.checked, e)}
                                                                    />
                                                                    <span className="checkmark-custom"></span>
                                                                </label>
                                                            </div>
                                                        );
                                                    })}
                                                    
                                                    {totalDebt > 0 && (
                                                        <button 
                                                            onClick={() => navigateTo('sunday-makeup')} 
                                                            className="w-full mt-2 text-xs py-2.5 px-4 bg-white/2 hover:bg-white/4 border border-white/5 hover:border-white/10 rounded-xl text-[var(--text-muted)] hover:text-white font-semibold cursor-pointer transition-all flex items-center justify-center gap-2"
                                                        >
                                                            <i className="fa-solid fa-arrow-right"></i> View Full Debt Ledger
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        }

                                        return (
                                            <div className="space-y-2.5">
                                                <span className="block text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Day {targetRow.day}: {targetRow.phase}</span>
                                                {targetRow.slots.filter(s => !isVaultSlot(s)).map(slot => {
                                                    const subMeta = subjects[slot.subject] || { color: "hsl(210, 100%, 60%)", icon: "fa-book" };
                                                    const isChecked = slot.done === "Done";
                                                    
                                                    return (
                                                        <div 
                                                            key={slot.slot_idx} 
                                                            onClick={() => openDrawer(targetRow, slot)}
                                                            className={`flex items-center justify-between p-3.5 border rounded-xl transition-all cursor-pointer group ${isChecked ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-white/2 hover:bg-white/4 border-white/5 hover:border-white/10'}`}
                                                            style={{ borderLeftWidth: '4px', borderLeftColor: subMeta.color }}
                                                        >
                                                            <div className="space-y-0.5">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs font-bold text-white">{slot.subject} (Lec {slot.lec_num})</span>
                                                                </div>
                                                                <span className="text-xs text-[var(--text-muted)] block max-w-md truncate">{slot.customName || 'Empty Placeholder Title'}</span>
                                                            </div>
                                                            <label className="premium-checkbox-container" onClick={e => e.stopPropagation()}>
                                                                    <input 
                                                                        type="checkbox" 
                                                                        checked={isChecked}
                                                                        onChange={(e) => handleCheckboxChange(targetRow, slot, e.target.checked, e)}
                                                                    />
                                                                    <span className="checkmark-custom"></span>
                                                            </label>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>

                            {/* Subject Progress Cards Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {Object.keys(subjects).filter(s => s !== "Leisure").map(subName => {
                                    const meta = subjects[subName];
                                    let total = 0;
                                    let completed = 0;

                                    renderSchedule.forEach(row => {
                                        row.slots.forEach(slot => {
                                            if (slot.subject === subName) {
                                                total++;
                                                if (slot.done === "Done") completed++;
                                            }
                                        });
                                    });

                                    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
                                    const subAccent = meta.color;
                                    const subGlow = meta.color.replace(")", ", 0.25)").replace("hsl", "hsla");

                                    return (
                                        <div 
                                            key={subName} 
                                            className="glass-panel p-5 rounded-xl border border-[var(--border-color)] relative overflow-hidden group"
                                            style={{ '--sub-accent': subAccent, '--sub-glow': subGlow }}
                                        >
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-radial from-[var(--sub-accent)]/10 to-transparent blur-xl pointer-events-none"></div>
                                            <div className="flex items-center justify-between mb-4">
                                                <div 
                                                    className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                                                    style={{ backgroundColor: `${subAccent}20`, color: subAccent }}
                                                >
                                                    <i className={`fa-solid ${meta.icon}`}></i>
                                                </div>
                                                <span className="font-heading text-lg font-bold font-mono" style={{ color: subAccent }}>{pct}%</span>
                                            </div>
                                            <h4 className="font-heading text-md font-bold text-white tracking-wide">{subName}</h4>
                                            <p className="text-xs text-[var(--text-muted)] mt-1.5 font-mono">{completed} / {total} Lectures Done</p>
                                            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mt-4">
                                                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: subAccent }}></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Phases Timeline Roadmap */}
                            <div>
                                <h3 className="font-heading text-lg font-extrabold mb-5 text-white border-l-4 border-cyan-400 pl-3">Syllabus Roadmap Phases</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {(() => {
                                        const phases = {};
                                        renderSchedule.forEach(row => {
                                            if (row.isSunday) return;
                                            const name = row.phase;
                                            if (!phases[name]) {
                                                phases[name] = { name, start: row.date, end: row.date, days: 0, total: 0, completed: 0 };
                                            }
                                            phases[name].end = row.date;
                                            phases[name].days++;
                                            row.slots.forEach(slot => {
                                                phases[name].total++;
                                                if (slot.done === "Done") phases[name].completed++;
                                            });
                                        });

                                        return Object.keys(phases).map((pKey, idx) => {
                                            const p = phases[pKey];
                                            const isCurrent = globalActivePhase === p.name;
                                            const pct = p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0;

                                            return (
                                                <div key={pKey} className={`glass-panel p-5 rounded-xl border relative overflow-hidden flex flex-col justify-between ${isCurrent ? 'border-cyan-500/40 bg-cyan-950/5 shadow-[0_0_15px_rgba(6,182,212,0.1)]' : 'border-[var(--border-color)]'}`}>
                                                    {isCurrent && (
                                                        <span className="absolute top-3 right-3 bg-cyan-400 text-slate-950 text-[9px] font-extrabold font-mono py-0.5 px-2 rounded-full uppercase">Active</span>
                                                    )}
                                                    <div>
                                                        <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider">Phase {idx + 1}</span>
                                                        <h4 className="font-heading text-sm font-bold text-white mt-1.5 leading-tight">{p.name}</h4>
                                                    </div>

                                                    <div className="space-y-2 mt-4 text-xs">
                                                        <div className="flex justify-between">
                                                            <span className="text-[var(--text-muted)]">Duration</span>
                                                            <span className="text-white font-mono">{p.days} Days</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-[var(--text-muted)]">Timeline</span>
                                                            <span className="text-white font-mono">{p.start} to {p.end}</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-[var(--text-muted)]">Completed</span>
                                                            <span className="text-white font-mono">{p.completed} / {p.total} slots</span>
                                                        </div>
                                                    </div>

                                                    <div className="mt-4">
                                                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mb-1">
                                                            <div className="h-full bg-cyan-500" style={{ width: `${pct}%` }}></div>
                                                        </div>
                                                        <span className="text-[10px] text-[var(--text-muted)] font-mono">{pct}% completed</span>
                                                    </div>
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 2. SYLLABUS CHECKLIST TRACKER VIEW */}
                    {activeView === "tracker" && (
                        <div className="space-y-6 view-enter-animation">
                            {/* Search Filters Row */}
                            <div className="glass-panel p-5 rounded-xl border border-[var(--border-color)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        placeholder="Search lectures or tags..."
                                        value={filterSearch}
                                        onChange={(e) => setFilterSearch(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-xs font-semibold focus:border-cyan-500 focus:outline-none"
                                    />
                                    <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3.5 text-white/40 text-xs"></i>
                                </div>

                                <div>
                                    <select 
                                        value={filterSubject}
                                        onChange={(e) => setFilterSubject(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs font-semibold text-white/80 focus:border-cyan-500 focus:outline-none"
                                    >
                                        <option value="all">All Subjects</option>
                                        {Object.keys(subjects).filter(s => s !== "Leisure").map(sub => (
                                            <option key={sub} value={sub}>{sub}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <select 
                                        value={filterPhase}
                                        onChange={(e) => setFilterPhase(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs font-semibold text-white/80 focus:border-cyan-500 focus:outline-none"
                                    >
                                        <option value="all">All Phases</option>
                                        {[...new Set(renderSchedule.map(row => row.phase))].filter(Boolean).map(phase => (
                                            <option key={phase} value={phase}>{phase}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <select 
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs font-semibold text-white/80 focus:border-cyan-500 focus:outline-none"
                                    >
                                        <option value="all">All Statuses</option>
                                        <option value="Completed">Completed Only</option>
                                        <option value="Pending">Pending Only</option>
                                        <option value="Not Done">Not Done / Debts</option>
                                    </select>
                                </div>

                                <div>
                                    <button 
                                        onClick={toggleExpandAllDays}
                                        className="w-full secondary-btn text-xs py-2.5 justify-center font-semibold border-white/10 text-white/80 cursor-pointer"
                                    >
                                        <i className="fa-solid fa-arrows-up-down"></i>
                                        <span>{allExpanded ? "Collapse All" : "Expand All"}</span>
                                    </button>
                                </div>
                            </div>

                            {/* Completed Lectures Archive Vault Card */}
                            {(() => {
                                let totalVaultCount = 0;
                                let completedVaultCount = 0;
                                const vaultedSlots = [];

                                renderSchedule.forEach(row => {
                                    if (row.isSunday) return;
                                    row.slots.forEach(slot => {
                                        if (isVaultSlot(slot)) {
                                            totalVaultCount++;
                                            if (slot.done === "Done") {
                                                completedVaultCount++;
                                            }
                                            vaultedSlots.push({ dayNum: row.day, slot });
                                        }
                                    });
                                });

                                // Filter vaulted slots
                                const displayedVaulted = vaultedSlots.filter(item => {
                                    const slot = item.slot;
                                    const matchesSub = filterSubject === "all" || slot.subject === filterSubject;
                                    let matchesStatus = true;
                                    if (filterStatus === "Completed") matchesStatus = slot.done === "Done";
                                    else if (filterStatus === "Pending") matchesStatus = slot.done === null;
                                    else if (filterStatus === "Not Done") matchesStatus = slot.done === "Not Done";

                                    let matchesSearch = true;
                                    if (filterSearch) {
                                        const sVal = filterSearch.toLowerCase();
                                        matchesSearch = `lecture ${slot.lec_num}`.toLowerCase().includes(sVal) ||
                                                        (slot.customName || "").toLowerCase().includes(sVal) ||
                                                        (slot.subject || "").toLowerCase().includes(sVal);
                                    }
                                    return matchesSub && matchesStatus && matchesSearch;
                                });

                                return (
                                    <div className={`glass-panel border rounded-xl overflow-hidden transition-all ${vaultCollapsed ? 'border-[var(--border-color)]' : 'border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]'}`}>
                                        <div className="p-4 bg-emerald-950/10 border-b border-white/5 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <i className="fa-solid fa-vault text-emerald-400 text-lg"></i>
                                                <div>
                                                    <span className="block text-xs font-bold text-emerald-400 uppercase tracking-wider">Completed Lectures Archive Vault</span>
                                                    <span className="block text-[10px] text-[var(--text-muted)] font-semibold mt-0.5">Polity (Lec 11–22) & Economy (Lec 25–32) Stamped 21st May 2026</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold font-mono px-3 py-0.5 rounded-full">
                                                    {completedVaultCount} / {totalVaultCount} Done
                                                </span>
                                                <button 
                                                    className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-white/50 hover:text-white cursor-pointer"
                                                    onClick={() => setVaultCollapsed(!vaultCollapsed)}
                                                >
                                                    <i className={`fa-solid ${vaultCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}`}></i>
                                                </button>
                                            </div>
                                        </div>
                                        {!vaultCollapsed && (
                                            <div className="p-5 space-y-4">
                                                <p className="text-xs text-[var(--text-muted)] max-w-2xl leading-relaxed">These 20 initial lectures are archived here to keep your main day-by-day study timeline clean and uncluttered. Unchecking a lecture checkbox will restore it back into its original day accordion below.</p>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {displayedVaulted.length === 0 ? (
                                                        <div className="col-span-full text-center text-xs text-[var(--text-muted)] py-6">No archived lectures match current filters.</div>
                                                    ) : (
                                                        displayedVaulted.map(item => {
                                                            const slot = item.slot;
                                                            const isCompleted = slot.done === "Done";
                                                            return (
                                                                <div 
                                                                    key={`${item.dayNum}-${slot.slot_idx}`}
                                                                    className="flex items-center justify-between p-3 bg-white/2 border border-white/5 rounded-lg text-xs"
                                                                >
                                                                    <div className="space-y-1">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className={`font-bold ${slot.subject === 'Polity' ? 'text-blue-400' : 'text-emerald-400'}`}>{slot.subject}</span>
                                                                            <span className="text-white font-mono">Lec #{slot.lec_num}</span>
                                                                        </div>
                                                                        <span className="text-[10px] text-[var(--text-muted)] font-semibold font-mono block">
                                                                            {slot.completedDate ? slot.completedDate.split(' ')[0] : 'Not Completed'}
                                                                        </span>
                                                                    </div>
                                                                    <label className="premium-checkbox-container">
                                                                        <input 
                                                                            type="checkbox" 
                                                                            checked={isCompleted}
                                                                            onChange={(e) => toggleSlotCompletion(item.dayNum, slot.slot_idx, e.target.checked, e)}
                                                                        />
                                                                        <span className="checkmark-custom"></span>
                                                                    </label>
                                                                </div>
                                                            );
                                                        })
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })()}

                            {/* Checklist Table Accordions */}
                            <div className="space-y-4">
                                {renderSchedule.map(row => {
                                    // Row Phase filtering
                                    const matchesPhase = filterPhase === "all" || row.phase === filterPhase;
                                    if (!matchesPhase) return null;

                                    // Slots filtering inside day
                                    const filteredSlots = row.slots.filter(slot => {
                                        // Hide completed vault slots
                                        if (isVaultSlot(slot) && slot.done === "Done") return false;

                                        const matchesSub = filterSubject === "all" || slot.subject === filterSubject;
                                        
                                        let matchesStatus = true;
                                        if (filterStatus === "Completed") matchesStatus = slot.done === "Done";
                                        else if (filterStatus === "Pending") matchesStatus = slot.done === null;
                                        else if (filterStatus === "Not Done") matchesStatus = slot.done === "Not Done";

                                        let matchesSearch = true;
                                        if (filterSearch) {
                                            const sVal = filterSearch.toLowerCase();
                                            matchesSearch = `lecture ${slot.lec_num}`.toLowerCase().includes(sVal) ||
                                                            (slot.customName || "").toLowerCase().includes(sVal) ||
                                                            (slot.subject || "").toLowerCase().includes(sVal);
                                        }
                                        return matchesSub && matchesStatus && matchesSearch;
                                    });

                                    if (row.slots.length > 0 && filteredSlots.length === 0) return null;

                                    const collapseKey = row.isSunday ? `sun-${row.date}` : row.day;
                                    const isCollapsed = collapsedDays[collapseKey] === undefined ? true : collapsedDays[collapseKey];
                                    const weekNum = getCalendarWeekNumber(row.date, settings.startDate);

                                    if (row.isSunday) {
                                        const weekDebt = calculateWeekDebt(row.date, renderSchedule);
                                        return (
                                            <div 
                                                key={collapseKey}
                                                className={`glass-panel border rounded-xl overflow-hidden transition-all ${isCollapsed ? 'border-[var(--border-color)]' : 'border-purple-500/20'}`}
                                            >
                                                <div 
                                                    onClick={() => toggleDayAccordion(collapseKey)}
                                                    className="p-4 bg-white/2 hover:bg-white/4 flex items-center justify-between gap-4 flex-wrap cursor-pointer select-none"
                                                >
                                                    <div className="flex items-center gap-4 flex-wrap text-xs">
                                                        <div className="font-mono text-[var(--text-muted)]"><span className="text-[10px] block font-bold">WEEK</span>W-{String(weekNum).padStart(2, '0')}</div>
                                                        <div className="h-6 w-px bg-white/10"></div>
                                                        <div className="text-purple-400 font-bold uppercase tracking-wider"><span className="text-[10px] text-[var(--text-muted)] block font-bold">CLASSIFICATION</span>LEISURE DAY</div>
                                                        <div className="h-6 w-px bg-white/10"></div>
                                                        <div className="font-mono text-purple-400 font-bold"><span className="text-[10px] text-[var(--text-muted)] block font-bold font-sans">DAY INDEX</span>SUNDAY</div>
                                                        <div className="h-6 w-px bg-white/10"></div>
                                                        <div className="font-mono text-white/70"><span className="text-[10px] text-[var(--text-muted)] block font-bold font-sans">CALENDAR DATE</span>{row.date}</div>
                                                        <div className="h-6 w-px bg-white/10"></div>
                                                        <div className="text-[var(--text-muted)]"><span className="text-[10px] block font-bold">ACTIVE PHASE</span>{row.phase}</div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="bg-purple-500/10 text-purple-400 text-[10px] px-2 py-0.5 border border-purple-500/20 rounded font-bold uppercase tracking-wider">Leisure</span>
                                                        <i className={`fa-solid ${isCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'} text-white/30 text-xs`}></i>
                                                    </div>
                                                </div>
                                                {!isCollapsed && (
                                                    <div className="p-5 bg-white/1 border-t border-white/5 space-y-4">
                                                        <div className="p-5 bg-purple-950/10 border border-purple-500/10 rounded-xl max-w-xl relative">
                                                            <h4 className="font-heading text-sm font-bold text-white mb-1.5 flex items-center gap-2">
                                                                <i className="fa-solid fa-mug-hot text-purple-400"></i> Sunday Leisure Routine
                                                            </h4>
                                                            <div className="grid grid-cols-2 gap-4 mt-4">
                                                                <div className="bg-white/2 border border-white/5 p-3 rounded-lg text-center font-mono">
                                                                    <span className={`block text-2xl font-bold ${weekDebt > 0 ? 'text-red-400' : 'text-emerald-400'}`}>{weekDebt}</span>
                                                                    <span className="text-[9px] text-[var(--text-muted)] uppercase">Weekly Debt</span>
                                                                </div>
                                                                <div className="bg-white/2 border border-white/5 p-3 rounded-lg text-center font-mono">
                                                                    <span className="block text-2xl font-bold text-purple-400">Leisure</span>
                                                                    <span className="text-[9px] text-[var(--text-muted)] uppercase">Strategic Day</span>
                                                                </div>
                                                            </div>
                                                            <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-4">Sunday is dedicated to resting, consolidating knowledge, and recovering any missed topics. Use the weekly makeup ledger to view historical study debt and recover items.</p>
                                                            <button 
                                                                onClick={() => navigateTo('sunday-makeup')}
                                                                className="glass-btn primary-btn text-xs py-2 px-4 mt-4 w-full flex justify-center font-semibold cursor-pointer"
                                                            >
                                                                View Weekly Debt Ledger
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }

                                    // Render study days accordion
                                    return (
                                        <div 
                                            key={collapseKey}
                                            className={`glass-panel border rounded-xl overflow-hidden transition-all ${isCollapsed ? 'border-[var(--border-color)]' : 'border-cyan-500/20'}`}
                                        >
                                            <div 
                                                onClick={() => toggleDayAccordion(collapseKey)}
                                                className="p-4 bg-white/2 hover:bg-white/4 flex items-center justify-between gap-4 flex-wrap cursor-pointer select-none"
                                            >
                                                <div className="flex items-center gap-4 flex-wrap text-xs">
                                                    <div className="font-mono text-[var(--text-muted)]"><span className="text-[10px] block font-bold">WEEK</span>W-{String(weekNum).padStart(2, '0')}</div>
                                                    <div className="h-6 w-px bg-white/10"></div>
                                                    <div className="text-cyan-400 font-bold uppercase tracking-wider"><span className="text-[10px] text-[var(--text-muted)] block font-bold">CLASSIFICATION</span>STUDY DAY</div>
                                                    <div className="h-6 w-px bg-white/10"></div>
                                                    <div className="font-mono text-white"><span className="text-[10px] text-[var(--text-muted)] block font-bold font-sans">DAY INDEX</span>D-{String(row.day).padStart(3, '0')}</div>
                                                    <div className="h-6 w-px bg-white/10"></div>
                                                    <div className="font-mono text-white/70"><span className="text-[10px] text-[var(--text-muted)] block font-bold font-sans">CALENDAR DATE</span>{row.date}</div>
                                                    <div className="h-6 w-px bg-white/10"></div>
                                                    <div className="text-[var(--text-muted)] truncate max-w-[200px]" title={row.phase}><span className="text-[10px] block font-bold">ACTIVE PHASE</span>{row.phase}</div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    {/* Dots indicating progress */}
                                                    <div className="flex gap-1.5">
                                                        {row.slots.filter(s => !(isVaultSlot(s) && s.done === "Done")).map((s, sIdx) => {
                                                            let dotColor = "bg-white/10 border border-white/10";
                                                            if (s.done === "Done") dotColor = "bg-emerald-400 shadow-[0_0_8px_#10b981]";
                                                            else if (s.done === "Not Done") dotColor = "bg-red-400 shadow-[0_0_8px_#ef4444]";
                                                            return <span key={sIdx} className={`w-2 h-2 rounded-full ${dotColor}`}></span>;
                                                        })}
                                                    </div>
                                                    <i className={`fa-solid ${isCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'} text-white/30 text-xs`}></i>
                                                </div>
                                            </div>
                                            {!isCollapsed && (
                                                <div className="p-4 bg-white/1 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                    {filteredSlots.map(slot => {
                                                        const meta = subjects[slot.subject] || { color: "hsl(210,100%,60%)", icon: "fa-book" };
                                                        const isCompleted = slot.done === "Done";
                                                        const isDebt = slot.done === "Not Done";

                                                        return (
                                                            <div 
                                                                key={slot.slot_idx}
                                                                onClick={() => openDrawer(row, slot)}
                                                                className={`p-4 bg-white/2 hover:bg-white/4 border rounded-xl cursor-pointer transition-all flex flex-col justify-between ${isCompleted ? 'border-emerald-500/20 bg-emerald-500/2' : 'border-white/5 hover:border-white/10'}`}
                                                                style={{ borderTop: `4px solid ${meta.color}` }}
                                                            >
                                                                <div className="flex items-start justify-between gap-4">
                                                                    <div className="space-y-1">
                                                                        <span className="bg-white/5 px-2 py-0.5 rounded text-[9px] font-bold text-white/80">{slot.subject}</span>
                                                                        <h4 className="font-heading font-bold text-sm text-white mt-1">Lecture #{slot.lec_num}</h4>
                                                                        <span className="text-xs text-[var(--text-muted)] block truncate max-w-[200px]">{slot.customName || 'Empty Placeholder Title'}</span>
                                                                    </div>
                                                                    <label className="premium-checkbox-container" onClick={e => e.stopPropagation()}>
                                                                        <input 
                                                                            type="checkbox" 
                                                                            checked={isCompleted}
                                                                            onChange={(e) => handleCheckboxChange(row, slot, e.target.checked, e)}
                                                                        />
                                                                        <span className="checkmark-custom"></span>
                                                                    </label>
                                                                </div>

                                                                <div className="flex items-center justify-between border-t border-white/5 pt-2.5 mt-4 text-[10px]">
                                                                    <span className={`px-2 py-0.5 rounded font-semibold font-mono ${isCompleted ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-[var(--text-muted)]'}`}>
                                                                        {slot.completedDate ? `Done: ${slot.completedDate.split(' ')[0]}` : 'Pending'}
                                                                    </span>
                                                                    <button 
                                                                        onClick={(e) => { e.stopPropagation(); toggleSlotDebt(row.day, slot.slot_idx, e); }}
                                                                        className={`px-3 py-1 rounded font-bold cursor-pointer transition-all border ${isDebt ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-white/2 border-white/10 text-[var(--text-muted)] hover:text-white hover:bg-white/5'}`}
                                                                    >
                                                                        {isDebt ? "Not Done" : "Mark Debt"}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* 3. DYNAMIC DAILY TIMETABLE VIEW */}
                    {activeView === "timetable" && (
                        <TimetableTab schedule={renderSchedule} />
                    )}

                    {/* 4. SUNDAY DEBT MAKEUP VIEW */}
                    {activeView === "sunday-makeup" && (
                        <div className="space-y-8 view-enter-animation">
                            {/* Debt Stat Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)]">
                                    <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">Total Debt Owed</span>
                                    <h3 className="font-heading text-3xl font-extrabold text-red-400 font-mono mt-2">{calculateTotalDebtCount(renderSchedule) + renderSchedule.reduce((acc, row) => acc + (row.slots ? row.slots.filter(s => s.done === "Done" && s.completedDate && isCompletedOnSunday(s.completedDate)).length : 0), 0)}</h3>
                                    <span className="text-[10px] text-[var(--text-muted)] mt-2 block font-semibold">All missed lectures historically</span>
                                </div>
                                <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)]">
                                    <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">Total Recovered Debts</span>
                                    <h3 className="font-heading text-3xl font-extrabold text-emerald-400 font-mono mt-2">
                                        {renderSchedule.reduce((acc, row) => acc + (row.slots ? row.slots.filter(s => s.done === "Done" && s.completedDate && isCompletedOnSunday(s.completedDate)).length : 0), 0)}
                                    </h3>
                                    <span className="text-[10px] text-[var(--text-muted)] mt-2 block font-semibold">Study sessions finished on Sundays</span>
                                </div>
                                <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)]">
                                    <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">Net Pending Debts</span>
                                    <h3 className="font-heading text-3xl font-extrabold text-amber-400 font-mono mt-2">{calculateTotalDebtCount(renderSchedule)}</h3>
                                    <span className="text-[10px] text-[var(--text-muted)] mt-2 block font-semibold">Outstanding makeup items remaining</span>
                                </div>
                            </div>

                            {/* Content grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left breakdowns */}
                                <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)] space-y-4">
                                    <h3 className="font-heading text-md font-bold text-white">Subject Debt Breakdown</h3>
                                    <div className="divide-y divide-white/5">
                                        {Object.keys(subjects).filter(s => s !== "Leisure").map(sub => {
                                            const meta = subjects[sub];
                                            let subDebt = 0;
                                            renderSchedule.forEach(row => {
                                                if (row.slots) {
                                                    row.slots.forEach(slot => {
                                                        if (slot.subject === sub && slot.done === "Not Done") {
                                                            subDebt++;
                                                        }
                                                    });
                                                }
                                            });

                                            return (
                                                <div key={sub} className="py-3 flex items-center justify-between text-xs">
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: meta.color }}></span>
                                                        <span className="font-semibold text-white">{sub}</span>
                                                    </div>
                                                    <span className={`font-bold font-mono ${subDebt > 0 ? 'text-red-400 text-glow' : 'text-slate-400'}`}>{subDebt} pending</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Right weekly ledgers list */}
                                <div className="lg:col-span-2 space-y-4">
                                    <h3 className="font-heading text-md font-bold text-white border-l-4 border-cyan-400 pl-3">Weekly Makeup Logs</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {(() => {
                                            const sundayRows = renderSchedule.filter(row => row.isSunday).sort((a, b) => new Date(a.date) - new Date(b.date));
                                            const todaySundayStr = getSundayOfDate(formatDateString(new Date()));

                                            const weeks = sundayRows.map(sunRow => {
                                                const sunDate = new Date(sunRow.date + "T00:00:00");
                                                const mon = new Date(sunDate);
                                                mon.setDate(sunDate.getDate() - 6);
                                                const sat = new Date(sunDate);
                                                sat.setDate(sunDate.getDate() - 1);
                                                
                                                return {
                                                    sundayDate: sunRow.date,
                                                    weekLabel: `${formatDateString(mon)} — ${formatDateString(sat)}`,
                                                    pendingSubjects: {},
                                                    recoveredSubjects: {},
                                                    totalPending: 0,
                                                    totalRecovered: 0
                                                };
                                            });

                                            renderSchedule.forEach(row => {
                                                if (row.isSunday) return;
                                                const rowSundayStr = getSundayOfDate(row.date);
                                                const wk = weeks.find(w => w.sundayDate === rowSundayStr);
                                                if (!wk) return;
                                                if (row.slots) {
                                                    row.slots.forEach(slot => {
                                                        if (slot.done === "Not Done") {
                                                            const sub = slot.subject || "Unknown";
                                                            wk.pendingSubjects[sub] = (wk.pendingSubjects[sub] || 0) + 1;
                                                            wk.totalPending++;
                                                        }
                                                    });
                                                }
                                            });

                                            renderSchedule.forEach(row => {
                                                if (row.slots) {
                                                    row.slots.forEach(slot => {
                                                        if (slot.done === "Done" && slot.completedDate) {
                                                            const completedDatePart = slot.completedDate.split(" ")[0];
                                                            const compDate = new Date(completedDatePart + "T00:00:00");
                                                            if (compDate.getDay() === 0) {
                                                                const sundayStr = formatDateString(compDate);
                                                                const wk = weeks.find(w => w.sundayDate === sundayStr);
                                                                if (wk) {
                                                                    const sub = slot.subject || "Unknown";
                                                                    wk.recoveredSubjects[sub] = (wk.recoveredSubjects[sub] || 0) + 1;
                                                                    wk.totalRecovered++;
                                                                }
                                                            }
                                                        }
                                                    });
                                                }
                                            });

                                            const relevantWeeks = weeks.filter(wk => wk.totalPending > 0 || wk.totalRecovered > 0 || wk.sundayDate === todaySundayStr);

                                            if (relevantWeeks.length === 0) {
                                                return (
                                                    <div className="col-span-full text-center text-xs text-[var(--text-muted)] py-8">No weekly study debt logs recorded yet. Everything's clean!</div>
                                                );
                                            }

                                            return relevantWeeks.map(wk => {
                                                const isCurrentWeek = wk.sundayDate === todaySundayStr;
                                                const subjectsInWeek = new Set([...Object.keys(wk.pendingSubjects), ...Object.keys(wk.recoveredSubjects)]);

                                                return (
                                                    <div 
                                                        key={wk.sundayDate}
                                                        className={`glass-panel p-5 rounded-xl border flex flex-col justify-between ${isCurrentWeek ? 'border-cyan-500/40 bg-cyan-950/5' : 'border-[var(--border-color)]'}`}
                                                    >
                                                        <div className="space-y-1">
                                                            <span className="block text-[10px] text-cyan-400 font-bold uppercase tracking-wider">{isCurrentWeek ? '⚡ CURRENT WEEK' : 'PAST WEEK'}</span>
                                                            <span className="block font-mono text-xs text-white font-bold mt-1">{wk.weekLabel}</span>
                                                            <span className="block font-mono text-[10px] text-[var(--text-muted)]">Sunday recovery: {wk.sundayDate}</span>
                                                        </div>

                                                        <div className="mt-4 space-y-2 flex-1">
                                                            {subjectsInWeek.size === 0 ? (
                                                                <div className="text-[11px] text-emerald-400 font-bold mt-2"><i className="fa-solid fa-circle-check"></i> No debts this week!</div>
                                                            ) : (
                                                                [...subjectsInWeek].map(sub => {
                                                                    const meta = subjects[sub] || { color: "hsl(210,100%,60%)" };
                                                                    const pendingCount = wk.pendingSubjects[sub] || 0;
                                                                    const recoveredCount = wk.recoveredSubjects[sub] || 0;
                                                                    return (
                                                                        <div key={sub} className="flex items-center justify-between text-xs py-1 border-b border-white/2">
                                                                            <div className="flex items-center gap-1.5">
                                                                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: meta.color }}></span>
                                                                                <span className="text-white font-medium">{sub}</span>
                                                                            </div>
                                                                            <div className="flex gap-2">
                                                                                {pendingCount > 0 && <span className="text-[10px] text-red-400 font-bold">{pendingCount} Owed</span>}
                                                                                {recoveredCount > 0 && <span className="text-[10px] text-emerald-400 font-bold">{recoveredCount} Recov</span>}
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })
                                                            )}
                                                        </div>

                                                        <div className="border-t border-white/5 pt-3 mt-4 flex items-center justify-between text-[11px]">
                                                            <span className="text-[var(--text-muted)] font-semibold">Status:</span>
                                                            <span className={`font-mono font-bold ${wk.totalPending > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                                                                {wk.totalPending > 0 ? `${wk.totalPending} pending remaining` : '✓ Fully Recovered'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            });
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 5. AI ANALYTICS & CHARTS VIEW */}
                    {activeView === "analytics" && (
                        <AnalyticsCharts schedule={renderSchedule} subjects={subjects} settings={settings} />
                    )}

                    {/* 6. SUBJECT CATALOGUE / LIBRARY VIEW */}
                    {activeView === "subject-library" && (
                        <div className="subject-library-container view-enter-animation">
                            {/* Left Panel: Create Custom Content */}
                            <div className="library-creator-panel glass-panel">
                                <h3 className="section-card-title" id="formSectionTitle">
                                    <i className="fa-solid fa-folder-plus neon-blue-text"></i>
                                    Initialize Custom Subject
                                </h3>
                                <p className="card-helper-text" id="formSectionHelper">Add custom modules to the library.</p>
                                
                                <form id="createSubjectForm" onSubmit={handleLibrarySubmit} className="creator-form">
                                    <div className="form-group">
                                        <label htmlFor="newSubName">Subject Name</label>
                                        <input 
                                            type="text" 
                                            id="newSubName" 
                                            placeholder="e.g., Environment" 
                                            required 
                                            className="glass-input"
                                            value={libName}
                                            onChange={(e) => setLibName(e.target.value)}
                                        />
                                    </div>
                                    
                                    <div className="form-group">
                                        <label htmlFor="newSubTarget">Target Lectures Count</label>
                                        <input 
                                            type="number" 
                                            id="newSubTarget" 
                                            placeholder="e.g., 50" 
                                            required 
                                            className="glass-input"
                                            value={libTarget}
                                            onChange={(e) => setLibTarget(e.target.value)}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="newSubColor">Accent Color</label>
                                        <select 
                                            id="newSubColor" 
                                            className="glass-select"
                                            value={libColor}
                                            onChange={(e) => setLibColor(e.target.value)}
                                        >
                                            <option value="hsl(210, 100%, 60%)">Polity Blue</option>
                                            <option value="hsl(150, 100%, 45%)">Economy Green</option>
                                            <option value="hsl(35, 100%, 55%)">History Orange</option>
                                            <option value="hsl(275, 100%, 65%)">Geography Purple</option>
                                        </select>
                                    </div>
                                    
                                    <div className="form-group mt-2">
                                        <button type="submit" className="glass-btn primary w-full text-lg py-4 font-bold shadow-[0_0_20px_rgba(59,130,246,0.3)] cursor-pointer">
                                            <i className="fa-solid fa-folder-plus mr-2"></i> Create Subject in Library
                                        </button>
                                    </div>
                                </form>
                            </div>
                            
                            {/* Right Panel: Library Shelf */}
                            <div className="library-shelf-panel glass-panel">
                                <h3 className="section-card-title">Subject Library Catalogue</h3>
                                <p className="card-helper-text">Review and manage study subjects and their comprehensive targets.</p>
                                
                                <div className="catalogue-grid" id="catalogueGrid">
                                    {Object.keys(subjects).filter(s => s !== "Leisure").map(subName => {
                                        const meta = subjects[subName];
                                        let total = 0;
                                        let completed = 0;
                                        let daysWithSubject = 0;

                                        renderSchedule.forEach(row => {
                                            if (row.isSunday) return;
                                            let subSlotsInDay = 0;
                                            if (row.slots) {
                                                row.slots.forEach(slot => {
                                                    if (slot.subject === subName) {
                                                        total++;
                                                        subSlotsInDay++;
                                                        if (slot.done === "Done") {
                                                            completed++;
                                                        }
                                                    }
                                                });
                                            }
                                            if (subSlotsInDay > 0) daysWithSubject++;
                                        });

                                        const remaining = total - completed;
                                        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
                                        const avgLecsPerDay = daysWithSubject > 0 ? (total / daysWithSubject).toFixed(1) : "—";
                                        
                                        const isExcelDefault = ["Polity", "Economy", "Modern History", "Geography"].includes(subName);

                                        return (
                                            <div 
                                                key={subName}
                                                className="catalogue-card"
                                                style={{
                                                    '--sub-accent': meta.color,
                                                    '--sub-glow': meta.color.replace(')', ', 0.15)').replace('hsl', 'hsla')
                                                }}
                                            >
                                                <div className="catalogue-left">
                                                    <div 
                                                        className={`sub-icon-circle sub-${subName.toLowerCase().replace(/\s+/g, '-')}`}
                                                        style={{
                                                            '--sub-accent': meta.color,
                                                            '--sub-glow': meta.color.replace(')', ', 0.15)').replace('hsl', 'hsla')
                                                        }}
                                                    >
                                                        <i className={`fa-solid ${meta.icon}`}></i>
                                                    </div>
                                                    <div className="catalogue-meta">
                                                        <h4>{subName}</h4>
                                                        <p className="catalogue-sub-stats">
                                                            <span className="cat-stat"><i className="fa-solid fa-book"></i> {total} total</span>
                                                            <span className="cat-stat cat-done"><i className="fa-solid fa-circle-check"></i> {completed} done</span>
                                                            <span className="cat-stat cat-remaining"><i className="fa-solid fa-clock"></i> {remaining} left</span>
                                                            <span className="cat-stat"><i className="fa-solid fa-layer-group"></i> ~{avgLecsPerDay} lec/day</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                <div className="catalogue-right">
                                                    <div className="catalogue-progress-stats">
                                                        <span className="catalogue-p">{pct}%</span>
                                                        <div className="cat-mini-bar">
                                                            <div className="cat-mini-fill" style={{ width: `${pct}%`, background: meta.color }}></div>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="catalogue-actions">
                                                        <button 
                                                            type="button"
                                                            className="cat-edit-btn cursor-pointer"
                                                            onClick={() => {
                                                                setLibEditSubject(subName);
                                                                const formEl = document.getElementById("createSubjectForm");
                                                                if (formEl) {
                                                                    formEl.scrollIntoView({ behavior: 'smooth' });
                                                                }
                                                            }}
                                                            title="Edit & Reschedule"
                                                        >
                                                            <i className="fa-solid fa-pen-to-square"></i>
                                                            <span>Edit</span>
                                                        </button>
                                                        {!isExcelDefault && (
                                                            <button 
                                                                type="button"
                                                                className="cat-delete-btn cursor-pointer"
                                                                onClick={() => deleteSubject(subName)}
                                                                title="Delete Subject"
                                                            >
                                                                <i className="fa-solid fa-trash-can"></i>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 7. SYSTEM SETTINGS VIEW */}
                    {activeView === "settings" && (
                        <div className="space-y-6 view-enter-animation">
                            <div className="glass-panel p-6 rounded-xl border border-[var(--border-color)] space-y-6">
                                <h3 className="font-heading text-lg font-bold text-white">System Settings</h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-xl">
                                    <div>
                                        <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider mb-2 font-bold">Shift Calendar Start Date</label>
                                        <input 
                                            type="date"
                                            value={settings.startDate}
                                            onChange={(e) => changeStartDate(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs font-semibold text-white focus:border-cyan-500 focus:outline-none font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider mb-2 font-bold">Estimated Phase 2 Start (Day 13 Date)</label>
                                        <input 
                                            type="text"
                                            readOnly
                                            value={renderSchedule.find(r => r.day === 13)?.date || "—"}
                                            className="w-full bg-white/2 border border-white/5 rounded-lg p-2.5 text-xs font-semibold text-[var(--text-muted)] focus:outline-none font-mono cursor-not-allowed"
                                        />
                                    </div>
                                </div>

                                <div className="border-t border-white/5 pt-6 space-y-4">
                                    <h4 className="font-heading text-sm font-bold text-white">Export & Import Data Backup</h4>
                                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">Save your notes history, customized lecture names, and subject library items to a local file, or load them back into the browser storage.</p>
                                    <div className="flex flex-wrap gap-4 pt-2">
                                        <button 
                                            onClick={exportBackup}
                                            className="glass-btn primary-btn text-xs py-2 px-5 font-semibold cursor-pointer"
                                        >
                                            <i className="fa-solid fa-download"></i> Download Backup JSON
                                        </button>
                                        <label className="secondary-btn text-xs py-2 px-5 font-semibold border-white/10 text-white/80 cursor-pointer">
                                            <i className="fa-solid fa-upload"></i> Upload Backup File
                                            <input 
                                                type="file" 
                                                accept=".json"
                                                onChange={handleImportFile}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                </div>

                                <div className="border-t border-white/5 pt-6 space-y-4">
                                    <h4 className="font-heading text-sm font-bold text-red-400">Danger Zone</h4>
                                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">This will revert all database settings and checklist progress to the default Excel configuration. Current notes and progress will be permanently lost.</p>
                                    <button 
                                        onClick={factoryReset}
                                        className="px-5 py-2.5 bg-red-500/10 border border-red-500/20 hover:border-red-500/40 text-red-400 hover:bg-red-500/20 font-bold rounded-lg text-xs cursor-pointer transition-all"
                                    >
                                        <i className="fa-solid fa-triangle-exclamation mr-1.5"></i> Factory Reset System
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* Slide-over Detail drawer overlay */}
            {currentSelectedSlot && (
                <>
                    <div 
                        onClick={() => setCurrentSelectedSlot(null)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300"
                    ></div>
                    <div className="fixed top-0 right-0 h-full w-[450px] max-w-[90vw] z-[60] bg-[var(--bg-sidebar)] border-l border-[var(--border-color)] shadow-2xl p-6 overflow-y-auto space-y-6 flex flex-col justify-between transition-transform duration-300 transform translate-x-0">
                        <div className="space-y-6">
                            {/* Drawer header */}
                            <div className="flex items-center justify-between pb-4 border-b border-white/5">
                                <div className="space-y-1">
                                    <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[9px] font-bold py-0.5 px-2 rounded uppercase tracking-wider">
                                        {currentSelectedSlot.subject}
                                    </span>
                                    <h3 className="font-heading text-lg font-bold text-white mt-1">Lecture #{currentSelectedSlot.lec_num}</h3>
                                </div>
                                <button className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-white/40 hover:text-white cursor-pointer" onClick={() => setCurrentSelectedSlot(null)}>
                                    <i className="fa-solid fa-xmark text-lg"></i>
                                </button>
                            </div>

                            {/* Detail metadata list */}
                            <div className="grid grid-cols-2 gap-4 text-xs">
                                <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                                    <span className="block text-[10px] text-[var(--text-muted)] font-semibold uppercase">Scheduled Date</span>
                                    <span className="block font-mono text-white mt-1">{currentSelectedSlot.date}</span>
                                </div>
                                <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                                    <span className="block text-[10px] text-[var(--text-muted)] font-semibold uppercase">Strategic Phase</span>
                                    <span className="block text-white mt-1 truncate">{currentSelectedSlot.phase}</span>
                                </div>
                            </div>

                            {/* Done check status inside drawer */}
                            <div className="p-4 bg-white/2 border border-white/5 rounded-lg flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <span className="block text-xs font-bold text-white">
                                        {currentSelectedSlot.done === "Done" ? "✓ Session Completed" : "Not studied / Pending"}
                                    </span>
                                    <span className="block text-[10px] text-[var(--text-muted)] font-mono">
                                        {currentSelectedSlot.completedDate ? `Checked: ${currentSelectedSlot.completedDate}` : 'Unstamped'}
                                    </span>
                                </div>
                                <label className="premium-checkbox-container">
                                    <input 
                                        type="checkbox" 
                                        checked={currentSelectedSlot.done === "Done"}
                                        onChange={(e) => {
                                            toggleSlotCompletion(currentSelectedSlot.day, currentSelectedSlot.slot_idx, e.target.checked, e);
                                            setCurrentSelectedSlot(prev => ({
                                                ...prev,
                                                done: e.target.checked ? "Done" : null,
                                                completedDate: e.target.checked ? "2026-05-21 00:00:00" : null
                                            }));
                                        }}
                                    />
                                    <span className="checkmark-custom"></span>
                                </label>
                            </div>

                            {/* Customize inputs */}
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold">Customize Lecture Title</label>
                                    <input 
                                        type="text" 
                                        value={drawerLectureName}
                                        onChange={(e) => setDrawerLectureName(e.target.value)}
                                        placeholder="Add notes, book chapters, page counts..."
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold">Lecture Notes & Log history</label>
                                    <textarea 
                                        rows="6"
                                        value={drawerNotes}
                                        onChange={(e) => setDrawerNotes(e.target.value)}
                                        placeholder="Write key equations, memory tricks, lists, or formulas..."
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-xs text-white focus:border-cyan-500 focus:outline-none font-sans"
                                    ></textarea>
                                </div>
                            </div>
                        </div>

                        {/* Drawer footer buttons */}
                        <div className="flex gap-3 pt-4 border-t border-white/5 mt-6">
                            <button 
                                onClick={() => setCurrentSelectedSlot(null)}
                                className="flex-1 secondary-btn text-xs py-2.5 justify-center font-semibold border-white/10 text-white/80 cursor-pointer"
                            >
                                Close
                            </button>
                            <button 
                                onClick={saveDrawerDetails}
                                className="flex-1 glass-btn primary-btn text-xs py-2.5 justify-center font-bold cursor-pointer"
                            >
                                <i className="fa-solid fa-floppy-disk"></i> Save Customizations
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
