/**
 * Get Right — Pure Vanilla JS Single-Page App for Max Capacity Training (MCT)
 * Offline-first · Zero dependencies · iOS Safari & GitHub Pages ready
 */

(function () {
  "use strict";

  const DATA = window.MCT_DATA;
  const STORAGE_KEY = "get_right_mct_store_v1";

  // ── Global App State ──
  const state = {
    store: loadStore(),
    screen: "landing", // landing | program | login | dashboard | progress | workout
    workoutDayNum: null,
    draft: null, // unsaved form values for the active workout day
    muted: false,
    wakeLock: null,
    timer: createIdleTimer()
  };

  let timerIntervalId = null;
  let toastTimeoutId = null;
  let audioCtx = null;

  const $root = document.getElementById("screen-root");
  const $toast = document.getElementById("toast");
  const $exModal = document.getElementById("exercise-modal");
  const $exModalMeta = document.getElementById("modal-meta");
  const $exModalTitle = document.getElementById("modal-title");
  const $exModalBody = document.getElementById("modal-body");
  const $confirmModal = document.getElementById("confirm-modal");
  const $confirmTitle = document.getElementById("confirm-title");
  const $confirmMsg = document.getElementById("confirm-message");
  const $confirmOk = document.getElementById("confirm-ok");
  const $confirmCancel = document.getElementById("confirm-cancel");

  // ── Persistence Layer (localStorage) ──
  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function createEmptyRun() {
    const start = todayISO();
    return {
      id: "run_" + Date.now(),
      startDate: start,
      endDate: DATA.computeEndDate(start),
      logs: {}
    };
  }

  function createDefaultStore() {
    return {
      version: 1,
      activeUser: null,
      users: {}
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultStore();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.users) {
        return createDefaultStore();
      }
      return parsed;
    } catch (_) {
      return createDefaultStore();
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store));
    } catch (_) {
      showToast("Storage full or unavailable.");
    }
  }

  function getActiveUser() {
    const name = state.store.activeUser;
    if (!name || !state.store.users[name]) return null;
    return state.store.users[name];
  }

  function ensureUser(name) {
    const trimmed = name.trim();
    if (!trimmed) return null;
    if (!state.store.users[trimmed]) {
      state.store.users[trimmed] = {
        name: trimmed,
        createdAt: new Date().toISOString(),
        currentRun: createEmptyRun(),
        archivedRuns: []
      };
    }
    state.store.activeUser = trimmed;
    saveStore();
    return state.store.users[trimmed];
  }

  // ── Formatting & Helpers ──
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtMMSS(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function normalizeTimeInput(val) {
    if (!val) return "";
    // Fix common double-colon typos and strip whitespace
    const cleaned = String(val).trim().replace(/:+/g, ":");
    const m = cleaned.match(/^(\d{1,3}):(\d{1,2})(?:\.\d+)?$/);
    if (!m) return cleaned;
    const mins = parseInt(m[1], 10);
    const secs = Math.min(59, parseInt(m[2], 10));
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function getDayObj(dayNum) {
    return DATA.DAYS.find((d) => d.day === Number(dayNum)) || DATA.DAYS[0];
  }

  function getNextUncompletedDay(run) {
    for (let i = 1; i <= 36; i++) {
      if (!run.logs || !run.logs[String(i)]) return i;
    }
    return 36;
  }

  function countCompletedDays(run) {
    return Object.keys(run.logs || {}).length;
  }

  /**
   * Computes Time Attack target verbatim: (Week 1 score + Week 2 score) * 3
   * Supports overrides stored in the Time Attack day log if the user adjusted it.
   */
  function getTimeAttackGoal(run, dayObj, exId) {
    if (!dayObj.sourceDays) return 0;
    const w1Log = run.logs[String(dayObj.sourceDays.w1)];
    const w2Log = run.logs[String(dayObj.sourceDays.w2)];
    const w1 = w1Log && w1Log.scores ? Number(w1Log.scores[exId]) || 0 : 0;
    const w2 = w2Log && w2Log.scores ? Number(w2Log.scores[exId]) || 0 : 0;
    const computed = (w1 + w2) * 3;
    return Number.isFinite(computed) ? Math.round(computed * 100) / 100 : 0;
  }

  // ── Toast & Modals ──
  function showToast(msg) {
    $toast.textContent = msg;
    $toast.hidden = false;
    clearTimeout(toastTimeoutId);
    toastTimeoutId = setTimeout(() => {
      $toast.hidden = true;
    }, 2600);
  }

  function openConfirm(title, message, okLabel, onConfirm) {
    $confirmTitle.textContent = title;
    $confirmMsg.textContent = message;
    $confirmOk.textContent = okLabel;
    $confirmModal.hidden = false;

    const cleanup = () => {
      $confirmModal.hidden = true;
      $confirmOk.onclick = null;
      $confirmCancel.onclick = null;
    };

    $confirmCancel.onclick = cleanup;
    $confirmOk.onclick = () => {
      cleanup();
      onConfirm();
    };
  }

  function openExerciseModal(exId) {
    const ex = DATA.EXERCISES[exId];
    if (!ex) return;
    $exModalMeta.textContent = `${ex.unit === "seconds" ? "Timed Hold (Seconds)" : "Rep Count"} · Equip: ${ex.equipment}`;
    $exModalTitle.textContent = ex.name;

    $exModalBody.innerHTML = `
      <div class="illustration-box" id="modal-ill-box">
        <img src="${escapeHtml(ex.image)}" alt="${escapeHtml(ex.name)} form illustration" loading="lazy" id="modal-ill-img">
      </div>
      ${ex.alternating ? `<div class="timer-side-pill" style="margin:0;align-self:flex-start;">Alternating Sides Each Round</div>` : ""}
      ${ex.perSideNote ? `<p class="small-copy"><strong>Side / Counting Note:</strong> ${escapeHtml(ex.perSideNote)}</p>` : ""}
      <div class="stack-sm">
        <h3 class="section-title">Form Instructions</h3>
        <p>${escapeHtml(ex.cues)}</p>
      </div>
      <div class="stack-sm">
        <h3 class="section-title">Scoring</h3>
        <p class="muted-copy">${escapeHtml(ex.scoring)}</p>
      </div>
      ${
        ex.regression
          ? `<div class="card" style="background:var(--surface-alt);padding:12px;">
               <span class="meta-label">Regression / Alternative</span>
               <p class="small-copy" style="color:var(--text);">${escapeHtml(ex.regression)}</p>
             </div>`
          : ""
      }
    `;

    const img = document.getElementById("modal-ill-img");
    const box = document.getElementById("modal-ill-box");
    if (img && box) {
      img.addEventListener("error", () => {
        box.classList.add("illustration-fallback");
        box.innerHTML = `
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <path d="M21 15l-5-5L5 21"/>
          </svg>
          <span>Illustration unavailable offline.<br>Follow the form instructions below.</span>
        `;
      });
    }

    $exModal.hidden = false;
    document.getElementById("modal-close").focus();
  }

  function closeExerciseModal() {
    $exModal.hidden = true;
  }

  // ── Web Audio API Beep Engine ──
  function ensureAudio() {
    if (state.muted) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playBeep(freq, durationSec, vol = 0.18) {
    if (state.muted) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch (_) {}
  }

  function cueCountdown() {
    playBeep(660, 0.08, 0.14);
  }
  function cueWorkStart() {
    playBeep(880, 0.22, 0.22);
  }
  function cueRestStart() {
    playBeep(440, 0.24, 0.2);
  }
  function cueComplete() {
    playBeep(523, 0.12, 0.18);
    setTimeout(() => playBeep(659, 0.12, 0.18), 140);
    setTimeout(() => playBeep(1046, 0.32, 0.22), 280);
  }

  // ── Wake Lock API (gracefully guarded for iOS Safari) ──
  async function acquireWakeLock() {
    if (!("wakeLock" in navigator) || state.wakeLock) return;
    try {
      state.wakeLock = await navigator.wakeLock.request("screen");
      state.wakeLock.addEventListener("release", () => {
        state.wakeLock = null;
      });
    } catch (_) {}
  }

  async function releaseWakeLock() {
    if (!state.wakeLock) return;
    try {
      await state.wakeLock.release();
    } catch (_) {}
    state.wakeLock = null;
  }

  // ── Interval Timer / Stopwatch Engine ──
  function buildIntervalSchedule(dayObj) {
    const protocol = DATA.PROTOCOLS[dayObj.protocolId];
    const segments = [];

    if (protocol.mode === "interval-by-round") {
      // Fifty Ten: 4 rounds of [Ex1, Ex2, Ex3, Ex4], 50s work / 10s rest
      for (let round = 1; round <= protocol.rounds; round++) {
        for (let exIdx = 0; exIdx < dayObj.exerciseIds.length; exIdx++) {
          const exId = dayObj.exerciseIds[exIdx];
          segments.push({
            kind: "work",
            exIdx,
            exId,
            round,
            totalRounds: protocol.rounds,
            duration: protocol.workSec
          });
          // Keep full 10s rest after every work block (16 * 60s = 16:00 exact)
          segments.push({
            kind: "rest",
            exIdx,
            exId,
            nextExId:
              exIdx < 3
                ? dayObj.exerciseIds[exIdx + 1]
                : round < protocol.rounds
                ? dayObj.exerciseIds[0]
                : null,
            round,
            totalRounds: protocol.rounds,
            duration: protocol.restSec
          });
        }
      }
    } else if (protocol.mode === "interval-by-exercise") {
      // Tabata: 8 rounds of Ex1, then Ex2, Ex3, Ex4, 20s work / 10s rest
      for (let exIdx = 0; exIdx < dayObj.exerciseIds.length; exIdx++) {
        const exId = dayObj.exerciseIds[exIdx];
        for (let round = 1; round <= protocol.rounds; round++) {
          segments.push({
            kind: "work",
            exIdx,
            exId,
            round,
            totalRounds: protocol.rounds,
            duration: protocol.workSec
          });
          segments.push({
            kind: "rest",
            exIdx,
            exId,
            nextExId:
              round < protocol.rounds
                ? exId
                : exIdx < 3
                ? dayObj.exerciseIds[exIdx + 1]
                : null,
            round,
            totalRounds: protocol.rounds,
            duration: protocol.restSec
          });
        }
      }
    }
    return segments;
  }

  function createIdleTimer() {
    return {
      running: false,
      done: false,
      mode: "idle", // interval-by-round | interval-by-exercise | stopwatch
      segments: [],
      segIndex: 0,
      remainingSec: 0,
      elapsedSec: 0,
      lastTickMs: null
    };
  }

  function stopTimerLoop() {
    if (timerIntervalId) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
    state.timer.running = false;
    state.timer.lastTickMs = null;
    releaseWakeLock();
  }

  function initTimerForDay(dayObj) {
    stopTimerLoop();
    const protocol = DATA.PROTOCOLS[dayObj.protocolId];
    if (protocol.mode === "stopwatch") {
      state.timer = {
        running: false,
        done: false,
        mode: "stopwatch",
        segments: [],
        segIndex: 0,
        remainingSec: 0,
        elapsedSec: 0,
        lastTickMs: null
      };
    } else {
      const segments = buildIntervalSchedule(dayObj);
      state.timer = {
        running: false,
        done: false,
        mode: protocol.mode,
        segments,
        segIndex: 0,
        remainingSec: segments[0].duration,
        elapsedSec: 0,
        lastTickMs: null
      };
    }
  }

  function startOrPauseTimer() {
    const t = state.timer;
    if (t.done) return;

    if (t.running) {
      stopTimerLoop();
      updateTimerDOM();
      return;
    }

    ensureAudio();
    if (t.mode !== "stopwatch" && t.elapsedSec === 0 && t.segIndex === 0) {
      cueWorkStart();
    }
    t.running = true;
    t.lastTickMs = Date.now();
    acquireWakeLock();

    timerIntervalId = setInterval(() => {
      if (!t.running) return;
      const now = Date.now();
      const delta = (now - t.lastTickMs) / 1000;
      t.lastTickMs = now;

      if (t.mode === "stopwatch") {
        t.elapsedSec += delta;
        updateTimerDOM();
        return;
      }

      const prevWhole = Math.ceil(t.remainingSec);
      t.remainingSec -= delta;
      t.elapsedSec += delta;
      const nextWhole = Math.ceil(t.remainingSec);

      if (nextWhole < prevWhole && nextWhole > 0 && nextWhole <= 3) {
        cueCountdown();
      }

      if (t.remainingSec <= 0) {
        advanceSegment(false);
      }
      updateTimerDOM();
    }, 100);

    updateTimerDOM();
  }

  function advanceSegment(fromSkip) {
    const t = state.timer;
    if (t.mode === "stopwatch") return;

    if (t.segIndex >= t.segments.length - 1) {
      stopTimerLoop();
      t.done = true;
      t.remainingSec = 0;
      if (!fromSkip) cueComplete();
      updateTimerDOM();
      showToast("Workout complete! Log your scores below.");
      return;
    }

    t.segIndex += 1;
    t.remainingSec = t.segments[t.segIndex].duration;
    const seg = t.segments[t.segIndex];
    if (!fromSkip) {
      if (seg.kind === "work") cueWorkStart();
      else cueRestStart();
    }
    highlightActiveExerciseCard();
    updateTimerDOM();
  }

  function resetTimer() {
    const dayObj = getDayObj(state.workoutDayNum);
    initTimerForDay(dayObj);
    highlightActiveExerciseCard();
    updateTimerDOM();
  }

  function highlightActiveExerciseCard() {
    const cards = document.querySelectorAll(".exercise-card[data-ex-idx]");
    const t = state.timer;
    if (t.mode === "stopwatch" || t.done || !t.segments.length) {
      cards.forEach((c) => c.classList.remove("is-active"));
      return;
    }
    const seg = t.segments[t.segIndex];
    cards.forEach((c) => {
      const idx = Number(c.getAttribute("data-ex-idx"));
      c.classList.toggle("is-active", idx === seg.exIdx);
    });
  }

  function updateTimerDOM() {
    const card = document.getElementById("timer-card");
    if (!card) return;
    const phaseEl = document.getElementById("timer-phase");
    const exEl = document.getElementById("timer-exercise");
    const sideEl = document.getElementById("timer-side");
    const digitsEl = document.getElementById("timer-digits");
    const metaEl = document.getElementById("timer-meta");
    const startBtn = document.getElementById("timer-start-btn");
    const skipBtn = document.getElementById("timer-skip-btn");

    const t = state.timer;
    card.classList.remove("state-work", "state-rest", "state-done");

    if (t.mode === "stopwatch") {
      if (t.running) card.classList.add("state-work");
      phaseEl.textContent = t.running ? "TIME ATTACK · RUNNING" : "TIME ATTACK · STOPWATCH";
      exEl.textContent = "Complete all 4 targets in any order";
      sideEl.hidden = true;
      digitsEl.textContent = fmtMMSS(t.elapsedSec);
      metaEl.textContent = "Target ≤ 16:00 (timer keeps counting up)";
      startBtn.textContent = t.running ? "Pause" : t.elapsedSec > 0 ? "Resume" : "Start";
      if (skipBtn) skipBtn.hidden = true;
      return;
    }

    if (t.done) {
      card.classList.add("state-done");
      phaseEl.textContent = "COMPLETE";
      exEl.textContent = "16:00 Workout Finished";
      sideEl.hidden = true;
      digitsEl.textContent = "00:00";
      metaEl.textContent = "Enter your scores & tap Save below";
      startBtn.textContent = "Done";
      startBtn.disabled = true;
      if (skipBtn) skipBtn.disabled = true;
      highlightActiveExerciseCard();
      return;
    }

    startBtn.disabled = false;
    if (skipBtn) skipBtn.disabled = false;

    const seg = t.segments[t.segIndex];
    const ex = DATA.EXERCISES[seg.exId];
    const nextEx = seg.nextExId ? DATA.EXERCISES[seg.nextExId] : null;
    const totalSec = t.segments.reduce((acc, s) => acc + s.duration, 0);

    if (seg.kind === "work") {
      card.classList.add("state-work");
      phaseEl.textContent = `WORK · ROUND ${seg.round}/${seg.totalRounds}`;
      exEl.textContent = ex.name;
      if (ex.alternating) {
        sideEl.hidden = false;
        sideEl.textContent = seg.round % 2 === 1 ? "Side: Right / Primary (Round " + seg.round + ")" : "Side: Left / Alternate (Round " + seg.round + ")";
      } else {
        sideEl.hidden = true;
      }
    } else {
      card.classList.add("state-rest");
      phaseEl.textContent = `REST · ROUND ${seg.round}/${seg.totalRounds}`;
      exEl.textContent = nextEx ? `Up next: ${nextEx.name}` : "Final cool-down coming up";
      sideEl.hidden = true;
    }

    digitsEl.textContent = fmtMMSS(Math.ceil(t.remainingSec));
    metaEl.textContent = `Elapsed ${fmtMMSS(t.elapsedSec)} / ${fmtMMSS(totalSec)}`;
    startBtn.textContent = t.running ? "Pause" : t.elapsedSec > 0 ? "Resume" : "Start";
    highlightActiveExerciseCard();
  }

  // ── Draft State for Workout Day Screen ──
  function initDraftForDay(dayObj) {
    const user = getActiveUser();
    const existing = user && user.currentRun.logs[String(dayObj.day)];
    const scores = {};
    const targetOverrides = {};
    const setChunks = {};
    const lrValues = {};

    dayObj.exerciseIds.forEach((exId) => {
      scores[exId] =
        existing && existing.scores && existing.scores[exId] !== undefined
          ? String(existing.scores[exId])
          : "";
      targetOverrides[exId] =
        existing && existing.targetOverrides && existing.targetOverrides[exId] !== undefined
          ? String(existing.targetOverrides[exId])
          : "";
      setChunks[exId] =
        existing && existing.setChunks && Array.isArray(existing.setChunks[exId])
          ? existing.setChunks[exId].slice()
          : [];
      lrValues[exId] = { l: "", r: "" };
    });

    state.draft = {
      scores,
      targetOverrides,
      setChunks,
      lrValues,
      time:
        existing && existing.time
          ? existing.time
          : dayObj.protocolId === "time-attack"
          ? ""
          : "16:00"
    };
  }

  // ── JSON Export / Import ──
  function exportBackupJSON() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      activeUser: state.store.activeUser,
      users: state.store.users
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `get-right-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Backup JSON exported.");
  }

  function importBackupJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object" || !parsed.users) {
          showToast("Invalid backup file format.");
          return;
        }
        state.store = {
          version: 1,
          activeUser: parsed.activeUser || Object.keys(parsed.users)[0] || null,
          users: parsed.users
        };
        saveStore();
        showToast("Backup imported successfully.");
        navigate(getActiveUser() ? "progress" : "login");
      } catch (_) {
        showToast("Could not read JSON file.");
      }
    };
    reader.readAsText(file);
  }

  // ── Router ──
  function navigate(screen, opts = {}) {
    if (screen !== "workout") {
      stopTimerLoop();
    }
    state.screen = screen;

    if (screen === "workout") {
      const user = getActiveUser();
      if (!user) {
        state.screen = "login";
      } else {
        const dayNum = opts.day || getNextUncompletedDay(user.currentRun);
        state.workoutDayNum = dayNum;
        const dayObj = getDayObj(dayNum);
        initDraftForDay(dayObj);
        initTimerForDay(dayObj);
      }
    }

    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ── Screen Renderers ──
  function render() {
    switch (state.screen) {
      case "landing":
        renderLanding();
        break;
      case "program":
        renderProgram();
        break;
      case "login":
        renderLogin();
        break;
      case "dashboard":
        renderDashboard();
        break;
      case "progress":
        renderProgress();
        break;
      case "workout":
        renderWorkout();
        break;
      default:
        renderLanding();
    }
  }

  function renderLanding() {
    $root.innerHTML = `
      <section class="landing-hero">
        <img src="./logo.svg" alt="Get Right logo" class="hero-logo">
        <div class="stack-sm">
          <h1 class="brand-title">Get Right</h1>
          <p class="muted-copy">Max Capacity Training · 12 Weeks · 16 Min</p>
        </div>
        <div class="hero-actions">
          <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-go-login">Login</button>
          <button type="button" class="btn btn-secondary btn-lg btn-block" id="btn-go-program">Program Description</button>
        </div>
        <p class="small-copy">No equipment required (just a chair &amp; a wall on select days). Offline-ready.</p>
      </section>
    `;
    document.getElementById("btn-go-login").onclick = () => navigate("login");
    document.getElementById("btn-go-program").onclick = () => navigate("program");
  }

  function renderProgram() {
    const phasesHtml = DATA.PHASES.map((p) => {
      const slotsHtml = ["A", "B", "C"]
        .map((slot) => {
          const exLinks = p.workouts[slot]
            .map((exId) => {
              const ex = DATA.EXERCISES[exId];
              return `<button type="button" class="link-btn" data-ex-modal="${escapeHtml(exId)}">${escapeHtml(ex.name)} <span class="small-copy" style="margin-left:4px;font-weight:400;">(${ex.unit})</span></button>`;
            })
            .join("");
          return `
            <div class="card" style="padding:12px;gap:6px;background:var(--surface-alt);">
              <span class="meta-label">Workout ${slot}</span>
              <div class="stack-sm" style="gap:2px;">${exLinks}</div>
            </div>
          `;
        })
        .join("");

      return `
        <div class="card">
          <div class="row-between">
            <h3 style="font-size:1rem;font-weight:800;">${escapeHtml(p.label)}</h3>
            <span class="badge">Days ${p.daysRange[0]}–${p.daysRange[1]}</span>
          </div>
          <div class="stack-sm">${slotsHtml}</div>
        </div>
      `;
    }).join("");

    $root.innerHTML = `
      <header class="top-bar">
        <button type="button" class="btn btn-ghost" id="btn-back">← Back</button>
        <span class="meta-label">Program Overview</span>
      </header>

      <div class="stack-sm">
        <h1 class="page-title">Max Capacity Training (MCT)</h1>
        <p class="muted-copy">A 12-week, 36-workout bodyweight program designed to build strength, endurance, and conditioning in 16 minutes per session.</p>
      </div>

      <div class="grid-3">
        <div class="stat-box">
          <span class="stat-value">12</span>
          <span class="small-copy">Weeks</span>
        </div>
        <div class="stat-box">
          <span class="stat-value">3/wk</span>
          <span class="small-copy">4 rest days</span>
        </div>
        <div class="stat-box">
          <span class="stat-value">16m</span>
          <span class="small-copy">Per workout</span>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">The 3-Week Cycle</h2>
        <p class="small-copy">Each phase introduces 3 unique 4-exercise workouts (A, B, C) repeated across 3 consecutive weeks under escalating protocols:</p>
        <div class="stack-sm">
          <div>
            <span class="badge badge-accent">Week 1 of Phase</span>
            <p class="small-copy" style="margin-top:4px;color:var(--text);"><strong>Fifty Ten:</strong> 4 rounds of all 4 exercises. 50s work / 10s rest (16:00). Log <strong>Round 1 only</strong>.</p>
          </div>
          <hr class="divider">
          <div>
            <span class="badge badge-warn">Week 2 of Phase</span>
            <p class="small-copy" style="margin-top:4px;color:var(--text);"><strong>Tabata:</strong> 8 rounds of Ex 1, then Ex 2, Ex 3, Ex 4. 20s work / 10s rest (16:00). Log your <strong>lowest round only</strong>.</p>
          </div>
          <hr class="divider">
          <div>
            <span class="badge">Week 3 of Phase</span>
            <p class="small-copy" style="margin-top:4px;color:var(--text);"><strong>Time Attack:</strong> Perform target <span class="code-inline">(Week 1 + Week 2) × 3</span> reps/seconds for each exercise in any order, resting as needed. Goal: under 16:00.</p>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title">Warm-Up, Stretching &amp; Cool-Down</h2>
        <ul style="margin:0;padding-left:18px;" class="stack-sm small-copy">
          <li><strong>Warm-up Stage 1:</strong> Jumping jacks slowly until you sweat.</li>
          <li><strong>Warm-up Stage 2:</strong> 5 slow repetitions of each exercise of the day.</li>
          <li><strong>Stretching (optional):</strong> Never stretch cold muscles — only after warming up (and optionally after cool-down).</li>
          <li><strong>Cool-down:</strong> Active recovery — keep walking or doing light chores to lower heart rate.</li>
        </ul>
      </div>

      <div class="card">
        <h2 class="section-title">Week 3 Self-Test &amp; Bonus</h2>
        <p class="small-copy" style="color:var(--text);"><strong>${escapeHtml(DATA.EXTRAS.selfTest.title)}:</strong> ${escapeHtml(DATA.EXTRAS.selfTest.description)}</p>
        <hr class="divider">
        <p class="small-copy" style="color:var(--text);"><strong>${escapeHtml(DATA.EXTRAS.bonusPyramid.title)}:</strong> ${escapeHtml(DATA.EXTRAS.bonusPyramid.description)}</p>
      </div>

      <h2 class="section-title" style="margin-top:4px;">All 48 Exercises (Tap any for Form Cues)</h2>
      <div class="stack">${phasesHtml}</div>

      <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-start-login">Login to Start Tracking</button>
    `;

    document.getElementById("btn-back").onclick = () => navigate(getActiveUser() ? "dashboard" : "landing");
    document.getElementById("btn-start-login").onclick = () => navigate("login");
  }

  function renderLogin() {
    const userNames = Object.keys(state.store.users).sort((a, b) => a.localeCompare(b));
    const existingHtml = userNames.length
      ? `
        <div class="stack-sm">
          <h2 class="section-title">Existing Profiles</h2>
          ${userNames
            .map((name) => {
              const u = state.store.users[name];
              const done = countCompletedDays(u.currentRun);
              return `
                <button type="button" class="user-row" data-pick-user="${escapeHtml(name)}">
                  <span>${escapeHtml(name)}</span>
                  <span class="badge">${done}/36 days</span>
                </button>
              `;
            })
            .join("")}
        </div>
      `
      : `<p class="muted-copy">No profiles on this device yet. Enter your name below to start.</p>`;

    $root.innerHTML = `
      <header class="top-bar">
        <button type="button" class="btn btn-ghost" id="btn-back">← Back</button>
        <span class="meta-label">Login</span>
      </header>

      <div class="stack-sm">
        <h1 class="page-title">Who's training?</h1>
        <p class="small-copy">No passwords needed. Progress saves locally in this browser (use Export JSON on Progress to back up or move devices).</p>
      </div>

      <form id="login-form" class="card">
        <label class="meta-label" for="username-input">Create or Switch Profile</label>
        <input id="username-input" class="input" type="text" placeholder="Enter your name" autocomplete="given-name" required>
        <button type="submit" class="btn btn-primary btn-block">Enter App</button>
      </form>

      ${existingHtml}
    `;

    document.getElementById("btn-back").onclick = () => navigate("landing");
    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("username-input").value.trim();
      if (!val) return;
      ensureUser(val);
      navigate("dashboard");
    });

    $root.querySelectorAll("[data-pick-user]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ensureUser(btn.getAttribute("data-pick-user"));
        navigate("dashboard");
      });
    });
  }

  function renderDashboard() {
    const user = getActiveUser();
    if (!user) return navigate("login");

    const run = user.currentRun;
    const completed = countCompletedDays(run);
    const nextDay = getNextUncompletedDay(run);
    const nextObj = getDayObj(nextDay);
    const nextProto = DATA.PROTOCOLS[nextObj.protocolId];
    const pct = Math.round((completed / 36) * 100);

    $root.innerHTML = `
      <header class="top-bar">
        <div class="top-bar-left">
          <img src="./logo.svg" alt="" class="mini-logo">
          <span class="meta-label">Get Right</span>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-sign-out">Switch User</button>
      </header>

      <div class="card">
        <div class="stack-sm">
          <p class="meta-label">Welcome back</p>
          <h1 class="page-title">${escapeHtml(user.name)}</h1>
          <p class="muted-copy">
            ${completed === 36 ? "Program complete! 36 of 36 days finished." : `Week ${nextObj.week} · Day ${nextDay} of 36 (${nextProto.name})`}
          </p>
        </div>
        <div class="progress-track" aria-label="Program progress">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="row-between small-copy">
          <span>${completed}/36 workouts completed (${pct}%)</span>
          <span>${escapeHtml(run.startDate)} → ${escapeHtml(run.endDate)}</span>
        </div>
      </div>

      <div class="stack">
        <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-continue">
          ${completed === 36 ? "Review Day 36" : `Continue Program · Day ${nextDay}`}
        </button>
        <button type="button" class="btn btn-secondary btn-lg btn-block" id="btn-progress">See My Progress</button>
        <button type="button" class="btn btn-secondary btn-block" id="btn-program">Program Description</button>
        <button type="button" class="btn btn-danger btn-block" id="btn-new-run">Start a New Program</button>
      </div>

      ${
        user.archivedRuns && user.archivedRuns.length
          ? `<p class="small-copy" style="text-align:center;">${user.archivedRuns.length} archived run${user.archivedRuns.length > 1 ? "s" : ""} saved in Progress.</p>`
          : ""
      }
    `;

    document.getElementById("btn-sign-out").onclick = () => {
      state.store.activeUser = null;
      saveStore();
      navigate("login");
    };
    document.getElementById("btn-continue").onclick = () => navigate("workout", { day: nextDay });
    document.getElementById("btn-progress").onclick = () => navigate("progress");
    document.getElementById("btn-program").onclick = () => navigate("program");
    document.getElementById("btn-new-run").onclick = () => {
      openConfirm(
        "Start a New Program?",
        `Your current run (${completed}/36 days completed) will be archived in history, and you'll start fresh at Day 1 with an 81-day Mon–Fri schedule.`,
        "Archive & Start Day 1",
        () => {
          user.archivedRuns = user.archivedRuns || [];
          user.archivedRuns.unshift({
            ...user.currentRun,
            archivedAt: new Date().toISOString()
          });
          user.currentRun = createEmptyRun();
          saveStore();
          showToast("Previous run archived. Fresh Day 1 ready!");
          navigate("dashboard");
        }
      );
    };
  }

  function renderProgress() {
    const user = getActiveUser();
    if (!user) return navigate("login");

    const run = user.currentRun;
    const completed = countCompletedDays(run);
    const nextDay = getNextUncompletedDay(run);

    const phasesHtml = DATA.PHASES.map((p) => {
      const daysInPhase = DATA.DAYS.filter((d) => d.phase === p.phase);
      const dayCards = daysInPhase
        .map((dayObj) => {
          const log = run.logs[String(dayObj.day)];
          const proto = DATA.PROTOCOLS[dayObj.protocolId];
          const isComplete = Boolean(log);
          const isNext = !isComplete && dayObj.day === nextDay;

          const scoresHtml = dayObj.exerciseIds
            .map((exId) => {
              const ex = DATA.EXERCISES[exId];
              const unitShort = ex.unit === "seconds" ? "s" : "";
              if (dayObj.protocolId === "time-attack") {
                const baseGoal = getTimeAttackGoal(run, dayObj, exId);
                const goal =
                  log && log.targetOverrides && log.targetOverrides[exId] !== undefined && log.targetOverrides[exId] !== ""
                    ? Number(log.targetOverrides[exId])
                    : baseGoal;
                const actual = log && log.scores && log.scores[exId] !== undefined && log.scores[exId] !== "" ? `${log.scores[exId]}${unitShort}` : "—";
                return `
                  <button type="button" class="link-btn" style="font-weight:400;min-height:24px;" data-ex-modal="${escapeHtml(exId)}">${escapeHtml(ex.name)}</button>
                  <span style="text-align:right;">${actual} <span class="small-copy">/ ${goal}${unitShort}</span></span>
                `;
              }
              const val = log && log.scores && log.scores[exId] !== undefined && log.scores[exId] !== "" ? `${log.scores[exId]}${unitShort}` : "—";
              return `
                <button type="button" class="link-btn" style="font-weight:400;min-height:24px;" data-ex-modal="${escapeHtml(exId)}">${escapeHtml(ex.name)}</button>
                <span style="text-align:right;">${val}</span>
              `;
            })
            .join("");

          return `
            <div class="day-card ${isComplete ? "is-complete" : ""} ${isNext ? "is-next" : ""}">
              <div class="row-between">
                <div class="row-wrap">
                  <strong>Day ${dayObj.day}</strong>
                  <span class="badge ${dayObj.protocolId === "fifty-ten" ? "badge-accent" : dayObj.protocolId === "tabata" ? "badge-warn" : ""}">${escapeHtml(proto.name)}</span>
                  <span class="small-copy">W${dayObj.week} · ${dayObj.workoutSlot}</span>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" data-open-day="${dayObj.day}">
                  ${isComplete ? "Edit" : "Open"}
                </button>
              </div>
              <div class="score-grid">${scoresHtml}</div>
              ${
                log && log.time
                  ? `<div class="small-copy" style="text-align:right;">Time: <strong>${escapeHtml(log.time)}</strong></div>`
                  : ""
              }
            </div>
          `;
        })
        .join("");

      return `
        <section class="phase-block">
          <div class="row-between">
            <h2 class="section-title">${escapeHtml(p.label)}</h2>
            <span class="small-copy">Days ${p.daysRange[0]}–${p.daysRange[1]}</span>
          </div>
          ${dayCards}
        </section>
      `;
    }).join("");

    const archivedHtml =
      user.archivedRuns && user.archivedRuns.length
        ? `
          <details class="disclosure">
            <summary><span>Archived Runs (${user.archivedRuns.length})</span><span>▾</span></summary>
            <div class="stack-sm">
              ${user.archivedRuns
                .map((ar) => {
                  const cnt = countCompletedDays(ar);
                  return `
                    <div class="row-between small-copy" style="padding:6px 0;border-bottom:1px solid var(--border);">
                      <span>${escapeHtml(ar.startDate)} → ${escapeHtml(ar.endDate)}</span>
                      <strong>${cnt}/36 days</strong>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </details>
        `
        : "";

    $root.innerHTML = `
      <header class="top-bar">
        <button type="button" class="btn btn-ghost" id="btn-back">← Home</button>
        <span class="meta-label">${escapeHtml(user.name)} · ${completed}/36</span>
      </header>

      <div class="stack-sm">
        <h1 class="page-title">My Progress</h1>
        <p class="small-copy">Run: ${escapeHtml(run.startDate)} → ${escapeHtml(run.endDate)} (81-day Mon–Fri schedule). Time Attack targets auto-calculate as <span class="code-inline">(W1 + W2) × 3</span>.</p>
      </div>

      <div class="card">
        <h2 class="section-title">Backup &amp; Restore</h2>
        <div class="grid-2">
          <button type="button" class="btn btn-secondary" id="btn-export">Export JSON</button>
          <label class="btn btn-secondary" for="import-file-input" style="cursor:pointer;">Import JSON</label>
          <input id="import-file-input" class="file-input-hidden" type="file" accept="application/json,.json">
        </div>
        <p class="small-copy">GitHub Pages stores data locally per browser/device. Export JSON regularly to keep a backup or move devices.</p>
      </div>

      ${archivedHtml}

      <div class="stack" style="gap:20px;">${phasesHtml}</div>
    `;

    document.getElementById("btn-back").onclick = () => navigate("dashboard");
    document.getElementById("btn-export").onclick = exportBackupJSON;
    document.getElementById("import-file-input").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importBackupJSON(f);
      e.target.value = "";
    });
    $root.querySelectorAll("[data-open-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigate("workout", { day: Number(btn.getAttribute("data-open-day")) });
      });
    });
  }

  function renderWorkout() {
    const user = getActiveUser();
    if (!user) return navigate("login");

    const dayObj = getDayObj(state.workoutDayNum);
    const proto = DATA.PROTOCOLS[dayObj.protocolId];
    const isTimeAttack = dayObj.protocolId === "time-attack";
    const run = user.currentRun;

    const exCardsHtml = dayObj.exerciseIds
      .map((exId, idx) => {
        const ex = DATA.EXERCISES[exId];
        const val = state.draft.scores[exId] ?? "";
        const computedGoal = isTimeAttack ? getTimeAttackGoal(run, dayObj, exId) : 0;
        const overrideVal = state.draft.targetOverrides[exId] ?? "";
        const chunks = state.draft.setChunks[exId] || [];
        const unitLabel = ex.unit === "seconds" ? "sec" : "reps";

        const timeAttackControls = isTimeAttack
          ? `
            <div class="helper-drawer">
              <div class="row-between">
                <span class="small-copy">Target: <strong>${computedGoal} ${unitLabel}</strong> <span class="muted-copy">(W1+W2)×3</span></span>
                <div class="row" style="gap:6px;">
                  <span class="small-copy">Override:</span>
                  <input type="number" inputmode="numeric" class="input input-sm" style="width:82px;" data-override="${escapeHtml(exId)}" placeholder="${computedGoal}" value="${escapeHtml(overrideVal)}" aria-label="${escapeHtml(ex.name)} target override">
                </div>
              </div>
              <div class="row" style="gap:6px;">
                <input type="number" inputmode="numeric" class="input input-sm" style="flex:1;" id="chunk-in-${escapeHtml(exId)}" placeholder="Set (${unitLabel})">
                <button type="button" class="btn btn-secondary btn-sm" data-add-chunk="${escapeHtml(exId)}">+ Add Set</button>
              </div>
              <div class="row-wrap" id="chunks-${escapeHtml(exId)}">
                ${chunks
                  .map(
                    (c, ci) =>
                      `<span class="chip">${c} <button type="button" data-del-chunk="${escapeHtml(exId)}" data-chunk-idx="${ci}" style="border:0;background:none;color:var(--text-muted);cursor:pointer;padding:0 2px;font-weight:700;" aria-label="Remove set">×</button></span>`
                  )
                  .join("")}
              </div>
            </div>
          `
          : "";

        const lrHelper =
          !isTimeAttack && ex.alternating
            ? `
              <div class="helper-drawer">
                <span class="small-copy"><strong>L/R Average Helper</strong> (auto-fills average)</span>
                <div class="grid-3">
                  <input type="number" inputmode="numeric" class="input input-sm" placeholder="L" data-lr-side="l" data-lr-ex="${escapeHtml(exId)}" value="${escapeHtml(state.draft.lrValues[exId]?.l || "")}">
                  <input type="number" inputmode="numeric" class="input input-sm" placeholder="R" data-lr-side="r" data-lr-ex="${escapeHtml(exId)}" value="${escapeHtml(state.draft.lrValues[exId]?.r || "")}">
                  <button type="button" class="btn btn-secondary btn-sm" data-lr-apply="${escapeHtml(exId)}">Avg</button>
                </div>
              </div>
            `
            : "";

        return `
          <div class="exercise-card" data-ex-idx="${idx}">
            <div class="exercise-header">
              <div class="stack-sm" style="gap:2px;">
                <button type="button" class="link-btn" data-ex-modal="${escapeHtml(exId)}">${idx + 1}. ${escapeHtml(ex.name)}</button>
                <span class="small-copy">${ex.unit === "seconds" ? "Timed hold (seconds)" : "Reps"}${ex.equipment !== "None" ? ` · ${escapeHtml(ex.equipment)}` : ""}</span>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-ex-modal="${escapeHtml(exId)}" aria-label="Form cues for ${escapeHtml(ex.name)}">Form</button>
            </div>
            ${ex.alternating ? `<span class="timer-side-pill" style="margin:0;align-self:flex-start;">Alternate sides each round</span>` : ""}
            <div class="exercise-input-row">
              <input
                type="number"
                inputmode="decimal"
                step="any"
                class="input"
                data-score-input="${escapeHtml(exId)}"
                placeholder="${isTimeAttack ? "Actual total" : dayObj.protocolId === "tabata" ? "Lowest round" : "Round 1 score"}"
                value="${escapeHtml(val)}"
                aria-label="${escapeHtml(ex.name)} score in ${unitLabel}"
              >
              <span class="meta-label" style="min-width:36px;text-align:right;">${unitLabel}</span>
            </div>
            ${lrHelper}
            ${timeAttackControls}
          </div>
        `;
      })
      .join("");

    const timeInputHtml = isTimeAttack
      ? `
        <div class="card">
          <div class="row-between">
            <label class="meta-label" for="workout-time-input">Completion Time (mm:ss)</label>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-stopwatch">Use Stopwatch Time</button>
          </div>
          <input id="workout-time-input" class="input" type="text" inputmode="text" placeholder="e.g. 15:31" value="${escapeHtml(state.draft.time)}">
          <span class="small-copy">Time Attack goal is ≤ 16:00, though longer finishes are totally normal.</span>
        </div>
      `
      : `
        <div class="card" style="padding:12px 14px;">
          <div class="row-between">
            <span class="meta-label">Protocol Duration</span>
            <strong>16:00</strong>
          </div>
          <span class="small-copy">${escapeHtml(proto.logHint)}</span>
        </div>
      `;

    $root.innerHTML = `
      <header class="top-bar">
        <button type="button" class="btn btn-ghost" id="btn-cancel-top">← Back</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-mute">${state.muted ? "🔇 Muted" : "🔊 Sound On"}</button>
      </header>

      <div class="stack-sm">
        <div class="row-wrap">
          <span class="badge ${dayObj.protocolId === "fifty-ten" ? "badge-accent" : dayObj.protocolId === "tabata" ? "badge-warn" : ""}">${escapeHtml(proto.name)}</span>
          <span class="badge">Week ${dayObj.week}</span>
          <span class="badge">Phase ${dayObj.phase}</span>
          <span class="badge">Workout ${dayObj.workoutSlot}</span>
        </div>
        <h1 class="page-title">Day ${dayObj.day} of 36</h1>
        <p class="small-copy">${escapeHtml(proto.paceCue)}${dayObj.notes ? ` · ${escapeHtml(dayObj.notes)}` : ""}</p>
      </div>

      <details class="disclosure">
        <summary><span>Warm-Up &amp; Cool-Down Reminder</span><span>▾</span></summary>
        <div class="stack-sm small-copy">
          <p><strong>1. Warm-up:</strong> Jumping jacks slowly until you sweat, then <strong>5 reps</strong> of each exercise below.</p>
          <p><strong>2. Stretch (optional):</strong> Only after warming up—never cold.</p>
          <p><strong>3. Cool-down:</strong> Walk around or do light chores after finishing.</p>
        </div>
      </details>

      <!-- Timer Card -->
      <section class="timer-card" id="timer-card" aria-label="Workout timer">
        <p class="timer-phase-label" id="timer-phase"></p>
        <h2 class="timer-exercise-name" id="timer-exercise"></h2>
        <span class="timer-side-pill" id="timer-side" hidden></span>
        <div class="timer-digits" id="timer-digits">00:00</div>
        <div class="timer-meta" id="timer-meta"></div>
        <div class="timer-controls">
          <button type="button" class="btn btn-primary" id="timer-start-btn">Start</button>
          <button type="button" class="btn btn-secondary" id="timer-skip-btn">Skip →</button>
          <button type="button" class="btn btn-secondary" id="timer-reset-btn">Reset</button>
        </div>
      </section>

      <div class="stack">${exCardsHtml}</div>

      ${timeInputHtml}

      <div class="sticky-actions">
        <button type="button" class="btn btn-secondary btn-lg" id="btn-cancel">Cancel</button>
        <button type="button" class="btn btn-primary btn-lg" id="btn-save">Save Workout</button>
      </div>
    `;

    updateTimerDOM();

    // Wire timer controls
    document.getElementById("timer-start-btn").onclick = startOrPauseTimer;
    document.getElementById("timer-reset-btn").onclick = resetTimer;
    const skipBtn = document.getElementById("timer-skip-btn");
    if (skipBtn) skipBtn.onclick = () => advanceSegment(true);

    document.getElementById("btn-mute").onclick = (e) => {
      state.muted = !state.muted;
      e.currentTarget.textContent = state.muted ? "🔇 Muted" : "🔊 Sound On";
    };

    // Wire score inputs
    $root.querySelectorAll("[data-score-input]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const exId = inp.getAttribute("data-score-input");
        state.draft.scores[exId] = inp.value;
      });
    });

    // Wire override inputs (Time Attack)
    $root.querySelectorAll("[data-override]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const exId = inp.getAttribute("data-override");
        state.draft.targetOverrides[exId] = inp.value;
      });
    });

    // Wire + Add Set chunk counter (Time Attack)
    $root.querySelectorAll("[data-add-chunk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const exId = btn.getAttribute("data-add-chunk");
        const input = document.getElementById(`chunk-in-${exId}`);
        const num = parseFloat(input.value);
        if (!Number.isFinite(num) || num <= 0) return;
        state.draft.setChunks[exId] = state.draft.setChunks[exId] || [];
        state.draft.setChunks[exId].push(num);
        const total = state.draft.setChunks[exId].reduce((a, b) => a + b, 0);
        state.draft.scores[exId] = String(Math.round(total * 100) / 100);
        input.value = "";
        renderChunkChips(exId);
        const scoreInp = $root.querySelector(`[data-score-input="${exId}"]`);
        if (scoreInp) scoreInp.value = state.draft.scores[exId];
      });
    });

    // Wire L/R average helper
    $root.querySelectorAll("[data-lr-side]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const exId = inp.getAttribute("data-lr-ex");
        const side = inp.getAttribute("data-lr-side");
        state.draft.lrValues[exId] = state.draft.lrValues[exId] || { l: "", r: "" };
        state.draft.lrValues[exId][side] = inp.value;
      });
    });

    $root.querySelectorAll("[data-lr-apply]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const exId = btn.getAttribute("data-lr-apply");
        const lr = state.draft.lrValues[exId] || {};
        const l = parseFloat(lr.l);
        const r = parseFloat(lr.r);
        if (!Number.isFinite(l) || !Number.isFinite(r)) {
          showToast("Enter both L and R values.");
          return;
        }
        const avg = Math.round(((l + r) / 2) * 100) / 100;
        state.draft.scores[exId] = String(avg);
        const scoreInp = $root.querySelector(`[data-score-input="${exId}"]`);
        if (scoreInp) scoreInp.value = state.draft.scores[exId];
        showToast(`Averaged to ${avg}`);
      });
    });

    // Time Attack stopwatch copy & input
    const timeInp = document.getElementById("workout-time-input");
    if (timeInp) {
      timeInp.addEventListener("input", () => {
        state.draft.time = timeInp.value;
      });
    }
    const copyBtn = document.getElementById("btn-copy-stopwatch");
    if (copyBtn) {
      copyBtn.onclick = () => {
        const formatted = fmtMMSS(state.timer.elapsedSec);
        state.draft.time = formatted;
        if (timeInp) timeInp.value = formatted;
        showToast(`Copied ${formatted}`);
      };
    }

    // Save & Cancel
    const goBack = () => navigate("dashboard");
    document.getElementById("btn-cancel").onclick = goBack;
    document.getElementById("btn-cancel-top").onclick = goBack;

    document.getElementById("btn-save").onclick = () => {
      stopTimerLoop();
      const cleanedScores = {};
      dayObj.exerciseIds.forEach((exId) => {
        const raw = state.draft.scores[exId];
        if (raw !== "" && raw !== undefined && Number.isFinite(Number(raw))) {
          cleanedScores[exId] = Number(raw);
        }
      });

      const record = {
        completedAt: new Date().toISOString(),
        scores: cleanedScores,
        time: isTimeAttack ? normalizeTimeInput(state.draft.time) : "16:00"
      };

      if (isTimeAttack) {
        record.targetOverrides = {};
        record.setChunks = {};
        dayObj.exerciseIds.forEach((exId) => {
          const ov = state.draft.targetOverrides[exId];
          if (ov !== "" && ov !== undefined && Number.isFinite(Number(ov))) {
            record.targetOverrides[exId] = Number(ov);
          }
          if (state.draft.setChunks[exId] && state.draft.setChunks[exId].length) {
            record.setChunks[exId] = state.draft.setChunks[exId].slice();
          }
        });
      }

      user.currentRun.logs[String(dayObj.day)] = record;
      saveStore();
      showToast(`Day ${dayObj.day} saved!`);
      navigate("dashboard");
    };

    // Delegate chip removal inside workout screen
    attachChunkDeleteHandler();
  }

  function renderChunkChips(exId) {
    const container = document.getElementById(`chunks-${exId}`);
    if (!container) return;
    const chunks = state.draft.setChunks[exId] || [];
    container.innerHTML = chunks
      .map(
        (c, ci) =>
          `<span class="chip">${c} <button type="button" data-del-chunk="${escapeHtml(exId)}" data-chunk-idx="${ci}" style="border:0;background:none;color:var(--text-muted);cursor:pointer;padding:0 2px;font-weight:700;" aria-label="Remove set">×</button></span>`
      )
      .join("");
  }

  function attachChunkDeleteHandler() {
    $root.querySelectorAll("[data-del-chunk]").forEach((btn) => {
      // handled via global click delegation below
    });
  }

  // ── Global Event Delegation (exercise modals & chunk deletion) ──
  $root.addEventListener("click", (e) => {
    const exBtn = e.target.closest("[data-ex-modal]");
    if (exBtn) {
      openExerciseModal(exBtn.getAttribute("data-ex-modal"));
      return;
    }

    const delBtn = e.target.closest("[data-del-chunk]");
    if (delBtn && state.draft) {
      const exId = delBtn.getAttribute("data-del-chunk");
      const ci = Number(delBtn.getAttribute("data-chunk-idx"));
      state.draft.setChunks[exId].splice(ci, 1);
      const total = state.draft.setChunks[exId].reduce((a, b) => a + b, 0);
      state.draft.scores[exId] = state.draft.setChunks[exId].length
        ? String(Math.round(total * 100) / 100)
        : "";
      renderChunkChips(exId);
      const scoreInp = $root.querySelector(`[data-score-input="${exId}"]`);
      if (scoreInp) scoreInp.value = state.draft.scores[exId];
    }
  });

  document.getElementById("modal-close").onclick = closeExerciseModal;
  $exModal.addEventListener("click", (e) => {
    if (e.target === $exModal) closeExerciseModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$exModal.hidden) closeExerciseModal();
      if (!$confirmModal.hidden) $confirmModal.hidden = true;
    }
  });

  // ── Service Worker Registration ──
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // ── Boot ──
  render();
})();
