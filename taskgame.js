/* ---------- OPPGAVER: SPILLKORT FOR INBOX ----------
   Poeng, nivåer, rekke, dagsmål, ukeutfordring og merker for oppgavene i
   Inbox. Alt regnes ut fra en loggtabell (kbfb_task_xp, STEP 79), så poeng
   og merker blir stående selv om du sletter gamle oppgaver.
   app.js kaller taskGame.init() når oppgavene er hentet, taskGame.render()
   hver gang lista tegnes, og taskGame.onTaskCompleted() når du krysser av. */

window.taskGame = (function () {
  const POINTS_BY_PRIORITY = { 1: 10, 2: 7, 3: 5, 4: 3 };
  const BONUS_ON_TIME = 3;
  const BONUS_OLD_TASK = 5;
  const OLD_TASK_DAYS = 14;
  const INBOX_ZERO_POINTS = 25;

  const LEVELS = [
    { min: 0, name: "Stegnybegynner" },
    { min: 50, name: "Stiletter" },
    { min: 150, name: "Turgåer" },
    { min: 300, name: "Bålsetter" },
    { min: 500, name: "Bålmester" },
    { min: 800, name: "Kartleser" },
    { min: 1200, name: "Ruteplanlegger" },
    { min: 1800, name: "Toppturleder" },
    { min: 2600, name: "Fjellvett" },
    { min: 3600, name: "Friluftssjef" }
  ];

  const DAILY_GOALS = [3, 5, 8, 10];

  // Det norske alfabetet. Hver oppgave du krysser av tenner bokstaven den
  // starter på. Ny bokstav gir litt bonus.
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ".split("");
  const BONUS_NEW_LETTER = 3;

  function letterOf(text) {
    const first = String(text || "").trim().charAt(0).toLocaleUpperCase("nb");
    return ALPHABET.includes(first) ? first : null;
  }

  const isTask = event => event.kind === "task";

  const CHALLENGES = [
    { text: "Fullfør 3 oppgaver med prioritet 1", target: 3, unit: "av 3", progress: events => events.filter(e => isTask(e) && e.priority === 1).length },
    { text: "Fullfør 10 oppgaver denne uken", target: 10, unit: "av 10", progress: events => events.filter(isTask).length },
    { text: "Rydd bort 3 oppgaver som har ligget i over 14 dager", target: 3, unit: "av 3", progress: events => events.filter(e => isTask(e) && (e.age_days || 0) >= OLD_TASK_DAYS).length },
    { text: "Kryss av noe på 4 ulike dager", target: 4, unit: "av 4 dager", progress: events => new Set(events.filter(isTask).map(e => dayKey(e.earned_at))).size }
  ];

  const ICONS = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.6 1 2.4 2 2.5C10.5 8.5 11 5.5 12 3z"/>',
    mountain: '<path d="M3 19l6-10 3.5 5.5L15 11l6 8z"/>',
    star: '<path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.2 7.2 18.9l1-5.4-4-3.8 5.4-.7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    flag: '<path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/>'
  };

  const BADGES = [
    { id: "first", name: "Første skritt", desc: "Kryss av din første oppgave", icon: "check", test: s => s.count >= 1 },
    { id: "ten", name: "Ti i sekken", desc: "10 oppgaver ferdig", icon: "check", test: s => s.count >= 10 },
    { id: "fifty", name: "Femti på kartet", desc: "50 oppgaver ferdig", icon: "mountain", test: s => s.count >= 50 },
    { id: "hundred", name: "Hundre", desc: "100 oppgaver ferdig", icon: "star", test: s => s.count >= 100 },
    { id: "day5", name: "Fem på en dag", desc: "Fem oppgaver på én dag", icon: "flag", test: s => s.maxDay >= 5 },
    { id: "day10", name: "Ti på en dag", desc: "Ti oppgaver på én dag", icon: "star", test: s => s.maxDay >= 10 },
    { id: "streak3", name: "Tre på rad", desc: "Tre arbeidsdager på rad", icon: "flame", test: s => s.longest >= 3 },
    { id: "streak5", name: "En hel arbeidsuke", desc: "Fem arbeidsdager på rad", icon: "flame", test: s => s.longest >= 5 },
    { id: "streak10", name: "To uker i strekk", desc: "Ti arbeidsdager på rad", icon: "flame", test: s => s.longest >= 10 },
    { id: "streak20", name: "Fire uker i strekk", desc: "Tjue arbeidsdager på rad", icon: "flame", test: s => s.longest >= 20 },
    { id: "p1", name: "Det viktigste først", desc: "10 oppgaver med prioritet 1", icon: "flag", test: s => s.p1Count >= 10 },
    { id: "old", name: "Grundig rydding", desc: "Fullfør en oppgave som har ligget i over 30 dager", icon: "mountain", test: s => s.oldCount >= 1 },
    { id: "early", name: "Morgenfugl", desc: "Fullfør en oppgave før klokka 08", icon: "sun", test: s => s.earlyCount >= 1 },
    { id: "zero", name: "Inbox zero", desc: "Tøm hele Inbox", icon: "star", test: s => s.inboxZero >= 1 },
    { id: "challenge", name: "Ukeutfordrer", desc: "Fullfør en ukeutfordring", icon: "flag", test: s => s.challengesDone >= 1 },
    { id: "alpha15", name: "Halve alfabetet", desc: "15 ulike bokstaver", icon: "mountain", test: s => s.letters.size >= 15 },
    { id: "alpha29", name: "Hele alfabetet", desc: "Alle 29 bokstaver, A til Å", icon: "star", test: s => s.letters.size >= ALPHABET.length }
  ];

  let events = [];
  let unavailable = false;
  let loaded = false;

  /* ---------- hjelpere ---------- */

  const pad = n => String(n).padStart(2, "0");
  const keyOf = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const dayKey = iso => keyOf(new Date(iso));
  const parseKey = key => new Date(key + "T12:00:00");
  const isWeekend = date => date.getDay() === 0 || date.getDay() === 6;

  function prevWorkday(date) {
    const d = new Date(date);
    do { d.setDate(d.getDate() - 1); } while (isWeekend(d));
    return d;
  }

  function mondayKey(date) {
    const d = new Date(date);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return keyOf(d);
  }

  function challengeFor(weekKey) {
    return CHALLENGES[Math.floor(parseKey(weekKey).getTime() / 604800000) % CHALLENGES.length];
  }

  function readSetting(name, fallback) {
    try { return localStorage.getItem(name) ?? fallback; } catch { return fallback; }
  }

  function writeSetting(name, value) {
    try { localStorage.setItem(name, value); } catch { /* ignorert */ }
  }

  const dailyGoal = () => {
    const goal = Number(readSetting("kbfb_game_goal", "5"));
    return DAILY_GOALS.includes(goal) ? goal : 5;
  };

  const soundOn = () => readSetting("kbfb_game_sound", "on") !== "off";

  function pointsForTask(task, now = new Date()) {
    let points = POINTS_BY_PRIORITY[task.priority] || POINTS_BY_PRIORITY[4];
    if (task.due_date && task.due_date >= keyOf(now)) points += BONUS_ON_TIME;
    if (ageInDays(task, now) >= OLD_TASK_DAYS) points += BONUS_OLD_TASK;
    return points;
  }

  function ageInDays(task, now = new Date()) {
    if (!task.created_at) return 0;
    return Math.max(0, Math.floor((now - new Date(task.created_at)) / 86400000));
  }

  /* ---------- utregning ---------- */

  function compute(list = events, now = new Date()) {
    const taskEvents = list.filter(isTask);
    const today = keyOf(now);

    const perDay = new Map();
    taskEvents.forEach(event => {
      const key = dayKey(event.earned_at);
      perDay.set(key, (perDay.get(key) || 0) + 1);
    });

    // Rekke: bare arbeidsdager teller. Helgen bryter ikke rekken.
    const workdays = new Set([...perDay.keys()].filter(key => !isWeekend(parseKey(key))));
    const sorted = [...workdays].sort();
    let longest = 0;
    let run = 0;
    let previous = null;
    sorted.forEach(key => {
      run = previous && keyOf(prevWorkday(parseKey(key))) === previous ? run + 1 : 1;
      longest = Math.max(longest, run);
      previous = key;
    });

    let cursor = parseKey(today);
    let atRisk = false;
    if (isWeekend(cursor)) {
      cursor = prevWorkday(cursor);
    } else if (!workdays.has(today)) {
      atRisk = true;
      cursor = prevWorkday(cursor);
    }
    let current = 0;
    while (workdays.has(keyOf(cursor))) {
      current += 1;
      cursor = prevWorkday(cursor);
    }

    const points = list.reduce((sum, event) => sum + (event.points || 0), 0);
    let levelIndex = 0;
    LEVELS.forEach((level, index) => { if (points >= level.min) levelIndex = index; });

    // Ukeutfordringer, én per uke, valgt etter ukenummer.
    const byWeek = new Map();
    taskEvents.forEach(event => {
      const week = mondayKey(new Date(event.earned_at));
      if (!byWeek.has(week)) byWeek.set(week, []);
      byWeek.get(week).push(event);
    });
    let challengesDone = 0;
    byWeek.forEach((weekEvents, week) => {
      const challenge = challengeFor(week);
      if (challenge.progress(weekEvents) >= challenge.target) challengesDone += 1;
    });

    const thisWeek = mondayKey(now);
    const challenge = challengeFor(thisWeek);
    const challengeProgress = Math.min(challenge.target, challenge.progress(byWeek.get(thisWeek) || []));

    const stats = {
      letters: new Set(taskEvents.map(e => e.letter).filter(Boolean)),
      points,
      levelIndex,
      count: taskEvents.length,
      maxDay: Math.max(0, ...perDay.values()),
      longest,
      p1Count: taskEvents.filter(e => e.priority === 1).length,
      oldCount: taskEvents.filter(e => (e.age_days || 0) >= 30).length,
      earlyCount: taskEvents.filter(e => new Date(e.earned_at).getHours() < 8).length,
      inboxZero: list.filter(e => e.kind === "inbox_zero").length,
      challengesDone,
      streak: current,
      streakAtRisk: atRisk && current > 0,
      todayCount: perDay.get(today) || 0,
      challenge,
      challengeProgress,
      challengeDone: challengeProgress >= challenge.target
    };
    stats.badges = BADGES.filter(badge => badge.test(stats)).map(badge => badge.id);
    return stats;
  }

  /* ---------- lasting ---------- */

  async function waitForEmployee() {
    for (let i = 0; i < 100; i += 1) {
      if (typeof currentEmployee !== "undefined" && currentEmployee?.name) return currentEmployee;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return null;
  }

  async function init(tasks) {
    const employee = await waitForEmployee();
    if (!employee) { unavailable = true; return; }

    const { data, error } = await supabaseClient
      .from("kbfb_task_xp")
      .select("*")
      .eq("earned_by", employee.name)
      .order("earned_at", { ascending: true });

    if (error) {
      // Tabellen finnes ikke før STEP 79 er kjørt. Kortet holdes skjult.
      console.warn("Spillkortet er ikke slått på (kjør STEP 79):", error.message);
      unavailable = true;
      return;
    }

    events = data || [];
    loaded = true;

    // Første gang: gi poeng for Inbox-oppgaver som allerede er krysset av,
    // så du ikke starter på null.
    if (!events.length) {
      const done = (tasks || []).filter(t => t.project === "Inbox" && t.completed && t.completed_at);
      if (done.length) {
        const rows = done.map(task => ({
          earned_by: employee.name,
          kind: "task",
          ref: String(task.id),
          points: POINTS_BY_PRIORITY[task.priority] || POINTS_BY_PRIORITY[4],
          priority: task.priority,
          age_days: Math.max(0, Math.floor((new Date(task.completed_at) - new Date(task.created_at || task.completed_at)) / 86400000)),
          earned_at: task.completed_at,
          letter: letterOf(task.text)
        }));
        const { data: inserted, error: backfillError } = await upsertRows(rows);
        if (backfillError) console.warn("Kunne ikke hente inn tidligere oppgaver:", backfillError.message);
        else events = (inserted || []).sort((a, b) => a.earned_at.localeCompare(b.earned_at));
      }
    }
  }

  // Lagrer rader uten å overskrive. Mangler kolonnen "letter" (SQL er ikke
  // kjørt på nytt), lagres radene uten bokstav i stedet for å miste poengene.
  async function upsertRows(rows) {
    const run = list => supabaseClient
      .from("kbfb_task_xp")
      .upsert(list, { onConflict: "earned_by,kind,ref", ignoreDuplicates: true })
      .select();

    let result = await run(rows);
    if (result.error && /letter/i.test(result.error.message || "")) {
      result = await run(rows.map(({ letter, ...rest }) => rest));
    }
    return result;
  }

  async function saveEvent(row) {
    const { data, error } = await upsertRows([row]);

    if (error) {
      console.error("Kunne ikke lagre poeng:", error);
      return null;
    }
    // Tom liste = oppgaven er allerede telt (f.eks. krysset av, åpnet og krysset av igjen).
    const saved = (data || [])[0] || null;
    if (saved) events.push(saved);
    return saved;
  }

  // Nullstiller poeng, nivå, rekke og merker for den innloggede. En markørrad
  // (kind "reset") gjør at tidligere avkryssede oppgaver ikke telles på nytt
  // neste gang siden åpnes.
  async function resetAll() {
    const employee = typeof currentEmployee !== "undefined" ? currentEmployee : null;
    if (!employee?.name) return;
    if (!confirm("Nullstille alle poeng, nivåer og merker? Dette kan ikke angres.")) return;

    const { error } = await supabaseClient.from("kbfb_task_xp").delete().eq("earned_by", employee.name);
    if (error) {
      console.error("Kunne ikke nullstille:", error);
      alert("Kunne ikke nullstille. Prøv igjen.");
      return;
    }

    events = [];
    const { data, error: markerError } = await supabaseClient
      .from("kbfb_task_xp")
      .insert([{ earned_by: employee.name, kind: "reset", ref: new Date().toISOString(), points: 0 }])
      .select();
    if (markerError) console.error("Kunne ikke lagre nullstillingen:", markerError);
    events = data || [];
    render();
  }

  /* ---------- feiring ---------- */

  const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  let audio = null;
  function chime(big) {
    if (!soundOn()) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const notes = big ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 880];
      const start = audio.currentTime + 0.01;
      notes.forEach((frequency, index) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const at = start + index * (big ? 0.11 : 0.09);
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(big ? 0.12 : 0.08, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(at);
        oscillator.stop(at + 0.3);
      });
    } catch { /* lyd er bonus, aldri en feil */ }
  }

  const CONFETTI_COLORS = ["#6E8F5C", "#B5652E", "#E0A526", "#3E6E86", "#DCE6CE", "#5B4432"];

  function confetti(x, y, amount) {
    if (reducedMotion()) return;
    for (let i = 0; i < amount; i += 1) {
      const piece = document.createElement("span");
      piece.className = "game-confetti";
      const angle = Math.random() * Math.PI * 2;
      const distance = 50 + Math.random() * (amount > 20 ? 220 : 90);
      piece.style.left = `${x}px`;
      piece.style.top = `${y}px`;
      piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      piece.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      piece.style.setProperty("--dy", `${Math.sin(angle) * distance - 40}px`);
      piece.style.setProperty("--rot", `${Math.round(Math.random() * 720 - 360)}deg`);
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 1100);
    }
  }

  function pointsPop(x, y, points) {
    const pop = document.createElement("span");
    pop.className = "game-points-pop";
    pop.textContent = `+${points}`;
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1200);
  }

  function toast(title, text) {
    let stack = document.getElementById("gameToasts");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "gameToasts";
      stack.setAttribute("role", "status");
      document.body.appendChild(stack);
    }
    const item = document.createElement("div");
    item.className = "game-toast";
    item.innerHTML = `<strong></strong><span></span>`;
    item.querySelector("strong").textContent = title;
    item.querySelector("span").textContent = text;
    stack.appendChild(item);
    setTimeout(() => item.remove(), 4800);
  }

  /* ---------- når en oppgave krysses av ---------- */

  async function onTaskCompleted(task, rect, { inboxEmpty = false } = {}) {
    if (unavailable || !loaded || !task || task.project !== "Inbox") return;
    const employee = typeof currentEmployee !== "undefined" ? currentEmployee : null;
    if (!employee?.name) return;

    const before = compute();
    const letter = letterOf(task.text);
    const newLetter = !!letter && !before.letters.has(letter);
    const points = pointsForTask(task) + (newLetter ? BONUS_NEW_LETTER : 0);

    const saved = await saveEvent({
      earned_by: employee.name,
      kind: "task",
      ref: String(task.id),
      points,
      priority: task.priority,
      age_days: ageInDays(task),
      letter
    });
    if (!saved) { render(); return; }

    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    pointsPop(x, y, points);
    confetti(x, y, 16);

    let big = false;
    let zero = null;
    if (inboxEmpty) {
      zero = await saveEvent({
        earned_by: employee.name,
        kind: "inbox_zero",
        ref: keyOf(new Date()),
        points: INBOX_ZERO_POINTS
      });
    }

    const after = compute();
    const announcements = [];

    if (zero) {
      big = true;
      announcements.push(["Inbox zero", `Alt er ferdig. Bonus: +${INBOX_ZERO_POINTS} poeng.`]);
    }
    if (after.levelIndex > before.levelIndex) {
      big = true;
      announcements.push([`Nytt nivå: ${LEVELS[after.levelIndex].name}`, `Du har nå ${after.points} poeng.`]);
    }
    if (before.todayCount < dailyGoal() && after.todayCount >= dailyGoal()) {
      announcements.push(["Dagsmålet er nådd", `${after.todayCount} oppgaver i dag.`]);
    }
    if (!before.challengeDone && after.challengeDone) {
      big = true;
      announcements.push(["Ukeutfordring klar", after.challenge.text]);
    }
    if (newLetter && after.letters.has(letter) && after.letters.size < ALPHABET.length) {
      announcements.push([`Ny bokstav: ${letter}`, `${after.letters.size} av ${ALPHABET.length} bokstaver i alfabetet.`]);
    }
    after.badges.filter(id => !before.badges.includes(id)).forEach(id => {
      const badge = BADGES.find(b => b.id === id);
      announcements.push([`Nytt merke: ${badge.name}`, badge.desc]);
    });
    if (after.streak > before.streak && [3, 5, 10, 20].includes(after.streak)) {
      announcements.push([`${after.streak} dager på rad`, "Rekken lever."]);
    }

    announcements.forEach(([title, text], index) => setTimeout(() => toast(title, text), index * 350));
    if (big) confetti(window.innerWidth / 2, window.innerHeight / 3, 44);
    chime(big);
    render();
  }

  /* ---------- kortet ---------- */

  function icon(name) {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.check}</svg>`;
  }

  function render() {
    const strip = document.getElementById("taskGameCard");
    const more = document.getElementById("taskGameMore");
    if (!strip) return;

    const showing = !unavailable && loaded && typeof taskSelectedProject !== "undefined" && taskSelectedProject === "Inbox";
    strip.hidden = !showing;
    if (more) more.hidden = !showing;
    if (!showing) return;

    const stats = compute();
    const level = LEVELS[stats.levelIndex];
    const next = LEVELS[stats.levelIndex + 1];
    const levelPercent = next ? Math.round(((stats.points - level.min) / (next.min - level.min)) * 100) : 100;
    const goal = dailyGoal();
    const ringFraction = Math.min(1, stats.todayCount / goal);
    const circumference = 2 * Math.PI * 34;
    const challengePercent = Math.round((stats.challengeProgress / stats.challenge.target) * 100);

    const streakText = stats.streak
      ? `${stats.streak} ${stats.streak === 1 ? "dag" : "dager"} på rad`
      : "Ingen rekke";
    const streakHint = stats.streakAtRisk
      ? "Kryss av noe i dag for å holde rekken"
      : stats.streak ? "Rekken lever" : "Kryss av noe i dag for å starte";

    // Smal linje over oppgavene: dagsmål, nivå og rekke.
    strip.innerHTML = `
      <div class="game-ring" role="img" aria-label="${stats.todayCount} av ${goal} oppgaver i dag">
        <svg viewBox="0 0 80 80" width="52" height="52">
          <circle cx="40" cy="40" r="34" fill="none" stroke="var(--line, #e3dcc8)" stroke-width="9"/>
          <circle cx="40" cy="40" r="34" fill="none" stroke="${ringFraction >= 1 ? "var(--clay, #B5652E)" : "var(--green, #6E8F5C)"}" stroke-width="9" stroke-linecap="round"
            stroke-dasharray="${(circumference * ringFraction).toFixed(1)} ${circumference.toFixed(1)}" transform="rotate(-90 40 40)"${ringFraction ? "" : ' opacity="0"'}/>
        </svg>
        <span class="game-ring-number">${stats.todayCount}<small>/${goal}</small></span>
      </div>
      <div class="game-strip-level">
        <div class="game-strip-title"><strong>${level.name}</strong><span class="muted">${next ? `${stats.points} av ${next.min} poeng` : `${stats.points} poeng`}</span></div>
        <div class="game-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${levelPercent}"><span style="width:${levelPercent}%"></span></div>
      </div>
      <div class="game-strip-streak${stats.streak ? " game-streak-on" : ""}" title="${streakHint}">
        ${icon("flame")}
        <strong>${streakText}</strong>
      </div>
    `;

    if (!more) return;

    // Nederst på siden: ukeutfordring, merker og innstillinger.
    const earned = BADGES.filter(badge => stats.badges.includes(badge.id));
    const locked = BADGES.filter(badge => !stats.badges.includes(badge.id));

    more.innerHTML = `
      <div class="game-challenge${stats.challengeDone ? " game-challenge-done" : ""}">
        <div>
          <p class="eyebrow">Ukas utfordring</p>
          <strong>${stats.challenge.text}</strong>
        </div>
        <div class="game-challenge-progress">
          <div class="game-bar"><span style="width:${challengePercent}%"></span></div>
          <span class="muted">${stats.challengeDone ? "Klar" : `${stats.challengeProgress} ${stats.challenge.unit}`}</span>
        </div>
      </div>

      <div>
        <p class="eyebrow">Alfabetet (${stats.letters.size} av ${ALPHABET.length})</p>
        <div class="game-alphabet" aria-label="Bokstaver du har tatt">
          ${ALPHABET.map(l => `<span class="game-letter${stats.letters.has(l) ? " game-letter-on" : ""}">${l}</span>`).join("")}
        </div>
        <p class="muted game-alphabet-hint">Kryss av en oppgave som starter på hver bokstav, A til Å. Ny bokstav gir ${BONUS_NEW_LETTER} bonuspoeng.</p>
      </div>

      <div>
        <p class="eyebrow">Merker (${earned.length} av ${BADGES.length})</p>
        <div class="game-badge-grid">
          ${[...earned, ...locked].map(badge => {
            const isEarned = stats.badges.includes(badge.id);
            return `<div class="game-badge${isEarned ? " game-badge-earned" : ""}" title="${badge.desc}">
              ${icon(badge.icon)}
              <span>${badge.name}</span>
            </div>`;
          }).join("")}
        </div>
      </div>

      <div class="game-footer">
        <button type="button" class="game-link" id="gameGoalBtn">Dagsmål: ${goal} oppgaver (bytt)</button>
        <button type="button" class="game-link" id="gameSoundBtn">Lyd: ${soundOn() ? "på" : "av"}</button>
        <button type="button" class="game-link" id="gameResetBtn">Nullstill poeng og merker</button>
        <span class="muted">Poeng: P1 ${POINTS_BY_PRIORITY[1]}, P2 ${POINTS_BY_PRIORITY[2]}, P3 ${POINTS_BY_PRIORITY[3]}, uten prioritet ${POINTS_BY_PRIORITY[4]}. Bonus for å nå fristen og for gamle oppgaver.</span>
      </div>
    `;

    more.querySelector("#gameGoalBtn").addEventListener("click", () => {
      const nextGoal = DAILY_GOALS[(DAILY_GOALS.indexOf(goal) + 1) % DAILY_GOALS.length];
      writeSetting("kbfb_game_goal", String(nextGoal));
      render();
    });

    more.querySelector("#gameResetBtn").addEventListener("click", resetAll);

    more.querySelector("#gameSoundBtn").addEventListener("click", () => {
      writeSetting("kbfb_game_sound", soundOn() ? "off" : "on");
      if (soundOn()) chime(false);
      render();
    });
  }

  return { init, render, onTaskCompleted, compute, pointsForTask, _setEvents: list => { events = list; loaded = true; unavailable = false; } };
})();
