/* ==========================================================================
   ANTIGRAVITY STATE MANAGER & CORE ENGINE
   ========================================================================== */

let state = {
    schedule: [],       // study days
    subjects: {         // subjects target metadata
        "Polity": { target: 147, icon: "fa-scale-balanced", color: "hsl(210, 100%, 60%)" },
        "Economy": { target: 58, icon: "fa-leaf", color: "hsl(150, 100%, 45%)" },
        "Modern History": { target: 44, icon: "fa-book-bookmark", color: "hsl(35, 100%, 55%)" },
        "Geography": { target: 81, icon: "fa-globe", color: "hsl(275, 100%, 65%)" },
        "Leisure": { target: 0, icon: "fa-mug-hot", color: "hsl(145, 80%, 50%)" }
    },
    settings: {
        startDate: "2026-05-08"
    },
    activeView: "dashboard",
    currentSelectedSlot: null, // { day, slot_idx }
    migratedToSundayLeisure: false,
    migratedToCorrectDatesFlow: false,
    migratedToV5Phase1: false,
    migratedToV5Phase1b: false,
    migratedToV5Phase1c: false,
    vaultCollapsed: true
};

function isVaultSlot(slot) {
    if (slot.subject === "Polity" && slot.lec_num >= 11 && slot.lec_num <= 22) {
        return true;
    }
    if (slot.subject === "Economy" && slot.lec_num >= 25 && slot.lec_num <= 32) {
        return true;
    }
    return false;
}

// Migration function to uncheck History/Geography and stamp done Polity/Economy with today's date
function runMigration() {
    loadDefaultsFromExcel();
}

// Helper: Calculate week-level debt leading up to a specific Sunday
function calculateWeekDebt(sundayDateStr) {
    const sundayDate = new Date(sundayDateStr + "T00:00:00");
    const mondayDate = new Date(sundayDate);
    mondayDate.setDate(mondayDate.getDate() - 6);
    mondayDate.setHours(0, 0, 0, 0);
    
    let count = 0;
    state.schedule.forEach(row => {
        if (row.isSunday) return;
        const rowDate = new Date(row.date + "T00:00:00");
        if (rowDate >= mondayDate && rowDate <= sundayDate) {
            row.slots.forEach(slot => {
                if (slot.done === "Not Done") {
                    count++;
                }
            });
        }
    });
    return count;
}

// Helper: Get Monday-based calendar week number
function getCalendarWeekNumber(dateStr, startDateStr) {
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
}

// Initialize Application State
function initAppState() {
    const savedState = localStorage.getItem("antigravity_study_state");
    
    if (savedState) {
        try {
            const parsed = JSON.parse(savedState);
            state.schedule = parsed.schedule || [];
            state.subjects = parsed.subjects || state.subjects;
            state.settings = parsed.settings || state.settings;
            state.activeView = parsed.activeView || "dashboard";
            state.migratedToSundayLeisure = parsed.migratedToSundayLeisure || false;
            state.migratedToCorrectDatesFlow = parsed.migratedToCorrectDatesFlow || false;
            state.migratedToV5Phase1 = parsed.migratedToV5Phase1 || false;
            state.migratedToV5Phase1b = parsed.migratedToV5Phase1b || false;
            state.migratedToV5Phase1c = parsed.migratedToV5Phase1c || false;
            state.vaultCollapsed = parsed.vaultCollapsed !== undefined ? parsed.vaultCollapsed : true;
            
            if (!state.migratedToV5Phase1c) {
                runMigration();
            }
        } catch (e) {
            console.error("Error loading localStorage state. Reverting to Excel defaults.", e);
            loadDefaultsFromExcel();
        }
    } else {
        loadDefaultsFromExcel();
    }
    
    // Ensure all schedule dates are correctly calculated based on start settings
    recalculateCalendar();
    
    // Render everything
    switchView(state.activeView);
    renderSidebarStats();
    renderAllViews();
    
    // Setup event listeners
    setupGlobalEvents();
}

// Load default data from restructured schedule — Economy L33 + Polity L23 paired from Day 13
function loadDefaultsFromExcel() {
    const todayStr = "2026-05-21";
    const todayTimestamp = todayStr + " 00:00:00";
    
    state.schedule = EXCEL_DEFAULT_DATA.schedule.map(row => {
        const slots = row.slots.map(slot => {
            const s = { ...slot, customName: "", notes: "" };
            
            // Vault-eligible slots marked Done → stamp with today's date
            if (isVaultSlot(s) && s.done === "Done") {
                s.completedDate = todayTimestamp;
                return s;
            }
            
            // All other slots → pending
            s.done = null;
            s.completedDate = null;
            return s;
        });
        return { ...row, slots };
    });
    
    // Start date = 2026-05-08 (Thursday) so Day 13 lands on Thu May 22
    state.settings.startDate = "2026-05-08";
    state.migratedToSundayLeisure = true;
    state.migratedToCorrectDatesFlow = true;
    state.migratedToV5Phase1 = true;
    state.migratedToV5Phase1b = true;
    state.migratedToV5Phase1c = true;
    
    saveStateToLocalStorage();
}

// Recalculate schedule day dates: single unified sequence from startDate, inserting Sunday Leisure Days
function recalculateCalendar() {
    // 1. Filter out existing Sunday rows and empty rows
    state.schedule = state.schedule.filter(row => !row.isSunday && row.slots && row.slots.length > 0);
    
    // 2. Sort study days to ensure correct sequence
    state.schedule.sort((a, b) => a.day - b.day);
    
    const start = new Date(state.settings.startDate + "T00:00:00");
    let currentDate = new Date(start);
    
    const newSchedule = [];
    let studyDayCount = 1;
    let sundayCount = 1;
    
    state.schedule.forEach(row => {
        // 3. Insert Sunday rows when calendar date lands on a Sunday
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
            currentDate.setDate(currentDate.getDate() + 1); // Move to Monday
        }
        
        // 4. Assign date and sequential study day number
        row.day = studyDayCount;
        row.date = formatDateString(currentDate);
        newSchedule.push(row);
        
        studyDayCount++;
        currentDate.setDate(currentDate.getDate() + 1); // Move to next day
    });
    
    state.schedule = newSchedule;
    
    // Normalize slot_idx consecutively for all rows
    state.schedule.forEach(row => {
        row.slots.forEach((slot, idx) => {
            slot.slot_idx = idx + 1;
        });
    });
}

// Save state back to localStorage
function saveStateToLocalStorage() {
    localStorage.setItem("antigravity_study_state", JSON.stringify(state));
}

/* ==========================================================================
   DYNAMIC DATE ENGINE (SKIPPING SUNDAYS CALENDAR SHIFT)
   ========================================================================== */

// Helper: Check if date is a Sunday
function isSunday(date) {
    return date.getDay() === 0;
}

// Helper: Format Date object to YYYY-MM-DD
function formatDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// Helper: Check if completedDate string lands on a Sunday
function isCompletedOnSunday(completedDate) {
    if (!completedDate) return false;
    const datePart = completedDate.split(" ")[0];
    const dateObj = new Date(datePart + "T00:00:00");
    return dateObj.getDay() === 0;
}

// Helper: Get Sunday date (YYYY-MM-DD) for any given date string
function getSundayOfDate(dateStr) {
    const d = new Date(dateStr.split(" ")[0] + "T00:00:00");
    const day = d.getDay();
    const sundayOffset = day === 0 ? 0 : 7 - day;
    const sunday = new Date(d);
    sunday.setDate(d.getDate() + sundayOffset);
    return formatDateString(sunday);
}

// (Redundant recalculateCalendar removed, using Sunday insertion version instead)

/* ==========================================================================
   NAVIGATION & UI ROUTER
   ========================================================================== */

function switchView(viewId) {
    state.activeView = viewId;
    saveStateToLocalStorage();
    
    // Toggle active classes on side nav list items
    document.querySelectorAll(".sidebar-nav li").forEach(li => {
        if (li.getAttribute("data-view") === viewId) {
            li.classList.add("active");
        } else {
            li.classList.remove("active");
        }
    });
    
    // Toggle active view panel
    document.querySelectorAll(".app-view").forEach(panel => {
        if (panel.id === `view-${viewId}`) {
            panel.classList.add("active");
        } else {
            panel.classList.remove("active");
        }
    });
    
    // Update topbar headers dynamically
    const pageTitle = document.getElementById("pageTitle");
    const pageSubTitle = document.getElementById("pageSubTitle");
    
    const viewMetadata = {
        "dashboard": { title: "Command Center", subtitle: "Strategic progress monitor and focus items." },
        "tracker": { title: "Syllabus Tracker", subtitle: "Detailed day-by-day checklist database." },
        "sunday-makeup": { title: "Sunday Weekly Counter", subtitle: "Auto-calculated missed lectures per week — study extras on Sunday to catch up." },
        "analytics": { title: "AI Analytics & Projections", subtitle: "Visual study speed metrics and finish forecasts." },
        "subject-library": { title: "Subject Catalogue", subtitle: "Manage modules and dynamically insert content placeholders." },
        "settings": { title: "System Settings", subtitle: "Shifting calendars, exporting progress, and factory resets." }
    };
    
    if (viewMetadata[viewId]) {
        pageTitle.innerText = viewMetadata[viewId].title;
        pageSubTitle.innerText = viewMetadata[viewId].subtitle;
    }
    
    // Trigger chart refreshes or specific view updates when visible
    if (viewId === "analytics") {
        setTimeout(initAnalyticsCharts, 50);
    }
}

function setupGlobalEvents() {
    // Collapsible Sidebar handler
    const sidebar = document.getElementById("appSidebar");
    const collapseBtn = document.getElementById("sidebarCollapseBtn");
    const mobileMenuToggleBtn = document.getElementById("mobileMenuToggleBtn");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    
    collapseBtn.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
    });
    
    if (mobileMenuToggleBtn) {
        mobileMenuToggleBtn.addEventListener("click", () => {
            sidebar.classList.toggle("mobile-active");
            if (sidebarOverlay) {
                sidebarOverlay.classList.toggle("active");
            }
        });
    }
    
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", () => {
            sidebar.classList.remove("mobile-active");
            sidebarOverlay.classList.remove("active");
        });
    }
    
    // Navigation routing listeners
    document.querySelectorAll(".sidebar-nav li").forEach(li => {
        li.addEventListener("click", () => {
            const view = li.getAttribute("data-view");
            switchView(view);
            // Close mobile menu drawer on click
            sidebar.classList.remove("mobile-active");
            if (sidebarOverlay) {
                sidebarOverlay.classList.remove("active");
            }
        });
    });
    
    // Theme toggle btn
    const themeBtn = document.getElementById("themeToggleBtn");
    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("light-theme");
        const isLight = document.body.classList.contains("light-theme");
        themeBtn.querySelector("i").className = isLight ? "fa-solid fa-sun theme-icon" : "fa-solid fa-moon theme-icon";
    });
    
    // Quick Add click routing
    document.getElementById("quickAddSubjectBtn").addEventListener("click", () => {
        switchView("subject-library");
        document.getElementById("newSubName").focus();
    });
    
    // Study Tracker filters & search input change listeners
    document.getElementById("trackerSearchInput").addEventListener("input", renderTracker);
    document.getElementById("filterSubject").addEventListener("change", renderTracker);
    document.getElementById("filterPhase").addEventListener("change", renderTracker);
    document.getElementById("filterStatus").addEventListener("change", renderTracker);
    
    // Settings adjustments save
    document.getElementById("applySettingsDatesBtn").addEventListener("click", () => {
        const startInput = document.getElementById("settingsStartDate").value;
        
        if (startInput) {
            state.settings.startDate = startInput;
            
            recalculateCalendar();
            saveStateToLocalStorage();
            renderAllViews();
            
            alert("Schedule start date shifted — all dates cascaded successfully!");
        } else {
            alert("Please select a valid start date.");
        }
    });
    
    // JSON Backup Export
    document.getElementById("downloadBackupBtn").addEventListener("click", () => {
        const jsonStr = JSON.stringify(state, null, 2);
        const blob = new Blob([jsonStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement("a");
        a.href = url;
        a.download = `UPSC_Tracker_Backup_${formatDateString(new Date())}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
    
    // File upload select click trigger
    const fileInput = document.getElementById("backupFileInput");
    document.getElementById("selectBackupFileBtn").addEventListener("click", () => {
        fileInput.click();
    });
    fileInput.addEventListener("change", (e) => {
        handleImportFile(e.target.files[0]);
    });
    
    // Drag and drop event handlers
    const dragArea = document.getElementById("importDragArea");
    dragArea.addEventListener("dragover", (e) => {
        e.preventDefault();
        dragArea.classList.add("dragover");
    });
    dragArea.addEventListener("dragleave", () => {
        dragArea.classList.remove("dragover");
    });
    dragArea.addEventListener("drop", (e) => {
        e.preventDefault();
        dragArea.classList.remove("dragover");
        handleImportFile(e.dataTransfer.files[0]);
    });
    
    // Factory reset
    document.getElementById("factoryResetBtn").addEventListener("click", () => {
        if (confirm("WARNING! This will clear all checklist stamps, notes, custom subjects, and reverts dates to default Excel workbook. Proceed?")) {
            localStorage.removeItem("antigravity_study_state");
            location.reload();
        }
    });

    // Prefill form when editSubjectSelect changes
    const editSelect = document.getElementById("editSubjectSelect");
    if (editSelect) {
        editSelect.addEventListener("change", () => {
            const val = editSelect.value;
            const nameInput = document.getElementById("newSubName");
            const colorSelect = document.getElementById("newSubColor");
            const iconSelect = document.getElementById("newSubIcon");
            const lecturesTextarea = document.getElementById("newSubLectures");
            const submitBtn = document.getElementById("formSubmitBtn");
            const formTitle = document.getElementById("formSectionTitle");
            const formHelper = document.getElementById("formSectionHelper");
            
            if (val === "new") {
                formTitle.innerHTML = `<i class="fa-solid fa-folder-plus neon-blue-text"></i> Initialize Custom Subject`;
                formHelper.innerText = `Add custom modules (e.g. Art & Culture, Environment) to automatically fit into placeholders.`;
                nameInput.value = "";
                nameInput.readOnly = false;
                colorSelect.value = colorSelect.options[0].value;
                iconSelect.value = iconSelect.options[0].value;
                lecturesTextarea.value = "";
                submitBtn.innerHTML = `<i class="fa-solid fa-plus-circle"></i> <span>Schedule Custom Content</span>`;
            } else {
                formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square neon-blue-text"></i> Modify & Reschedule Subject`;
                formHelper.innerText = `Modify metadata, edit lecture names, or run a dynamic rescheduling strategy for this subject.`;
                
                const sub = state.subjects[val];
                nameInput.value = val;
                nameInput.readOnly = false;
                
                if (sub) {
                    let colorMatched = false;
                    for (let i = 0; i < colorSelect.options.length; i++) {
                        if (colorSelect.options[i].value === sub.color) {
                            colorSelect.selectedIndex = i;
                            colorMatched = true;
                            break;
                        }
                    }
                    if (!colorMatched) {
                        colorSelect.value = colorSelect.options[0].value;
                    }
                    
                    let iconMatched = false;
                    for (let i = 0; i < iconSelect.options.length; i++) {
                        if (iconSelect.options[i].value === sub.icon) {
                            iconSelect.selectedIndex = i;
                            iconMatched = true;
                            break;
                        }
                    }
                    if (!iconMatched) {
                        iconSelect.value = iconSelect.options[0].value;
                    }
                }
                
                // Get existing lectures of this subject from schedule
                const subSlots = [];
                state.schedule.forEach(row => {
                    row.slots.forEach(slot => {
                        if (slot.subject === val) {
                            subSlots.push(slot);
                        }
                    });
                });
                subSlots.sort((a, b) => a.lec_num - b.lec_num);
                const lecLines = subSlots.map(slot => slot.customName);
                lecturesTextarea.value = lecLines.join("\n");
                
                submitBtn.innerHTML = `<i class="fa-solid fa-square-check"></i> <span>Modify & Reschedule</span>`;
            }
        });
    }

    // Toggle parameters visibility based on strategy
    const schedSelect = document.getElementById("newSubScheduling");
    const paramsContainer = document.getElementById("schedulingParamsContainer");
    const startDayGroup = document.getElementById("schedStartDayGroup");
    const endDayGroup = document.getElementById("schedEndDayGroup");
    const lecsPerDayGroup = document.getElementById("schedLecsPerDayGroup");
    if (schedSelect && paramsContainer) {
        const updateParamsVisibility = () => {
            const val = schedSelect.value;
            if (val === "clear") {
                paramsContainer.style.display = "none";
            } else {
                paramsContainer.style.display = "flex";
                if (val === "append") {
                    startDayGroup.style.display = "none";
                    endDayGroup.style.display = "none";
                    lecsPerDayGroup.style.display = "";
                } else if (val === "placeholder") {
                    startDayGroup.style.display = "";
                    endDayGroup.style.display = "none";
                    lecsPerDayGroup.style.display = "";
                } else if (val === "parallel") {
                    startDayGroup.style.display = "";
                    endDayGroup.style.display = "";
                    lecsPerDayGroup.style.display = "";
                } else if (val === "spread") {
                    startDayGroup.style.display = "";
                    endDayGroup.style.display = "";
                    lecsPerDayGroup.style.display = "none";
                }
            }
        };
        schedSelect.addEventListener("change", updateParamsVisibility);
        document.getElementById("editSubjectSelect").addEventListener("change", updateParamsVisibility);
    }
}

function handleImportFile(file) {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const imported = JSON.parse(e.target.result);
            if (imported.schedule) {
                state = { ...state, ...imported };
                saveStateToLocalStorage();
                location.reload();
            } else {
                alert("Invalid backup file format. Missing schedule data.");
            }
        } catch (err) {
            alert("Error parsing backup JSON file.");
        }
    };
    reader.readAsText(file);
}

/* ==========================================================================
   DYNAMIC SUBJECT & CONTENT ALLOCATION (REQUIREMENT 2)
   ========================================================================== */

document.getElementById("createSubjectForm").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const editSelect = document.getElementById("editSubjectSelect");
    const oldName = editSelect.value;
    
    const name = document.getElementById("newSubName").value.trim();
    const color = document.getElementById("newSubColor").value;
    const icon = document.getElementById("newSubIcon").value;
    const lecturesText = document.getElementById("newSubLectures").value;
    const allocationType = document.getElementById("newSubScheduling").value;
    
    const startDay = parseInt(document.getElementById("schedStartDay").value) || 13;
    const endDay = parseInt(document.getElementById("schedEndDay").value) || 38;
    const lecsPerDay = parseInt(document.getElementById("schedLecsPerDay").value) || 1;
    
    if (!name || (!lecturesText && allocationType !== "clear")) return;
    
    // Parse lectures array (filter out empty rows)
    const rawLecs = lecturesText ? lecturesText.split("\n").map(l => l.trim()).filter(l => l.length > 0) : [];
    const totalNewTarget = rawLecs.length;
    
    // 1. Preserve completion history & notes
    const historyMap = {}; // lec_num -> { done, completedDate, notes }
    if (oldName !== "new") {
        state.schedule.forEach(row => {
            row.slots.forEach(slot => {
                if (slot.subject === oldName) {
                    historyMap[slot.lec_num] = {
                        done: slot.done,
                        completedDate: slot.completedDate,
                        notes: slot.notes || ""
                    };
                }
            });
        });
    }
    
    // 2. Handle Rename / Subject Meta cleanup
    if (oldName !== "new" && oldName !== name) {
        // If renaming, delete old metadata
        if (state.subjects[oldName]) {
            delete state.subjects[oldName];
        }
        // Rename subject name in remaining slots (in case we didn't wipe, or for consistency)
        state.schedule.forEach(row => {
            row.slots.forEach(slot => {
                if (slot.subject === oldName) {
                    slot.subject = name;
                }
            });
        });
    }
    
    // Wipe all existing slots of this subject (both oldName and name) from schedule
    state.schedule.forEach(row => {
        row.slots = row.slots.filter(slot => slot.subject !== oldName && slot.subject !== name);
    });
    // Remove empty study rows
    state.schedule = state.schedule.filter(row => row.slots.length > 0 || row.isSunday);
    
    // If strategy is "clear", we just save, recalculate, and return
    if (allocationType === "clear") {
        state.subjects[name] = {
            target: 0,
            color: color,
            icon: icon
        };
        recalculateCalendar();
        saveStateToLocalStorage();
        editSelect.value = "new";
        editSelect.dispatchEvent(new Event("change"));
        renderAllViews();
        alert(`Successfully cleared all scheduled slots for '${name}'!`);
        return;
    }
    
    // 3. Create subject metadata
    state.subjects[name] = {
        target: totalNewTarget,
        color: color,
        icon: icon
    };
    
    // Create detailed lectures array
    const lecturesToSchedule = rawLecs.map((lecName, idx) => {
        const lecNum = idx + 1;
        const cleanLec = lecName.startsWith("Lec") ? lecName : `Lec ${lecNum}: ${lecName}`;
        const hist = historyMap[lecNum] || { done: null, completedDate: null, notes: "" };
        return {
            slot_idx: null, // assigned during placement
            subject: name,
            lec_num: lecNum,
            done: hist.done,
            completedDate: hist.completedDate,
            customName: cleanLec,
            notes: hist.notes
        };
    });
    
    // 4. Allocate content
    if (allocationType === "placeholder") {
        let lecIdx = 0;
        const eligibleRows = state.schedule.filter(row => !row.isSunday && row.day >= startDay);
        
        for (let row of eligibleRows) {
            if (lecIdx >= totalNewTarget) break;
            
            // Limit to lecsPerDay of this subject on this day
            const currentSubSlotsCount = row.slots.filter(s => s.subject === name).length;
            let allowedToAdd = lecsPerDay - currentSubSlotsCount;
            
            while (row.slots.length < 3 && allowedToAdd > 0 && lecIdx < totalNewTarget) {
                row.slots.push(lecturesToSchedule[lecIdx]);
                lecIdx++;
                allowedToAdd--;
            }
        }
        
        // If there are leftover lectures, append them at the end
        if (lecIdx < totalNewTarget) {
            const leftover = lecturesToSchedule.slice(lecIdx);
            appendLecturesAsNewDays(leftover, name, lecsPerDay);
        }
        
    } else if (allocationType === "parallel") {
        let lecIdx = 0;
        for (let d = startDay; d <= endDay; d++) {
            if (lecIdx >= totalNewTarget) break;
            const row = state.schedule.find(r => r.day === d);
            if (!row || row.isSunday) continue;
            
            let addedThisDay = 0;
            while (row.slots.length < 3 && addedThisDay < lecsPerDay && lecIdx < totalNewTarget) {
                row.slots.push(lecturesToSchedule[lecIdx]);
                lecIdx++;
                addedThisDay++;
            }
        }
        
        if (lecIdx < totalNewTarget) {
            const leftover = lecturesToSchedule.slice(lecIdx);
            appendLecturesAsNewDays(leftover, name, lecsPerDay);
        }
        
    } else if (allocationType === "spread") {
        const studyDays = state.schedule.filter(row => !row.isSunday && row.day >= startDay && row.day <= endDay);
        const N = studyDays.length;
        if (N === 0) {
            appendLecturesAsNewDays(lecturesToSchedule, name, lecsPerDay);
        } else {
            let lecIdx = 0;
            for (let i = 0; i < N; i++) {
                if (lecIdx >= totalNewTarget) break;
                const count = Math.floor(totalNewTarget / N) + (i < (totalNewTarget % N) ? 1 : 0);
                const row = studyDays[i];
                let addedThisDay = 0;
                while (row.slots.length < 3 && addedThisDay < count && lecIdx < totalNewTarget) {
                    row.slots.push(lecturesToSchedule[lecIdx]);
                    lecIdx++;
                    addedThisDay++;
                }
            }
            if (lecIdx < totalNewTarget) {
                const leftover = lecturesToSchedule.slice(lecIdx);
                appendLecturesAsNewDays(leftover, name, lecsPerDay);
            }
        }
        
    } else { // "append"
        appendLecturesAsNewDays(lecturesToSchedule, name, lecsPerDay);
    }
    
    // Recalculate dates for the extended schedule
    recalculateCalendar();
    saveStateToLocalStorage();
    
    // Reset selection and form inputs
    editSelect.value = "new";
    editSelect.dispatchEvent(new Event("change"));
    
    // Redraw and alert success
    renderAllViews();
    alert(`Successfully scheduled/rescheduled '${name}' with ${totalNewTarget} lectures!`);
});

// Helper: Append new days to schedule with lecsPerDay configuration
function appendLecturesAsNewDays(lectures, subjectName, lecsPerDay = 1) {
    let maxDay = 0;
    state.schedule.forEach(row => {
        if (row.day && row.day > maxDay) maxDay = row.day;
    });
    let nextDayNum = maxDay + 1;
    
    for (let i = 0; i < lectures.length; i += lecsPerDay) {
        const chunk = lectures.slice(i, i + lecsPerDay);
        chunk.forEach((lec, idx) => {
            lec.slot_idx = idx + 1;
        });
        state.schedule.push({
            row_idx: state.schedule.length + 11,
            day: nextDayNum,
            date: "", // dynamic recalculated
            slots: chunk,
            phase: `Phase 5: ${subjectName}`
        });
        nextDayNum++;
    }
}

// Catalogue deletion handler
function deleteSubjectFromLibrary(subName) {
    if (confirm(`Are you sure you want to delete '${subName}'? This will wipe all scheduled slots of this subject across the tracker!`)) {
        // Remove from subjects object
        delete state.subjects[subName];
        
        // Filter out slots of this subject across schedule
        state.schedule.forEach(row => {
            row.slots = row.slots.filter(slot => slot.subject !== subName);
        });
        
        // Remove empty days
        state.schedule = state.schedule.filter(row => row.slots.length > 0);
        
        // Recalculate and refresh
        recalculateCalendar();
        saveStateToLocalStorage();
        renderAllViews();
    }
}

/* ==========================================================================
   DYNAMIC RENDERING ROUTINES
   ========================================================================== */

function renderAllViews() {
    renderSidebarStats();
    renderDashboard();
    renderTracker();
    renderSundayMakeup();
    renderSubjectLibrary();
    renderSettings();
    // Refresh analytics charts & forecasts dynamically
    initAnalyticsCharts();
}

function renderSidebarStats() {
    // Current Active Phase
    const todayStr = formatDateString(new Date());
    let activePhaseName = "Phase 1: Economy + Polity";
    
    // Find active phase based on today's calendar date
    const activeRow = state.schedule.find(row => row.date === todayStr);
    if (activeRow) {
        if (activeRow.isSunday) {
            // Find the row for yesterday
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = formatDateString(yesterday);
            const yesterdayRow = state.schedule.find(row => row.date === yesterdayStr);
            if (yesterdayRow) {
                activePhaseName = yesterdayRow.phase;
            } else {
                activePhaseName = activeRow.phase;
            }
        } else {
            activePhaseName = activeRow.phase;
        }
    }
    
    state.activePhase = activePhaseName;
    document.getElementById("globalActivePhase").innerText = activePhaseName;
    document.querySelector(".user-plan").innerText = activePhaseName;
    
    // Count unfinished debts
    const debtCount = calculateTotalDebtCount();
    document.getElementById("debtBadge").innerText = debtCount;
    document.getElementById("debtBadge").style.display = debtCount > 0 ? "block" : "none";
}

// Calculate the number of debt lectures (missed/not-done for past and today's days)
function calculateTotalDebtCount() {
    let debt = 0;
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    state.schedule.forEach(row => {
        if (row.isSunday) return; // Skip Sunday rows
        const rowDate = new Date(row.date + "T00:00:00");
        if (rowDate <= today) {
            row.slots.forEach(slot => {
                if (slot.done === "Not Done") {
                    debt++;
                }
            });
        }
    });
    
    return debt;
}

/* RENDERING SUB-VIEWS */

// 1. Dashboard Renderer
function renderDashboard() {
    // Count totals
    let totalScheduled = 0;
    let totalCompleted = 0;
    
    state.schedule.forEach(row => {
        if (row.isSunday) return; // Skip Sunday rows
        row.slots.forEach(slot => {
            totalScheduled++;
            if (slot.done === "Done") {
                totalCompleted++;
            }
        });
    });
    
    const percentage = totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;
    
    // Update Hero elements
    document.getElementById("dashboardOverallPercent").innerText = `${percentage}%`;
    document.getElementById("heroCompletedLectures").innerText = totalCompleted;
    document.getElementById("heroTotalLectures").innerText = totalScheduled;
    document.getElementById("dashboardCompletedLabel").innerText = `${totalCompleted} Completed`;
    document.getElementById("dashboardRemainingLabel").innerText = `${totalScheduled - totalCompleted} Remaining`;
    
    // Update Linear and Radial Bars
    document.getElementById("dashboardOverallBar").style.width = `${percentage}%`;
    
    // Radial dash offset calculation: stroke-dashoffset = 251.2 * (1 - pct/100)
    const dashOffset = 251.2 * (1 - percentage / 100);
    document.getElementById("radialProgressBar").style.strokeDashoffset = dashOffset;
    
    // A. Today's Focus Slots rendering
    renderTodayFocus();
    
    // B. Subject Progress Grid rendering
    renderSubjectAnalytics();
    
    // C. Phase Roadmap Cards
    renderPhasesTimeline();
}

function renderTodayFocus() {
    const container = document.getElementById("todaysSlotsContainer");
    container.innerHTML = "";
    
    // Find today's study day
    const todayStr = formatDateString(new Date());
    let targetRow = state.schedule.find(row => row.date === todayStr);
    
    // Helper to check if a day row has pending active slots
    const hasPendingActiveSlots = (row) => {
        if (!row || row.isSunday) return false;
        return row.slots.some(slot => slot.done === null && !isVaultSlot(slot));
    };
    
    if (!targetRow || (!targetRow.isSunday && !hasPendingActiveSlots(targetRow))) {
        // Fallback: Find the first day with pending active slots
        targetRow = state.schedule.find(row => hasPendingActiveSlots(row));
    }
    
    if (!targetRow) {
        container.innerHTML = `<div class="focus-completed-prompt">
            <i class="fa-solid fa-crown text-glow"></i>
            <p>Congratulations! All syllabus scheduled slots are completed!</p>
        </div>`;
        document.getElementById("focusDayLabel").innerText = "No pending slots left!";
        return;
    }
    
    // Set Day Title label
    const dateObj = new Date(targetRow.date);
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    const dateReadable = dateObj.toLocaleDateString('en-US', options);
    
    if (targetRow.isSunday) {
        const weekNum = getCalendarWeekNumber(targetRow.date, state.settings.startDate);
        const debt = calculateWeekDebt(targetRow.date);
        
        document.getElementById("focusDayLabel").innerText = `Sunday Leisure Day | Week ${weekNum} | ${targetRow.date}`;
        
        container.innerHTML = `
            <div class="sunday-leisure-card">
                <div class="sunday-card-glow"></div>
                <div class="sunday-card-header">
                    <div class="sunday-badge">
                        <i class="fa-solid fa-mug-hot"></i> SUNDAY LEISURE & RECOVERY
                    </div>
                    <span class="sunday-date-hud font-mono">${targetRow.date}</span>
                </div>
                
                <div class="sunday-card-body">
                    <h3 class="sunday-headline">Recharge & Catch Up</h3>
                    <p class="sunday-desc">Sundays are dedicated to consolidation, review, and recovering any missed study lectures from the past week.</p>
                    
                    <div class="sunday-metrics-grid">
                        <div class="sunday-metric-box">
                            <span class="metric-val ${debt > 0 ? 'alert-neon' : 'clean-neon'}">${debt}</span>
                            <span class="metric-lbl">Pending Debts This Week</span>
                        </div>
                        <div class="sunday-metric-box">
                            <span class="metric-val clean-neon">Active</span>
                            <span class="metric-lbl">Sunday Rituals</span>
                        </div>
                    </div>
                    
                    <ul class="sunday-rituals-list">
                        <li><i class="fa-solid fa-circle-check"></i> Review core concepts & notes from Monday-Saturday</li>
                        <li><i class="fa-solid fa-circle-check"></i> Analyze mock test mistakes & weak topics</li>
                        <li><i class="fa-solid fa-circle-check"></i> Rest, hydrate, and prepare for the upcoming week</li>
                    </ul>
                    
                    <button class="glass-btn primary-btn sunday-action-btn" onclick="switchView('sunday-makeup')">
                        <i class="fa-solid fa-calculator"></i> View Weekly Debt Ledger
                    </button>
                </div>
            </div>
        `;
        return;
    }
    
    document.getElementById("focusDayLabel").innerText = `Day ${targetRow.day}: ${dateReadable} | ${targetRow.phase}`;
    
    targetRow.slots.forEach(slot => {
        if (isVaultSlot(slot)) return; // Skip vaulted slots in today's focus
        const subMeta = state.subjects[slot.subject] || { color: "hsl(210, 100%, 60%)", icon: "fa-leaf" };
        const slotCard = document.createElement("div");
        slotCard.className = `focus-slot-item sub-${slot.subject ? slot.subject.toLowerCase().replace(/\s+/g, '-') : 'custom'}`;
        slotCard.style.setProperty("--sub-accent", subMeta.color);
        slotCard.style.setProperty("--sub-glow", subMeta.color.replace(")", ", 0.25)").replace("hsl", "hsla"));
        
        const isChecked = slot.done === "Done";
        
        slotCard.innerHTML = `
            <div class="focus-slot-left">
                <div class="slot-color-tag"></div>
                <div class="slot-subject-info">
                    <div class="slot-subject-title">${slot.subject} (Lec ${slot.lec_num})</div>
                    <span class="slot-lecture-name">${slot.customName || 'Placeholder Name'}</span>
                </div>
            </div>
            
            <label class="premium-checkbox-container" onclick="event.stopPropagation();">
                <input type="checkbox" class="focus-checkbox-trigger" data-day="${targetRow.day}" data-slot="${slot.slot_idx}" ${isChecked ? 'checked' : ''}>
                <span class="checkmark-custom"></span>
            </label>
        `;
        
        // Clicking focus card opens details slide-over drawer
        slotCard.addEventListener("click", () => {
            openDetailDrawer(targetRow.day, slot.slot_idx);
        });
        
        // Checkbox event trigger
        slotCard.querySelector(".focus-checkbox-trigger").addEventListener("change", (e) => {
            const isCompleted = e.target.checked;
            toggleLectureSlotCompletion(targetRow.day, slot.slot_idx, isCompleted, e);
        });
        
        container.appendChild(slotCard);
    });
}

function renderSubjectAnalytics() {
    const grid = document.getElementById("subjectProgressGrid");
    grid.innerHTML = "";
    
    // Loop through subjects and calculate stats
    Object.keys(state.subjects).forEach(subName => {
        if (subName === "Leisure") return;
        const meta = state.subjects[subName];
        
        // Calculate completions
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
        
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        const card = document.createElement("div");
        card.className = `subject-glass-card glass-panel sub-${subName.toLowerCase().replace(/\s+/g, '-')}`;
        card.style.setProperty("--sub-accent", meta.color);
        card.style.setProperty("--sub-glow", meta.color.replace(")", ", 0.25)").replace("hsl", "hsla"));
        
        card.innerHTML = `
            <div class="subject-card-glow"></div>
            <div class="sub-card-header">
                <div class="sub-icon-circle">
                    <i class="${meta.icon}"></i>
                </div>
                <span class="sub-percent-lbl">${pct}%</span>
            </div>
            
            <h4 class="sub-card-name">${subName}</h4>
            <p class="sub-card-numbers">${completed} / ${total} Lectures Completed</p>
            
            <div class="sub-bar-track">
                <div class="sub-bar-progress" style="width: ${pct}%"></div>
            </div>
        `;
        
        grid.appendChild(card);
    });
}

function renderPhasesTimeline() {
    const container = document.getElementById("phasesTimelineGrid");
    container.innerHTML = "";
    
    // Group slots and completion by Phase
    const phases = {};
    
    state.schedule.forEach(row => {
        if (row.isSunday) return;
        const phaseName = row.phase;
        if (!phases[phaseName]) {
            phases[phaseName] = {
                name: phaseName,
                start: row.date,
                end: row.date,
                days: 0,
                total: 0,
                completed: 0
            };
        }
        
        phases[phaseName].end = row.date;
        phases[phaseName].days++;
        
        row.slots.forEach(slot => {
            phases[phaseName].total++;
            if (slot.done === "Done") {
                phases[phaseName].completed++;
            }
        });
    });
    
    // Render Phase Roadmap Cards
    Object.keys(phases).forEach((pKey, idx) => {
        const p = phases[pKey];
        const isCurrent = state.activePhase === p.name;
        
        const card = document.createElement("div");
        card.className = `phase-timeline-card glass-panel ${isCurrent ? 'active-phase' : ''}`;
        
        const pct = p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0;
        
        card.innerHTML = `
            ${isCurrent ? '<span class="phase-active-tag">Active</span>' : ''}
            <span class="phase-num">PHASE ${idx+1}</span>
            <h4 class="phase-name">${p.name}</h4>
            
            <div class="phase-detail-item">
                <span class="phase-lbl">Study Schedule Duration</span>
                <span class="phase-val">${p.days} Days</span>
            </div>
            <div class="phase-detail-item">
                <span class="phase-lbl">Dates roadmap</span>
                <span class="phase-val">${p.start} to ${p.end}</span>
            </div>
            <div class="phase-detail-item">
                <span class="phase-lbl">Total lectures</span>
                <span class="phase-val">${p.completed} / ${p.total} Done</span>
            </div>
            
            <div class="phase-bar-wrapper">
                <div class="sub-bar-track">
                    <div class="sub-bar-progress" style="width: ${pct}%; background-color: var(--color-polity); box-shadow: 0 0 8px var(--color-polity)"></div>
                </div>
            </div>
        `;
        
        container.appendChild(card);
    });
}

// 2. Study Tracker Renderer
let collapsedDays = {}; // Keep collapse states of days

function renderTracker() {
    const list = document.getElementById("trackerListContainer");
    list.innerHTML = "";
    
    // Read search query & filters
    const searchVal = document.getElementById("trackerSearchInput").value.trim().toLowerCase();
    const filterSub = document.getElementById("filterSubject").value;
    const filterPhase = document.getElementById("filterPhase").value;
    const filterStatus = document.getElementById("filterStatus").value;
    
    // A. COMPLETED LECTURES VAULT CARD
    let totalVaultCount = 0;
    let completedVaultCount = 0;
    const vaultedSlots = [];
    
    state.schedule.forEach(row => {
        if (row.isSunday) return;
        row.slots.forEach(slot => {
            if (isVaultSlot(slot)) {
                totalVaultCount++;
                if (slot.done === "Done") {
                    completedVaultCount++;
                }
                vaultedSlots.push({ dayNum: row.day, slot: slot });
            }
        });
    });
    
    // Sort vaulted slots
    vaultedSlots.sort((a, b) => {
        if (a.slot.subject !== b.slot.subject) {
            return a.slot.subject.localeCompare(b.slot.subject);
        }
        return a.slot.lec_num - b.slot.lec_num;
    });
    
    // Filter vaulted slots
    const displayedVaultedSlots = vaultedSlots.filter(item => {
        const slot = item.slot;
        const matchesSub = filterSub === "all" || slot.subject === filterSub;
        
        let matchesStatus = true;
        if (filterStatus === "Completed") {
            matchesStatus = slot.done === "Done";
        } else if (filterStatus === "Pending") {
            matchesStatus = slot.done === null;
        } else if (filterStatus === "Not Done") {
            matchesStatus = slot.done === "Not Done";
        }
        
        let matchesSearch = true;
        if (searchVal) {
            const lecStr = `lecture ${slot.lec_num}`.toLowerCase();
            const cleanName = (slot.customName || "").toLowerCase();
            const subStr = (slot.subject || "").toLowerCase();
            matchesSearch = lecStr.includes(searchVal) || cleanName.includes(searchVal) || subStr.includes(searchVal);
        }
        
        return matchesSub && matchesStatus && matchesSearch;
    });
    
    // Create & append vault card
    const vaultCard = document.createElement("div");
    vaultCard.className = `completed-vault-card glass-panel ${state.vaultCollapsed ? 'collapsed' : ''}`;
    const contentAreaHeight = state.vaultCollapsed ? '0px' : '400px';
    
    vaultCard.innerHTML = `
        <div class="vault-glow"></div>
        <div class="vault-header-wrapper">
            <div class="vault-header-left">
                <i class="fa-solid fa-vault vault-icon"></i>
                <div style="display: flex; flex-direction: column;">
                    <span style="font-family: var(--font-heading); font-weight: 700; color: var(--color-success); letter-spacing: 0.5px; text-transform: uppercase;">Completed Lectures Archive Vault</span>
                    <span style="font-size: 11px; color: var(--text-muted);">Polity (Lec 11–22) & Economy (Lec 25–32) Stamped 21st May 2026</span>
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 16px;">
                <div class="vault-sub-badge polity-badge font-mono">${completedVaultCount} / ${totalVaultCount} Done</div>
                <button class="vault-toggle-btn" id="vaultToggleBtn" title="${state.vaultCollapsed ? 'Expand Vault' : 'Collapse Vault'}">
                    <i class="fa-solid ${state.vaultCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i>
                </button>
            </div>
        </div>
        <div class="vault-content-area" style="max-height: ${contentAreaHeight};">
            <div class="vault-body">
                <p>These 20 initial lectures are archived here to keep your main day-by-day study timeline clean and uncluttered. Unchecking a lecture checkbox will restore it back into its original day accordion below.</p>
                <div class="vault-lecture-grid">
                    <!-- filled below -->
                </div>
            </div>
        </div>
    `;
    
    const vaultGrid = vaultCard.querySelector(".vault-lecture-grid");
    if (displayedVaultedSlots.length === 0) {
        vaultGrid.innerHTML = `<div style="grid-column: span 3; text-align: center; color: var(--text-muted); font-size: 12px; padding: 20px;">No archived lectures matching current filters.</div>`;
    } else {
        displayedVaultedSlots.forEach(item => {
            const slot = item.slot;
            const isCompleted = slot.done === "Done";
            const itemEl = document.createElement("div");
            itemEl.className = `vault-lecture-item ${isCompleted ? '' : 'unchecked'}`;
            
            const subClass = slot.subject.toLowerCase();
            
            itemEl.innerHTML = `
                <div class="vault-item-left">
                    <span class="vault-item-sub ${subClass}">${slot.subject}</span>
                    <span class="vault-item-num">Lecture #${slot.lec_num}</span>
                    <span class="vault-date-completed">${slot.completedDate ? slot.completedDate.split(' ')[0] : 'Not Completed'}</span>
                </div>
                <label class="premium-checkbox-container" style="margin: 0;" onclick="event.stopPropagation();">
                    <input type="checkbox" class="vault-checkbox-trigger" data-day="${item.dayNum}" data-slot="${slot.slot_idx}" ${isCompleted ? 'checked' : ''}>
                    <span class="checkmark-custom"></span>
                </label>
            `;
            
            itemEl.querySelector(".vault-checkbox-trigger").addEventListener("change", (e) => {
                toggleLectureSlotCompletion(item.dayNum, slot.slot_idx, e.target.checked, e);
            });
            
            vaultGrid.appendChild(itemEl);
        });
    }
    
    // Add expand/collapse event listener
    vaultCard.querySelector("#vaultToggleBtn").addEventListener("click", () => {
        state.vaultCollapsed = !state.vaultCollapsed;
        saveStateToLocalStorage();
        renderTracker();
    });
    
    list.appendChild(vaultCard);
    
    // Group slots by Day
    state.schedule.forEach(row => {
        // Filter row-wise
        const matchesPhase = filterPhase === "all" || row.phase === filterPhase;
        
        // Filter slots inside row
        const filteredSlots = row.slots.filter(slot => {
            // Hide vaulted slots if completed
            if (isVaultSlot(slot) && slot.done === "Done") {
                return false;
            }
            
            const matchesSub = filterSub === "all" || slot.subject === filterSub;
            
            let matchesStatus = true;
            if (filterStatus === "Completed") {
                matchesStatus = slot.done === "Done";
            } else if (filterStatus === "Pending") {
                matchesStatus = slot.done === null;
            } else if (filterStatus === "Not Done") {
                matchesStatus = slot.done === "Not Done";
            }
            
            let matchesSearch = true;
            if (searchVal) {
                const lecStr = `lecture ${slot.lec_num}`.toLowerCase();
                const cleanName = (slot.customName || "").toLowerCase();
                const subStr = (slot.subject || "").toLowerCase();
                matchesSearch = lecStr.includes(searchVal) || cleanName.includes(searchVal) || subStr.includes(searchVal);
            }
            
            return matchesSub && matchesStatus && matchesSearch;
        });
        
        // Skip day row rendering if no slots match the criteria
        if (row.slots.length > 0 && filteredSlots.length === 0) return;
        if (!matchesPhase) return;
        
        // Create accordion wrapper
        const collapseKey = row.isSunday ? `sun-${row.date}` : row.day;
        const isCollapsed = collapsedDays[collapseKey] === undefined ? true : collapsedDays[collapseKey];
        const dayPanel = document.createElement("div");
        dayPanel.className = `tracker-day-accordion ${row.isSunday ? 'sunday-accordion' : ''} ${isCollapsed ? 'collapsed' : ''}`;
        dayPanel.id = `tracker-day-row-${collapseKey}`;
        
        const weekNum = getCalendarWeekNumber(row.date, state.settings.startDate);
        
        if (row.isSunday) {
            dayPanel.innerHTML = `
                <div class="tracker-day-header hud-header sunday-hud-header">
                    <div class="hud-item hud-week">
                        <span class="hud-label">WEEK</span>
                        <span class="hud-value font-mono">W-${String(weekNum).padStart(2, '0')}</span>
                    </div>
                    <div class="hud-divider"></div>
                    <div class="hud-item hud-day-class">
                        <span class="hud-label">CLASSIFICATION</span>
                        <span class="hud-value leisure-day-glow">LEISURE DAY</span>
                    </div>
                    <div class="hud-divider text-dim"></div>
                    <div class="hud-item hud-day-num">
                        <span class="hud-label">DAY INDEX</span>
                        <span class="hud-value font-mono leisure-day-glow">SUNDAY</span>
                    </div>
                    <div class="hud-divider"></div>
                    <div class="hud-item hud-date">
                        <span class="hud-label">CALENDAR DATE</span>
                        <span class="hud-value font-mono">${row.date}</span>
                    </div>
                    <div class="hud-divider"></div>
                    <div class="hud-item hud-phase">
                        <span class="hud-label">ACTIVE STRATEGIC PHASE</span>
                        <span class="hud-value leisure-phase-glow">${row.phase}</span>
                    </div>
                    <div class="hud-right-controls">
                        <div class="day-slots-completion-pills">
                            <span class="sunday-leisure-pill"><i class="fa-solid fa-mug-hot"></i> LEISURE</span>
                        </div>
                        <i class="fa-solid fa-chevron-down accordion-arrow-icon"></i>
                    </div>
                </div>
                
                <div class="tracker-day-content sunday-tracker-content">
                    <!-- populated dynamically -->
                </div>
            `;
            
            // Expand/Collapse toggle click listener
            dayPanel.querySelector(".tracker-day-header").addEventListener("click", () => {
                dayPanel.classList.toggle("collapsed");
                collapsedDays[collapseKey] = dayPanel.classList.contains("collapsed");
            });
            
            const contentBox = dayPanel.querySelector(".tracker-day-content");
            const weekDebt = calculateWeekDebt(row.date);
            const card = document.createElement("div");
            card.className = "sunday-leisure-card-tracker";
            card.innerHTML = `
                <div class="sunday-card-glow"></div>
                <div class="sunday-card-header">
                    <div class="sunday-badge">
                        <i class="fa-solid fa-mug-hot"></i> SUNDAY ROUTINE
                    </div>
                    <span class="sunday-date-hud font-mono">${row.date}</span>
                </div>
                <div class="sunday-card-body">
                    <div class="sunday-metrics-grid">
                        <div class="sunday-metric-box">
                            <span class="metric-val ${weekDebt > 0 ? 'alert-neon' : 'clean-neon'}">${weekDebt}</span>
                            <span class="metric-lbl">Incomplete Lectures This Week</span>
                        </div>
                        <div class="sunday-metric-box">
                            <span class="metric-val clean-neon">Leisure</span>
                            <span class="metric-lbl">Day Strategy</span>
                        </div>
                    </div>
                    <p class="sunday-instructions">
                        Sunday is dedicated to resting, consolidating knowledge, and recovering any missed topics.
                        Use the weekly makeup view to see your historical study debt and check off completed makeup items.
                    </p>
                    <div class="sunday-tracker-actions">
                        <button class="glass-btn primary-btn btn-sm" onclick="switchView('sunday-makeup')">
                            <i class="fa-solid fa-arrow-right-to-bracket"></i> Go to Weekly Debt Ledger
                        </button>
                    </div>
                </div>
            `;
            contentBox.appendChild(card);
            
        } else {
            // Render dots indicators (skip vaulted completed slots)
            let dotHTML = "";
            row.slots.forEach(slot => {
                if (isVaultSlot(slot) && slot.done === "Done") return;
                let dotClass = "";
                if (slot.done === "Done") dotClass = "checked";
                else if (slot.done === "Not Done") dotClass = "debt";
                dotHTML += `<span class="mini-completion-dot ${dotClass}"></span>`;
            });
            
            dayPanel.innerHTML = `
                <div class="tracker-day-header hud-header">
                    <div class="hud-item hud-week">
                        <span class="hud-label">WEEK</span>
                        <span class="hud-value font-mono">W-${String(weekNum).padStart(2, '0')}</span>
                    </div>
                    <div class="hud-divider"></div>
                    <div class="hud-item hud-day-class">
                        <span class="hud-label">CLASSIFICATION</span>
                        <span class="hud-value study-day-glow">STUDY DAY</span>
                    </div>
                    <div class="hud-divider"></div>
                    <div class="hud-item hud-day-num">
                        <span class="hud-label">DAY INDEX</span>
                        <span class="hud-value font-mono">D-${String(row.day).padStart(3, '0')}</span>
                    </div>
                    <div class="hud-divider"></div>
                    <div class="hud-item hud-date">
                        <span class="hud-label">CALENDAR DATE</span>
                        <span class="hud-value font-mono">${row.date}</span>
                    </div>
                    <div class="hud-divider"></div>
                    <div class="hud-item hud-phase">
                        <span class="hud-label">ACTIVE STRATEGIC PHASE</span>
                        <span class="hud-value phase-glow" title="${row.phase}">${row.phase}</span>
                    </div>
                    <div class="hud-right-controls">
                        <div class="day-slots-completion-pills">${dotHTML}</div>
                        <i class="fa-solid fa-chevron-down accordion-arrow-icon"></i>
                    </div>
                </div>
                
                <div class="tracker-day-content">
                    <!-- slots are populated here -->
                </div>
            `;
            
            // Expand/Collapse toggle click listener
            dayPanel.querySelector(".tracker-day-header").addEventListener("click", () => {
                dayPanel.classList.toggle("collapsed");
                collapsedDays[collapseKey] = dayPanel.classList.contains("collapsed");
            });
            
            // Render Slots inside Day
            const contentBox = dayPanel.querySelector(".tracker-day-content");
            row.slots.forEach(slot => {
                if (isVaultSlot(slot) && slot.done === "Done") return; // Skip completed vault slots
                const meta = state.subjects[slot.subject] || { color: "hsl(210, 100%, 60%)", icon: "fa-scale-balanced" };
                const isCompleted = slot.done === "Done";
                
                const card = document.createElement("div");
                card.className = `lecture-slot-card sub-${slot.subject ? slot.subject.toLowerCase().replace(/\s+/g, '-') : 'custom'} ${isCompleted ? 'completed' : ''}`;
                card.style.setProperty("--sub-accent", meta.color);
                card.style.setProperty("--sub-glow", meta.color.replace(")", ", 0.12)").replace("hsl", "hsla"));
                
                let compDateBadge = slot.completedDate ? `Done: ${slot.completedDate.split(' ')[0]}` : "Pending";
                
                card.innerHTML = `
                    <div class="slot-card-header">
                        <div class="slot-card-left">
                            <div class="slot-card-tag"></div>
                            <div>
                                <span class="slot-subject-badge">${slot.subject}</span>
                                <h4 class="slot-lecture-num">Lecture #${slot.lec_num}</h4>
                                <span class="slot-title-text">${slot.customName || 'Empty Placeholder Title'}</span>
                            </div>
                        </div>
                        
                        <label class="premium-checkbox-container" onclick="event.stopPropagation();">
                            <input type="checkbox" class="tracker-checkbox-trigger" data-day="${row.day}" data-slot="${slot.slot_idx}" ${isCompleted ? 'checked' : ''}>
                            <span class="checkmark-custom"></span>
                        </label>
                    </div>
                    
                    <div class="slot-card-footer">
                        <span class="stamp-date-badge ${slot.completedDate ? 'stamped' : ''}">${compDateBadge}</span>
                        <button class="debt-status-toggle ${slot.done === 'Not Done' ? 'not-done' : ''}" onclick="event.stopPropagation();">
                            ${slot.done === 'Not Done' ? 'Not Done' : 'Mark Debt'}
                        </button>
                    </div>
                `;
                
                card.addEventListener("click", () => {
                    openDetailDrawer(row.day, slot.slot_idx);
                });
                
                card.querySelector(".tracker-checkbox-trigger").addEventListener("change", (e) => {
                    toggleLectureSlotCompletion(row.day, slot.slot_idx, e.target.checked, e);
                });
                
                card.querySelector(".debt-status-toggle").addEventListener("click", (e) => {
                    toggleLectureDebtStatus(row.day, slot.slot_idx, e);
                });
                
                contentBox.appendChild(card);
            });
        }
        
        list.appendChild(dayPanel);
    });
    
    // Add dynamically subject filters options if not already done
    const select = document.getElementById("filterSubject");
    // Preserve "All Subjects" option
    select.innerHTML = '<option value="all">All Subjects</option>';
    Object.keys(state.subjects).forEach(sub => {
        if (sub !== "Leisure") {
            select.innerHTML += `<option value="${sub}">${sub}</option>`;
        }
    });
    // Set active select value back
    select.value = filterSub;

    // Add dynamically phase filters options
    const selectPhase = document.getElementById("filterPhase");
    const filterPhaseVal = document.getElementById("filterPhase").value;
    selectPhase.innerHTML = '<option value="all">All Phases</option>';
    const uniquePhases = [...new Set(state.schedule.map(row => row.phase))].filter(p => p);
    uniquePhases.forEach(p => {
        selectPhase.innerHTML += `<option value="${p}">${p}</option>`;
    });
    // Restore value
    if (uniquePhases.includes(filterPhaseVal) || filterPhaseVal === "all") {
        selectPhase.value = filterPhaseVal;
    } else {
        selectPhase.value = "all";
    }
}

// Global expand/collapse toggle
let allExpanded = false;
document.getElementById("expandAllDaysBtn").addEventListener("click", () => {
    allExpanded = !allExpanded;
    
    state.schedule.forEach(row => {
        const collapseKey = row.isSunday ? `sun-${row.date}` : row.day;
        collapsedDays[collapseKey] = !allExpanded;
    });
    
    renderTracker();
    
    const btn = document.getElementById("expandAllDaysBtn");
    btn.innerHTML = allExpanded ? '<i class="fa-solid fa-arrows-up-down"></i> <span>Collapse All</span>' : '<i class="fa-solid fa-arrows-up-down"></i> <span>Expand All</span>';
});

// 3. Sunday Weekly Counter View Renderer (Auto-calculated missed lectures per week)
function renderSundayMakeup() {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    // Get all Sunday rows from schedule
    const sundayRows = state.schedule.filter(row => row.isSunday).sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Build weeks structure
    const weeks = sundayRows.map(sunRow => {
        const sunDate = new Date(sunRow.date + "T00:00:00");
        const mon = new Date(sunDate);
        mon.setDate(sunDate.getDate() - 6);
        const sat = new Date(sunDate);
        sat.setDate(sunDate.getDate() - 1);
        
        return {
            sundayDate: sunRow.date,
            weekLabel: `${formatDateString(mon)} — ${formatDateString(sat)}`,
            pendingSubjects: {}, // active debt (slot.done === "Not Done" scheduled in this week)
            recoveredSubjects: {}, // recovered debt (slot.done === "Done" and completed on this Sunday)
            totalPending: 0,
            totalRecovered: 0
        };
    });
    
    // Populate active/pending debts
    state.schedule.forEach(row => {
        if (row.isSunday) return;
        
        const rowSundayStr = getSundayOfDate(row.date);
        const wk = weeks.find(w => w.sundayDate === rowSundayStr);
        if (!wk) return;
        
        row.slots.forEach(slot => {
            if (slot.done === "Not Done") {
                const sub = slot.subject || "Unknown";
                wk.pendingSubjects[sub] = (wk.pendingSubjects[sub] || 0) + 1;
                wk.totalPending++;
            }
        });
    });
    
    // Populate recovered debts (completed on a Sunday)
    state.schedule.forEach(row => {
        row.slots.forEach(slot => {
            if (slot.done === "Done" && slot.completedDate) {
                const completedDatePart = slot.completedDate.split(" ")[0];
                const compDate = new Date(completedDatePart + "T00:00:00");
                if (compDate.getDay() === 0) { // Sunday!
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
    });
    
    // Calculate global stats
    let totalActiveDebt = 0;
    let totalRecoveredDebt = 0;
    
    state.schedule.forEach(row => {
        row.slots.forEach(slot => {
            if (slot.done === "Not Done") {
                totalActiveDebt++;
            } else if (slot.done === "Done" && slot.completedDate) {
                if (isCompletedOnSunday(slot.completedDate)) {
                    totalRecoveredDebt++;
                }
            }
        });
    });
    
    const totalDebt = totalActiveDebt + totalRecoveredDebt;
    
    // Update metric cards
    document.getElementById("sundayTotalOwed").innerText = totalDebt;
    document.getElementById("sundayTotalRecovered").innerText = totalRecoveredDebt;
    document.getElementById("sundayNetPending").innerText = totalActiveDebt;
    
    // Left Panel: Subject-wise pending debt breakdown
    const list = document.getElementById("subjectDebtsList");
    list.innerHTML = "";
    
    const subjectPendingDebts = {};
    Object.keys(state.subjects).forEach(s => {
        if (s !== "Leisure") subjectPendingDebts[s] = 0;
    });
    
    state.schedule.forEach(row => {
        row.slots.forEach(slot => {
            if (slot.done === "Not Done") {
                const sub = slot.subject || "Unknown";
                subjectPendingDebts[sub] = (subjectPendingDebts[sub] || 0) + 1;
            }
        });
    });
    
    Object.keys(subjectPendingDebts).forEach(sub => {
        const subMeta = state.subjects[sub] || { color: "hsl(210, 100%, 60%)" };
        const val = subjectPendingDebts[sub];
        
        const item = document.createElement("div");
        item.className = "subject-debt-item";
        item.innerHTML = `
            <div class="sub-debt-left">
                <span class="sub-debt-tag" style="background-color: ${subMeta.color}"></span>
                <span class="sub-debt-name">${sub}</span>
            </div>
            <span class="sub-debt-value ${val > 0 ? 'text-crimson' : ''}">${val}</span>
        `;
        list.appendChild(item);
    });
    
    // Right Panel: Weekly ledger cards
    const grid = document.getElementById("makeupWeeksGrid");
    grid.innerHTML = "";
    
    const todaySundayStr = getSundayOfDate(formatDateString(today));
    
    // Show weeks that have either pending or recovered debt, or is the current week
    const relevantWeeks = weeks.filter(wk => wk.totalPending > 0 || wk.totalRecovered > 0 || wk.sundayDate === todaySundayStr);
    
    if (relevantWeeks.length === 0) {
        grid.innerHTML = `<div class="sunday-empty-state" style="text-align: center; padding: 40px 20px;">
            <i class="fa-solid fa-circle-check" style="font-size: 2.5rem; color: var(--color-success); margin-bottom: 12px;"></i>
            <p style="color: var(--text-muted);">No study debt or recovery yet! You're on track.</p>
        </div>`;
        return;
    }
    
    relevantWeeks.forEach(wk => {
        const isCurrentWeek = wk.sundayDate === todaySundayStr;
        const card = document.createElement("div");
        card.className = `makeup-week-card ${isCurrentWeek ? 'current-week-highlight' : ''}`;
        
        // Combine all unique subjects with either pending or recovered count in this week
        const subjectsInWeek = new Set([...Object.keys(wk.pendingSubjects), ...Object.keys(wk.recoveredSubjects)]);
        let subCountersHTML = "";
        
        if (subjectsInWeek.size === 0) {
            subCountersHTML = `<div class="week-no-debt"><i class="fa-solid fa-circle-check" style="color: var(--color-success)"></i> No study debt this week!</div>`;
        } else {
            subjectsInWeek.forEach(sub => {
                const meta = state.subjects[sub] || { color: "hsl(210,100%,60%)" };
                const pendingCount = wk.pendingSubjects[sub] || 0;
                const recoveredCount = wk.recoveredSubjects[sub] || 0;
                
                subCountersHTML += `
                    <div class="week-subject-counter">
                        <span class="wsc-tag" style="background-color: ${meta.color}"></span>
                        <span class="wsc-name">${sub}</span>
                        <div class="wsc-details">
                            ${pendingCount > 0 ? `<span class="wsc-pending"><i class="fa-solid fa-circle-exclamation"></i> ${pendingCount} Pending</span>` : ''}
                            ${recoveredCount > 0 ? `<span class="wsc-recovered"><i class="fa-solid fa-circle-check"></i> ${recoveredCount} Recovered</span>` : ''}
                        </div>
                    </div>
                `;
            });
        }
        
        card.innerHTML = `
            <div class="makeup-date-info">
                <span class="makeup-lbl-wk">${isCurrentWeek ? '⚡ This Week' : 'Week'}</span>
                <span class="makeup-lbl-dt">${wk.weekLabel}</span>
                <span class="makeup-lbl-sun">Sunday: ${wk.sundayDate}</span>
            </div>
            <div class="week-subject-counters">
                ${subCountersHTML}
            </div>
            <div class="week-total-badge ${wk.totalPending > 0 ? 'has-debt' : ''}">
                <span class="wtb-num">${wk.totalPending}</span>
                <span class="wtb-lbl">pending lectures remaining</span>
            </div>
        `;
        
        grid.appendChild(card);
    });
}

// 4. Subject Library View Renderer
function renderSubjectLibrary() {
    const grid = document.getElementById("catalogueGrid");
    grid.innerHTML = "";
    
    Object.keys(state.subjects).forEach(subName => {
        if (subName === "Leisure") return;
        const meta = state.subjects[subName];
        
        // Count totals and calculate lecs/day distribution
        let total = 0;
        let completed = 0;
        let daysWithSubject = 0;
        
        state.schedule.forEach(row => {
            if (row.isSunday) return;
            let subSlotsInDay = 0;
            row.slots.forEach(slot => {
                if (slot.subject === subName) {
                    total++;
                    subSlotsInDay++;
                    if (slot.done === "Done") {
                        completed++;
                    }
                }
            });
            if (subSlotsInDay > 0) daysWithSubject++;
        });
        
        const remaining = total - completed;
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
        const avgLecsPerDay = daysWithSubject > 0 ? (total / daysWithSubject).toFixed(1) : "—";
        
        const card = document.createElement("div");
        card.className = "catalogue-card";
        card.style.setProperty("--sub-accent", meta.color);
        card.style.setProperty("--sub-glow", meta.color.replace(")", ", 0.15)").replace("hsl", "hsla"));
        
        // Standard Excel default subjects cannot be deleted but CAN be edited
        const isExcelDefault = ["Polity", "Economy", "Modern History", "Geography"].includes(subName);
        
        card.innerHTML = `
            <div class="catalogue-left">
                <div class="sub-icon-circle sub-${subName.toLowerCase().replace(/\s+/g, '-')}" style="--sub-accent: ${meta.color}; --sub-glow: ${meta.color.replace(')', ', 0.15)').replace('hsl', 'hsla')}">
                    <i class="${meta.icon}"></i>
                </div>
                <div class="catalogue-meta">
                    <h4>${subName}</h4>
                    <p class="catalogue-sub-stats">
                        <span class="cat-stat"><i class="fa-solid fa-book"></i> ${total} total</span>
                        <span class="cat-stat cat-done"><i class="fa-solid fa-circle-check"></i> ${completed} done</span>
                        <span class="cat-stat cat-remaining"><i class="fa-solid fa-clock"></i> ${remaining} left</span>
                        <span class="cat-stat"><i class="fa-solid fa-layer-group"></i> ~${avgLecsPerDay} lec/day</span>
                    </p>
                </div>
            </div>
            
            <div class="catalogue-right">
                <div class="catalogue-progress-stats">
                    <span class="catalogue-p">${pct}%</span>
                    <div class="cat-mini-bar"><div class="cat-mini-fill" style="width: ${pct}%; background: ${meta.color};"></div></div>
                </div>
                
                <div class="catalogue-actions">
                    <button class="cat-edit-btn" data-sub="${subName}" title="Edit & Reschedule">
                        <i class="fa-solid fa-pen-to-square"></i>
                        <span>Edit</span>
                    </button>
                    ${!isExcelDefault ? `
                        <button class="cat-delete-btn" data-sub="${subName}" title="Delete Subject">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
        
        // Edit button — selects subject in dropdown, prefills form, scrolls to it
        card.querySelector(".cat-edit-btn").addEventListener("click", () => {
            const editSelect = document.getElementById("editSubjectSelect");
            if (editSelect) {
                editSelect.value = subName;
                editSelect.dispatchEvent(new Event("change"));
                
                // Also trigger the scheduling strategy change to show params
                const schedSelect = document.getElementById("newSubScheduling");
                if (schedSelect) {
                    schedSelect.dispatchEvent(new Event("change"));
                }
                
                // Scroll the form into view
                const form = document.getElementById("createSubjectForm");
                if (form) {
                    form.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }
        });
        
        if (!isExcelDefault) {
            card.querySelector(".cat-delete-btn").addEventListener("click", () => {
                deleteSubjectFromLibrary(subName);
            });
        }
        
        grid.appendChild(card);
    });
    
    // Update the edit dropdown options
    const editSelect = document.getElementById("editSubjectSelect");
    if (editSelect) {
        const currentVal = editSelect.value;
        editSelect.innerHTML = '<option value="new">-- Create New Subject --</option>';
        Object.keys(state.subjects).forEach(sub => {
            if (sub !== "Leisure") {
                editSelect.innerHTML += `<option value="${sub}">${sub}</option>`;
            }
        });
        // Restore selection if it still exists
        if (Object.keys(state.subjects).includes(currentVal)) {
            editSelect.value = currentVal;
        } else {
            editSelect.value = "new";
            if (currentVal !== "new") {
                editSelect.dispatchEvent(new Event("change"));
            }
        }
    }
}

// 5. Settings Renderer
function renderSettings() {
    const startDateVal = state.settings.startDate;
    document.getElementById("settingsStartDate").value = startDateVal;
    
    // Find the date of Day 13 dynamically from the schedule
    const day13Row = state.schedule.find(row => row.day === 13);
    if (day13Row) {
        document.getElementById("settingsPhase1Date").value = day13Row.date;
    } else {
        document.getElementById("settingsPhase1Date").value = "";
    }
}

/* ==========================================================================
   CHECKLIST TOGGLE STAMPER ACTIONS
   ========================================================================== */

function toggleLectureSlotCompletion(dayNum, slotIdx, isChecked, event) {
    const dayRow = state.schedule.find(row => row.day === dayNum);
    if (!dayRow) return;
    
    const slot = dayRow.slots.find(s => s.slot_idx === slotIdx);
    if (!slot) return;
    
    if (isChecked) {
        slot.done = "Done";
        
        if (isVaultSlot(slot)) {
            // Set static stamped date for vault slots so they return to vault
            slot.completedDate = "2026-05-21 00:00:00";
        } else {
            // STAMP DATE-TIME (Actual current timestamp!)
            const now = new Date();
            const y = now.getFullYear();
            const m = String(now.getMonth() + 1).padStart(2, '0');
            const d = String(now.getDate()).padStart(2, '0');
            const hr = String(now.getHours()).padStart(2, '0');
            const min = String(now.getMinutes()).padStart(2, '0');
            const sec = String(now.getSeconds()).padStart(2, '0');
            
            slot.completedDate = `${y}-${m}-${d} ${hr}:${min}:${sec}`;
        }
        
        // PLAY NEON PARTICLES FX
        if (event && event.target) {
            const checkRect = event.target.getBoundingClientRect();
            triggerNeonParticles(checkRect.left + 12, checkRect.top + 12, "#10b981");
        }
    } else {
        slot.done = null;
        slot.completedDate = null;
    }
    
    saveStateToLocalStorage();
    
    // Fast partial refreshes to keep UI responsive
    renderSidebarStats();
    renderDashboard();
    renderTracker();
}

function toggleLectureDebtStatus(dayNum, slotIdx, event) {
    const dayRow = state.schedule.find(row => row.day === dayNum);
    if (!dayRow) return;
    
    const slot = dayRow.slots.find(s => s.slot_idx === slotIdx);
    if (!slot) return;
    
    if (slot.done === "Not Done") {
        slot.done = null; // Clear debt to pending
    } else {
        slot.done = "Not Done"; // Mark as debt
        slot.completedDate = null; // Ensure not completed
        
        if (event && event.target) {
            const rect = event.target.getBoundingClientRect();
            triggerNeonParticles(rect.left + 24, rect.top + 12, "#ef4444");
        }
    }
    
    saveStateToLocalStorage();
    
    renderSidebarStats();
    renderDashboard();
    renderTracker();
}

// Particle Burst Burst Effect
function triggerNeonParticles(x, y, colorCode) {
    const container = document.getElementById("particlesContainer");
    
    for (let i = 0; i < 12; i++) {
        const particle = document.createElement("div");
        particle.className = "particle";
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.backgroundColor = colorCode;
        
        // Random velocities
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 4;
        const xVel = Math.cos(angle) * speed * 15;
        const yVel = Math.sin(angle) * speed * 15;
        
        particle.style.setProperty("--x", `${xVel}px`);
        particle.style.setProperty("--y", `${yVel}px`);
        particle.style.animation = "floatParticle 0.6s cubic-bezier(0.1, 0.8, 0.3, 1) forwards";
        
        container.appendChild(particle);
        
        // Cleanup particle element
        setTimeout(() => {
            particle.remove();
        }, 600);
    }
}

/* ==========================================================================
   LECTURE DETAILS SLIDE-OVER DRAWER LOGIC
   ========================================================================== */

function openDetailDrawer(dayNum, slotIdx) {
    const dayRow = state.schedule.find(row => row.day === dayNum);
    if (!dayRow) return;
    
    const slot = dayRow.slots.find(s => s.slot_idx === slotIdx);
    if (!slot) return;
    
    state.currentSelectedSlot = { day: dayNum, slot_idx: slotIdx };
    
    // Set drawer tags
    const subMeta = state.subjects[slot.subject] || { color: "hsl(210, 100%, 60%)" };
    const badge = document.getElementById("drawerSubjectBadge");
    badge.innerText = slot.subject;
    badge.className = `drawer-subject-badge sub-${slot.subject ? slot.subject.toLowerCase().replace(/\s+/g, '-') : 'custom'}`;
    badge.style.setProperty("--sub-accent", subMeta.color);
    
    document.getElementById("drawerTitle").innerText = `Lecture #${slot.lec_num}`;
    document.getElementById("drawerScheduledDate").innerText = dayRow.date;
    document.getElementById("drawerPhase").innerText = dayRow.phase;
    
    // Checklist inputs
    const checkbox = document.getElementById("drawerCheckbox");
    checkbox.checked = slot.done === "Done";
    
    const checkboxLabel = document.getElementById("drawerCheckboxLabel");
    checkboxLabel.innerText = slot.done === "Done" ? "Completed!" : "Mark as Completed";
    
    const stampBadge = document.getElementById("drawerTimestampBadge");
    if (slot.completedDate) {
        stampBadge.innerText = `Checked on: ${slot.completedDate}`;
        stampBadge.className = "stamp-timestamp-badge stamped text-glow";
    } else {
        stampBadge.innerText = "Unchecked / Not studied";
        stampBadge.className = "stamp-timestamp-badge";
    }
    
    // Title/Notes inputs
    document.getElementById("drawerLectureName").value = slot.customName || "";
    document.getElementById("drawerNotes").value = slot.notes || "";
    
    // Activate Drawer Overlay & Panel
    document.getElementById("detailDrawerOverlay").classList.add("active");
    document.getElementById("detailDrawer").classList.add("active");
}

function closeDetailDrawer() {
    document.getElementById("detailDrawerOverlay").classList.remove("active");
    document.getElementById("detailDrawer").classList.remove("active");
    state.currentSelectedSlot = null;
}

// Drawer Action Handlers
document.getElementById("drawerCloseBtn").addEventListener("click", closeDetailDrawer);
document.getElementById("detailDrawerOverlay").addEventListener("click", closeDetailDrawer);
document.getElementById("cancelDrawerBtn").addEventListener("click", closeDetailDrawer);

// Drawer completion checkbox check trigger
document.getElementById("drawerCheckbox").addEventListener("change", (e) => {
    const checked = e.target.checked;
    const sel = state.currentSelectedSlot;
    if (!sel) return;
    
    toggleLectureSlotCompletion(sel.day, sel.slot_idx, checked, e);
    
    // Update drawer stamps inline
    const dayRow = state.schedule.find(row => row.day === sel.day);
    const slot = dayRow.slots.find(s => s.slot_idx === sel.slot_idx);
    
    document.getElementById("drawerCheckboxLabel").innerText = checked ? "Completed!" : "Mark as Completed";
    const stamp = document.getElementById("drawerTimestampBadge");
    
    if (slot.completedDate) {
        stamp.innerText = `Checked on: ${slot.completedDate}`;
        stamp.className = "stamp-timestamp-badge stamped text-glow";
    } else {
        stamp.innerText = "Unchecked / Not studied";
        stamp.className = "stamp-timestamp-badge";
    }
});

// Save drawer customizations
document.getElementById("saveDrawerBtn").addEventListener("click", () => {
    const sel = state.currentSelectedSlot;
    if (!sel) return;
    
    const dayRow = state.schedule.find(row => row.day === sel.day);
    const slot = dayRow.slots.find(s => s.slot_idx === sel.slot_idx);
    
    if (!slot) return;
    
    slot.customName = document.getElementById("drawerLectureName").value.trim();
    slot.notes = document.getElementById("drawerNotes").value.trim();
    
    saveStateToLocalStorage();
    renderAllViews();
    closeDetailDrawer();
});

/* ==========================================================================
   INITIALIZE DASHBOARD APPLICATION ON PAGE LOAD
   ========================================================================== */

window.addEventListener("DOMContentLoaded", initAppState);
