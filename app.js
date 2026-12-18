/* ===== KBFB PERSONAL - REN APP.JS ===== */

// Sesongbasert fargetema, kjørt aller først (og bare her - style.css'
// [data-season] regler gjør resten): samme mørkegrønne hele året ble
// litt kjedelig, så høst/vinter/vår/sommer bytter ut kjernefargene og
// sidebar/hero-gradientene automatisk ut fra dagens måned.
function applySeasonTheme() {
  const month = new Date().getMonth();
  let season = "sommer";
  if (month >= 8 && month <= 10) season = "host";
  else if (month === 11 || month <= 1) season = "vinter";
  else if (month >= 2 && month <= 4) season = "var";
  document.documentElement.dataset.season = season;
}
applySeasonTheme();

/* ---------- JULETEMA (12. desember - 3. januar, borte fra 4. januar) ----------
   Snø, julelys, røde farger og en julehilsen på Hjem. Skrur seg av og på
   av seg selv hvert år. "?jul=1" i adressen viser temaet utenom sesongen. */
function isChristmasSeason(date = new Date()) {
  return (date.getMonth() === 11 && date.getDate() >= 12) || (date.getMonth() === 0 && date.getDate() < 4);
}

const JUL_SNOW_KEY = "kbfb_jul_sno";

function julSnowEnabled() {
  return localStorage.getItem(JUL_SNOW_KEY) !== "av";
}

function renderChristmasSnow() {
  document.querySelector(".jul-snow")?.remove();
  document.querySelectorAll(".jul-snow-toggle").forEach(button => {
    button.textContent = julSnowEnabled() ? "❄️ Skru av snøen" : "❄️ Skru på snøen";
  });
  if (!julSnowEnabled()) return;

  const layer = document.createElement("div");
  layer.className = "jul-snow";
  layer.setAttribute("aria-hidden", "true");
  const shapes = ["❄", "❅", "❆", "•", "❄", "❅", "•", "❤️", "✨"];
  const count = window.innerWidth < 700 ? 18 : 34;

  for (let i = 0; i < count; i++) {
    const flake = document.createElement("span");
    const duration = 9 + Math.random() * 12;
    flake.textContent = shapes[Math.floor(Math.random() * shapes.length)];
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${10 + Math.random() * 14}px`;
    flake.style.animationDuration = `${duration}s`;
    flake.style.animationDelay = `-${Math.random() * duration}s`;
    layer.appendChild(flake);
  }
  document.body.appendChild(layer);
}

// Emojidryss fra toppen - brukes på julehilsenen.
function julEmojiShower() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const emojis = ["❤️", "🎄", "✨", "🎅", "🤶", "🎁", "🍪", "⭐", "🫶", "🥰", "⛄", "🕯️"];

  for (let i = 0; i < 60; i++) {
    const piece = document.createElement("span");
    piece.className = "jul-burst";
    piece.setAttribute("aria-hidden", "true");
    piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.fontSize = `${18 + Math.random() * 22}px`;
    piece.style.animationDelay = `${Math.random() * 0.9}s`;
    piece.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 5000);
  }
}

function renderChristmasCard() {
  const hero = document.getElementById("dashboardGreeting")?.closest(".forest-hero");
  if (!hero || !document.documentElement.dataset.jul) return;
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;
  if (typeof isGuest === "function" && isGuest()) return;

  document.getElementById("julCard")?.remove();
  const firstName = String(currentEmployee.name || "").trim().split(/\s+/)[0];

  const card = document.createElement("section");
  card.id = "julCard";
  card.className = "card jul-card";
  card.innerHTML = `
    <p class="jul-card-emojis" aria-hidden="true">🎄 ✨ ❤️ 🎅 ❤️ ✨ 🎄</p>
    <h2>Kjære ${escapeHtml(firstName)} 🥰</h2>
    <p>Tusen, tusen takk for at akkurat du er her. 🫶</p>
    <p>Hver eneste dag gir du ungene trygghet, latter, tørre votter og store opplevelser ute. 🌲🧤🔥 Det er ikke en selvfølge, og jeg ser det. 👀✨</p>
    <p><strong>Jeg er så utrolig takknemlig for deg og for hele gjengen. ❤️</strong> Vi er en flokk, og det er dere som gjør den god. 🥹</p>
    <p>God jul! Nyt pepperkakene, senk skuldrene og pass godt på deg selv. 🍪☕🕯️</p>
    <p class="jul-card-sign">Stor klem fra Benjamin 🤗🎁</p>
    <div class="jul-card-buttons">
      <button type="button" class="primary-btn jul-love">Strø meg med kjærlighet 💝</button>
      <button type="button" class="secondary-btn jul-snow-toggle"></button>
    </div>`;
  hero.after(card);

  card.querySelector(".jul-love").addEventListener("click", julEmojiShower);
  card.querySelector(".jul-snow-toggle").addEventListener("click", () => {
    localStorage.setItem(JUL_SNOW_KEY, julSnowEnabled() ? "av" : "på");
    renderChristmasSnow();
  });
  renderChristmasSnow();

  // Ett dryss av seg selv første gang man er innom hver dag.
  const today = new Date().toDateString();
  if (localStorage.getItem("kbfb_jul_dryss") !== today) {
    localStorage.setItem("kbfb_jul_dryss", today);
    julEmojiShower();
  }
}

function applyChristmasTheme() {
  if (!isChristmasSeason() && !/[?&]jul=1/.test(window.location.search)) return;
  document.documentElement.dataset.jul = "1";

  const lights = document.createElement("div");
  lights.className = "jul-lights";
  lights.setAttribute("aria-hidden", "true");
  document.body.appendChild(lights);

  const brandIcon = document.querySelector(".brand-icon");
  if (brandIcon) brandIcon.textContent = "🎄";
  renderChristmasSnow();
}
applyChristmasTheme();

// Møtepunkt-mappene i Oppgaver er huskelapper for neste møte, ikke oppgaver
// som skal prioriteres seg imellom - derfor skjules prioritetsvalg/gruppering
// der. Ligger øverst fordi Årshjul også bruker lista ("Ta opp på møte").
const TASK_MEETING_PROJECTS = ["Ledermøte", "Styremøte", "Foreldremøte", "Personalmøte", "SU-møte"];

// Faste beskjeder (Kjøkkenboka) - øverst så visningen aldri treffer den før den er satt.
let recurringNotesCache = [];
let recurringOverridesCache = [];
let sickShiftsCache = { weekKey: null, rows: [], loadedAt: 0 };
let sickShiftsLoadingKey = null;

// Avdelingsleder, Pedagogisk leder og Pedleder er samme nivå her (en
// avdelingsleder er også pedagogisk leder). Brukes der rollen gir innsyn i
// avdelingens fravær, godkjenning av avspasering og redigering av vaktplan.
function isDepartmentLeadRole(role) {
  return /avdelingsleder|pedagog|pedleder/i.test(role || "");
}
const DEPARTMENT_LEAD_ROLE_FILTER = "role.ilike.%avdelingsleder%,role.ilike.%pedagog%,role.ilike.%pedleder%";

/* ---------- RØDE DAGER (norske helligdager) ----------
   Beregnes automatisk for hvert år: faste datoer + dager regnet ut fra
   første påskedag (påske, Kristi himmelfart, pinse). */

function easterSundayFor(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day, 12);
}

const holidayCacheByYear = {};
const holidayMergedCache = {};

// Valgene du har gjort under Admin > Stengte dager: { "2026-12-27": { closed: true, name: "Romjul" } }
let closureOverrides = {};

function baseHolidaysFor(year) {
  if (holidayCacheByYear[year]) return holidayCacheByYear[year];

  const easter = easterSundayFor(year);
  const offset = days => {
    const date = new Date(easter);
    date.setDate(date.getDate() + days);
    return toDateKey(date);
  };
  const fixed = (month, day) => toDateKey(new Date(year, month - 1, day, 12));

  const map = {
    [fixed(1, 1)]: "Nyttårsdag",
    [offset(-3)]: "Skjærtorsdag",
    [offset(-2)]: "Langfredag",
    [offset(0)]: "1. påskedag",
    [offset(1)]: "2. påskedag",
    [fixed(5, 1)]: "Arbeidernes dag",
    [fixed(5, 17)]: "Grunnlovsdagen",
    [offset(39)]: "Kristi himmelfartsdag",
    [offset(49)]: "1. pinsedag",
    [offset(50)]: "2. pinsedag",
    [fixed(12, 25)]: "1. juledag",
    [fixed(12, 26)]: "2. juledag"
  };

  holidayCacheByYear[year] = map;
  return map;
}

// Dager som KAN være stengte (ikke røde). Standard: julaften, nyttårsaften og
// onsdag i påsken er stengt, romjul er åpent. Du kan endre det i Admin.
function closureCandidatesFor(year) {
  const easter = easterSundayFor(year);
  const wednesday = new Date(easter);
  wednesday.setDate(wednesday.getDate() - 4);
  const fixed = (month, day) => toDateKey(new Date(year, month - 1, day, 12));

  const list = [
    { date: toDateKey(wednesday), name: "Onsdag i påsken", easter: true, closed: true },
    { date: fixed(12, 24), name: "Julaften", closed: true },
    { date: fixed(12, 27), name: "Romjul", closed: false },
    { date: fixed(12, 28), name: "Romjul", closed: false },
    { date: fixed(12, 29), name: "Romjul", closed: false },
    { date: fixed(12, 30), name: "Romjul", closed: false },
    { date: fixed(12, 31), name: "Nyttårsaften", closed: true }
  ];

  return list;
}

// Alle dager du kan velge for stengt/åpent i et år: faste forslag + egne tillegg.
function closureEntriesFor(year) {
  const entries = closureCandidatesFor(year).map(entry => {
    const override = closureOverrides[entry.date];
    return override ? { ...entry, closed: !!override.closed } : entry;
  });

  const known = new Set(entries.map(entry => entry.date));
  Object.entries(closureOverrides).forEach(([date, override]) => {
    if (date.startsWith(`${year}-`) && !known.has(date) && override.closed) {
      entries.push({ date, name: override.name || "Stengt", closed: true, custom: true });
    }
  });

  return entries.sort((x, y) => x.date.localeCompare(y.date));
}

function norwegianHolidaysFor(year) {
  if (holidayMergedCache[year]) return holidayMergedCache[year];

  const map = { ...baseHolidaysFor(year) };
  closureEntriesFor(year).forEach(entry => {
    if (entry.closed) map[entry.date] = `${entry.name} (stengt)`;
  });

  holidayMergedCache[year] = map;
  return map;
}

function resetHolidayCache() {
  Object.keys(holidayMergedCache).forEach(year => delete holidayMergedCache[year]);
}

async function loadClosureOverrides() {
  if (typeof supabaseClient === "undefined") return;

  const { data, error } = await supabaseClient
    .from("kbfb_closure_days")
    .select("date, closed, name");

  if (error) {
    console.warn("Kunne ikke hente stengte dager (bruker standard):", error.message);
    return;
  }

  closureOverrides = {};
  (data || []).forEach(row => {
    closureOverrides[row.date] = { closed: row.closed, name: row.name || "" };
  });
  resetHolidayCache();
}

/* ---------- BAKVAKT ----------
   Brukes i jul, påske og rundt fellesferien: en ansatt kan ha avspasering
   eller ferie, men være bakvakt (på sms-beredskap) den dagen. Lagres per
   ansatt og dato, vises som "Bakvakt" i vaktplanen, i oversikten for én
   ansatt og i "Hvem jobber". */

let standbyCache = {}; // "Navn|YYYY-MM-DD" -> rad

// Bakvakt og påmeldte barn vises uke 26, 27, 31, 32 og 52, dagene før julaften
// (fra mandagen i julaftens uke), i romjula (27.-31.12) og i påskeuka.
// Endre ukene her hvis det endrer seg.
const STANDBY_WEEKS = [26, 27, 31, 32, 52];

function isStandbyPeriod(dateKey) {
  const date = new Date(dateKey + "T12:00:00");
  if (STANDBY_WEEKS.includes(getWeekNumber(date))) return true;

  if (date.getMonth() === 11 && date.getDate() >= 27) return true;

  // Dagene før julaften: fra mandagen i uka julaften faller i, til og med 23.12.
  const year = date.getFullYear();
  const mondayOfChristmasWeek = toDateKey(getMonday(new Date(year, 11, 24, 12)));
  if (dateKey >= mondayOfChristmasWeek && dateKey <= `${year}-12-23`) return true;

  const easter = easterSundayFor(date.getFullYear());
  const diffDays = Math.round((date - easter) / (24 * 60 * 60 * 1000));
  return diffDays >= -6 && diffDays <= -2;
}

function canEditStandby() {
  return typeof currentEmployee !== "undefined" &&
    !!(currentEmployee?.is_admin || isDepartmentLeadRole(currentEmployee?.role));
}

async function loadStandbyForWeek() {
  const from = toDateKey(viewedWeekStart);
  const to = toDateKey(addDays(viewedWeekStart, 4));

  const { data, error } = await supabaseClient
    .from("kbfb_standby")
    .select("id, employee, date")
    .gte("date", from)
    .lte("date", to);

  if (error) {
    standbyCache = {};
    return;
  }

  standbyCache = {};
  (data || []).forEach(row => { standbyCache[`${row.employee}|${row.date}`] = row; });
}

async function toggleStandby(name, dateKey) {
  const key = `${name}|${dateKey}`;
  const existing = standbyCache[key];

  if (existing) {
    const { error } = await supabaseClient.from("kbfb_standby").delete().eq("id", existing.id);
    if (error) {
      console.error("Kunne ikke fjerne bakvakt:", error);
      alert("Kunne ikke fjerne bakvakten.");
      return;
    }
    delete standbyCache[key];
  } else {
    // Bare én bakvakt per dag: en eventuell annen fjernes først.
    for (const [otherKey, other] of Object.entries(standbyCache)) {
      if (other.date === dateKey) {
        await supabaseClient.from("kbfb_standby").delete().eq("id", other.id);
        delete standbyCache[otherKey];
      }
    }

    const { data, error } = await supabaseClient
      .from("kbfb_standby")
      .insert([{ employee: name, date: dateKey }])
      .select()
      .single();

    if (error) {
      console.error("Kunne ikke lagre bakvakt:", error);
      alert("Kunne ikke lagre bakvakten. Har du kjørt siste SQL-steg (STEP 73) i Supabase?");
      return;
    }
    standbyCache[key] = data;

    sendPushNotification(
      [name],
      "Du er bakvakt",
      `Du er satt opp som bakvakt ${formatNorwegianDate(dateKey)}.`,
      "vakter.html"
    );
  }

  applyStandbyToWeek();
}

// Tegner "Bakvakt"-merket i vaktplanen og (for admin/avdelingsleder) en liten
// knapp for å sette eller fjerne bakvakt. Trygg å kjøre flere ganger.
function applyStandbyToWeek() {
  const canEdit = canEditStandby();
  const supportRows = ["Vikar", "Foreldreinnsats", "Ekstra"];

  // Én bakvakt per dag: når noen er valgt, skjules knappen hos de andre.
  const takenDates = new Set(Object.values(standbyCache).map(row => row.date));

  document.querySelectorAll(".department-table tbody tr").forEach(row => {
    const name = row.dataset.employee;

    row.querySelectorAll(".shift-cell").forEach((cell, dayIndex) => {
      cell.querySelectorAll(".standby-chip, .standby-toggle").forEach(el => el.remove());

      if (!name || supportRows.includes(name)) return;
      if (!employeesCache.some(employee => employee.name === name)) return;

      const dateKey = toDateKey(addDays(viewedWeekStart, dayIndex));
      const isStandby = !!standbyCache[`${name}|${dateKey}`];

      if (!isStandby && (!canEdit || takenDates.has(dateKey) || !isStandbyPeriod(dateKey))) return;

      if (!canEdit) {
        const chip = document.createElement("span");
        chip.className = "standby-chip";
        chip.textContent = "Bakvakt";
        cell.appendChild(chip);
        return;
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className = isStandby ? "standby-chip" : "standby-toggle";
      button.textContent = "Bakvakt";
      button.title = isStandby ? "Bakvakt denne dagen - trykk for å fjerne" : "Sett som bakvakt denne dagen";
      button.addEventListener("click", async () => {
        button.disabled = true;
        await toggleStandby(name, dateKey);
      });
      cell.appendChild(button);
    });
  });
}

/* ---------- PÅMELDTE BARN (jul, påske, sommer) ----------
   Bare antall, ikke navn: Sommerfuglen (SF) og Regnbuen (RB) per dag, i de
   samme periodene som bakvakt. Bare admin fyller inn, alle ser. */

let childCountCache = {}; // "YYYY-MM-DD" -> { small, large }

/* ---------- ÅPNINGSTID (redusert i jul, påske og sommer) ----------
   Vanlig åpningstid er 07:30-17:00. Dager med annen åpningstid fylles inn
   av admin i samme rad som påmeldte barn, og vises i dagoverskriften. */
const OPENING_STANDARD = { from: "07:30", to: "17:00" };
let openingCache = {}; // "YYYY-MM-DD" -> { from, to }

async function loadOpeningHoursForWeek() {
  const { data, error } = await supabaseClient
    .from("kbfb_opening_hours")
    .select("date, open_from, open_to")
    .gte("date", toDateKey(viewedWeekStart))
    .lte("date", toDateKey(addDays(viewedWeekStart, 4)));

  openingCache = {};
  if (error) return;
  (data || []).forEach(row => {
    openingCache[row.date] = { from: String(row.open_from || "").slice(0, 5), to: String(row.open_to || "").slice(0, 5) };
  });
}

function openingText(hours) {
  return `${hours.from.replace(":", ".")}–${hours.to.replace(":", ".")}`;
}

// Avviker fra vanlig åpningstid (åpner senere eller stenger tidligere)?
function isReducedOpening(hours) {
  return hours.from > OPENING_STANDARD.from || hours.to < OPENING_STANDARD.to;
}

async function loadChildCountsForWeek() {
  const { data, error } = await supabaseClient
    .from("kbfb_child_counts")
    .select("date, small, large")
    .gte("date", toDateKey(viewedWeekStart))
    .lte("date", toDateKey(addDays(viewedWeekStart, 4)));

  childCountCache = {};
  if (error) return;
  (data || []).forEach(row => { childCountCache[row.date] = { small: row.small, large: row.large }; });
}

// Barnetallene med liten skrift rett under datoen i hver dagoverskrift.
function applyChildCountsToHeads() {
  document.querySelectorAll(".day-head").forEach(head => {
    head.querySelectorAll(".day-child-chip, .day-open-chip").forEach(chip => chip.remove());

    const key = toDateKey(addDays(viewedWeekStart, Number(head.dataset.day)));
    if (holidayName(key)) return;

    // Alltid rett under datoen, over eventuelle hendelser. Åpningstid øverst,
    // så barnetall under (settes inn i omvendt rekkefølge).
    const dateSpan = head.querySelector(":scope > span");
    const place = chip => (dateSpan ? dateSpan.insertAdjacentElement("afterend", chip) : head.appendChild(chip));

    const count = childCountCache[key];
    if (count && isStandbyPeriod(key)) {
      const chip = document.createElement("div");
      chip.className = "day-child-chip";
      chip.textContent = `Barn: 🦋 ${count.small || 0} · 🌈 ${count.large || 0}`;
      place(chip);
    }

    const hours = openingCache[key];
    if (hours && hours.from && hours.to) {
      const chip = document.createElement("div");
      chip.className = `day-open-chip${isReducedOpening(hours) ? " reduced" : ""}`;
      chip.textContent = `Åpent ${openingText(hours)}`;
      chip.title = isReducedOpening(hours) ? "Redusert åpningstid" : "Åpningstid";
      place(chip);
    }
  });
}

function renderChildCounts() {
  applyChildCountsToHeads();

  let bar = document.getElementById("childCountBar");
  const anchor = document.getElementById("responsibilityBanner");

  if (!bar && anchor) {
    bar = document.createElement("div");
    bar.id = "childCountBar";
    bar.className = "child-count-bar";
    anchor.insertAdjacentElement("afterend", bar);
  }
  if (!bar) return;

  const dayNames = ["Man", "Tir", "Ons", "Tor", "Fre"];
  const days = [0, 1, 2, 3, 4]
    .map(index => {
      const date = addDays(viewedWeekStart, index);
      return { date, key: toDateKey(date), label: dayNames[index] };
    })
    .filter(day => isStandbyPeriod(day.key) && !holidayName(day.key));

  if (!days.length) {
    bar.style.display = "none";
    return;
  }

  // Bare admin legger inn barnetallene.
  const canEdit = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;
  const field = (day, name, label) => {
    const value = childCountCache[day.key]?.[name];
    return `<label>${label} <input type="number" min="0" max="99" inputmode="numeric" data-cc-date="${day.key}" data-cc-field="${name}" value="${value ?? ""}"></label>`;
  };
  const openField = (day, name) => `<input type="time" data-oh-date="${day.key}" data-oh-field="${name}" value="${openingCache[day.key]?.[name === "open_from" ? "from" : "to"] || ""}">`;

  bar.style.display = "";
  bar.innerHTML = `
    <div class="child-count-title">Påmeldte barn og åpningstid denne uka</div>
    ${canEdit ? `
      <div class="child-count-all">
        Samme åpningstid alle dagene:
        <input type="time" id="ohAllFrom" aria-label="Åpner">–<input type="time" id="ohAllTo" aria-label="Stenger">
        <button type="button" class="secondary-btn" id="ohAllApply">Bruk på alle dagene</button>
      </div>` : ""}
    <div class="child-count-days">
      ${days.map(day => {
        const count = childCountCache[day.key];
        const total = count ? (count.small || 0) + (count.large || 0) : null;
        return `
          <div class="child-count-day">
            <strong>${day.label} ${escapeHtml(formatShortDate(day.date))}</strong>
            ${canEdit
              ? `${field(day, "small", "🦋 SF")}${field(day, "large", "🌈 RB")}`
              : count
                ? `<span>🦋 ${count.small || 0} · 🌈 ${count.large || 0}</span>`
                : `<span class="muted">ikke registrert</span>`}
            <span class="child-count-total" data-cc-total="${day.key}">${total === null ? "" : `= ${total}`}</span>
            ${canEdit
              ? `<span class="child-count-open">Åpent ${openField(day, "open_from")}–${openField(day, "open_to")}</span>`
              : openingCache[day.key]
                ? `<span class="child-count-open${isReducedOpening(openingCache[day.key]) ? " reduced" : ""}">Åpent ${openingText(openingCache[day.key])}</span>`
                : ""}
          </div>
        `;
      }).join("")}
    </div>
  `;

  // Samme åpningstid på alle dagene i uka (f.eks. sommeruke eller påske).
  bar.querySelector("#ohAllApply")?.addEventListener("click", async () => {
    const from = bar.querySelector("#ohAllFrom").value;
    const to = bar.querySelector("#ohAllTo").value;
    if (!from || !to) {
      alert("Fyll inn både når dere åpner og når dere stenger.");
      return;
    }

    const rows = days.map(day => ({ date: day.key, open_from: from, open_to: to }));
    const { error } = await supabaseClient.from("kbfb_opening_hours").upsert(rows, { onConflict: "date" });

    if (error) {
      console.error("Kunne ikke lagre åpningstid:", error);
      alert("Kunne ikke lagre. Har du kjørt siste SQL-steg (STEP 77) i Supabase?");
      return;
    }

    rows.forEach(row => { openingCache[row.date] = { from, to }; });
    applyChildCountsToHeads();
    renderChildCounts();
  });

  // Åpningstid: lagres når begge klokkeslett er fylt inn (tomme felt fjerner den).
  bar.querySelectorAll("input[data-oh-date]").forEach(input => {
    input.addEventListener("change", async () => {
      const date = input.dataset.ohDate;
      const from = bar.querySelector(`input[data-oh-date="${date}"][data-oh-field="open_from"]`).value;
      const to = bar.querySelector(`input[data-oh-date="${date}"][data-oh-field="open_to"]`).value;

      if (!from && !to) {
        const { error } = await supabaseClient.from("kbfb_opening_hours").delete().eq("date", date);
        if (error) console.error("Kunne ikke fjerne åpningstid:", error);
        delete openingCache[date];
        applyChildCountsToHeads();
        return;
      }
      if (!from || !to) return; // vent til begge er fylt inn

      const { error } = await supabaseClient
        .from("kbfb_opening_hours")
        .upsert({ date, open_from: from, open_to: to }, { onConflict: "date" });

      if (error) {
        console.error("Kunne ikke lagre åpningstid:", error);
        alert("Kunne ikke lagre. Har du kjørt siste SQL-steg (STEP 77) i Supabase?");
        return;
      }

      openingCache[date] = { from, to };
      applyChildCountsToHeads();
    });
  });

  bar.querySelectorAll("input[data-cc-date]").forEach(input => {
    input.addEventListener("change", async () => {
      const date = input.dataset.ccDate;
      const read = name => {
        const raw = bar.querySelector(`input[data-cc-date="${date}"][data-cc-field="${name}"]`).value;
        return raw === "" ? 0 : Math.max(0, parseInt(raw, 10) || 0);
      };
      const small = read("small");
      const large = read("large");

      const { error } = await supabaseClient
        .from("kbfb_child_counts")
        .upsert({ date, small, large, updated_at: new Date().toISOString() }, { onConflict: "date" });

      if (error) {
        console.error("Kunne ikke lagre barnetall:", error);
        alert("Kunne ikke lagre. Har du kjørt siste SQL-steg (STEP 74) i Supabase?");
        return;
      }

      childCountCache[date] = { small, large };
      applyChildCountsToHeads();
      const total = bar.querySelector(`[data-cc-total="${date}"]`);
      if (total) total.textContent = `= ${small + large}`;
    });
  });
}

// Navnet på den røde dagen (eller null) for en dato som "YYYY-MM-DD".
function holidayName(dateKey) {
  if (!dateKey) return null;
  return norwegianHolidaysFor(Number(dateKey.slice(0, 4)))[dateKey] || null;
}

// Stengte hverdager som ikke er røde. Ansatte bruker ferie, avspasering eller
// permisjon uten lønn.
function closureDaysFor(year) {
  return closureEntriesFor(year)
    .filter(entry => entry.closed && ![0, 6].includes(new Date(entry.date + "T12:00:00").getDay()));
}

/* ---------- HJELPEFUNKSJONER ---------- */

// Anything an employee typed (notes, item names, reasons, etc.) must go
// through this before landing in innerHTML - otherwise someone could type
// HTML/script into a text field and have it run in a colleague's browser.
function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toMonthKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function addWeeks(date, weeks) {
  return addDays(date, weeks * 7);
}

function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function formatShortDate(date) {
  return date.toLocaleDateString("no-NO", {
    day: "2-digit",
    month: "2-digit"
  });
}

function formatNorwegianDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString + "T12:00:00").toLocaleDateString("no-NO", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
}

function formatKitchenDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString + "T12:00:00").toLocaleDateString("no-NO", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

function formatDateRange(startDate, endDate) {
  if (!startDate || !endDate) return "";
  if (startDate === endDate) return formatNorwegianDate(startDate);
  return `${formatNorwegianDate(startDate)} – ${formatNorwegianDate(endDate)}`;
}

function shortDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString + "T12:00:00").toLocaleDateString("no-NO", {
    day: "2-digit",
    month: "2-digit"
  });
}

/* ---------- DATOER / ÅRSHJUL ---------- */

let notesCache = [];

// Declared this early (not down by the rest of the vikarer.html code) to
// avoid the same category of temporal-dead-zone bug notesCache had - a
// synchronous top-level call reaching this before the script got to the
// vikarer.html section further down.
let subsCache = [];
let subPeopleCache = [];

// Shared name -> avatar_url lookup so every place that shows an employee's
// name (schedule grid, kitchen notes, sidebar, ...) can show their photo
// too, without each spot running its own query. Kept up here with the
// other early caches rather than down by the account-settings code, since
// renderQuickNotes() (defined much earlier in the file) reads it too.
let employeeAvatarCache = {};

const eventStorageKey = "kbfb-events";
let eventsCache = [];

async function loadEventsFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_events")
    .select("*")
    .order("date", { ascending: true });

  if (error) {
    console.error("Kunne ikke hente events:", error);
    return [];
  }

  eventsCache = data || [];
  return eventsCache;
}
let employeesCache = [];

// Same palette as the vikar color picker (vikarer.html), but employees
// don't pick their own - colorForEmployee() below assigns one to each
// active employee automatically (by their position in employeesCache),
// so every row/name/shift stays visually distinct without anyone having
// to manage it. Kept wide (16) since a small barnehage staff list still
// needs every person to be visually distinct.
const employeeColorPalette = [
  { value: "#fde68a", label: "Gul" },
  { value: "#fed7aa", label: "Oransje" },
  { value: "#fecaca", label: "Korall" },
  { value: "#fecdd3", label: "Rosa" },
  { value: "#f5d0fe", label: "Fuksia" },
  { value: "#e9d5ff", label: "Lilla" },
  { value: "#c7d2fe", label: "Indigo" },
  { value: "#bfdbfe", label: "Blå" },
  { value: "#bae6fd", label: "Lys blå" },
  { value: "#a5f3fc", label: "Cyan" },
  { value: "#99f6e4", label: "Turkis" },
  { value: "#a7f3d0", label: "Smaragd" },
  { value: "#bbf7d0", label: "Grønn" },
  { value: "#d9f99d", label: "Lime" },
  { value: "#fef08a", label: "Sand" },
  { value: "#cbd5e1", label: "Grå" }
];

// Deterministic, no picking required: each active employee's position in
// the (department, name) sorted list they were loaded in picks their
// color, so everyone gets a distinct one automatically and it stays the
// same across reloads as long as the active staff list doesn't change.
//
// Employees are loaded sorted by department, so people on the same team
// land on consecutive indexes - and consecutive palette entries are
// often close in hue (Korall/Rosa, Fuksia/Lilla, ...), which made whole
// departments look like near-identical colors. Multiplying by a stride
// that shares no factor with the palette length (7 and 16) scatters
// consecutive people across far-apart colors instead, while still
// covering the full palette exactly once before any repeats.
function colorForEmployee(employee) {
  if (!employee) return "";
  const index = employeesCache.indexOf(employee);
  if (index === -1) return "";
  const spread = (index * 7) % employeeColorPalette.length;
  return employeeColorPalette[spread].value;
}

// Fullt navn (med etternavn) til utskrifter som kjørebok. "name" er
// nøkkelen som kobler personen til vakter, fravær osv. og endres helst
// ikke, så etternavnet ligger i eget felt (full_name) på ansattkortet.
function employeeFullName(name) {
  const employee = employeesCache.find(e => e.name === name);
  return (employee?.full_name || "").trim() || name;
}

// Style-attributt som farger et kort med den ansattes egen farge (pastell
// bakgrunn + tydeligere kant) - brukt i Lønn-oversikten på Admin.
function personColorStyle(name, fallbackColor = "") {
  const employee = employeesCache.find(e => e.name === name);
  const color = (employee && colorForEmployee(employee)) || fallbackColor;
  if (!color) return "";
  return `style="background:${color}; border-left-color:${darkenEmployeeColor(color, 0.35) || color};"`;
}

// A darker shade of an employee's own row color, used on their name and
// shift cells - so the cell you're looking for reads as "Mari's blue,
// but darker" instead of a generic neutral gray, without having to
// check the name column on the left. Darkened enough that white text
// reads clearly on top of it.
function darkenEmployeeColor(hex, amount = 0.55) {
  const clean = (hex || "").replace("#", "");
  if (clean.length !== 6) return "";
  const num = parseInt(clean, 16);
  const r = Math.round(((num >> 16) & 255) * (1 - amount));
  const g = Math.round(((num >> 8) & 255) * (1 - amount));
  const b = Math.round((num & 255) * (1 - amount));
  return `rgb(${r}, ${g}, ${b})`;
}

async function loadEmployeesFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_employees")
    .select("*")
    .eq("active", true)
    .order("department")
    .order("name");

  if (error) {
    console.error("Kunne ikke hente ansatte:", error);
    return [];
  }

  employeesCache = data || [];

  // buildShiftDropdowns() may already have run (with an empty cache) before
  // this resolves - rebuild it now (which also re-applies row colors) so
  // the row AND shift-cell colors both reflect the employees we just
  // learned about, instead of only the row background catching up.
  if (typeof buildShiftDropdowns === "function") {
    buildShiftDropdowns();
  } else if (typeof applyEmployeeRowColors === "function") {
    applyEmployeeRowColors();
  }

  // Same race as above - the "Til"-dropdown on Send beskjed may have
  // been built (empty) before employeesCache was known.
  if (document.getElementById("directMessageTo") && typeof populateDirectMessageToSelect === "function") {
    populateDirectMessageToSelect();
  }
  if (typeof loadMyDirectMessages === "function") loadMyDirectMessages();

  // Same race again - which pedagoger show up in the Pedagogisk leder
  // owner-picker depends on employeesCache too.
  if (document.getElementById("arshjulOwnerToggle") && typeof updateArshjulOwnerToggle === "function") {
    updateArshjulOwnerToggle();
    if (typeof renderArshjulWheel === "function") renderArshjulWheel();
    if (typeof renderArshjulMonthDetail === "function") renderArshjulMonthDetail();
    if (typeof renderRoutines === "function") renderRoutines();
  }

  // Same race again - the vikarvakt-skjemaets "Velg vikar"-liste merger i
  // ansatte med rolle "Vikar" (se renderSubPeople), så den må bygges på
  // nytt når employeesCache blir kjent etter at den selv allerede kjørte.
  if (typeof renderSubPeople === "function") renderSubPeople();

  // Og ansattkortene på Admin bruker personens farge fra employeesCache.
  if (document.getElementById("adminEmployeeList") && typeof renderAdminEmployeeTable === "function") {
    renderAdminEmployeeTable();
  }

  return employeesCache;
}
function populateEmployeeSelect(selectId, options = {}) {

  const select = document.getElementById(selectId);
  if (!select) return;

  const {
    includeBlank = true,
    blankText = "Velg ansatt",
    includeAll = false,
    departmentFilter = null,
    excludeNonDrivers = false
  } = options;

  select.innerHTML = "";

  if (includeAll) {
    select.innerHTML += `<option value="all">Alle</option>`;
  }

  if (includeBlank) {
    select.innerHTML += `<option value="">${blankText}</option>`;
  }

  // role === "Gjest" is a shared-device login (kitchen iPad etc.), not a
  // real staff member - never a valid pick for who took a vacation day.
  // excludeNonDrivers additionally drops anyone with drives_car === false
  // (only relevant for kjorebok.html's pickers) - !== false so anyone
  // without the column set yet (older rows, or before the migration
  // runs) still shows up rather than silently disappearing.
  const selectable = employeesCache.filter(employee =>
    employee.role !== "Gjest" && (!excludeNonDrivers || employee.drives_car !== false)
  );
  const list = departmentFilter
    ? selectable.filter(employee => employee.department === departmentFilter)
    : selectable;

  list.forEach(employee => {
    select.innerHTML += `
      <option value="${escapeHtml(employee.name)}">
        ${escapeHtml(employee.name)}
      </option>
    `;
  });
}

async function saveEventToSupabase(eventData) {
  if (eventData.id) {
    const { error } = await supabaseClient
      .from("kbfb_events")
      .update({
        date: eventData.date,
        end_date: eventData.end_date,
        title: eventData.title,
        category: eventData.category,
        note: eventData.note
      })
      .eq("id", eventData.id);

    if (error) {
      console.error("Kunne ikke oppdatere event:", error);
    }

    return;
  }

  const { error } = await supabaseClient
    .from("kbfb_events")
    .insert([{
      date: eventData.date,
      end_date: eventData.end_date,
      title: eventData.title,
      category: eventData.category,
      note: eventData.note
    }]);

  if (error) {
    console.error("Kunne ikke lagre event:", error);
  }
}

async function deleteEventFromSupabase(id) {
  const { error } = await supabaseClient
    .from("kbfb_events")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Kunne ikke slette event:", error);
  }
}

function getEvents() {
  return eventsCache;
}

// Datoer som faller på en bestemt dag (også de som går over flere dager,
// fra dato til og med sluttdato). Brukes over dagen i vaktplanen og i
// Kjøkkenboka, så det som står på Datoer vises der det trengs.
function eventsOnDate(dateKey) {
  return getEvents().filter(event =>
    event.date && event.date <= dateKey && dateKey <= (event.end_date || event.date)
  );
}
function categoryLabel(category) {
  const labels = {
    general: "Generelt",
    personal: "Personalmøte",
    plandager: "Plandag",
    overnatting: "Overnatting / tur",
    foreldre: "Foreldre",
    styre: "Styremøte",
    su: "SU-møte",
    bursdag: "Bursdag",
    jubileum: "Jubileum",
    nordplus: "Nordplus"
  };

  return labels[category] || "Generelt";
}

function categoryEmoji(category) {
  const emojis = {
    general: "⚪",
    personal: "🟧",
    plandager: "🟥",
    overnatting: "🟦",
    foreldre: "🟨",
    styre: "🟩",
    su: "🟪",
    bursdag: "🎂",
    jubileum: "🏆",
    nordplus: "✈️"
  };

  return emojis[category] || "⚪";
}

/* ---------- BURSDAGER ----------
   Birthdays live on kbfb_employees.birthday (a date column - only the
   month/day is ever used, the year is ignored). They're turned into
   virtual "events" on the fly so they can slot into the same upcoming-
   dates feeds as real kbfb_events rows, without needing to be
   re-entered every year. */

function employeeBirthdayMonthDay(employee) {
  if (!employee?.birthday) return null;
  const parsed = new Date(employee.birthday + "T12:00:00");
  if (Number.isNaN(parsed.getTime())) return null;
  return { month: parsed.getMonth(), day: parsed.getDate() };
}

// Next occurrence of an employee's birthday from today (this year if it
// hasn't passed yet, otherwise next year).
function nextBirthdayDateKey(employee, fromDate = new Date()) {
  const monthDay = employeeBirthdayMonthDay(employee);
  if (!monthDay) return null;

  const today = new Date(fromDate);
  today.setHours(0, 0, 0, 0);

  let candidate = new Date(today.getFullYear(), monthDay.month, monthDay.day);
  if (candidate < today) {
    candidate = new Date(today.getFullYear() + 1, monthDay.month, monthDay.day);
  }

  return toDateKey(candidate);
}

function getEmployeesWithBirthdayToday(fromDate = new Date()) {
  const todayMonthDay = { month: fromDate.getMonth(), day: fromDate.getDate() };

  return employeesCache.filter(employee => {
    const monthDay = employeeBirthdayMonthDay(employee);
    return monthDay && monthDay.month === todayMonthDay.month && monthDay.day === todayMonthDay.day;
  });
}

// Virtual "events" (never written to kbfb_events) so birthdays show up
// alongside real dates in the upcoming-dates feeds.
function getUpcomingBirthdayEvents() {
  return employeesCache
    .filter(employee => employeeBirthdayMonthDay(employee))
    .map(employee => ({
      date: nextBirthdayDateKey(employee),
      title: `${employee.name} har bursdag`,
      category: "bursdag",
      note: "",
      isBirthday: true
    }))
    .filter(event => event.date);
}

/* ---------- JUBILEUM ----------
   Same idea as birthdays, but built on kbfb_employees.start_date - here
   the year matters too, since it's used to count "X år hos oss" on
   each anniversary. Celebrated every year, not just round numbers. */

function employeeStartInfo(employee) {
  if (!employee?.start_date) return null;
  const parsed = new Date(employee.start_date + "T12:00:00");
  if (Number.isNaN(parsed.getTime())) return null;
  return { month: parsed.getMonth(), day: parsed.getDate(), year: parsed.getFullYear() };
}

// Next anniversary from today, plus how many years of service it marks.
function nextAnniversary(employee, fromDate = new Date()) {
  const info = employeeStartInfo(employee);
  if (!info) return null;

  const today = new Date(fromDate);
  today.setHours(0, 0, 0, 0);

  let candidateYear = today.getFullYear();
  let candidate = new Date(candidateYear, info.month, info.day);
  if (candidate < today) {
    candidateYear += 1;
    candidate = new Date(candidateYear, info.month, info.day);
  }

  const years = candidateYear - info.year;
  if (years <= 0) return null;

  return { dateKey: toDateKey(candidate), years };
}

function getEmployeesWithAnniversaryToday(fromDate = new Date()) {
  const todayKey = toDateKey(fromDate);

  return employeesCache
    .map(employee => {
      const next = nextAnniversary(employee, fromDate);
      return next && next.dateKey === todayKey ? { employee, years: next.years } : null;
    })
    .filter(Boolean);
}

function getUpcomingAnniversaryEvents() {
  return employeesCache
    .map(employee => {
      const next = nextAnniversary(employee);
      if (!next) return null;

      return {
        date: next.dateKey,
        title: `${employee.name} har ${next.years}-årsjubileum`,
        category: "jubileum",
        note: "",
        isAnniversary: true
      };
    })
    .filter(Boolean);
}

function getUpcomingEventsWithBirthdays(limit = 5) {
  const todayKey = toDateKey(new Date());

  return [...getEvents(), ...getUpcomingBirthdayEvents(), ...getUpcomingAnniversaryEvents()]
    .filter(event => event.date >= todayKey)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, limit);
}

function renderDashboardBirthdayBanner() {
  const banner = document.getElementById("dashboardBirthdayBanner");
  const text = document.getElementById("dashboardBirthdayText");
  if (!banner || !text) return;

  const birthdayEmployees = getEmployeesWithBirthdayToday();
  const anniversaryEmployees = getEmployeesWithAnniversaryToday();

  if (!birthdayEmployees.length && !anniversaryEmployees.length) {
    banner.style.display = "none";
    return;
  }

  const lines = [];

  if (birthdayEmployees.length) {
    const names = birthdayEmployees.map(employee => escapeHtml(employee.name));
    const namesText = names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(", ")} og ${names[names.length - 1]}`;

    lines.push(`🎉🎂 Gratulerer med dagen, ${namesText}!`);
  }

  anniversaryEmployees.forEach(({ employee, years }) => {
    lines.push(`🏆 Gratulerer med ${years} år hos oss, ${escapeHtml(employee.name)}!`);
  });

  text.innerHTML = lines.join("<br>");
  banner.style.display = "flex";
}

const BIRTHDAY_CONFETTI_COMMENTS = [
  "Ett år eldre, null år klokere på å unngå limstifter i håret.",
  "I dag er det du som bestemmer hvem som får sitte ved lunsjbordet.",
  "Offisielt for gammel til å late som du ikke hører når de roper 'leeeder'.",
  "Husk: kalorier i bursdagskaka teller ikke i dag.",
  "Du har overlevd enda et år med votter som forsvinner sporløst.",
  "Gratulerer! I dag slipper du oppvasken (spøk, det gjør du nok ikke)."
];

const ANNIVERSARY_CONFETTI_COMMENTS = [
  "Så mange år, så mange skrubbsår plastret og så mye lim fjernet fra håret.",
  "Du har holdt ut lenger enn de fleste av desembers juletrær.",
  "Om erfaring var en vaktkode, hadde du hatt din egen.",
  "Du har sett flere runder med vott-leting enn noe menneske burde måtte.",
  "Fortsatt her, fortsatt legende.",
  "Så lenge at du husker da 'ny styrer' faktisk betydde noe nytt."
];

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Big confetti burst on top of the banner above - fires once per day
// (sessionStorage-gated), for whoever visits the dashboard that day, not
// just the birthday/jubileum person themselves. Covers both birthdays and
// work anniversaries, each with its own pool of funny comments.
function triggerCelebrationConfettiIfNeeded() {
  const birthdayEmployees = getEmployeesWithBirthdayToday();
  const anniversaryEmployees = getEmployeesWithAnniversaryToday();
  if (!birthdayEmployees.length && !anniversaryEmployees.length) return;

  const todayKey = toDateKey(new Date());
  const sessionKey = `kbfb-celebration-confetti-${todayKey}`;
  if (sessionStorage.getItem(sessionKey)) return;
  sessionStorage.setItem(sessionKey, "1");

  const lines = [];

  if (birthdayEmployees.length) {
    const names = birthdayEmployees.map(employee => employee.name);
    const namesText = names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(", ")} og ${names[names.length - 1]}`;

    lines.push(`🎉 Gratulerer med dagen, ${namesText}! ${randomFrom(BIRTHDAY_CONFETTI_COMMENTS)}`);
  }

  anniversaryEmployees.forEach(({ employee, years }) => {
    lines.push(`🏆 ${years} år hos oss, ${employee.name}! ${randomFrom(ANNIVERSARY_CONFETTI_COMMENTS)}`);
  });

  launchCelebrationConfetti(lines);
}

function launchCelebrationConfetti(lines) {
  const message = document.createElement("div");
  message.className = "birthday-confetti-message";
  message.innerHTML = lines.map(line => escapeHtml(line)).join("<br>");
  document.body.appendChild(message);

  const canvas = document.createElement("canvas");
  canvas.className = "birthday-confetti-canvas";
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  const colors = ["#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff", "#ff8fab", "#c77dff", "#ffa62b"];
  const pieces = [];

  for (let i = 0; i < 260; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height,
      size: 6 + Math.random() * 9,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: 2 + Math.random() * 4.5,
      speedX: -2.5 + Math.random() * 5,
      rotation: Math.random() * 360,
      rotationSpeed: -9 + Math.random() * 18,
      shape: Math.random() > 0.5 ? "rect" : "circle"
    });
  }

  let frame = 0;
  const maxFrames = 480;

  function draw() {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach(piece => {
      piece.y += piece.speedY;
      piece.x += piece.speedX;
      piece.rotation += piece.rotationSpeed;

      if (piece.y > canvas.height + 20) {
        piece.y = -20;
        piece.x = Math.random() * canvas.width;
      }

      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate((piece.rotation * Math.PI) / 180);
      ctx.fillStyle = piece.color;

      if (piece.shape === "rect") {
        ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    if (frame < maxFrames) {
      requestAnimationFrame(draw);
    } else {
      canvas.style.transition = "opacity 0.8s ease";
      message.style.transition = "opacity 0.8s ease";
      canvas.style.opacity = "0";
      message.style.opacity = "0";
      setTimeout(() => {
        canvas.remove();
        message.remove();
      }, 800);
    }
  }

  draw();
}

// Personal "Hei {name}!" greeting with photo, top-left of the dashboard
// hero. Re-run once loadEmployeeAvatars() resolves too, so the real
// photo swaps in for the initial-letter placeholder once it's fetched.
function renderDashboardGreeting() {
  const container = document.getElementById("dashboardGreeting");
  if (!container || typeof currentEmployee === "undefined" || !currentEmployee) return;

  const hour = new Date().getHours();
  const greetingWord = hour < 10 ? "God morgen" : hour < 18 ? "Hei" : "God kveld";

  container.innerHTML =
    `${avatarSpanFor(currentEmployee.name, "avatar-medium")}${greetingWord}, ${escapeHtml(currentEmployee.name)}! ${document.documentElement.dataset.jul ? "🎅" : "👋"}`;

  renderChristmasCard();
}

// Was comparing Date objects where the week's end boundary carried the
// same 00:00:00 time as its start (from getMonday), while eventDate was
// always T12:00:00 - so Friday's own notes/events (noon) fell *after*
// the Friday-midnight end boundary and got excluded from "this week".
// In practice: on a Friday, today's kitchen notes silently disappeared
// from the dashboard while Thursday's still showed. Comparing plain
// yyyy-mm-dd strings sidesteps the time-of-day mismatch entirely.
function eventIsInWeek(eventDate, weekStart) {
  const startKey = toDateKey(weekStart);
  const endKey = toDateKey(addDays(weekStart, 4));

  return eventDate >= startKey && eventDate <= endKey;
}

/* ---------- DASHBOARD ---------- */

const dashboardWeekTitle = document.getElementById("dashboardWeekTitle");
const dashboardWeekDates = document.getElementById("dashboardWeekDates");
const dashboardPrevWeek = document.getElementById("dashboardPrevWeek");
const dashboardNextWeek = document.getElementById("dashboardNextWeek");
const dashboardCurrentWeek = document.getElementById("dashboardCurrentWeek");
const dashboardKitchenNotes = document.getElementById("dashboardKitchenNotes");
const dashboardEvents = document.getElementById("dashboardEvents");

let dashboardViewedWeekStart = getMonday(new Date());
const dashboardRealWeekStart = getMonday(new Date());

function dateIsInDashboardWeek(dateString) {
  if (!dateString) return false;
  return eventIsInWeek(dateString, dashboardViewedWeekStart);
}

function renderDashboardEvents() {
  if (!dashboardEvents) return;

  const upcoming = getUpcomingEventsWithBirthdays(5);

  dashboardEvents.innerHTML = upcoming.length
    ? upcoming.map(event => `
      <div class="compact-item">
        <strong>${categoryEmoji(event.category)} ${formatKitchenDate(event.date)}</strong>
        <span>${escapeHtml(event.title)}${event.note ? ` · ${escapeHtml(event.note)}` : ""}</span>
      </div>
    `).join("")
    : `<p class="muted">Ingen kommende datoer.</p>`;

  renderDashboardBirthdayBanner();
  triggerCelebrationConfettiIfNeeded();
}

// Best-effort: finds a clock time mentioned inside a note's own text
// ("kl 14", "14:30", "kl. 9.15") so the day's notes can be shown in the
// order things actually happen, not the order they were typed. Notes
// with no recognizable time sort to the bottom (stable - keeps their
// relative order). Known limitation: a bare "20.08"-style date inside
// a note could get misread as a time (20:08) - "kl "-prefixed times
// are checked first and are unambiguous, so this only affects notes
// that mention a bare DD.MM date with no "kl" anywhere in the text.
function extractMentionedTimeMinutes(text) {
  if (!text) return null;

  const withKl = text.match(/\bkl\.?\s*(\d{1,2})(?:[:.,](\d{2}))?/i);
  if (withKl) {
    const hours = Number(withKl[1]);
    const minutes = withKl[2] ? Number(withKl[2]) : 0;
    if (hours <= 23 && minutes <= 59) return hours * 60 + minutes;
  }

  const bare = text.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  if (bare) return Number(bare[1]) * 60 + Number(bare[2]);

  return null;
}

function sortNotesByMentionedTime(notes) {
  return notes
    .map((note, index) => ({ note, index, time: extractMentionedTimeMinutes(note.text) }))
    .sort((a, b) => {
      if (a.time === null || b.time === null) {
        if (a.time === null && b.time === null) return a.index - b.index;
        return a.time === null ? 1 : -1;
      }
      return a.time - b.time || a.index - b.index;
    })
    .map(entry => entry.note);
}

function renderDashboardKitchenNotes() {
  if (!dashboardKitchenNotes) return;

  const now = new Date();
  const target = getUpcomingShiftDate(now);
  const targetKey = toDateKey(target);
  const dayLabel = relativeDayLabel(target, now);

  const kitchenPriorityTag = document.getElementById("kitchenPriorityTag");
  if (kitchenPriorityTag) kitchenPriorityTag.textContent = `📌 Kjøkkenboka ${dayLabel}`;

  const notes = sortNotesByMentionedTime(notesCache.filter(note => note.date === targetKey));
  // Faste beskjeder for ukedagen (0 = mandag ... 4 = fredag; getDay: 1-5).
  const fixedNotes = recurringEntriesForDate(target).filter(entry => !entry.hidden).map(entry => ({ text: entry.text }));

  // Syke i dag (SYK/SB i vaktplanen - settes også når fravær registreres).
  const sickToday = sickShiftEntriesFor(getMonday(target), target.getDay() - 1);
  ensureSickShiftsLoaded(getMonday(target), renderDashboardKitchenNotes);

  const sickHtml = sickToday.map(entry => `
      <div class="compact-item">
        <strong>🤒 ${escapeHtml(entry.employee)} - ${entry.label}</strong>
      </div>
    `).join("");

  // Fredag: helgens beskjeder (f.eks. bursdag i lokalene) i en egen boks øverst.
  const weekendDays = target.getDay() === 5 ? weekendItemsFor(getMonday(target)) : [];
  const weekendHtml = renderWeekendBlock(weekendDays);

  const fixedHtml = weekendHtml + sickHtml + fixedNotes.map(note => `
      <div class="compact-item">
        <strong>📌 Fast beskjed</strong>
        <span>${escapeHtml(note.text)}</span>
      </div>
    `).join("");

  dashboardKitchenNotes.innerHTML = notes.length || fixedNotes.length || sickToday.length || weekendDays.length
    ? fixedHtml + notes.map(note => `
      <div class="compact-item">
        <strong>${escapeHtml(note.author)}</strong>
        <span>${escapeHtml(note.text)}</span>
      </div>
    `).join("") + (notes.length || weekendDays.length ? renderDayReadBar(targetKey) : "")
    : `<p class="muted">Ingen beskjeder ${dayLabel}.</p>`;

  dashboardKitchenNotes.querySelectorAll("[data-read-date]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      await toggleDayRead(button.dataset.readDate);
      await loadDayReadsFromSupabase();
      renderDashboardKitchenNotes();
      if (typeof renderQuickNotes === "function") renderQuickNotes();
    });
  });
}

const departmentEmoji = { Sommerfuglen: "🦋", Regnbuen: "🌈" };

// Barnehagen stenger kl 17 - etter det er "i dag" ikke lenger nyttig
// info, så vis neste virkedag i stedet (hopper over helg).
const BARNEHAGE_CLOSING_HOUR = 17;
const NORWEGIAN_WEEKDAYS = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];

function getUpcomingShiftDate(now = new Date()) {
  const target = new Date(now);
  if (now.getHours() >= BARNEHAGE_CLOSING_HOUR) target.setDate(target.getDate() + 1);
  while (target.getDay() === 0 || target.getDay() === 6) target.setDate(target.getDate() + 1);
  return target;
}

function relativeDayLabel(target, now) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diffDays = Math.round((startOfTarget - startOfToday) / 86400000);
  if (diffDays === 0) return "i dag";
  if (diffDays === 1) return "i morgen";
  return `på ${NORWEGIAN_WEEKDAYS[target.getDay()]}`;
}

// "Hvem jobber" - on-duty staff per department for the next relevant day,
// independent of whatever week the dashboard's own week-nav is browsing.
// Vaktplanens Vikar-rad har fritekst som "Kari 08:00-16:00". Finn hvem
// vikaren er (også når det bare står fornavn), så bildet kan vises.
function resolveVikarFullName(typedName) {
  const typed = (typedName || "").trim().toLowerCase();
  if (!typed) return "";

  const known = new Set([
    ...Object.keys(employeeAvatarCache),
    ...(typeof employeesCache !== "undefined" ? employeesCache : []).map(e => e.name),
    ...(typeof subPeopleCache !== "undefined" ? subPeopleCache : []).map(p => p.name)
  ].filter(Boolean));

  const names = [...known];
  const exact = names.find(n => n.toLowerCase() === typed);
  if (exact) return exact;

  const byFirst = names.filter(n => n.toLowerCase().split(" ")[0] === typed);
  return byFirst.length === 1 ? byFirst[0] : "";
}

function renderTodayVikarChip(shiftValue) {
  const typed = parseVikarName(shiftValue);
  const full = resolveVikarFullName(typed) || typed;
  const rest = String(shiftValue || "").trim().slice(typed.length).trim();

  return `<span class="today-shift-person">${avatarSpanFor(full, "avatar-medium")}${escapeHtml(full)}${rest ? ` <span class="badge">${escapeHtml(rest)}</span>` : ` <span class="badge">Vikar</span>`}</span>`;
}

async function loadTodayShiftsForDashboard() {
  const container = document.getElementById("dashboardTodayShifts");
  if (!container) return;

  const now = new Date();
  const target = getUpcomingShiftDate(now);

  const priorityTag = document.getElementById("shiftPriorityTag");
  if (priorityTag) priorityTag.textContent = `📌 Hvem jobber ${relativeDayLabel(target, now)}`;

  const dayIndex = target.getDay() - 1;
  const weekStartValue = toDateKey(getMonday(target));

  const { data, error } = await supabaseClient
    .from("kbfb_shifts")
    .select("*")
    .eq("week_start", weekStartValue)
    .eq("day_index", dayIndex);

  if (error) {
    console.error("Kunne ikke hente dagens vakter:", error);
    container.innerHTML = `<p class="muted">Kunne ikke hente dagens vakter.</p>`;
    return;
  }

  const supportRows = ["Vikar", "Foreldreinnsats", "Ekstra"];
  const byDepartment = {};

  (data || []).forEach(shift => {
    const value = (shift.shift_value || "").trim();
    if (!value || absenceShiftCodes.includes(value)) return;

    if (!byDepartment[shift.department]) byDepartment[shift.department] = [];
    byDepartment[shift.department].push(shift);
  });

  // Chronological by shift start (TV -> TM -> MV -> SV), not whatever
  // order the rows happened to come back in - anything else (MØTE,
  // ANNET, vikar/foreldre/ekstra entries) keeps its relative order at
  // the end.
  const shiftOrder = ["TV", "TM", "MV", "SV"];
  Object.values(byDepartment).forEach(shifts => {
    shifts.sort((a, b) => {
      const aIndex = shiftOrder.indexOf(a.shift_value);
      const bIndex = shiftOrder.indexOf(b.shift_value);
      return (aIndex === -1 ? shiftOrder.length : aIndex) - (bIndex === -1 ? shiftOrder.length : bIndex);
    });
  });

  const departments = Object.keys(byDepartment).sort();

  // Vikarene som jobber den dagen (fra vikartimene), med bilde og tid.
  let vikarHtml = "";
  const { data: vikarRows, error: vikarError } = await supabaseClient
    .from("kbfb_subs")
    .select("name, start_time, end_time, is_sick")
    .eq("date", toDateKey(target));

  if (!vikarError) {
    const shownInPlan = new Set();
    (data || []).forEach(shift => {
      if (shift.employee !== "Vikar") return;
      const typed = parseVikarName(shift.shift_value);
      if (typed === "Ikke navngitt") return;
      shownInPlan.add((resolveVikarFullName(typed) || typed).toLowerCase());
    });

    const working = (vikarRows || []).filter(row => row.name && !row.is_sick && !shownInPlan.has(row.name.toLowerCase()))
      .sort((a, b) => String(a.start_time || "").localeCompare(String(b.start_time || "")));

    if (working.length) {
      vikarHtml = `
        <div class="today-shift-department">
          <h3>🕒 Vikarer</h3>
          <div class="today-shift-list">
            ${working.map(row => `<span class="today-shift-person">${avatarSpanFor(row.name, "avatar-medium")}${escapeHtml(row.name)}${row.start_time && row.end_time ? ` <span class="badge">${escapeHtml(String(row.start_time).slice(0, 5))}–${escapeHtml(String(row.end_time).slice(0, 5))}</span>` : ""}</span>`).join("")}
          </div>
        </div>
      `;
    }
  }

  // Bakvakt den dagen.
  let standbyHtml = "";
  const { data: standbyRows } = await supabaseClient
    .from("kbfb_standby")
    .select("employee")
    .eq("date", toDateKey(target));

  const { data: countRow } = await supabaseClient
    .from("kbfb_child_counts")
    .select("small, large")
    .eq("date", toDateKey(target))
    .maybeSingle();

  const { data: openRow } = await supabaseClient
    .from("kbfb_opening_hours")
    .select("open_from, open_to")
    .eq("date", toDateKey(target))
    .maybeSingle();

  if (openRow?.open_from && openRow?.open_to) {
    const hours = { from: String(openRow.open_from).slice(0, 5), to: String(openRow.open_to).slice(0, 5) };
    standbyHtml += `
      <div class="today-shift-department">
        <h3>🕘 Åpningstid</h3>
        <div class="today-shift-list">
          <span class="today-shift-person">${escapeHtml(openingText(hours))}${isReducedOpening(hours) ? ` <span class="muted">(redusert)</span>` : ""}</span>
        </div>
      </div>
    `;
  }

  if (countRow) {
    standbyHtml += `
      <div class="today-shift-department">
        <h3>👧 Påmeldte barn</h3>
        <div class="today-shift-list">
          <span class="today-shift-person">🦋 ${countRow.small || 0} · 🌈 ${countRow.large || 0} (${(countRow.small || 0) + (countRow.large || 0)} totalt)</span>
        </div>
      </div>
    `;
  }

  if (standbyRows?.length) {
    standbyHtml += `
      <div class="today-shift-department standby-dept">
        <h3>🔔 Bakvakt</h3>
        <div class="today-shift-list">
          ${standbyRows.map(row => `<span class="today-shift-person">${avatarSpanFor(row.employee, "avatar-medium")}${escapeHtml(row.employee)}</span>`).join("")}
        </div>
      </div>
    `;
  }

  if (!departments.length && !vikarHtml && !standbyHtml) {
    container.innerHTML = `<p class="muted">Ingen vakter registrert ${relativeDayLabel(target, now)} ennå.</p>`;
    return;
  }

  container.innerHTML = departments.map(dept => `
    <div class="today-shift-department">
      <h3>${departmentEmoji[dept] || "🏢"} ${escapeHtml(dept)}</h3>
      <div class="today-shift-list">
        ${byDepartment[dept].map(shift => shift.employee === "Vikar" && parseVikarName(shift.shift_value) !== "Ikke navngitt"
          ? renderTodayVikarChip(shift.shift_value)
          : supportRows.includes(shift.employee)
          ? `<span class="today-shift-person">🕒 ${escapeHtml(shift.shift_value)}</span>`
          : `<span class="today-shift-person">${avatarSpanFor(loanDisplayName(shift.employee), "avatar-medium")}${escapeHtml(loanDisplayName(shift.employee))}${String(shift.employee).startsWith(LOAN_PREFIX) ? ` <span class="muted">(lånt)</span>` : ""} <span class="badge ${getShiftSelectClass(shift.shift_value)}">${escapeHtml(shift.shift_value)}</span></span>`
        ).join("")}
      </div>
    </div>
  `).join("") + vikarHtml + standbyHtml;
}

const weatherIconByCode = {
  0: "☀️", 1: "🌤", 2: "⛅", 3: "☁️",
  45: "🌫", 48: "🌫",
  51: "🌦", 53: "🌦", 55: "🌧",
  56: "🌧", 57: "🌧",
  61: "🌦", 63: "🌧", 65: "🌧",
  66: "🌧", 67: "🌧",
  71: "🌨", 73: "🌨", 75: "❄️", 77: "❄️",
  80: "🌦", 81: "🌧", 82: "⛈",
  85: "🌨", 86: "❄️",
  95: "⛈", 96: "⛈", 99: "⛈"
};

function weatherIconFor(code) {
  return weatherIconByCode[code] || "🌡";
}

// Vøyenenga, Bærum - fixed coordinates for the barnehage. Open-Meteo:
// free, no API key, CORS-enabled for direct browser calls (unlike
// MET Norway's API, which needs a server-side User-Agent).
async function loadDashboardWeather() {
  const container = document.getElementById("dashboardWeather");
  if (!container) return;

  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=59.9085&longitude=10.4748&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FOslo&forecast_days=4"
    );

    if (!response.ok) throw new Error("Vær-API svarte med feil");

    const data = await response.json();
    const current = data.current;
    const daily = data.daily;
    const dayNames = ["Søn", "Man", "Tir", "Ons", "Tor", "Fre", "Lør"];

    const upcomingDays = daily.time.slice(1, 4).map((dateStr, i) => {
      const date = new Date(dateStr + "T12:00:00");
      return `
        <div class="weather-day">
          <span>${dayNames[date.getDay()]}</span>
          <span>${weatherIconFor(daily.weather_code[i + 1])}</span>
          <span>${Math.round(daily.temperature_2m_max[i + 1])}° / ${Math.round(daily.temperature_2m_min[i + 1])}°</span>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="weather-current">
        <span class="weather-current-icon">${weatherIconFor(current.weather_code)}</span>
        <span class="weather-current-temp">${Math.round(current.temperature_2m)}°</span>
      </div>
      <div class="weather-upcoming">${upcomingDays}</div>
    `;
  } catch (error) {
    console.error("Kunne ikke hente værmelding:", error);
    container.innerHTML = `<p class="muted">Kunne ikke hente værmelding akkurat nå.</p>`;
  }
}

/* ---------- HYGGELIG BESKJED ---------- */

/* ---------- DEL ET BILDE (dashboard photo-share widget) ---------- */

const photoShareForm = document.getElementById("photoShareForm");
const photoShareInput = document.getElementById("photoShareInput");
const photoShareCaption = document.getElementById("photoShareCaption");
const photoShareStatus = document.getElementById("photoShareStatus");
const photoShareFeed = document.getElementById("photoShareFeed");

let photoReactionsCache = [];

async function loadPhotoReactionsFromSupabase() {
  const { data, error } = await supabaseClient.from("kbfb_photo_reactions").select("*");

  if (error) {
    console.error("Kunne ikke hente bildereaksjoner:", error);
    return [];
  }

  photoReactionsCache = data || [];
  return photoReactionsCache;
}

function reactionsForPhoto(photoId) {
  const myName = typeof currentEmployee !== "undefined" ? currentEmployee?.name : null;

  return REACTION_EMOJIS.map(emoji => {
    const matches = photoReactionsCache.filter(
      reaction => reaction.photo_id === photoId && reaction.emoji === emoji
    );

    return {
      emoji,
      count: matches.length,
      names: matches.map(reaction => reaction.author),
      reactedByMe: matches.some(reaction => reaction.author === myName)
    };
  });
}

async function togglePhotoReaction(photoId, emoji) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  const existing = photoReactionsCache.find(
    reaction => reaction.photo_id === photoId && reaction.emoji === emoji && reaction.author === currentEmployee.name
  );

  if (existing) {
    const { error } = await supabaseClient.from("kbfb_photo_reactions").delete().eq("id", existing.id);
    if (error) console.error("Kunne ikke fjerne reaksjon:", error);
    return;
  }

  const { error } = await supabaseClient
    .from("kbfb_photo_reactions")
    .insert([{ photo_id: photoId, author: currentEmployee.name, emoji }]);

  if (error) console.error("Kunne ikke lagre reaksjon:", error);
}

function renderPhotoReactionBar(photoId) {
  const reactions = reactionsForPhoto(photoId);

  return `
    <div class="reaction-bar" data-photo-id="${photoId}">
      ${reactions.map(reaction => `
        <button
          type="button"
          class="reaction-btn${reaction.reactedByMe ? " reacted" : ""}"
          data-react-photo-id="${photoId}"
          data-react-emoji="${reaction.emoji}"
          ${reaction.count ? `title="${escapeHtml(reaction.names.join(", "))}"` : ""}
        >
          <span>${reaction.emoji}</span>
          ${reaction.count ? `<span class="reaction-count">${reaction.count}</span>` : ""}
        </button>
      `).join("")}
    </div>
  `;
}

function wireSharedPhotoReactionButtons() {
  document.querySelectorAll("[data-react-photo-id]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      await togglePhotoReaction(button.dataset.reactPhotoId, button.dataset.reactEmoji);
      await loadPhotoReactionsFromSupabase();

      document.querySelectorAll(".compact-item .reaction-bar[data-photo-id]").forEach(bar => {
        bar.outerHTML = renderPhotoReactionBar(bar.dataset.photoId);
      });

      wireSharedPhotoReactionButtons();
    });
  });
}

/* Forsiden viser de 3 siste bildene som små fliser. Alt som er delt ligger i
   arkivet (knappen under), 24 om gangen. Slett ligger i bildevisningen. */
const PHOTO_FEED_COUNT = 3;
const PHOTO_ARCHIVE_PAGE = 24;
const sharedPhotoStore = new Map();
let photoArchiveShown = 0;

function photoDateText(photo) {
  if (!photo.created_at) return "";
  return new Date(photo.created_at).toLocaleDateString("nb-NO", { day: "numeric", month: "short" });
}

function canDeleteSharedPhoto(photo) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  return !!currentEmployee.is_admin || currentEmployee.name === photo.author;
}

async function loadSharedPhotos() {
  if (!photoShareFeed) return;

  const [sharedPhotosResult] = await Promise.all([
    supabaseClient
      .from("kbfb_shared_photos")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(PHOTO_FEED_COUNT),
    loadPhotoReactionsFromSupabase()
  ]);

  const { data, error } = sharedPhotosResult;

  if (error) {
    console.error("Kunne ikke hente delte bilder:", error);
    return;
  }

  if (!data.length) {
    photoShareFeed.innerHTML = `<p class="muted">Ingen bilder delt ennå. Vær den første!</p>`;
    return;
  }

  data.forEach(photo => sharedPhotoStore.set(String(photo.id), photo));

  photoShareFeed.innerHTML = `
    <div class="photo-feed-grid">
      ${data.map(photo => `
        <div class="compact-item photo-tile">
          <img class="shared-photo-img" data-photo-open="${photo.id}" src="${photo.photo_url}" alt="${escapeHtml(photo.caption || "Delt bilde")}" loading="lazy" />
          <strong class="photo-tile-author">${avatarSpanFor(photo.author, "avatar-tiny")}${escapeHtml(photo.author)}</strong>
          ${photo.caption ? `<span class="photo-tile-caption">${escapeHtml(photo.caption)}</span>` : ""}
          ${renderPhotoReactionBar(photo.id)}
        </div>
      `).join("")}
    </div>
  `;

  photoShareFeed.querySelectorAll("[data-photo-open]").forEach(img => {
    img.addEventListener("click", () => openPhotoLightbox(sharedPhotoStore.get(img.dataset.photoOpen)));
  });

  wireSharedPhotoReactionButtons();
}

// Arkiv: alle delte bilder, nyeste først, en side om gangen.
async function loadPhotoArchive(reset = false) {
  const box = document.getElementById("photoArchive");
  if (!box) return;

  if (reset) {
    photoArchiveShown = 0;
    box.innerHTML = `<div class="photo-archive-grid"></div><button type="button" class="secondary-btn" id="photoArchiveMore" hidden>Vis flere</button>`;
    document.getElementById("photoArchiveMore").addEventListener("click", () => loadPhotoArchive(false));
  }

  const from = photoArchiveShown;
  const { data, error } = await supabaseClient
    .from("kbfb_shared_photos")
    .select("*")
    .order("created_at", { ascending: false })
    .range(from, from + PHOTO_ARCHIVE_PAGE - 1);

  if (error) {
    console.error("Kunne ikke hente bildearkivet:", error);
    box.innerHTML = `<p class="muted">Kunne ikke hente arkivet. Prøv igjen senere.</p>`;
    return;
  }

  const grid = box.querySelector(".photo-archive-grid");
  if (!data.length && !from) {
    grid.innerHTML = `<p class="muted">Ingen bilder delt ennå.</p>`;
    return;
  }

  data.forEach(photo => sharedPhotoStore.set(String(photo.id), photo));
  photoArchiveShown += data.length;

  grid.insertAdjacentHTML("beforeend", data.map(photo => `
    <button type="button" class="photo-archive-item" data-photo-open="${photo.id}" title="${escapeHtml(photo.caption || "")}">
      <img src="${photo.photo_url}" alt="${escapeHtml(photo.caption || "Delt bilde")}" loading="lazy" />
      <small>${escapeHtml(photoDateText(photo))} · ${escapeHtml(photo.author)}</small>
    </button>
  `).join(""));

  grid.querySelectorAll("[data-photo-open]:not([data-bound])").forEach(item => {
    item.dataset.bound = "1";
    item.addEventListener("click", () => openPhotoLightbox(sharedPhotoStore.get(item.dataset.photoOpen)));
  });

  document.getElementById("photoArchiveMore").hidden = data.length < PHOTO_ARCHIVE_PAGE;
}

// Stort bilde med tekst. Den som la ut bildet (og admin) kan slette det her.
function openPhotoLightbox(photo) {
  if (!photo) return;

  const isAdminUser = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;

  const overlay = document.createElement("div");
  overlay.className = "photo-lightbox";
  overlay.innerHTML = `
    <figure class="photo-lightbox-fig">
      <img src="${escapeHtml(photo.photo_url)}" alt="" />
      <figcaption>
        <strong>${escapeHtml(photo.author)}</strong> · ${escapeHtml(photoDateText(photo))}
        ${photo.caption ? `<br />${escapeHtml(photo.caption)}` : ""}
        <span class="photo-lightbox-actions">
          ${isAdminUser ? `<button type="button" class="secondary-btn photo-lightbox-hero" disabled>Sjekker ...</button>` : ""}
          ${canDeleteSharedPhoto(photo) ? `<button type="button" class="kitchen-delete photo-lightbox-delete">Slett bildet</button>` : ""}
        </span>
      </figcaption>
    </figure>
  `;

  overlay.addEventListener("click", () => overlay.remove());

  // Admin: legg bildet i (eller ta det ut av) forsidebilde-rotasjonen.
  const heroButton = overlay.querySelector(".photo-lightbox-hero");
  if (heroButton) {
    const inRotation = () => heroPhotosCache.filter(item => item.photo_url === photo.photo_url);
    const showState = () => {
      heroButton.disabled = false;
      heroButton.textContent = inRotation().length ? "I forsidebilde-rotasjonen ✓ (fjern)" : "Legg i forsidebilde-rotasjonen";
    };

    loadHeroPhotosFromSupabase().then(showState);

    heroButton.addEventListener("click", async event => {
      event.stopPropagation();
      heroButton.disabled = true;

      const existing = inRotation();
      const { error } = existing.length
        ? await supabaseClient.from("kbfb_hero_photos").delete().in("id", existing.map(item => item.id))
        : await supabaseClient.from("kbfb_hero_photos").insert([{ photo_url: photo.photo_url, uploaded_by: photo.author }]);

      if (error) {
        console.error("Kunne ikke endre forsidebilde-rotasjonen:", error);
        alert("Kunne ikke endre forsidebilde-rotasjonen: " + describeSupabaseError(error));
      }

      await loadHeroPhotosFromSupabase();
      showState();
      if (!error && typeof renderHeroPhotoList === "function") renderHeroPhotoList();
    });
  }

  overlay.querySelector(".photo-lightbox-delete")?.addEventListener("click", async event => {
    event.stopPropagation();
    if (!confirm("Slette dette bildet?")) return;

    const { error } = await supabaseClient.from("kbfb_shared_photos").delete().eq("id", photo.id);
    if (error) {
      console.error("Kunne ikke slette bilde:", error);
      alert("Kunne ikke slette bildet.");
      return;
    }

    sharedPhotoStore.delete(String(photo.id));
    overlay.remove();
    await loadSharedPhotos();
    if (!document.getElementById("photoArchive")?.hidden) await loadPhotoArchive(true);
  });

  document.body.appendChild(overlay);
}

// Skalerer ned til maks 1800 px på lengste side og lagrer som JPEG.
// Faller tilbake til originalfilen hvis nettleseren ikke klarer å
// dekode bildet (da får man den vanlige feilmeldingen fra opplastingen).
async function prepareImageForUpload(file, maxSide = 1800, quality = 0.85) {
  try {
    let bitmap;
    if (window.createImageBitmap) {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => createImageBitmap(file));
    } else {
      bitmap = await new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = reject;
        img.src = url;
      });
    }

    const width = bitmap.width;
    const height = bitmap.height;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "bilde";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch (error) {
    console.warn("Kunne ikke forminske bildet, laster opp originalen:", error);
    return file;
  }
}

if (photoShareForm) {
  photoShareForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (typeof currentEmployee === "undefined" || !currentEmployee) {
      if (photoShareStatus) photoShareStatus.textContent = "Fant ikke innlogget bruker. Prøv å laste siden på nytt.";
      return;
    }

    const originalFile = photoShareInput.files[0];
    if (!originalFile) return;

    if (photoShareStatus) photoShareStatus.textContent = "Laster opp...";

    // Mobilbilder (iPhone: HEIC, 12+ megapiksler) gjøres om til en vanlig,
    // mindre JPEG før opplasting - raskere på mobilnett, vises overalt,
    // og unngår feil med store eller uvanlige filformater.
    const file = await prepareImageForUpload(originalFile);

    const extension = file.type === "image/jpeg" ? "jpg" : ((file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg");
    const filePath = `${currentEmployee.id}-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabaseClient.storage
      .from("shared-photos")
      .upload(filePath, file, { contentType: file.type || "image/jpeg" });

    if (uploadError) {
      console.error("Kunne ikke laste opp bilde:", uploadError);
      if (photoShareStatus) {
        photoShareStatus.textContent = `Kunne ikke laste opp bilde (${uploadError.message || "ukjent feil"}). Prøv å logge ut og inn igjen, eller et annet bilde.`;
      }
      return;
    }

    const { data: publicUrlData } = supabaseClient.storage
      .from("shared-photos")
      .getPublicUrl(filePath);

    const { error } = await supabaseClient.from("kbfb_shared_photos").insert([{
      author: currentEmployee.name,
      photo_url: publicUrlData.publicUrl,
      caption: photoShareCaption.value.trim() || null
    }]);

    if (error) {
      console.error("Kunne ikke dele bilde:", error);
      if (photoShareStatus) photoShareStatus.textContent = "Kunne ikke dele bilde. Prøv igjen.";
      return;
    }

    let statusText = "Bilde delt!";

    const alsoForHero = document.getElementById("photoShareForHero")?.checked;
    if (alsoForHero) {
      const { error: heroError } = await supabaseClient.from("kbfb_hero_photos").insert([{
        photo_url: publicUrlData.publicUrl,
        uploaded_by: currentEmployee.name
      }]);

      if (heroError) {
        console.error("Kunne ikke legge bilde i forsidebilde-rotasjonen:", heroError);
        statusText = "Bilde delt, men det kom ikke med i forsidebilde-rotasjonen.";
      } else {
        statusText = "Bilde delt og lagt i forsidebilde-rotasjonen!";
      }
    }

    photoShareForm.reset();
    if (photoShareStatus) photoShareStatus.textContent = statusText;
    await loadSharedPhotos();
  });
}

loadSharedPhotos();

document.getElementById("photoArchiveToggle")?.addEventListener("click", event => {
  const box = document.getElementById("photoArchive");
  if (!box) return;

  const opening = box.hidden;
  box.hidden = !opening;
  event.currentTarget.textContent = opening ? "Skjul arkivet" : "Se arkivet";

  if (opening && !box.dataset.loaded) {
    box.dataset.loaded = "1";
    loadPhotoArchive(true);
  }
});

/* ---------- FORSIDEBILDER (admin-styrt rundgang i hero øverst på Hjem) ---------- */

let heroPhotosCache = [];

// "Vis dette nå" løfter et bilde fremst i rotasjonen i dette antall timer,
// så fortsetter den vanlige rotasjonen av seg selv.
const HERO_PIN_HOURS = 24;

function heroPinExpiresAt(photo) {
  if (!photo.pinned || !photo.pinned_at) return null;
  return new Date(new Date(photo.pinned_at).getTime() + HERO_PIN_HOURS * 3600 * 1000);
}

function isHeroPinActive(photo) {
  const expires = heroPinExpiresAt(photo);
  return !!expires && expires > new Date();
}

async function loadHeroPhotosFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_hero_photos")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Kunne ikke hente forsidebilder:", error);
    return [];
  }

  heroPhotosCache = data || [];
  return heroPhotosCache;
}

function renderHeroPhotoList() {
  const container = document.getElementById("heroPhotoList");
  if (!container) return;

  container.innerHTML = heroPhotosCache.length
    ? heroPhotosCache.map(photo => {
        const active = isHeroPinActive(photo);
        const until = active
          ? heroPinExpiresAt(photo).toLocaleString("nb-NO", { weekday: "short", hour: "2-digit", minute: "2-digit" })
          : "";
        return `
        <div class="compact-item">
          <img src="${photo.photo_url}" alt="" style="width: 160px; height: 90px; object-fit: cover; border-radius: 10px; display: block;" />
          ${photo.uploaded_by ? `<span class="muted">Fra ${escapeHtml(photo.uploaded_by)}</span>` : ""}
          ${active ? `<strong>📌 Vises nå, så fortsetter rotasjonen (til ${until})</strong>` : ""}
          <div style="display: flex; gap: 6px; margin-top: 6px;">
            <button class="secondary-btn" data-hero-pin-id="${photo.id}" data-hero-pinned="${active ? "1" : ""}">${active ? "Fortsett rotasjonen nå" : "Vis dette nå"}</button>
            <button class="kitchen-delete" data-hero-photo-id="${photo.id}">Slett</button>
          </div>
        </div>
      `;
      }).join("")
    : `<p class="muted">Ingen bilder lagt til ennå.</p>`;

  document.querySelectorAll("[data-hero-pin-id]").forEach(button => {
    button.addEventListener("click", async () => {
      const unpinning = !!button.dataset.heroPinned;
      button.disabled = true;

      // Kun ett bilde kan være overstyrt om gangen - fjern eventuell
      // eksisterende overstyring først (unik indeks tillater bare én).
      const { error: clearError } = await supabaseClient
        .from("kbfb_hero_photos")
        .update({ pinned: false })
        .eq("pinned", true);

      let error = clearError;
      if (!error && !unpinning) {
        ({ error } = await supabaseClient
          .from("kbfb_hero_photos")
          .update({ pinned: true, pinned_at: new Date().toISOString() })
          .eq("id", button.dataset.heroPinId));
      }

      if (error) {
        console.error("Kunne ikke endre overstyring:", error);
        alert("Kunne ikke endre forsidebilde: " + describeSupabaseError(error));
      }

      await loadHeroPhotosFromSupabase();
      renderHeroPhotoList();
    });
  });

  document.querySelectorAll("[data-hero-photo-id]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Fjerne dette bildet fra forsidebilde-rotasjonen?")) return;

      const { error } = await supabaseClient
        .from("kbfb_hero_photos")
        .delete()
        .eq("id", button.dataset.heroPhotoId);

      if (error) {
        console.error("Kunne ikke fjerne forsidebilde:", error);
        alert("Kunne ikke fjerne bildet: " + describeSupabaseError(error));
        return;
      }

      await loadHeroPhotosFromSupabase();
      renderHeroPhotoList();
    });
  });
}

const heroPhotoForm = document.getElementById("heroPhotoForm");
const heroPhotoInput = document.getElementById("heroPhotoInput");
const heroPhotoStatus = document.getElementById("heroPhotoStatus");

if (heroPhotoForm) {
  heroPhotoForm.addEventListener("submit", async event => {
    event.preventDefault();

    const file = heroPhotoInput.files[0];
    if (!file) return;

    if (heroPhotoStatus) heroPhotoStatus.textContent = "Laster opp...";

    const extension = file.name.split(".").pop() || "jpg";
    const filePath = `${Date.now()}-${Math.round(Math.random() * 1e6)}.${extension}`;

    const { error: uploadError } = await supabaseClient.storage
      .from("hero-photos")
      .upload(filePath, file, { contentType: file.type || "image/jpeg" });

    if (uploadError) {
      console.error("Kunne ikke laste opp forsidebilde:", uploadError);
      if (heroPhotoStatus) heroPhotoStatus.textContent = "Kunne ikke laste opp bilde.";
      return;
    }

    const { data: publicUrlData } = supabaseClient.storage
      .from("hero-photos")
      .getPublicUrl(filePath);

    const { error } = await supabaseClient.from("kbfb_hero_photos").insert([{
      photo_url: publicUrlData.publicUrl,
      uploaded_by: typeof currentEmployee !== "undefined" ? currentEmployee?.name : null
    }]);

    if (error) {
      console.error("Kunne ikke lagre forsidebilde:", error);
      if (heroPhotoStatus) heroPhotoStatus.textContent = "Kunne ikke lagre bilde. Prøv igjen.";
      return;
    }

    heroPhotoForm.reset();
    if (heroPhotoStatus) heroPhotoStatus.textContent = "Bilde lagt til!";
    await loadHeroPhotosFromSupabase();
    renderHeroPhotoList();
  });
}

if (document.getElementById("heroPhotoList")) {
  loadHeroPhotosFromSupabase().then(renderHeroPhotoList);
}

// Dashboard: ett forsidebilde per dag i hero-headeren, byttes ved
// midnatt - samme bilde for alle som åpner siden samme dag. Faller
// tilbake til det statiske images/teamtur.jpg (via CSS-variabelens
// fallback-verdi) hvis ingen bilder er lastet opp ennå.
async function startHeroPhotoRotation() {
  const hero = document.querySelector(".forest-hero.team-photo");
  if (!hero) return;

  await loadHeroPhotosFromSupabase();
  if (!heroPhotosCache.length) return;

  // Admin kan løfte ett bilde fremst i rotasjonen ("Vis dette nå").
  // Festingen utløper etter HERO_PIN_HOURS, så rotasjonen tar over igjen.
  const pinnedPhoto = heroPhotosCache.find(isHeroPinActive);
  if (pinnedPhoto) {
    hero.style.setProperty("--hero-photo-url", `url("${pinnedPhoto.photo_url}")`);
    return;
  }

  const now = new Date();
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);

  // Bilder lagt til i dag tas ikke med før i morgen - ellers endrer
  // antall bilder på lista dagens utvalg midt på dagen (utvalget er
  // dagnummer modulo antall bilder). Er alle bildene nye i dag, brukes
  // de likevel så forsiden ikke står uten.
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const settled = heroPhotosCache.filter(p => new Date(p.created_at) < startOfToday);
  const pool = settled.length ? settled : heroPhotosCache;
  const slot = dayNumber * 2 + (now.getHours() >= 12 ? 1 : 0);
  const photo = pool[slot % pool.length];

  hero.style.setProperty("--hero-photo-url", `url("${photo.photo_url}")`);
}

startHeroPhotoRotation();

/* ---------- HYGGELIG BESKJED ---------- */

const kindMessageForm = document.getElementById("kindMessageForm");
const kindMessageText = document.getElementById("kindMessageText");
const kindMessageFeed = document.getElementById("kindMessageFeed");

async function loadKindMessages() {
  if (!kindMessageFeed) return;

  const { data, error } = await supabaseClient
    .from("kbfb_kind_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(3);

  if (error) {
    console.error("Kunne ikke hente hyggelige beskjeder:", error);
    return;
  }

  if (!data.length) {
    kindMessageFeed.innerHTML = `<p class="muted">Ingen hyggelige beskjeder ennå. Vær den første!</p>`;
    return;
  }

  const isAdmin = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;

  kindMessageFeed.innerHTML = data.map(msg => `
    <div class="compact-item">
      <strong>${avatarSpanFor(msg.author, "avatar-tiny")}${escapeHtml(msg.author)}</strong>
      <span>${escapeHtml(msg.text)}</span>
      ${(isAdmin || (typeof currentEmployee !== "undefined" && currentEmployee?.name === msg.author)) ? `<button class="kitchen-delete" data-kind-message-id="${msg.id}" style="margin-top: 4px;">Slett</button>` : ""}
    </div>
  `).join("");

  document.querySelectorAll("[data-kind-message-id]").forEach(button => {
    button.addEventListener("click", async () => {
      await supabaseClient.from("kbfb_kind_messages").delete().eq("id", button.dataset.kindMessageId);
      await loadKindMessages();
    });
  });
}

if (kindMessageForm) {
  kindMessageForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (typeof currentEmployee === "undefined" || !currentEmployee) {
      alert("Fant ikke innlogget bruker. Prøv å laste siden på nytt.");
      return;
    }

    const { error } = await supabaseClient
      .from("kbfb_kind_messages")
      .insert([{ author: currentEmployee.name, text: kindMessageText.value.trim() }]);

    if (error) {
      console.error("Kunne ikke sende hyggelig beskjed:", error);
      alert("Kunne ikke sende. Prøv igjen.");
      return;
    }

    kindMessageForm.reset();
    await loadKindMessages();
  });
}

loadTodayShiftsForDashboard();
loadDashboardWeather();
loadKindMessages();

/* ---------- DIREKTE BESKJED (admin -> én ansatt) ----------
   Unlike Hyggelig beskjed (public feed), this is private: one admin-sent
   line to one specific person, so a quick "ja, alt ok" doesn't need a
   separate SMS/e-post. Shown as a banner on Hjem until marked read, plus
   an immediate push nudge via the existing push pipeline. */

const directMessageForm = document.getElementById("directMessageForm");
const directMessageTo = document.getElementById("directMessageTo");
const directMessageText = document.getElementById("directMessageText");
const directMessageStatus = document.getElementById("directMessageStatus");

// "Alle ansatte" appended after the real names (not via populateEmployeeSelect's
// own includeAll, which would put it first and risk it being the accidental
// default) - Velg ansatt stays the first/default option either way.
function populateDirectMessageToSelect() {
  populateEmployeeSelect("directMessageTo", { includeBlank: true, blankText: "Velg ansatt" });
  if (directMessageTo) directMessageTo.innerHTML += `<option value="all">👥 Alle ansatte</option>`;
}

if (directMessageTo) populateDirectMessageToSelect();

if (directMessageForm) {
  directMessageForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (typeof currentEmployee === "undefined" || !currentEmployee) return;

    const toName = directMessageTo.value;
    const text = directMessageText.value.trim();
    if (!toName || !text) return;

    const recipients = toName === "all"
      ? employeesCache.filter(e => e.role !== "Gjest" && e.name !== currentEmployee.name).map(e => e.name)
      : [toName];
    if (!recipients.length) return;

    const { error } = await supabaseClient.from("kbfb_direct_messages").insert(
      recipients.map(name => ({ to_name: name, from_name: currentEmployee.name, text }))
    );

    if (error) {
      console.error("Kunne ikke sende beskjed:", error);
      if (directMessageStatus) directMessageStatus.textContent = "Kunne ikke sende. Prøv igjen.";
      return;
    }

    directMessageForm.reset();
    const baseStatus = toName === "all" ? `Sendt til ${recipients.length} ansatte ✓` : "Sendt ✓";
    if (directMessageStatus) directMessageStatus.textContent = `${baseStatus} Sender varsel ...`;

    const push = await sendPushNotification(recipients, `Beskjed fra ${currentEmployee.name}`, text, "dashboard.html");

    // Beskjeden ligger uansett på Hjem til mottakeren har trykket "Lest";
    // her sier vi ærlig om telefonvarselet også kom fram.
    let pushStatus;
    if (push.error) pushStatus = "Varselet til telefon feilet - beskjeden ligger på Hjem.";
    else if (push.sent === 0) pushStatus = "Ingen telefonvarsel (ingen har skrudd på varsler) - beskjeden ligger på Hjem.";
    else pushStatus = `Telefonvarsel levert til ${push.sent} ${push.sent === 1 ? "enhet" : "enheter"}.`;

    if (directMessageStatus) {
      directMessageStatus.textContent = `${baseStatus} ${pushStatus}`;
      setTimeout(() => { directMessageStatus.textContent = ""; }, 8000);
    }
  });
}

let myDirectMessagesCache = [];

async function loadMyDirectMessages() {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;
  if (!document.getElementById("dashboardMessagesBanner")) return;

  const { data, error } = await supabaseClient
    .from("kbfb_direct_messages")
    .select("*")
    .eq("to_name", currentEmployee.name)
    .eq("read", false)
    .order("created_at");

  if (error) {
    console.error("Kunne ikke hente beskjeder:", error);
    return;
  }

  myDirectMessagesCache = data || [];
  renderMyDirectMessages();
  loadHomeNavBadge();
}

function renderMyDirectMessages() {
  const banner = document.getElementById("dashboardMessagesBanner");
  const list = document.getElementById("dashboardMessagesList");
  if (!banner || !list) return;

  if (!myDirectMessagesCache.length) {
    banner.style.display = "none";
    return;
  }

  banner.style.display = "block";
  list.innerHTML = myDirectMessagesCache.map(msg => `
    <div class="message-banner-item">
      <span>${escapeHtml(msg.from_name)}: "${escapeHtml(msg.text)}"</span>
      <button type="button" class="secondary-btn" data-message-read-id="${msg.id}">Lest ✓</button>
    </div>
  `).join("");

  list.querySelectorAll("[data-message-read-id]").forEach(button => {
    button.addEventListener("click", async () => {
      await supabaseClient
        .from("kbfb_direct_messages")
        .update({ read: true })
        .eq("id", button.dataset.messageReadId);

      await loadMyDirectMessages();
    });
  });
}

loadMyDirectMessages();

function updateDashboardWeek() {
  if (!dashboardWeekTitle || !dashboardWeekDates) return;

  const weekNumber = getWeekNumber(dashboardViewedWeekStart);
  const friday = addDays(dashboardViewedWeekStart, 4);

  dashboardWeekTitle.textContent = `Uke ${weekNumber}`;
  dashboardWeekDates.textContent = `${formatShortDate(dashboardViewedWeekStart)}–${formatShortDate(friday)} · Ukas oversikt`;

  renderDashboardEvents();
  renderDashboardKitchenNotes();
}

if (dashboardPrevWeek) {
  dashboardPrevWeek.addEventListener("click", () => {
    dashboardViewedWeekStart = addWeeks(dashboardViewedWeekStart, -1);
    updateDashboardWeek();
  });
}

if (dashboardNextWeek) {
  dashboardNextWeek.addEventListener("click", () => {
    dashboardViewedWeekStart = addWeeks(dashboardViewedWeekStart, 1);
    updateDashboardWeek();
  });
}

if (dashboardCurrentWeek) {
  dashboardCurrentWeek.addEventListener("click", () => {
    dashboardViewedWeekStart = new Date(dashboardRealWeekStart);
    updateDashboardWeek();
  });
}

updateDashboardWeek();

let shiftsCache = [];

async function loadShiftsFromSupabase() {
  const weekKey = getCurrentWeekKey();

  const { data, error } = await supabaseClient
    .from("kbfb_shifts")
    .select("*")
    .eq("week_start", weekKey);

  if (error) {
    console.error("Kunne ikke hente vakter:", error);
    return [];
  }

  shiftsCache = data || [];
  return shiftsCache;
}
async function renderMonthView() {
  if (!monthViewContent) return;

  const shifts = await loadMonthShiftsFromSupabase();

  if (!shifts.length) {
    monthViewContent.innerHTML = `<p class="muted">Ingen vakter denne måneden.</p>`;
    return;
  }

  const grouped = {};

  shifts.forEach(shift => {
    if (!grouped[shift.employee]) {
      grouped[shift.employee] = [];
    }

    grouped[shift.employee].push(shift);
  });

  monthViewContent.innerHTML = Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([employee, employeeShifts]) => `
      <div class="month-employee-card">
        <h3>${employee}</h3>

        ${employeeShifts
          .sort((a, b) =>
            a.week_start.localeCompare(b.week_start) ||
            a.day_index - b.day_index
          )
          .map(shift => {
            const dayKey = toDateKey(addDays(new Date(shift.week_start + "T12:00:00"), shift.day_index));
            const holiday = holidayName(dayKey);
            return `
            <div class="compact-item${holiday ? " compact-item-holiday" : ""}">
              <strong>${formatMonthShiftDate(shift.week_start, shift.day_index)}</strong>
              <span>${holiday ? `Fri · ${escapeHtml(holiday)}` : escapeHtml(shift.shift_value) || "-"}</span>
            </div>
          `;
          })
          .join("")}
      </div>
    `)
    .join("");
}

function formatMonthShiftDate(weekStart, dayIndex) {
  const date = addDays(new Date(weekStart + "T12:00:00"), dayIndex);
  return date.toLocaleDateString("no-NO", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit"
  });
}
async function loadMonthShiftsFromSupabase() {
  const monthKey = toMonthKey(viewedWeekStart);

  const { data, error } = await supabaseClient
    .from("kbfb_shifts")
    .select("*")
    .gte("week_start", `${monthKey}-01`)
    .lt("week_start", `${monthKey}-32`);

  if (error) {
    console.error(error);
    return [];
  }

  return data || [];
}

async function saveShiftToSupabase(shift) {
  const existing = shiftsCache.find(item =>
    item.week_start === shift.week_start &&
    item.department === shift.department &&
    item.employee === shift.employee &&
    item.day_index === shift.day_index
  );

  if (existing) {
    const { error } = await supabaseClient
      .from("kbfb_shifts")
      .update({
        shift_value: shift.shift_value
      })
      .eq("id", existing.id);

    if (error) {
      console.error(error);
    }

    return;
  }

  const { error } = await supabaseClient
    .from("kbfb_shifts")
    .insert([shift]);

  if (error) {
    console.error(error);
  }
}

// Marking a vaktcelle "SYK" or "SB" auto-logs it as Egenmelding /
// Omsorgsdager on Ferie/avspasering too, so fravær doesn't quietly go
// uncounted just because nobody remembered the separate step. Checked by
// date range, not just an exact start_date match - a manually entered
// multi-day record still needs to "cover" every day in it, otherwise a
// day in the middle of that range looked uncovered here and got a
// second, overlapping record created on top of the one already covering
// it. matchTypes is its own list (not always [type]) so SYK still treats
// an existing Sykemelding as covering the day, same as before.
// Nabo-arbeidsdag (hopper over lørdag/søndag), brukt for å slå sammen
// sykedager som henger sammen til én føring.
function neighbourWorkday(dateKey, direction) {
  const date = new Date(dateKey + "T12:00:00");
  do {
    date.setDate(date.getDate() + direction);
  } while (date.getDay() === 0 || date.getDay() === 6);
  return toDateKey(date);
}

async function ensureSickAbsenceForShift(name, dateKey, type = "Egenmelding", matchTypes = ["Egenmelding", "Sykemelding"], status = "Registrert", note = "Registrert automatisk fra vaktplanen") {
  const { data: existing, error: selectError } = await supabaseClient
    .from("kbfb_absences")
    .select("id, type, status, start_date, end_date")
    .eq("name", name)
    .in("type", matchTypes);

  if (selectError) {
    console.error("Kunne ikke sjekke eksisterende fravær:", selectError);
    return;
  }

  const active = (existing || []).filter(record => record.status !== "Avslått");

  const alreadyCovered = active.some(record =>
    dateKey >= record.start_date && dateKey <= (record.end_date || record.start_date)
  );

  if (alreadyCovered) return;

  // SYK mandag og tirsdag = ÉN egenmelding på to dager, ikke to. Henger
  // dagen sammen med en eksisterende føring (dagen før/etter, helg hoppes
  // over), forlenges den i stedet for å lage en ny.
  const before = active.find(record => record.type === type && (record.end_date || record.start_date) === neighbourWorkday(dateKey, -1));
  const after = active.find(record => record.type === type && record.start_date === neighbourWorkday(dateKey, 1));

  if (before || after) {
    const target = before || after;
    const update = before ? { end_date: after ? (after.end_date || after.start_date) : dateKey } : { start_date: dateKey };
    const { error: updateError } = await supabaseClient.from("kbfb_absences").update(update).eq("id", target.id);
    if (updateError) {
      console.error(`Kunne ikke forlenge ${type.toLowerCase()} fra vaktplanen:`, updateError);
      return;
    }
    // Dagen fylte et hull mellom to føringer - de er nå én.
    if (before && after) {
      await supabaseClient.from("kbfb_absences").delete().eq("id", after.id);
    }
    return;
  }

  const { error: insertError } = await supabaseClient.from("kbfb_absences").insert([{
    name,
    type,
    start_date: dateKey,
    end_date: dateKey,
    status,
    note
  }]);

  if (insertError) {
    console.error(`Kunne ikke opprette ${type.toLowerCase()} fra vaktplanen:`, insertError);
  }
}

// Motsatt av ensureSickAbsenceForShift: ble vaktcellen endret bort fra SYK /
// SB / Perm u/lønn (f.eks. satt feil først), fjernes dagen fra føringen som
// vaktplanen selv laget. Bare føringer med vaktplanens egne notater røres,
// så noe du har ført for hånd blir stående. Ligger dagen i midten av en
// lengre føring, deles den i to.
const SHIFT_AUTO_NOTES = ["Registrert automatisk fra vaktplanen", "Satt i vaktplanen"];

async function removeAutoAbsenceForShift(name, dateKey, type) {
  const { data: existing, error: selectError } = await supabaseClient
    .from("kbfb_absences")
    .select("*")
    .eq("name", name)
    .eq("type", type)
    .lte("start_date", dateKey)
    .gte("end_date", dateKey);

  if (selectError) {
    console.error("Kunne ikke sjekke fravær som skal fjernes:", selectError);
    return;
  }

  const records = (existing || []).filter(record =>
    record.status !== "Avslått" && SHIFT_AUTO_NOTES.includes(record.note)
  );

  for (const record of records) {
    const start = record.start_date;
    const end = record.end_date || record.start_date;
    const prev = neighbourWorkday(dateKey, -1);
    const next = neighbourWorkday(dateKey, 1);
    const hasBefore = dateKey > start && prev >= start;
    const hasAfter = dateKey < end && next <= end;

    let error = null;
    if (!hasBefore && !hasAfter) {
      ({ error } = await supabaseClient.from("kbfb_absences").delete().eq("id", record.id));
    } else if (!hasBefore) {
      ({ error } = await supabaseClient.from("kbfb_absences").update({ start_date: next }).eq("id", record.id));
    } else if (!hasAfter) {
      ({ error } = await supabaseClient.from("kbfb_absences").update({ end_date: prev }).eq("id", record.id));
    } else {
      ({ error } = await supabaseClient.from("kbfb_absences").update({ end_date: prev }).eq("id", record.id));
      if (!error) {
        const { id, created_at, ...copy } = record;
        ({ error } = await supabaseClient.from("kbfb_absences").insert([{ ...copy, start_date: next, end_date: end }]));
      }
    }

    if (error) console.error("Kunne ikke fjerne dagen fra føringen:", error);
  }
}

/* ---------- VAKTLISTE MED DROPDOWN ---------- */

const employeeFilter = document.getElementById("employeeFilter");
const departmentFilter = document.getElementById("departmentFilter");
const dateSearch = document.getElementById("dateSearch");
const weekEvents = document.getElementById("weekEvents");

const weekTitle = document.getElementById("weekTitle");
const weekDates = document.getElementById("weekDates");
const prevWeekBtn = document.getElementById("prevWeek");
const nextWeekBtn = document.getElementById("nextWeek");
const currentWeekBtn = document.getElementById("currentWeek");
const weekViewBtn = document.getElementById("weekViewBtn");
const monthViewBtn = document.getElementById("monthViewBtn");
const monthViewSection = document.getElementById("monthViewSection");
const monthViewContent = document.getElementById("monthViewContent");

let viewedWeekStart = getMonday(new Date());
const realCurrentWeekStart = getMonday(new Date());

const shiftValues = ["", "TV", "TM", "MV", "SV", "F", "AVS", "Tjenestefri", "Velferdsperm", "Perm u/lønn", "PLANDAG", "SYK", "SB", "Lånt til RB", "Lånt til SF", "ANNET"];

/* ---------- LÅNT TIL ANNEN AVDELING ----------
   Velger du "Lånt til RB" i en SF-ansatts rute (eller "Lånt til SF" hos en
   RB-ansatt), dukker personen opp som en egen rad i den andre avdelingens
   vaktliste den dagen, der du velger vakt. Raden lagres som en vanlig vakt
   med "Lån: Navn" som ansatt, så den ikke blandes med personens egne vakter. */
const LOAN_TARGET = { "Lånt til RB": "Regnbuen", "Lånt til SF": "Sommerfuglen" };
const LOAN_FOR_DEPARTMENT = { Sommerfuglen: "Lånt til RB", Regnbuen: "Lånt til SF" };
const LOAN_SHORT = { Sommerfuglen: "SF", Regnbuen: "RB" };
const LOAN_PREFIX = "Lån: ";

function loanDisplayName(employee) {
  return String(employee || "").startsWith(LOAN_PREFIX) ? String(employee).slice(LOAN_PREFIX.length) : employee;
}

// Tegner en rad for hver som er lånt inn til avdelingen denne uka.
function renderLoanRows() {
  document.querySelectorAll("tr[data-loan]").forEach(row => row.remove());

  const weekKey = getCurrentWeekKey();
  const markers = shiftsCache.filter(item => item.week_start === weekKey && LOAN_TARGET[item.shift_value]);

  document.querySelectorAll(".department-table").forEach(table => {
    const body = table.querySelector("tbody");
    const first = body?.querySelector("tr[data-department]");
    if (!first) return;

    const department = first.dataset.department;
    const mine = markers.filter(marker => LOAN_TARGET[marker.shift_value] === department);
    const names = [...new Set(mine.map(marker => marker.employee))];
    const anchor = body.querySelector(".support-row");

    names.forEach(name => {
      const days = new Set(mine.filter(marker => marker.employee === name).map(marker => marker.day_index));
      const home = mine.find(marker => marker.employee === name)?.department;

      const row = document.createElement("tr");
      row.dataset.employee = LOAN_PREFIX + name;
      row.dataset.department = department;
      row.dataset.loan = "1";
      row.className = "loan-row";
      row.innerHTML =
        `<td class="person"><span class="avatar">${escapeHtml(name.charAt(0))}</span>${escapeHtml(name)} <small class="muted">lånt fra ${escapeHtml(LOAN_SHORT[home] || "")}</small></td>` +
        [0, 1, 2, 3, 4].map(day => `<td class="shift-cell" data-default="" ${days.has(day) ? "" : 'data-loan-off="1"'}></td>`).join("");

      body.insertBefore(row, anchor || null);
    });
  });
}

async function removeLoanShift(homeEmployee, targetDepartment, weekStart, dayIndex) {
  const { error } = await supabaseClient
    .from("kbfb_shifts")
    .delete()
    .eq("week_start", weekStart)
    .eq("department", targetDepartment)
    .eq("employee", LOAN_PREFIX + homeEmployee)
    .eq("day_index", dayIndex);

  if (error) console.error("Kunne ikke fjerne lånt vakt:", error);
}

function getCurrentWeekKey() {
  return toDateKey(viewedWeekStart);
}

// Free-text shift cells (ANNET, vikar time, foreldre/ekstra) used to be
// single-line <input>s, which cut off longer notes. A one-row textarea
// that grows with its content shows the whole text. Enter is blocked so
// the saved value stays a single line, same as before.
function createShiftTextField() {
  const field = document.createElement("textarea");
  field.rows = 1;
  field.className = "custom-shift-input";
  field.addEventListener("input", () => fitShiftTextField(field));
  field.addEventListener("focus", () => fitShiftTextField(field));
  field.addEventListener("keydown", event => {
    if (event.key === "Enter") event.preventDefault();
  });
  return field;
}

function fitShiftTextField(field) {
  if (!field.offsetParent) return; // hidden row - resized on focus/show
  field.style.height = "auto";
  field.style.height = `${field.scrollHeight + 2}px`;
}

function fitAllShiftTextFields() {
  requestAnimationFrame(() => {
    document.querySelectorAll("textarea.custom-shift-input").forEach(fitShiftTextField);
  });
}

function getShiftSelectClass(value) {
  if (value === "TV") return "tv";
  if (value === "TM") return "tm";
  if (value === "MV") return "mv";
  if (value === "SM") return "sm";
  if (value === "SV") return "sv";
  if (value === "PT") return "pt";
  if (value === "F" || value === "AVS" || value === "TJ" || value === "Tjenestefri" || value === "Velferdsperm" || value === "Perm u/lønn" || value === "PERM" || value === "PLANDAG" || value === "SYK" || value === "SB") return "free";
  if (LOAN_TARGET[value]) return "office";
  if (value === "KONTOR" || value === "MØTE") return "office";
  if (value === "ANNET") return "custom";
  return "";
}

// On the vaktplan grid, rows carry the employee's own color (see
// applyEmployeeRowColors) instead of the shift type - so here we just
// reset to a neutral, legible style rather than coloring by shift value.
function colorShiftSelect(select) {
  // Row color replaces shift-type coloring for regular shifts - but
  // "unavailable" (F/AVS/TJ/PERM/PLANDAG) still needs to read as red at a
  // glance regardless of whose row it's on, so that one signal survives.
  // ANNET: ikke fargelegg hele ruta, teksten du skriver er det som teller.
  if (select.value === "ANNET") {
    select.className = "shift-select custom";
    select.style.background = "";
    select.style.color = "";
    return;
  }

  const isUnavailable = getShiftSelectClass(select.value) === "free";
  select.className = isUnavailable ? "shift-select free" : "shift-select neutral";

  select.style.background = "";
  select.style.color = "";
  if (!isUnavailable) {
    const row = select.closest("tr[data-employee]");
    const employee = row && employeesCache.find(item => item.name === row.dataset.employee);
    const color = colorForEmployee(employee);
    if (color) {
      select.style.background = darkenEmployeeColor(color);
      select.style.color = "white";
    }
  }
}

// Whole rows on the vaktplan department tables show the employee's own
// color instead of shift-type coloring - easier to scan a person's week
// across the row. Support rows (Vikar/Foreldreinnsats/Ekstra) aren't tied
// to one person, so they're left uncolored.
//
// The row background is the soft/pastel version of their color; the name
// and the avatar ring are colored with the same darker shade used on
// their shift cells (colorShiftSelect), so the name, avatar and shifts
// read as the same color and the row background is just the paler frame
// around them.
function applyEmployeeRowColors() {
  document.querySelectorAll(".department-table tr[data-employee]").forEach(row => {
    const name = row.dataset.employee;
    if (name === "Vikar" || name === "Foreldreinnsats" || name === "Ekstra") return;

    const employee = employeesCache.find(item => item.name === name);
    const color = colorForEmployee(employee);
    const darkColor = color ? darkenEmployeeColor(color) : "";

    row.style.background = color;

    const personCell = row.querySelector(".person");
    if (personCell) personCell.style.color = darkColor;

    const avatar = personCell?.querySelector(".avatar");
    if (avatar) avatar.style.border = darkColor ? `2px solid ${darkColor}` : "";
  });
}

function buildShiftDropdowns() {
  const isAdmin = typeof currentEmployee !== "undefined" &&
    !!(currentEmployee?.is_admin || isDepartmentLeadRole(currentEmployee?.role));

  const shiftEditHelp = document.getElementById("shiftEditHelp");
  if (shiftEditHelp) shiftEditHelp.style.display = isAdmin ? "" : "none";

  renderLoanRows();
  applyEmployeeRowColors();

  document.querySelectorAll(".shift-cell").forEach(cell => {
    const row = cell.closest("tr");

    // Lånt inn: bare dagene personen er lånt ut har vakt.
    if (cell.dataset.loanOff === "1") {
      cell.innerHTML = `<span class="muted">–</span>`;
      return;
    }

    const dayIndex =
      Array.from(row.querySelectorAll(".shift-cell")).indexOf(cell);

    const existingShift = shiftsCache.find(item =>
      item.week_start === getCurrentWeekKey() &&
      item.department === row.dataset.department &&
      item.employee === row.dataset.employee &&
      item.day_index === dayIndex
    );

    const defaultValue =
      existingShift?.shift_value ||
      cell.dataset.default ||
      "";

    if (!isAdmin) {
      cell.innerHTML = "";
      const badge = document.createElement("span");
      const isUnavailable = getShiftSelectClass(defaultValue) === "free";
      badge.className = isUnavailable ? "badge free" : "badge neutral";
      badge.textContent = defaultValue || "—";
      if (!isUnavailable) {
        const employee = employeesCache.find(item => item.name === row.dataset.employee);
        const color = colorForEmployee(employee);
        if (color) {
          badge.style.background = darkenEmployeeColor(color);
          badge.style.color = "white";
        }
      }
      cell.appendChild(badge);
      return;
    }

    const isVikarRow = row.dataset.employee === "Vikar";
    const isParentRow = row.dataset.employee === "Foreldreinnsats";
    const isExtraRow = row.dataset.employee === "Ekstra";

    if (isParentRow || isExtraRow) {
      cell.innerHTML = "";

      const freeTextInput = createShiftTextField();
      freeTextInput.placeholder = isExtraRow ? "Navn på ansatt, f.eks. Benjamin" : "Navn på forelder";
      freeTextInput.style.display = "block";
      freeTextInput.value = defaultValue;

      freeTextInput.addEventListener("input", async () => {
        await saveShiftToSupabase({
          week_start: getCurrentWeekKey(),
          department: row.dataset.department,
          employee: row.dataset.employee,
          day_index: dayIndex,
          shift_value: freeTextInput.value.trim()
        });

        await loadShiftsFromSupabase();
        updateShiftHeadcounts();
      });

      cell.appendChild(freeTextInput);
      return;
    }

    if (isVikarRow) {
      cell.innerHTML = "";

      // A saved value looks like "Kari 08:00-16:00" - split off the name
      // (if it matches someone in the pool) from the time/note that follows.
      const matchedPerson = (subPeopleCache || []).find(person =>
        defaultValue === person.name ||
        defaultValue.toLowerCase().startsWith(`${person.name.toLowerCase()} `)
      );
      const initialName = matchedPerson ? matchedPerson.name : "";
      const initialTime = matchedPerson
        ? defaultValue.slice(matchedPerson.name.length).trim()
        : defaultValue;

      const vikarPicker = document.createElement("select");
      vikarPicker.className = "vikar-picker";

      const emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "Velg vikar...";
      vikarPicker.appendChild(emptyOption);

      (subPeopleCache || []).forEach(person => {
        const option = document.createElement("option");
        option.value = person.name;
        option.textContent = person.name;
        vikarPicker.appendChild(option);
      });

      const nameChip = document.createElement("div");
      nameChip.className = "vikar-chip";

      const nameChipLabel = document.createElement("span");
      const nameChipClear = document.createElement("button");
      nameChipClear.type = "button";
      nameChipClear.className = "vikar-chip-clear";
      nameChipClear.textContent = "×";
      nameChip.appendChild(nameChipLabel);
      nameChip.appendChild(nameChipClear);

      const timeInput = createShiftTextField();
      timeInput.placeholder = "Klokkeslett, f.eks. 08:00–16:00";
      timeInput.value = initialTime;

      function setVikarName(name) {
        if (name) {
          nameChipLabel.textContent = name;
          nameChip.style.display = "flex";
          vikarPicker.style.display = "none";
        } else {
          nameChip.style.display = "none";
          vikarPicker.style.display = "block";
          vikarPicker.value = "";
        }
      }

      async function saveVikarCell() {
        const name = nameChip.style.display === "none" ? "" : nameChipLabel.textContent;
        const combined = [name, timeInput.value.trim()].filter(Boolean).join(" ").trim();

        await saveShiftToSupabase({
          week_start: getCurrentWeekKey(),
          department: row.dataset.department,
          employee: row.dataset.employee,
          day_index: dayIndex,
          shift_value: combined
        });

        await loadShiftsFromSupabase();
        updateShiftHeadcounts();
      }

      vikarPicker.addEventListener("change", async () => {
        if (!vikarPicker.value) return;
        setVikarName(vikarPicker.value);
        timeInput.focus();
        await saveVikarCell();
      });

      nameChipClear.addEventListener("click", async () => {
        setVikarName("");
        await saveVikarCell();
      });

      timeInput.addEventListener("input", saveVikarCell);

      setVikarName(initialName);

      cell.appendChild(vikarPicker);
      cell.appendChild(nameChip);
      cell.appendChild(timeInput);
      return;
    }

    const select = document.createElement("select");
    select.className = "shift-select";

    shiftValues.forEach(value => {
      if (LOAN_TARGET[value] && (row.dataset.loan || value !== LOAN_FOR_DEPARTMENT[row.dataset.department])) return;
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value === "" ? "—" : value;
      select.appendChild(option);
    });

    const customInput = createShiftTextField();
    customInput.placeholder = "11–14, Maxi, Sharlene...";
    customInput.style.display = "none";

    if (shiftValues.includes(defaultValue)) {
      select.value = defaultValue;
    } else if (defaultValue) {
      select.value = "ANNET";
      customInput.value = defaultValue;
      customInput.style.display = "block";
    }

    colorShiftSelect(select);
    select.dataset.prev = select.value;

    select.addEventListener("change", async () => {
      colorShiftSelect(select);
      const previousValue = select.dataset.prev || "";
      select.dataset.prev = select.value;

      // Byttet bort fra SYK / SB / Perm u/lønn: fjern føringen vaktplanen laget.
      const autoTypeFor = { "SYK": "Egenmelding", "SB": "Omsorgsdager", "Perm u/lønn": "Permisjon uten lønn" };
      if (autoTypeFor[previousValue] && previousValue !== select.value) {
        const previousDate = toDateKey(addDays(new Date(getCurrentWeekKey() + "T12:00:00"), dayIndex));
        await removeAutoAbsenceForShift(row.dataset.employee, previousDate, autoTypeFor[previousValue]);
        if (previousValue === "SYK") {
          await removeAutoAbsenceForShift(row.dataset.employee, previousDate, "Sykemelding");
        }
      }

      if (select.value === "ANNET") {
        customInput.style.display = "block";
        customInput.focus();
        fitShiftTextField(customInput);

        await saveShiftToSupabase({
          week_start: getCurrentWeekKey(),
          department: row.dataset.department,
          employee: row.dataset.employee,
          day_index: dayIndex,
          shift_value: customInput.value.trim()
        });

      } else {
        customInput.style.display = "none";
        customInput.value = "";

        await saveShiftToSupabase({
          week_start: getCurrentWeekKey(),
          department: row.dataset.department,
          employee: row.dataset.employee,
          day_index: dayIndex,
          shift_value: select.value
        });

        // Permisjon uten lønn: lag en godkjent føring, så den kommer i Kjør lønn.
        if (select.value === "Perm u/lønn") {
          const shiftDate = toDateKey(addDays(new Date(getCurrentWeekKey() + "T12:00:00"), dayIndex));
          await ensureSickAbsenceForShift(row.dataset.employee, shiftDate, "Permisjon uten lønn", ["Permisjon uten lønn"], "Godkjent", "Satt i vaktplanen");
        }

        if (select.value === "SYK" || select.value === "SB") {
          const shiftDate = toDateKey(addDays(new Date(getCurrentWeekKey() + "T12:00:00"), dayIndex));
          if (select.value === "SYK") {
            await ensureSickAbsenceForShift(row.dataset.employee, shiftDate);
          } else {
            await ensureSickAbsenceForShift(row.dataset.employee, shiftDate, "Omsorgsdager", ["Omsorgsdager"]);
          }
        }
      }

      // Lånt ut / ikke lenger lånt ut: rydd den andre avdelingens rad og tegn på nytt.
      if (LOAN_TARGET[select.value] || LOAN_TARGET[previousValue]) {
        if (LOAN_TARGET[previousValue] && previousValue !== select.value) {
          await removeLoanShift(row.dataset.employee, LOAN_TARGET[previousValue], getCurrentWeekKey(), dayIndex);
        }
        await loadShiftsFromSupabase();
        buildShiftDropdowns();
        updateShiftHeadcounts();
        return;
      }

      await loadShiftsFromSupabase();
      updateShiftHeadcounts();
    });

    customInput.addEventListener("input", async () => {
      await saveShiftToSupabase({
        week_start: getCurrentWeekKey(),
        department: row.dataset.department,
        employee: row.dataset.employee,
        day_index: dayIndex,
        shift_value: customInput.value.trim()
      });

      await loadShiftsFromSupabase();
      updateShiftHeadcounts();
    });

    cell.innerHTML = "";
    cell.appendChild(select);
    cell.appendChild(customInput);
  });
}

/* ---------- VIKAR/FORELDREINNSATS/EKSTRA - SKJUL NÅR TOMME ----------
   These support rows exist on every department table but most weeks
   only one or none of them are actually used - showing all three,
   every week, made the schedule feel cluttered. So: hide a support row
   by default when it has nothing entered for the displayed week, and
   let a small toggle per department reveal them again for editing. Any
   row that DOES have content stays visible automatically - nothing
   real ever gets hidden. */

function supportRowHasContent(row) {
  const isVikarRow = row.dataset.employee === "Vikar";

  return Array.from(row.querySelectorAll(".shift-cell")).some(cell => {
    const badge = cell.querySelector(".badge");
    if (badge) {
      const value = badge.textContent.trim();
      return !!value && value !== "—";
    }

    if (isVikarRow) {
      const nameChip = cell.querySelector(".vikar-chip");
      const timeInput = cell.querySelector(".custom-shift-input");
      const hasName = !!nameChip && nameChip.style.display !== "none";
      return hasName || !!timeInput?.value.trim();
    }

    // A "support" row that's actually a named person (e.g. Lola) still gets
    // the normal shift-type dropdown, not a free-text cell - check that too,
    // otherwise her existing shifts would look empty in the admin edit view
    // and the row would wrongly collapse.
    const select = cell.querySelector("select.shift-select");
    if (select) return !!select.value;

    const customInput = cell.querySelector(".custom-shift-input");
    return !!customInput?.value.trim();
  });
}

function applySupportRowVisibility() {
  document.querySelectorAll(".department-section").forEach(section => {
    const supportRows = Array.from(section.querySelectorAll(".support-row"));
    const toggle = section.querySelector(".support-toggle");
    if (!supportRows.length) return;

    const expanded = section.dataset.supportExpanded === "1";
    const emptyRows = supportRows.filter(row => !supportRowHasContent(row));

    supportRows.forEach(row => {
      row.style.display = emptyRows.includes(row) && !expanded ? "none" : "";
    });

    if (!toggle) return;

    if (!emptyRows.length) {
      toggle.style.display = "none";
      return;
    }

    toggle.style.display = "";
    toggle.textContent = expanded
      ? "− Skjul tomme rader"
      : "+ Vis vikar / foreldreinnsats / ekstra";
  });

  fitAllShiftTextFields();
}

window.addEventListener("resize", fitAllShiftTextFields);

document.querySelectorAll(".support-toggle").forEach(toggle => {
  toggle.addEventListener("click", () => {
    const section = toggle.closest(".department-section");
    if (!section) return;
    section.dataset.supportExpanded = section.dataset.supportExpanded === "1" ? "0" : "1";
    applySupportRowVisibility();
  });
});

// Røde dager: rød dagoverskrift med navnet, og kolonnen merkes "Fri".
function applyHolidaysToWeek() {
  document.querySelectorAll(".day-head").forEach(head => {
    head.classList.remove("day-head-holiday");
    head.querySelectorAll(".day-holiday-chip").forEach(chip => chip.remove());

    const name = holidayName(toDateKey(addDays(viewedWeekStart, Number(head.dataset.day))));
    if (!name) return;

    head.classList.add("day-head-holiday");
    const chip = document.createElement("div");
    chip.className = "day-holiday-chip";
    chip.textContent = `Fri · ${name}`;
    head.appendChild(chip);
  });

  document.querySelectorAll(".department-table tbody tr").forEach(row => {
    row.querySelectorAll(".shift-cell").forEach((cell, dayIndex) => {
      const holiday = holidayName(toDateKey(addDays(viewedWeekStart, dayIndex)));
      cell.classList.toggle("holiday-cell", !!holiday);
      if (holiday) cell.title = `${holiday} - fri`;
      else cell.removeAttribute("title");
    });
  });
}

function renderWeekEvents() {
  applyHolidaysToWeek();
  applyStandbyToWeek();
  applyChildCountsToHeads();

  // Datoene også rett over hver dag i vaktplanen.
  document.querySelectorAll(".day-head").forEach(head => {
    head.querySelectorAll(".day-event-chip").forEach(chip => chip.remove());

    const dateKey = toDateKey(addDays(viewedWeekStart, Number(head.dataset.day)));
    eventsOnDate(dateKey).forEach(event => {
      const chip = document.createElement("div");
      chip.className = "day-event-chip";
      chip.title = event.note ? `${event.title} - ${event.note}` : event.title;
      chip.textContent = `${categoryEmoji(event.category)} ${event.title}`;
      head.appendChild(chip);
    });
  });

  if (!weekEvents) return;

  const weekFridayKey = toDateKey(addDays(viewedWeekStart, 4));
  const events = getEvents()
    .filter(event => event.date <= weekFridayKey && (event.end_date || event.date) >= toDateKey(viewedWeekStart))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  weekEvents.innerHTML = events.length
    ? events.map(event => `
      <div class="compact-item">
        <strong>${categoryEmoji(event.category)} ${formatKitchenDate(event.date)}</strong>
        <span>${escapeHtml(event.title)}${event.note ? ` · ${escapeHtml(event.note)}` : ""}</span>
      </div>
    `).join("")
    : `<p class="muted">Ingen datoer denne uka.</p>`;
}

// Sommerfuglen/Regnbuen alternate "inneansvar"/"uteansvar" every week.
// Reference point: uke 34, 2026 (week starting 2026-08-17) - Sommerfuglen
// had inne, Regnbuen had ute that week. Any other week just counts whole
// weeks from this date to know whether it's flipped or not.
const responsibilityReferenceWeekStart = "2026-08-17";
const responsibilityReferenceInne = "Sommerfuglen";
const responsibilityReferenceUte = "Regnbuen";

function getWeeklyResponsibility(weekStartValue) {
  const refDate = new Date(responsibilityReferenceWeekStart + "T12:00:00");
  const targetDate = new Date(weekStartValue + "T12:00:00");
  const weeksDiff = Math.round((targetDate - refDate) / (7 * 24 * 60 * 60 * 1000));
  const flipped = (((weeksDiff % 2) + 2) % 2) === 1;

  return flipped
    ? { inne: responsibilityReferenceUte, ute: responsibilityReferenceInne }
    : { inne: responsibilityReferenceInne, ute: responsibilityReferenceUte };
}

function renderResponsibilityBanner(weekStartValue) {
  const container = document.getElementById("responsibilityBanner");
  if (!container) return;

  const responsibility = getWeeklyResponsibility(weekStartValue);
  const inneEmoji = responsibility.inne === "Sommerfuglen" ? "🦋" : "🌈";
  const uteEmoji = responsibility.ute === "Sommerfuglen" ? "🦋" : "🌈";

  container.innerHTML =
    `🏠 ${inneEmoji} <strong>${escapeHtml(responsibility.inne)}</strong> har inneansvar` +
    ` · 🌳 ${uteEmoji} <strong>${escapeHtml(responsibility.ute)}</strong> har uteansvar denne uka`;
}

async function updateWeekView() {
  await loadShiftsFromSupabase();

  if (!weekTitle || !weekDates) return;

  await loadSubPeopleFromSupabase();

  const weekNumber = getWeekNumber(viewedWeekStart);
  const friday = addDays(viewedWeekStart, 4);

  weekTitle.textContent = `Uke ${weekNumber}`;
  weekDates.textContent = `${formatShortDate(viewedWeekStart)}–${formatShortDate(friday)} · Åpningstid 07:30–17:00`;

  // Repeated next to each department name too, since you can't see the
  // week title up top anymore once you've scrolled down to a table.
  document.querySelectorAll(".dept-week-pill").forEach(pill => {
    pill.textContent = `Uke ${weekNumber}`;
  });

  const dayNames = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag"];

  document.querySelectorAll(".day-head").forEach(head => {
    const dayIndex = Number(head.dataset.day);
    const date = addDays(viewedWeekStart, dayIndex);
    head.innerHTML = `${dayNames[dayIndex]}<br><span>${formatShortDate(date)}</span>`;
  });

  await Promise.all([loadStandbyForWeek(), loadChildCountsForWeek(), loadOpeningHoursForWeek()]);

  buildShiftDropdowns();
  applySupportRowVisibility();
  updateShiftHeadcounts();
  renderWeekEvents();
  renderChildCounts();
  populateSwapWithSelect();
  loadSwapInbox();
  renderResponsibilityBanner(toDateKey(viewedWeekStart));
}

const absenceShiftCodes = ["F", "AVS", "TJ", "Tjenestefri", "Velferdsperm", "Perm u/lønn", "PERM", "PLANDAG", "SYK", "SB", "Lånt til RB", "Lånt til SF"];

function updateShiftHeadcounts() {
  document.querySelectorAll(".department-table").forEach(table => {
    const rows = Array.from(table.querySelectorAll("tbody tr"));

    for (let dayIndex = 0; dayIndex < 5; dayIndex++) {
      let count = 0;

      rows.forEach(row => {
        const cell = row.querySelectorAll(".shift-cell")[dayIndex];
        if (!cell) return;

        const select = cell.querySelector("select.shift-select");
        const customInput = cell.querySelector(".custom-shift-input");
        const badge = cell.querySelector(".badge");
        const vikarChip = cell.querySelector(".vikar-chip");

        let hasSomeone = false;

        if (select) {
          const value = select.value === "ANNET" ? (customInput?.value.trim() || "") : select.value;
          hasSomeone = !!value && !absenceShiftCodes.includes(value);
        } else if (badge) {
          const value = badge.textContent === "—" ? "" : badge.textContent.trim();
          hasSomeone = !!value && !absenceShiftCodes.includes(value);
        } else {
          const vikarNamed = !!vikarChip && vikarChip.style.display !== "none";
          hasSomeone = vikarNamed || !!customInput?.value.trim();
        }

        if (hasSomeone) count++;
      });

      const countCell = table.querySelector(`.day-count[data-day="${dayIndex}"]`);
      if (!countCell) continue;

      countCell.textContent = `(${count})`;
      countCell.classList.toggle("thin", count <= 1);
    }
  });
}

/* ---------- PUSH-VARSLER (Vaktbytte fase 2) ---------- */

// Public VAPID key - safe to expose client-side, this is the whole point
// of the public/private VAPID split. Must match VAPID_PRIVATE_KEY set as
// a secret on the send-push-notification Edge Function.
const VAPID_PUBLIC_KEY = "BLdbTLsLsfwTGcJe7CezOkqX5tAQIB8M47mFCql2plJnRx7Hh13xkdCmuW_l5JDNIshQ-J-32JqUSKAcbbTYj-8";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map(char => char.charCodeAt(0)));
}

function pushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

async function getPushSubscription() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.ready;
  return registration.pushManager.getSubscription();
}

async function enablePushNotifications() {
  if (!pushSupported()) {
    alert("Denne nettleseren/enheten støtter ikke push-varsler.");
    return false;
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    alert("Du må tillate varsler i nettleseren for å skru dette på.");
    return false;
  }

  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
  });

  const json = subscription.toJSON();
  const { error } = await supabaseClient
    .from("kbfb_push_subscriptions")
    .upsert([{
      employee_name: currentEmployee.name,
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
    }], { onConflict: "endpoint" });

  if (error) {
    console.error("Kunne ikke lagre push-abonnement:", error);
    alert("Kunne ikke skru på varsler. Prøv igjen.");
    return false;
  }

  return true;
}

async function disablePushNotifications() {
  const subscription = await getPushSubscription();
  if (!subscription) return;

  await supabaseClient.from("kbfb_push_subscriptions").delete().eq("endpoint", subscription.endpoint);
  await subscription.unsubscribe();
}

function setPushToggleLabel(button, subscribed) {
  button.textContent = subscribed ? "🔕 Skru av varsler på denne enheten" : "🔔 Skru på varsler på denne enheten";
  button.dataset.subscribed = subscribed ? "1" : "0";
}

async function initPushToggle() {
  const button = document.getElementById("pushToggleBtn");
  const status = document.getElementById("pushToggleStatus");
  if (!button) return;

  if (!pushSupported()) {
    button.style.display = "none";
    if (status) status.textContent = "Push-varsler støttes ikke i denne nettleseren.";
    return;
  }

  const existing = await getPushSubscription();
  setPushToggleLabel(button, !!existing);

  button.addEventListener("click", async () => {
    button.disabled = true;
    const subscribed = button.dataset.subscribed === "1";

    if (subscribed) {
      await disablePushNotifications();
      setPushToggleLabel(button, false);
      if (status) status.textContent = "Varsler skrudd av på denne enheten.";
    } else {
      const success = await enablePushNotifications();
      setPushToggleLabel(button, success);
      if (status) status.textContent = success ? "Varsler skrudd på for denne enheten ✓" : "";
    }

    button.disabled = false;
  });
}

// Fire-and-forget - a failed push should never block the action that
// triggered it (sending a swap request, accepting one, ...).
// Returnerer { sent, error }: sent = antall enheter varselet ble levert til,
// error = tekst hvis selve varsel-funksjonen feilet. De fleste kallere
// bryr seg ikke om svaret; "Send beskjed" viser det til styrer.
async function sendPushNotification(employeeNames, title, body, url) {
  const targets = [...new Set(employeeNames)].filter(name => name && name !== currentEmployee?.name);
  if (!targets.length) return { sent: 0, error: null };

  try {
    const { data, error } = await supabaseClient.functions.invoke("send-push-notification", {
      body: { to: targets, title, body, url },
    });

    if (error || data?.error) {
      const message = await describeFunctionError(error, data);
      console.error("Push-varsel feilet:", message);
      return { sent: 0, error: message };
    }

    return { sent: Number(data?.sent) || 0, error: null };
  } catch (error) {
    console.error("Kunne ikke sende push-varsel:", error);
    return { sent: 0, error: String(error) };
  }
}

async function notifyDepartmentLeadersOfSwap(departments, message) {
  const uniqueDepartments = [...new Set(departments.filter(Boolean))];
  if (!uniqueDepartments.length) return;

  const { data, error } = await supabaseClient
    .from("kbfb_employees")
    .select("name")
    .or(DEPARTMENT_LEAD_ROLE_FILTER)
    .in("department", uniqueDepartments);

  if (error || !data?.length) return;

  sendPushNotification(data.map(employee => employee.name), "Vaktbytte godtatt", message, "vakter.html");
}

/* ---------- VAKTBYTTE ---------- */

let swapInboxCache = [];

const swapRequestForm = document.getElementById("swapRequestForm");
const swapDate = document.getElementById("swapDate");
const swapWithEmployee = document.getElementById("swapWithEmployee");
const swapPreview = document.getElementById("swapPreview");
const swapRequestStatus = document.getElementById("swapRequestStatus");
const swapInboxList = document.getElementById("swapInboxList");

// shiftsCache only holds whatever week is currently displayed on vakter.html,
// but a swap request can point at any date - so look up the real row from
// Supabase directly instead of trusting the cache.
async function fetchShiftValue(weekStartValue, department, employee, dayIndex) {
  if (!department || !employee) return "";

  const { data, error } = await supabaseClient
    .from("kbfb_shifts")
    .select("shift_value")
    .eq("week_start", weekStartValue)
    .eq("department", department)
    .eq("employee", employee)
    .eq("day_index", dayIndex)
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) {
    console.error("Kunne ikke hente vakt for bytte:", error);
    return "";
  }

  return data?.[0]?.shift_value || "";
}

// currentEmployee.department (from kbfb_employees) doesn't reliably match
// which department someone's shifts are actually logged under in
// kbfb_shifts (e.g. Daglig leder isn't tied to one department) - so read it
// straight off the schedule grid instead, same source used for the person
// you're swapping with.
function findEmployeeDepartmentFromGrid(name) {
  const row = Array.from(document.querySelectorAll(".department-table tbody tr[data-employee]"))
    .find(r => !r.classList.contains("support-row") && r.dataset.employee === name);
  return row?.dataset.department || null;
}

function populateSwapWithSelect() {
  if (!swapWithEmployee) return;

  const rows = Array.from(document.querySelectorAll(".department-table tbody tr[data-employee]"))
    .filter(row => !row.classList.contains("support-row"));

  const seen = new Set();
  swapWithEmployee.innerHTML = `<option value="">Velg ansatt</option>`;

  rows.forEach(row => {
    const name = row.dataset.employee;
    const department = row.dataset.department;
    if (!name || seen.has(name)) return;
    if (typeof currentEmployee !== "undefined" && currentEmployee?.name === name) return;
    seen.add(name);

    const option = document.createElement("option");
    option.value = name;
    option.dataset.department = department;
    option.textContent = `${name} (${department})`;
    swapWithEmployee.appendChild(option);
  });
}

function swapDayIndexFromDate(dateString) {
  const date = new Date(dateString + "T12:00:00");
  const dayOfWeek = date.getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) return null;
  return { date, dayIndex: dayOfWeek - 1 };
}

async function updateSwapPreview() {
  if (!swapPreview) return;

  if (!swapDate?.value || !swapWithEmployee?.value) {
    swapPreview.innerHTML = "";
    return;
  }

  if (typeof currentEmployee === "undefined" || !currentEmployee) {
    swapPreview.innerHTML = `<p class="muted">Fant ikke innlogget bruker.</p>`;
    return;
  }

  const parsed = swapDayIndexFromDate(swapDate.value);
  if (!parsed) {
    swapPreview.innerHTML = `<p class="muted">Velg en hverdag (mandag-fredag).</p>`;
    return;
  }

  const myDepartment = findEmployeeDepartmentFromGrid(currentEmployee.name);
  if (!myDepartment) {
    swapPreview.innerHTML = `<p class="muted">Fant ikke din avdeling.</p>`;
    return;
  }

  const weekStartValue = toDateKey(getMonday(parsed.date));
  const targetOption = swapWithEmployee.options[swapWithEmployee.selectedIndex];
  const targetDepartment = targetOption?.dataset.department;

  swapPreview.innerHTML = `<p class="muted">Henter vakter...</p>`;

  const [myShift, theirShift] = await Promise.all([
    fetchShiftValue(weekStartValue, myDepartment, currentEmployee.name, parsed.dayIndex),
    fetchShiftValue(weekStartValue, targetDepartment, swapWithEmployee.value, parsed.dayIndex)
  ]);

  swapPreview.innerHTML = `
    <div class="summary-item">
      <strong>Du har: ${myShift || "—"}</strong>
      <span>${swapWithEmployee.value} har: ${theirShift || "—"}</span>
    </div>
  `;
}

if (swapDate) swapDate.addEventListener("change", updateSwapPreview);
if (swapWithEmployee) swapWithEmployee.addEventListener("change", updateSwapPreview);

if (swapRequestForm) {
  swapRequestForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!swapRequestStatus) return;

    if (typeof currentEmployee === "undefined" || !currentEmployee) {
      swapRequestStatus.textContent = "Fant ikke innlogget bruker.";
      return;
    }

    const parsed = swapDayIndexFromDate(swapDate.value);
    if (!parsed) {
      swapRequestStatus.textContent = "Velg en hverdag (mandag-fredag).";
      return;
    }

    const targetName = swapWithEmployee.value;
    if (!targetName) {
      swapRequestStatus.textContent = "Velg hvem du vil bytte med.";
      return;
    }

    const targetOption = swapWithEmployee.options[swapWithEmployee.selectedIndex];
    const targetDepartment = targetOption?.dataset.department;
    const weekStartValue = toDateKey(getMonday(parsed.date));

    const myDepartment = findEmployeeDepartmentFromGrid(currentEmployee.name);
    if (!myDepartment) {
      swapRequestStatus.textContent = "Fant ikke din avdeling.";
      return;
    }

    const [myShift, theirShift] = await Promise.all([
      fetchShiftValue(weekStartValue, myDepartment, currentEmployee.name, parsed.dayIndex),
      fetchShiftValue(weekStartValue, targetDepartment, targetName, parsed.dayIndex)
    ]);

    const { error } = await supabaseClient
      .from("kbfb_shift_swap_requests")
      .insert([{
        from_employee: currentEmployee.name,
        to_employee: targetName,
        from_department: myDepartment,
        to_department: targetDepartment,
        week_start: weekStartValue,
        day_index: parsed.dayIndex,
        from_shift_value: myShift,
        to_shift_value: theirShift
      }]);

    if (error) {
      console.error("Kunne ikke sende byttforespørsel:", error);
      swapRequestStatus.textContent = "Kunne ikke sende forespørsel. Prøv igjen.";
      return;
    }

    swapRequestStatus.textContent = "Forespørsel sendt!";
    swapRequestForm.reset();
    if (swapPreview) swapPreview.innerHTML = "";
    if (typeof loadSentSwapRequests === "function") loadSentSwapRequests();
    sendPushNotification([targetName], "Ny byttforespørsel", `${currentEmployee.name} vil bytte vakt med deg`, "vakter.html");
  });
}

async function loadSwapInbox() {
  if (!swapInboxList || typeof currentEmployee === "undefined" || !currentEmployee) return;

  const { data, error } = await supabaseClient
    .from("kbfb_shift_swap_requests")
    .select("*")
    .eq("to_employee", currentEmployee.name)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente byttforespørsler:", error);
    return;
  }

  swapInboxCache = data || [];

  const swapAlertBanner = document.getElementById("swapAlertBanner");
  const swapAlertText = document.getElementById("swapAlertText");

  if (swapAlertBanner) {
    swapAlertBanner.style.display = data.length ? "flex" : "none";
    if (swapAlertText) {
      swapAlertText.textContent = data.length === 1
        ? "🔔 Du har 1 ny vaktbytte-forespørsel"
        : `🔔 Du har ${data.length} nye vaktbytte-forespørsler`;
    }
  }

  if (!data.length) {
    swapInboxList.innerHTML = `<p class="muted">Ingen ventende forespørsler.</p>`;
    return;
  }

  // The from_shift_value/to_shift_value columns are a snapshot from when
  // the request was SENT - if a shift got edited (by admin, or the other
  // person) any time between then and now, that snapshot goes stale and
  // no longer matches what accepting would actually do. Re-fetch live
  // values so what's shown here is always what you'd actually get.
  const liveValues = await Promise.all(data.map(req =>
    Promise.all([
      fetchShiftValue(req.week_start, req.from_department, req.from_employee, req.day_index),
      fetchShiftValue(req.week_start, req.to_department, req.to_employee, req.day_index)
    ])
  ));

  swapInboxList.innerHTML = data.map((req, index) => {
    const actualDate = toDateKey(addDays(new Date(req.week_start + "T12:00:00"), req.day_index));
    const [liveFromValue, liveToValue] = liveValues[index];
    const isStale = liveFromValue !== (req.from_shift_value || "") || liveToValue !== (req.to_shift_value || "");

    return `
      <div class="summary-item">
        <strong>${escapeHtml(req.from_employee)} vil bytte vakt med deg ${formatNorwegianDate(actualDate)}</strong>
        <span>${escapeHtml(req.from_employee)} har: ${escapeHtml(liveFromValue) || "—"} · Du har: ${escapeHtml(liveToValue) || "—"}</span>
        ${isStale ? `<span class="muted">⚠️ Vaktene er endret siden forespørselen ble sendt - dette er det som faktisk byttes nå.</span>` : ""}
        <div style="display: flex; gap: 8px; margin-top: 6px;">
          <button class="secondary-btn" type="button" data-accept-swap="${req.id}">Godta</button>
          <button class="secondary-btn" type="button" data-decline-swap="${req.id}">Avslå</button>
        </div>
        <div data-decline-box="${req.id}" style="display: none; margin-top: 8px; display: grid; gap: 6px;">
          <input type="text" placeholder="Valgfri grunn..." data-decline-reason-input="${req.id}" />
          <button class="secondary-btn" type="button" data-confirm-decline="${req.id}" style="width: fit-content;">Bekreft avslag</button>
        </div>
      </div>
    `;
  }).join("");

  const swapInboxActionStatus = document.getElementById("swapInboxActionStatus");

  document.querySelectorAll("[data-accept-swap]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      const requestId = button.dataset.acceptSwap;
      const req = swapInboxCache.find(candidate => String(candidate.id) === requestId);
      const { error } = await supabaseClient.rpc("kbfb_accept_shift_swap", { request_id: requestId });

      if (error) {
        alert("Kunne ikke godta byttet: " + error.message);
        button.disabled = false;
        return;
      }

      if (swapInboxActionStatus) swapInboxActionStatus.textContent = "Bytte godtatt ✓";
      await loadShiftsFromSupabase();
      buildShiftDropdowns();
      updateShiftHeadcounts();
      await loadSwapInbox();

      if (req) {
        const actualDate = toDateKey(addDays(new Date(req.week_start + "T12:00:00"), req.day_index));

        // The person who *sent* the swap request never got told it was
        // accepted - only department leaders did. That's the actual news
        // for them, so it needs its own direct push, not just the
        // department-leader summary below.
        sendPushNotification(
          [req.from_employee],
          "Vaktbytte godtatt",
          `${currentEmployee.name} godtok byttet ${formatNorwegianDate(actualDate)}`,
          "vakter.html"
        );

        notifyDepartmentLeadersOfSwap(
          [req.from_department, req.to_department],
          `${currentEmployee.name} og ${req.from_employee} har byttet vakt ${formatNorwegianDate(actualDate)}`
        );
      }
    });
  });

  document.querySelectorAll("[data-decline-swap]").forEach(button => {
    button.addEventListener("click", () => {
      const box = document.querySelector(`[data-decline-box="${button.dataset.declineSwap}"]`);
      if (box) box.style.display = "grid";
    });
  });

  document.querySelectorAll("[data-confirm-decline]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.confirmDecline;
      const reasonInput = document.querySelector(`[data-decline-reason-input="${id}"]`);
      const reason = reasonInput?.value.trim() || null;

      button.disabled = true;
      const { error } = await supabaseClient.rpc("kbfb_decline_shift_swap", { request_id: id, reason });

      if (error) {
        alert("Kunne ikke avslå: " + error.message);
        button.disabled = false;
        return;
      }

      if (swapInboxActionStatus) swapInboxActionStatus.textContent = "Avslag sendt ✓";
      await loadSwapInbox();
    });
  });
}

const swapSentList = document.getElementById("swapSentList");
const swapStatusLabel = {
  pending: "⏳ Venter på svar",
  accepted: "✅ Godtatt",
  declined: "❌ Avslått"
};

// Shows the sender their own recent swap requests and what happened to
// them - otherwise a decline is invisible to the person who asked.
async function loadSentSwapRequests() {
  if (!swapSentList || typeof currentEmployee === "undefined" || !currentEmployee) return;

  const { data, error } = await supabaseClient
    .from("kbfb_shift_swap_requests")
    .select("*")
    .eq("from_employee", currentEmployee.name)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Kunne ikke hente sendte forespørsler:", error);
    return;
  }

  if (!data.length) {
    swapSentList.innerHTML = `<p class="muted">Ingen sendte forespørsler ennå.</p>`;
    return;
  }

  swapSentList.innerHTML = data.map(req => {
    const actualDate = toDateKey(addDays(new Date(req.week_start + "T12:00:00"), req.day_index));
    const reasonLine = req.status === "declined" && req.decline_reason
      ? `<span class="muted">Grunn: ${escapeHtml(req.decline_reason)}</span>`
      : "";

    return `
      <div class="summary-item">
        <strong>Bytte med ${escapeHtml(req.to_employee)} ${formatNorwegianDate(actualDate)}</strong>
        <span>${swapStatusLabel[req.status] || req.status}</span>
        ${reasonLine}
        ${req.status !== "pending" ? `<button class="kitchen-delete" data-delete-sent-swap="${req.id}">Slett</button>` : ""}
      </div>
    `;
  }).join("");

  document.querySelectorAll("[data-delete-sent-swap]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      const { error } = await supabaseClient
        .from("kbfb_shift_swap_requests")
        .delete()
        .eq("id", button.dataset.deleteSentSwap);

      if (error) {
        alert("Kunne ikke slette: " + error.message);
        button.disabled = false;
        return;
      }

      await loadSentSwapRequests();
    });
  });
}

// Runs on every page (not just vakter.html) so the "Vakter" nav link
// shows a badge no matter where someone is when a swap request comes in.
async function loadSwapNavBadge() {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  loadHomeNavBadge();

  // Bare badgen i menylenken til Vakter - andre .nav-badge på sidene
  // (f.eks. antall til godkjenning på Admin) styres av sine egne funksjoner.
  const badges = document.querySelectorAll('nav a[href="vakter.html"] .nav-badge');
  if (!badges.length) return;

  const { count, error } = await supabaseClient
    .from("kbfb_shift_swap_requests")
    .select("id", { count: "exact", head: true })
    .eq("to_employee", currentEmployee.name)
    .eq("status", "pending");

  if (error) {
    console.error("Kunne ikke hente antall byttforespørsler:", error);
    return;
  }

  badges.forEach(badge => {
    badge.textContent = count || "";
    badge.style.display = count ? "inline-flex" : "none";
  });
}

// Antall uleste beskjeder fra styrer som tall på "Hjem" i menyen, på alle
// sider - ellers ser man beskjeden bare hvis man åpner Hjem.
async function loadHomeNavBadge() {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  const links = document.querySelectorAll('nav a[href="dashboard.html"]');
  if (!links.length) return;

  const { count, error } = await supabaseClient
    .from("kbfb_direct_messages")
    .select("id", { count: "exact", head: true })
    .eq("to_name", currentEmployee.name)
    .eq("read", false);

  if (error) {
    console.error("Kunne ikke hente uleste beskjeder:", error);
    return;
  }

  links.forEach(link => {
    let badge = link.querySelector(".nav-badge");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "nav-badge";
      link.appendChild(badge);
    }
    badge.textContent = count || "";
    badge.style.display = count ? "inline-flex" : "none";
  });
}

/* ----- Oversikt for én ansatt: flere uker i ett (Vakter) ----- */

let employeeOverviewRequest = 0;
let keepEmployeeOverview = false;

async function renderEmployeeOverview() {
  const card = document.getElementById("employeeOverview");
  const body = document.getElementById("employeeOverviewBody");
  if (!card || !body) return;

  // Etter et trykk på en uke i oversikten: la lista stå, bare flytt markeringen.
  if (keepEmployeeOverview) {
    keepEmployeeOverview = false;
    const current = toDateKey(viewedWeekStart);
    body.querySelectorAll("tbody tr").forEach(row => {
      row.classList.toggle("eo-current-week", row.querySelector("[data-eo-week]")?.dataset.eoWeek === current);
    });
    return;
  }

  const name = employeeFilter?.value || "all";
  if (name === "all") {
    card.style.display = "none";
    return;
  }

  card.style.display = "";
  document.getElementById("employeeOverviewTitle").textContent = name;

  const range = document.getElementById("employeeOverviewRange")?.value || "6";
  const first = new Date(viewedWeekStart);
  let weekCount = Number(range);

  if (range === "month") {
    // Måneden regnes etter torsdagen i uka som vises (som ukenummer).
    const anchorDay = addDays(viewedWeekStart, 3);
    const monthStart = new Date(anchorDay.getFullYear(), anchorDay.getMonth(), 1, 12);
    const monthEnd = new Date(anchorDay.getFullYear(), anchorDay.getMonth() + 1, 0, 12);
    first.setTime(getMonday(monthStart).getTime());
    weekCount = Math.round((getMonday(monthEnd) - first) / (7 * 24 * 60 * 60 * 1000)) + 1;
  }

  const lastWeekStart = addWeeks(first, weekCount - 1);
  const request = ++employeeOverviewRequest;
  body.innerHTML = `<p class="muted">Laster ...</p>`;

  const { data, error } = await supabaseClient
    .from("kbfb_shifts")
    .select("week_start, day_index, shift_value")
    .eq("employee", name)
    .gte("week_start", toDateKey(first))
    .lte("week_start", toDateKey(lastWeekStart));

  if (request !== employeeOverviewRequest) return;

  if (error) {
    console.error("Kunne ikke hente vakter for oversikten:", error);
    body.innerHTML = `<p class="muted">Kunne ikke hente vaktene.</p>`;
    return;
  }

  const byDay = {};
  (data || []).forEach(row => {
    const key = `${row.week_start}|${row.day_index}`;
    const value = (row.shift_value || "").trim();
    if (value && !byDay[key]) byDay[key] = value;
  });

  const standbyDates = new Set();
  {
    const { data: standbyRows } = await supabaseClient
      .from("kbfb_standby")
      .select("date")
      .eq("employee", name)
      .gte("date", toDateKey(first))
      .lte("date", toDateKey(addDays(lastWeekStart, 4)));
    (standbyRows || []).forEach(row => standbyDates.add(row.date));
  }

  const dayNames = ["Man", "Tir", "Ons", "Tor", "Fre"];
  const todayKey = toDateKey(new Date());
  const rows = [];

  for (let w = 0; w < weekCount; w++) {
    const weekStart = addWeeks(first, w);
    const weekKey = toDateKey(weekStart);
    let cells = "";

    for (let d = 0; d < 5; d++) {
      const date = addDays(weekStart, d);
      const dateKey = toDateKey(date);
      const value = byDay[`${weekKey}|${d}`] || "";
      const holiday = holidayName(dateKey);
      const isStandby = standbyDates.has(dateKey);
      const classes = ["eo-cell", holiday ? "holiday-cell" : "", dateKey === todayKey ? "eo-today" : ""].filter(Boolean).join(" ");

      cells += `
        <td class="${classes}" ${holiday ? `title="${escapeHtml(holiday)} - fri"` : ""}>
          <span class="eo-date">${escapeHtml(formatShortDate(date))}</span>
          ${value ? `<span class="badge ${getShiftSelectClass(value)}">${escapeHtml(value)}</span>` : `<span class="muted">-</span>`}
          ${isStandby ? `<span class="standby-chip">Bakvakt</span>` : ""}
        </td>
      `;
    }

    rows.push(`
      <tr${weekKey === toDateKey(viewedWeekStart) ? ` class="eo-current-week"` : ""}>
        <th class="eo-week-link" data-eo-week="${weekKey}" title="Gå til uke ${getWeekNumber(weekStart)}">Uke ${getWeekNumber(weekStart)} →</th>
        ${cells}
      </tr>
    `);
  }

  body.innerHTML = `
    <div class="table-wrap">
      <table class="shift-table employee-overview-table">
        <thead><tr><th></th>${dayNames.map(day => `<th>${day}</th>`).join("")}</tr></thead>
        <tbody>${rows.join("")}</tbody>
      </table>
    </div>
  `;
}

document.getElementById("employeeOverviewRange")?.addEventListener("change", renderEmployeeOverview);

// Trykk på en uke i oversikten for å gå rett til den uka i vaktplanen.
document.getElementById("employeeOverviewBody")?.addEventListener("click", event => {
  const link = event.target.closest("[data-eo-week]");
  if (!link) return;

  viewedWeekStart = new Date(link.dataset.eoWeek + "T12:00:00");
  keepEmployeeOverview = true;
  updateWeekView();
  filterShifts();

  const target = document.getElementById("weekViewSection") || document.querySelector(".department-section");
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
});

function filterShifts() {
  const employee = employeeFilter?.value || "all";
  const department = departmentFilter?.value || "all";
  const rows = document.querySelectorAll(".shift-table tbody tr");

  rows.forEach(row => {
    const matchesEmployee = employee === "all" || row.dataset.employee === employee;
    const matchesDepartment = department === "all" || row.dataset.department === department;
    row.style.display = matchesEmployee && matchesDepartment ? "" : "none";
  });

  document.querySelectorAll(".department-section").forEach(section => {
    const visibleRows = section.querySelectorAll("tbody tr:not([style*='display: none'])");
    section.style.display = visibleRows.length ? "" : "none";
  });

  renderEmployeeOverview();
}

function goToPrevWeek() {
  viewedWeekStart = addWeeks(viewedWeekStart, -1);
  updateWeekView();
  filterShifts();
}

function goToNextWeek() {
  viewedWeekStart = addWeeks(viewedWeekStart, 1);
  updateWeekView();
  filterShifts();
}

function goToCurrentWeek() {
  viewedWeekStart = new Date(realCurrentWeekStart);
  updateWeekView();
  filterShifts();
}

// Duplicated on each department table too (not just once at the very
// bottom), so whichever one you're looking at has a nearby button - no
// need to scroll all the way back up just to flip a week.
[prevWeekBtn, document.getElementById("prevWeekSF"), document.getElementById("prevWeekRB")].forEach(btn => {
  if (btn) btn.addEventListener("click", goToPrevWeek);
});
[nextWeekBtn, document.getElementById("nextWeekSF"), document.getElementById("nextWeekRB")].forEach(btn => {
  if (btn) btn.addEventListener("click", goToNextWeek);
});
[currentWeekBtn, document.getElementById("currentWeekSF"), document.getElementById("currentWeekRB")].forEach(btn => {
  if (btn) btn.addEventListener("click", goToCurrentWeek);
});

[dateSearch, document.getElementById("dateSearchSF"), document.getElementById("dateSearchRB")].forEach(input => {
  if (!input) return;

  input.addEventListener("change", () => {
    if (!input.value) return;

    viewedWeekStart = getMonday(new Date(input.value + "T12:00:00"));
    updateWeekView();
    filterShifts();
  });
});

// Jan 4 is always in ISO week 1 - Mondayen i uke N er da bare Mandagen
// i uke 1, pluss (N-1) uker. Bruker året til uka man allerede står i
// (ikke alltid inneværende kalenderår), så "uke 52" betyr det året man
// faktisk ser på.
function getMondayOfWeekNumber(week, year) {
  const week1Monday = getMonday(new Date(year, 0, 4));
  return addDays(week1Monday, (week - 1) * 7);
}

// "Gå til uke N": som standard NESTE uke med det nummeret (fra uke 50 gir 4 uke 4
// neste år, fra uke 11 gir 1 januar neste år). Unntak: uka for kort tid siden
// (høyst 8 uker bakover) regnes som "denne", så fra uke 48 gir 44 uke 44 i år.
const WEEK_JUMP_LOOKBACK = 8;

function weekJumpTarget(week, fromMonday) {
  const isoYear = addDays(fromMonday, 3).getFullYear(); // torsdagen avgjør ISO-året
  let ahead = null;
  let behind = null;

  for (let year = isoYear - 1; year <= isoYear + 8; year += 1) {
    const monday = getMondayOfWeekNumber(week, year);
    if (getWeekNumber(monday) !== week) continue; // uke 53 finnes ikke hvert år

    const weeks = Math.round((monday - fromMonday) / (7 * 86400000));
    if (weeks >= 0 && (!ahead || weeks < ahead.weeks)) ahead = { monday, weeks };
    if (weeks < 0 && (!behind || weeks > behind.weeks)) behind = { monday, weeks };
  }

  if (behind && behind.weeks >= -WEEK_JUMP_LOOKBACK) return behind.monday;
  return (ahead || behind || { monday: getMondayOfWeekNumber(week, isoYear) }).monday;
}

[document.getElementById("weekSearchSF"), document.getElementById("weekSearchRB")].forEach(input => {
  if (!input) return;

  input.addEventListener("change", () => {
    const week = Number(input.value);
    if (!week || week < 1 || week > 53) return;

    viewedWeekStart = weekJumpTarget(week, getMonday(viewedWeekStart));
    updateWeekView();
    filterShifts();
    input.value = "";
  });
});

if (employeeFilter && departmentFilter) {
  employeeFilter.addEventListener("change", filterShifts);
  departmentFilter.addEventListener("change", filterShifts);
}

updateWeekView();
filterShifts();

if (monthViewBtn) {
  monthViewBtn.addEventListener("click", async () => {
    document.getElementById("weekViewSection").style.display = "none";
    monthViewSection.style.display = "block";

    await renderMonthView();
  });
}

if (weekViewBtn) {
  weekViewBtn.addEventListener("click", () => {
    monthViewSection.style.display = "none";
    document.getElementById("weekViewSection").style.display = "block";
    fitAllShiftTextFields();
  });
}

const exportWeekVaktplanBtn = document.getElementById("exportWeekVaktplanBtn");

if (exportWeekVaktplanBtn) {
  exportWeekVaktplanBtn.addEventListener("click", () => {
    const weekKey = getCurrentWeekKey();
    const dayNames = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag"];
    const dayHeaders = dayNames.map((name, i) => `${name} ${formatShortDate(addDays(viewedWeekStart, i))}`);

    const rows = [["Avdeling", "Ansatt", ...dayHeaders]];

    document.querySelectorAll(".department-table tbody tr[data-employee]").forEach(row => {
      const department = row.dataset.department;
      const employee = row.dataset.employee;

      const days = [0, 1, 2, 3, 4].map(dayIndex => {
        const match = shiftsCache.find(item =>
          item.week_start === weekKey &&
          item.department === department &&
          item.employee === employee &&
          item.day_index === dayIndex
        );
        return match?.shift_value || "";
      });

      if (employee === "Vikar" && !days.some(Boolean)) return;

      rows.push([department, employee, ...days]);
    });

    downloadWorkbook(rows, `Uke ${getWeekNumber(viewedWeekStart)}`, `vaktplan-uke-${getWeekNumber(viewedWeekStart)}-${weekKey}.xlsx`);
  });
}

/* ---------- ENKEL KJØKKENBOK - SUPABASE ---------- */

const quickNoteForm = document.getElementById("quickNoteForm");
const quickNoteAuthorDisplay = document.getElementById("quickNoteAuthorDisplay");
const quickNoteDate = document.getElementById("quickNoteDate");
const quickNoteText = document.getElementById("quickNoteText");
const quickNoteFeed = document.getElementById("quickNoteFeed");

let kitchenViewedWeekStart = getMonday(new Date());

async function loadNotesFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_notes")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente kjøkkenbok:", error);
    return [];
  }

  notesCache = data || [];
  return notesCache;
}


async function saveNoteToSupabase(note) {
  const { error } = await supabaseClient
    .from("kbfb_notes")
    .insert([{
      author: note.author,
      date: note.date,
      text: note.text
    }]);

  if (error) {
    console.error("Kunne ikke lagre beskjed:", error);
  }

  return !error;
}

async function deleteNoteFromSupabase(id) {
  const { error } = await supabaseClient
    .from("kbfb_notes")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Kunne ikke slette beskjed:", error);
  }
}

function canDeleteNote(note) {
  const isAdmin = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;
  const isAuthor = typeof currentEmployee !== "undefined" && currentEmployee?.name === note.author;
  return isAdmin || isAuthor;
}

/* ---------- KJØKKENBOKA - EMOJI-REAKSJONER ---------- */

const REACTION_EMOJIS = ["👍", "❤️", "😂"];
let noteReactionsCache = [];

async function loadNoteReactionsFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_note_reactions")
    .select("*");

  if (error) {
    console.error("Kunne ikke hente reaksjoner:", error);
    return [];
  }

  noteReactionsCache = data || [];
  return noteReactionsCache;
}

// Summarizes reactions for one note into what the reaction bar needs:
// each emoji's count, and whether the current user has already reacted
// with it (so the button can show as "on").
function reactionsForNote(noteId) {
  const myName = typeof currentEmployee !== "undefined" ? currentEmployee?.name : null;

  return REACTION_EMOJIS.map(emoji => {
    const matches = noteReactionsCache.filter(
      reaction => reaction.note_id === noteId && reaction.emoji === emoji
    );

    return {
      emoji,
      count: matches.length,
      reactedByMe: matches.some(reaction => reaction.author === myName)
    };
  });
}

async function toggleNoteReaction(noteId, emoji) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  const existing = noteReactionsCache.find(
    reaction => reaction.note_id === noteId && reaction.emoji === emoji && reaction.author === currentEmployee.name
  );

  if (existing) {
    const { error } = await supabaseClient
      .from("kbfb_note_reactions")
      .delete()
      .eq("id", existing.id);

    if (error) console.error("Kunne ikke fjerne reaksjon:", error);
    return;
  }

  const { error } = await supabaseClient
    .from("kbfb_note_reactions")
    .insert([{ note_id: noteId, author: currentEmployee.name, emoji }]);

  if (error) console.error("Kunne ikke lagre reaksjon:", error);
}

function renderReactionBar(noteId) {
  const reactions = reactionsForNote(noteId);

  return `
    <div class="reaction-bar" data-note-id="${noteId}">
      ${reactions.map(reaction => `
        <button
          type="button"
          class="reaction-btn${reaction.reactedByMe ? " reacted" : ""}"
          data-react-note-id="${noteId}"
          data-react-emoji="${reaction.emoji}"
        >
          <span>${reaction.emoji}</span>
          ${reaction.count ? `<span class="reaction-count">${reaction.count}</span>` : ""}
        </button>
      `).join("")}
    </div>
  `;
}

/* ---------- KJØKKENBOKA - DAGSKVITTERING ----------
   Mirrors how the real, physical kitchen book works: you flip through
   a day's notes and sign that you've seen them, once, for the whole
   day - not a per-message tick. */

let dayReadsCache = [];

async function loadDayReadsFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_day_reads")
    .select("*");

  if (error) {
    console.error("Kunne ikke hente lest-kvitteringer:", error);
    return [];
  }

  dayReadsCache = data || [];
  return dayReadsCache;
}

function readersForDay(dateKey) {
  return dayReadsCache.filter(read => read.date === dateKey);
}

async function toggleDayRead(dateKey) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  const existing = dayReadsCache.find(
    read => read.date === dateKey && read.reader === currentEmployee.name
  );

  if (existing) {
    const { error } = await supabaseClient
      .from("kbfb_day_reads")
      .delete()
      .eq("id", existing.id);

    if (error) console.error("Kunne ikke fjerne lest-kvittering:", error);
    return;
  }

  const { error } = await supabaseClient
    .from("kbfb_day_reads")
    .insert([{ date: dateKey, reader: currentEmployee.name }]);

  if (error) console.error("Kunne ikke lagre lest-kvittering:", error);
}

function renderDayReadBar(dateKey) {
  const readers = readersForDay(dateKey);
  const myName = typeof currentEmployee !== "undefined" ? currentEmployee?.name : null;
  const iHaveRead = readers.some(read => read.reader === myName);

  return `
    <div class="day-read-bar">
      <button type="button" class="day-read-btn${iHaveRead ? " read" : ""}" data-read-date="${dateKey}">
        ${iHaveRead ? "✓ Lest" : "Merk som lest"}
      </button>
      ${readers.length ? `
        <div class="day-read-avatars" title="${readers.map(r => escapeHtml(r.reader)).join(", ")}">
          ${readers.slice(0, 6).map(r => avatarSpanFor(r.reader, "avatar-tiny")).join("")}
          ${readers.length > 6 ? `<span class="day-read-more">+${readers.length - 6}</span>` : ""}
        </div>
      ` : ""}
    </div>
  `;
}

function renderQuickNoteAuthor() {
  if (quickNoteAuthorDisplay && typeof currentEmployee !== "undefined" && currentEmployee) {
    quickNoteAuthorDisplay.value = currentEmployee.name;
  }
}

const dayNamesLong = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag"];

/* ---------- HELGEBESKJEDER ----------
   Kjøkkenboka har bare ukedager. En beskjed med dato lørdag eller søndag
   (f.eks. foreldre som har bursdag i lokalene) vises derfor under fredag, i
   en egen helgeboks, så de ansatte rekker å rydde før helgen. */

function weekendItemsFor(monday) {
  return [5, 6].map(offset => {
    const key = toDateKey(addDays(monday, offset));
    return {
      notes: sortNotesByMentionedTime(notesCache.filter(note => note.date === key)),
      events: eventsOnDate(key)
    };
  }).filter(day => day.notes.length || day.events.length);
}

function renderWeekendBlock(days, { deletable = false } = {}) {
  if (!days.length) return "";

  return `
    <section class="kitchen-weekend" aria-label="Beskjeder for helgen">
      <h4>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>
        I helgen
      </h4>
      ${days.map(day => `
        <div>
          ${day.events.map(event => `<p>${escapeHtml(event.title)}${event.note ? ` - ${escapeHtml(event.note)}` : ""}</p>`).join("")}
          ${day.notes.map(note => `
            <p>${escapeHtml(note.text)} <span class="muted">${escapeHtml(note.author)}</span>
              ${deletable && canDeleteNote(note) ? `<button class="kitchen-delete" data-quick-note-id="${note.id}">Slett</button>` : ""}
            </p>
          `).join("")}
        </div>
      `).join("")}
    </section>
  `;
}

function renderQuickNotes() {
  if (!quickNoteFeed) return;

  const kitchenWeekLabel = document.getElementById("kitchenWeekLabel");
  if (kitchenWeekLabel) {
    const weekNumber = getWeekNumber(kitchenViewedWeekStart);
    const friday = addDays(kitchenViewedWeekStart, 4);
    kitchenWeekLabel.textContent =
      `Uke ${weekNumber} · ${formatShortDate(kitchenViewedWeekStart)}–${formatShortDate(friday)}`;
  }

  renderResponsibilityBanner(toDateKey(kitchenViewedWeekStart));
  ensureSickShiftsLoaded(kitchenViewedWeekStart, renderQuickNotes);

  quickNoteFeed.innerHTML = dayNamesLong.map((dayName, dayIndex) => {
    const date = addDays(kitchenViewedWeekStart, dayIndex);
    const dateKey = toDateKey(date);
    const dayNotes = sortNotesByMentionedTime(notesCache.filter(note => note.date === dateKey));
    const weekendDays = dayIndex === 4 ? weekendItemsFor(kitchenViewedWeekStart) : [];

    return `
      <div class="kitchen-day">
        <h3>${dayName}<span class="kitchen-day-date">${formatShortDate(date)}</span></h3>

        ${eventsOnDate(dateKey).map(event => `
          <article class="kitchen-entry kitchen-entry-date">
            <p>${categoryEmoji(event.category)} <strong>${escapeHtml(event.title)}</strong>${event.note ? ` - ${escapeHtml(event.note)}` : ""}</p>
          </article>
        `).join("")}

        ${sickShiftEntriesFor(kitchenViewedWeekStart, dayIndex).map(entry => `
          <article class="kitchen-entry kitchen-entry-fixed">
            <p>🤒 ${escapeHtml(entry.employee)} - ${entry.label}</p>
          </article>
        `).join("")}

        ${recurringEntriesForDate(date).map(entry => {
          const admin = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;
          if (entry.hidden && !admin) return "";

          const key = `${entry.note.id}|${entry.dateKey}`;
          const tools = !admin ? "" : entry.hidden || entry.overridden
            ? `<button type="button" class="note-pencil" title="Tilbakestill denne dagen" data-recurring-today-reset="${key}">↺</button>`
            : `<button type="button" class="note-pencil" title="Endre bare denne dagen" data-recurring-today-edit="${key}">✏️</button>`;

          return `
          <article class="kitchen-entry kitchen-entry-fixed note-with-pencil${entry.hidden ? " kitchen-entry-skipped" : ""}">
            <p>📌 ${escapeHtml(entry.text)}${entry.hidden ? " <em>(hoppes over denne dagen)</em>" : entry.overridden ? " <em>(endret kun denne dagen)</em>" : ""}</p>
            ${tools}
          </article>
        `;
        }).join("")}

        ${dayNotes.length ? dayNotes.map(note => `
          <article class="kitchen-entry">
            <div class="kitchen-entry-top">
              <strong>${avatarSpanFor(note.author, "avatar-tiny")}${escapeHtml(note.author)}</strong>
              ${canDeleteNote(note) ? `<button class="kitchen-delete" data-quick-note-id="${note.id}">Slett</button>` : ""}
            </div>
            <p>${escapeHtml(note.text)}</p>
            ${renderReactionBar(note.id)}
          </article>
        `).join("") : (recurringEntriesForDate(date).some(entry => !entry.hidden) || sickShiftEntriesFor(kitchenViewedWeekStart, dayIndex).length || eventsOnDate(dateKey).length || weekendDays.length ? "" : `<p class="muted">Ingen beskjeder.</p>`)}

        ${renderWeekendBlock(weekendDays, { deletable: true })}

        ${dayNotes.length || weekendDays.length ? renderDayReadBar(dateKey) : ""}
      </div>
    `;
  }).join("");

  // Faste beskjeder: endre, hoppe over eller tilbakestille bare denne dagen.
  const rerenderKitchen = () => {
    renderQuickNotes();
    renderDashboardKitchenNotes();
  };

  document.querySelectorAll("[data-recurring-today-edit]").forEach(button => {
    button.addEventListener("click", async () => {
      const [noteId, dateKey] = button.dataset.recurringTodayEdit.split("|");
      const note = recurringNotesCache.find(item => item.id === noteId);
      if (!note) return;

      const current = recurringEntriesForDate(new Date(dateKey + "T12:00:00")).find(entry => entry.note.id === noteId);
      const text = prompt("Ny tekst kun for denne dagen (la stå tom for å hoppe over beskjeden i dag):", current?.text || note.text);
      if (text === null) return;

      const fields = text.trim() ? { text: text.trim() } : { hidden: true };
      if (await setRecurringOverride(noteId, dateKey, fields)) rerenderKitchen();
    });
  });

  document.querySelectorAll("[data-recurring-today-reset]").forEach(button => {
    button.addEventListener("click", async () => {
      const [noteId, dateKey] = button.dataset.recurringTodayReset.split("|");
      await clearRecurringOverride(noteId, dateKey);
      rerenderKitchen();
    });
  });

  document.querySelectorAll("[data-quick-note-id]").forEach(button => {
    button.addEventListener("click", async () => {
      await deleteNoteFromSupabase(button.dataset.quickNoteId);
      await loadNotesFromSupabase();
      renderQuickNotes();
      renderDashboardKitchenNotes();
    });
  });

  document.querySelectorAll("[data-react-note-id]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      await toggleNoteReaction(button.dataset.reactNoteId, button.dataset.reactEmoji);
      await loadNoteReactionsFromSupabase();
      renderQuickNotes();
    });
  });

  document.querySelectorAll("[data-read-date]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      await toggleDayRead(button.dataset.readDate);
      await loadDayReadsFromSupabase();
      renderQuickNotes();
      if (typeof renderDashboardKitchenNotes === "function") renderDashboardKitchenNotes();
    });
  });
}

const kitchenPrevWeek = document.getElementById("kitchenPrevWeek");
const kitchenNextWeek = document.getElementById("kitchenNextWeek");
const kitchenCurrentWeek = document.getElementById("kitchenCurrentWeek");

function goToKitchenPrevWeek() {
  kitchenViewedWeekStart = addWeeks(kitchenViewedWeekStart, -1);
  renderQuickNotes();
}

function goToKitchenNextWeek() {
  kitchenViewedWeekStart = addWeeks(kitchenViewedWeekStart, 1);
  renderQuickNotes();
}

function goToKitchenCurrentWeek() {
  kitchenViewedWeekStart = getMonday(new Date());
  renderQuickNotes();
}

// Duplicated at the bottom of the week grid too, same reasoning as vakter.html.
[kitchenPrevWeek, document.getElementById("kitchenPrevWeekBottom")].forEach(btn => {
  if (btn) btn.addEventListener("click", goToKitchenPrevWeek);
});
[kitchenNextWeek, document.getElementById("kitchenNextWeekBottom")].forEach(btn => {
  if (btn) btn.addEventListener("click", goToKitchenNextWeek);
});
[kitchenCurrentWeek, document.getElementById("kitchenCurrentWeekBottom")].forEach(btn => {
  if (btn) btn.addEventListener("click", goToKitchenCurrentWeek);
});

const kitchenDateSearch = document.getElementById("kitchenDateSearch");

if (kitchenDateSearch) {
  kitchenDateSearch.addEventListener("change", () => {
    if (!kitchenDateSearch.value) return;
    kitchenViewedWeekStart = getMonday(new Date(kitchenDateSearch.value + "T12:00:00"));
    renderQuickNotes();
  });
}

if (quickNoteDate) {
  quickNoteDate.value = toDateKey(new Date());
}

// Helgebeskjed: knappene setter datoen til lørdag/søndag i uka datoen står på.
function updateWeekendHint() {
  const hint = document.getElementById("quickNoteWeekendHint");
  if (!hint || !quickNoteDate?.value) return;
  const day = new Date(quickNoteDate.value + "T12:00:00").getDay();
  hint.hidden = day !== 0 && day !== 6;
}

quickNoteDate?.addEventListener("change", updateWeekendHint);

document.querySelectorAll(".quick-weekend").forEach(button => {
  button.addEventListener("click", () => {
    if (!quickNoteDate || !quickNoteText) return;
    const base = quickNoteDate.value ? new Date(quickNoteDate.value + "T12:00:00") : new Date();
    quickNoteDate.value = toDateKey(addDays(getMonday(base), Number(button.dataset.weekendDay)));
    if (button.dataset.text) quickNoteText.value = button.dataset.text;
    updateWeekendHint();
    quickNoteText.focus();
  });
});

document.querySelectorAll(".quick-template").forEach(button => {
  button.addEventListener("click", () => {
    if (!quickNoteText) return;
    quickNoteText.value = button.dataset.text;
    quickNoteText.focus();
  });
});

if (quickNoteForm) {
  quickNoteForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (typeof currentEmployee === "undefined" || !currentEmployee) {
      alert("Fant ikke innlogget bruker. Prøv å laste siden på nytt.");
      return;
    }

    const note = {
      author: currentEmployee.name,
      date: quickNoteDate.value,
      text: quickNoteText.value.trim()
    };

    const saved = await saveNoteToSupabase(note);
    if (!saved) {
      alert("Kunne ikke lagre beskjeden. Prøv igjen.");
      return;
    }

    await loadNotesFromSupabase();

    quickNoteText.value = "";

    // Jump the week view to wherever the note landed, so it's visible
    // right away even if it's for a different week than the one showing.
    kitchenViewedWeekStart = getMonday(new Date(note.date + "T12:00:00"));

    renderQuickNotes();
    renderDashboardKitchenNotes();
  });
}

/* ----- Faste beskjeder (gjentas hver uke) ----- */

const RECURRING_WEEKDAY_NAMES = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag"];

async function loadRecurringNotes() {
  const { data, error } = await supabaseClient
    .from("kbfb_recurring_notes")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    // Tabellen finnes ikke før STEP 66 er kjørt - da vises bare vanlige beskjeder.
    console.error("Kunne ikke hente faste beskjeder:", error);
    recurringNotesCache = [];
    return;
  }

  recurringNotesCache = data || [];
}

/* ----- Syke i Kjøkkenboka -----
   Hvem som er syk (SYK) eller har sykt barn (SB) hentes fra vaktplanen for
   uka. Både "SYK i vaktplanen" og "registrer fravær" havner der, så
   Kjøkkenboka viser "Benjamin - Syk" for dagen uten at noen skriver det.
   Rettes eller fjernes vakten, forsvinner linjen også. */


function sickShiftEntriesFor(weekStart, dayIndex) {
  if (dayIndex < 0 || dayIndex > 4) return [];
  const weekKey = toDateKey(weekStart);
  if (sickShiftsCache.weekKey !== weekKey) return [];

  const seen = new Set();
  return sickShiftsCache.rows
    .filter(row => row.day_index === dayIndex)
    .filter(row => {
      const key = `${row.employee}|${row.shift_value}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(row => ({ employee: row.employee, label: row.shift_value === "SB" ? "Sykt barn" : "Syk" }))
    .sort((a, b) => a.employee.localeCompare(b.employee, "no"));
}

// Henter uka én gang (og på nytt når uka byttes), og kjører så "rerender".
function ensureSickShiftsLoaded(weekStart, rerender) {
  const weekKey = toDateKey(weekStart);
  const fresh = sickShiftsCache.weekKey === weekKey && Date.now() - sickShiftsCache.loadedAt < 60000;
  if (fresh || sickShiftsLoadingKey === weekKey) return;

  sickShiftsLoadingKey = weekKey;
  supabaseClient
    .from("kbfb_shifts")
    .select("employee, day_index, shift_value")
    .eq("week_start", weekKey)
    .in("shift_value", ["SYK", "SB"])
    .then(({ data, error }) => {
      sickShiftsLoadingKey = null;
      if (error) {
        console.error("Kunne ikke hente syke fra vaktplanen:", error);
        return;
      }
      sickShiftsCache = { weekKey, rows: data || [], loadedAt: Date.now() };
      rerender();
    });
}

// dayIndex: 0 = mandag ... 4 = fredag. Beskjeder for "hver dag" (-1) vises alle dager.
function recurringNotesForDay(dayIndex) {
  return recurringNotesCache.filter(note => note.weekday === -1 || note.weekday === dayIndex);
}

/* Endre/hoppe over en fast beskjed bare én bestemt dag (override), uten å
   røre selve den faste beskjeden. text satt = erstatter teksten den dagen;
   hidden = vises ikke den dagen. */

async function loadRecurringOverrides() {
  const { data, error } = await supabaseClient.from("kbfb_recurring_overrides").select("*");
  if (error) {
    // Tabellen finnes ikke før STEP 68 er kjørt - da vises de faste beskjedene som vanlig.
    console.error("Kunne ikke hente endringer av faste beskjeder:", error);
    recurringOverridesCache = [];
    return;
  }
  recurringOverridesCache = data || [];
}

// Faste beskjeder for en bestemt dato, med dagens endringer tatt hensyn til.
// Hver oppføring: { note, text, overridden, hidden }
function recurringEntriesForDate(date) {
  const dateKey = toDateKey(date);
  const dayIndex = date.getDay() - 1;

  return recurringNotesForDay(dayIndex).map(note => {
    const override = recurringOverridesCache.find(item => item.note_id === note.id && item.date === dateKey);
    return {
      note,
      dateKey,
      overridden: !!override,
      hidden: !!override?.hidden,
      text: override && override.text ? override.text : note.text
    };
  });
}

async function setRecurringOverride(noteId, dateKey, fields) {
  const { error } = await supabaseClient
    .from("kbfb_recurring_overrides")
    .upsert([{ note_id: noteId, date: dateKey, text: null, hidden: false, ...fields }], { onConflict: "note_id,date" });

  if (error) {
    console.error("Kunne ikke lagre endring for i dag:", error);
    alert("Kunne ikke lagre. Har du kjørt STEP 68 i Supabase?");
    return false;
  }
  await loadRecurringOverrides();
  return true;
}

async function clearRecurringOverride(noteId, dateKey) {
  await supabaseClient.from("kbfb_recurring_overrides").delete().eq("note_id", noteId).eq("date", dateKey);
  await loadRecurringOverrides();
}

function renderRecurringNoteAdmin() {
  const list = document.getElementById("recurringNoteList");
  if (!list) return;

  if (!recurringNotesCache.length) {
    list.innerHTML = `<p class="muted">Ingen faste beskjeder ennå.</p>`;
    return;
  }

  list.innerHTML = recurringNotesCache.map(note => `
    <div class="payroll-note">
      <label>
        <span><strong>${note.weekday === -1 ? "Hver dag" : `Hver ${RECURRING_WEEKDAY_NAMES[note.weekday]}`}</strong> · ${escapeHtml(note.text)}</span>
      </label>
      <button class="kitchen-delete" type="button" data-recurring-note-delete="${note.id}" title="Fjern den faste beskjeden">✕</button>
    </div>
  `).join("");

  list.querySelectorAll("[data-recurring-note-delete]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Fjerne denne faste beskjeden?")) return;
      await supabaseClient.from("kbfb_recurring_notes").delete().eq("id", button.dataset.recurringNoteDelete);
      await loadRecurringNotes();
      renderRecurringNoteAdmin();
      renderQuickNotes();
      renderDashboardKitchenNotes();
    });
  });
}

document.getElementById("recurringNoteForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  const text = document.getElementById("recurringNoteText").value.trim();
  const weekday = Number(document.getElementById("recurringNoteDay").value);
  if (!text) return;

  const { error } = await supabaseClient.from("kbfb_recurring_notes").insert([{
    weekday,
    text,
    created_by: (typeof currentEmployee !== "undefined" && currentEmployee?.name) || null
  }]);

  if (error) {
    console.error("Kunne ikke lagre fast beskjed:", error);
    alert("Kunne ikke lagre. Har du kjørt STEP 66 i Supabase?");
    return;
  }

  event.target.reset();
  await loadRecurringNotes();
  renderRecurringNoteAdmin();
  renderQuickNotes();
  renderDashboardKitchenNotes();
});

async function initializeNotes() {
  await Promise.all([
    loadNotesFromSupabase(),
    loadNoteReactionsFromSupabase(),
    loadDayReadsFromSupabase(),
    loadRecurringNotes(),
    loadRecurringOverrides()
  ]);
  renderRecurringNoteAdmin();
  renderQuickNotes();
  renderDashboardKitchenNotes();
}

initializeNotes();

/* ---------- DATOER-SIDEN ---------- */

/* ---------- DATOER-SIDEN ---------- */

const dateForm = document.getElementById("dateForm");
const dateId = document.getElementById("dateId");
const eventDate = document.getElementById("eventDate");
const eventEndDate = document.getElementById("eventEndDate");
const eventTitle = document.getElementById("eventTitle");
const eventCategory = document.getElementById("eventCategory");
const eventNote = document.getElementById("eventNote");
const dateList = document.getElementById("dateList");
const dateCategoryFilter = document.getElementById("dateCategoryFilter");

function defaultEventTitle(category) {
  const titles = {
    general: "Viktig dato",
    personal: "Personalmøte",
    plandager: "Planleggingsdag",
    overnatting: "Overnatting / tur",
    foreldre: "Foreldremøte",
    styre: "Styremøte",
    su: "SU-møte",
    bursdag: "Bursdag",
    nordplus: "Nordplus-tur"
  };

  return titles[category] || "Viktig dato";
}

function monthHeading(dateString) {
  return new Date(dateString + "T12:00:00").toLocaleDateString("no-NO", {
    month: "long",
    year: "numeric"
  });
}


function renderEventGroups(events) {
  const grouped = {};

  events.forEach(event => {
    const month = monthHeading(event.date);
    if (!grouped[month]) grouped[month] = [];
    grouped[month].push(event);
  });

  return Object.entries(grouped).map(([month, monthEvents]) => `
    <section class="month-group">
      <h3>${month}</h3>

      <div class="month-events">
        ${monthEvents.map(event => {
          const isPast = new Date((event.end_date || event.date) + "T23:59:59") < new Date();
          const dateLabel = event.end_date && event.end_date !== event.date
            ? `${shortDate(event.date)} – ${shortDate(event.end_date)}`
            : shortDate(event.date);
          return `
          <article class="date-item date-${event.category} ${isPast ? "date-past" : ""}">
            <div class="date-item-top">
              <div>
                <strong>${dateLabel} · ${escapeHtml(event.title)}</strong>
                <span>${categoryEmoji(event.category)} ${categoryLabel(event.category)}${event.note ? ` · ${escapeHtml(event.note)}` : ""}</span>
              </div>

              ${typeof currentEmployee !== "undefined" && currentEmployee?.is_admin ? `
              <div class="date-actions">
                <button class="date-edit" type="button" data-edit-date="${event.id}">Endre</button>
                <button class="date-delete" type="button" data-delete-date="${event.id}">Slett</button>
              </div>
              ` : ""}
            </div>
          </article>
        `;
        }).join("")}
      </div>
    </section>
  `).join("");
}

function renderEvents() {
  if (!dateList) return;

  const category = dateCategoryFilter?.value || "all";
  const todayKey = toDateKey(new Date());

  let events = getEvents()
    .filter(event => category === "all" || event.category === category)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (!events.length) {
    dateList.innerHTML = `<p class="muted">Ingen datoer lagt inn ennå.</p>`;
    return;
  }

  // Passerte datoer skal ikke rote til lista - de havner samlet i en
  // lukket "Tidligere datoer" seksjon nederst, nyeste først, i stedet for
  // å stå blandet inn mellom kommende datoer.
  const upcoming = events.filter(event => (event.end_date || event.date) >= todayKey);
  const past = events.filter(event => (event.end_date || event.date) < todayKey).reverse();

  const upcomingHtml = upcoming.length
    ? renderEventGroups(upcoming)
    : `<p class="muted">Ingen kommende datoer.</p>`;

  const pastHtml = past.length ? `
    <details class="card past-dates-toggle">
      <summary><span class="details-toggle-icon">▸</span> Tidligere datoer (${past.length})</summary>
      ${renderEventGroups(past)}
    </details>
  ` : "";

  dateList.innerHTML = pastHtml + upcomingHtml;

  document.querySelectorAll("[data-edit-date]").forEach(button => {
    button.addEventListener("click", () => {
      const event = getEvents().find(item => item.id === button.dataset.editDate);
      if (!event) return;

      dateId.value = event.id;
      eventDate.value = event.date;
      eventEndDate.value = event.end_date || "";
      eventTitle.value = event.title;
      eventCategory.value = event.category;
      eventNote.value = event.note || "";

      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-delete-date]").forEach(button => {
    button.addEventListener("click", async () => {
      await deleteEventFromSupabase(button.dataset.deleteDate);
      await loadEventsFromSupabase();

      renderEvents();
      renderDashboardEvents();
      renderWeekEvents();
    });
  });
}

if (eventCategory && eventTitle) {
  eventCategory.addEventListener("change", () => {
    if (!eventTitle.value.trim() || eventTitle.value === defaultEventTitle(eventCategory.dataset.previousCategory)) {
      eventTitle.value = defaultEventTitle(eventCategory.value);
    }

    eventCategory.dataset.previousCategory = eventCategory.value;
  });
}

if (dateForm) {
  if (eventDate && !eventDate.value) {
    eventDate.value = toDateKey(new Date());
  }

  if (eventCategory && eventTitle && !eventTitle.value) {
    eventTitle.value = defaultEventTitle(eventCategory.value);
    eventCategory.dataset.previousCategory = eventCategory.value;
  }

 dateForm.addEventListener("submit", async event => {
    event.preventDefault();

    const events = getEvents();
    const existingId = dateId.value;

    const eventData = {
      id: existingId || null,
      date: eventDate.value,
      end_date: eventEndDate.value || null,
      title: eventTitle.value.trim(),
      category: eventCategory.value,
      note: eventNote.value.trim()
    };

    await saveEventToSupabase(eventData);

await loadEventsFromSupabase();

    dateForm.reset();
    dateId.value = "";
    eventDate.value = toDateKey(new Date());
    eventEndDate.value = "";
    eventTitle.value = defaultEventTitle(eventCategory.value);
    eventCategory.dataset.previousCategory = eventCategory.value;

    renderEvents();
    renderDashboardEvents();
    renderWeekEvents();
  });
}

if (dateCategoryFilter) {
  dateCategoryFilter.addEventListener("change", renderEvents);
}

// Same "HTML wrapped as .doc" trick as Kjørebok/Årsplan's Word-eksport
// (Word opens it fine, no real docx library needed) - respects whatever
// category-filter is currently selected, so "Styremøter" only downloads
// styremøtene, not every dato.
function datoerPrintableHtml() {
  const category = dateCategoryFilter?.value || "all";
  const events = getEvents()
    .filter(event => category === "all" || event.category === category)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const label = category === "all" ? "Alle datoer" : categoryLabel(category);

  const rowsHtml = events.length
    ? events.map(event => `
        <tr>
          <td>${event.end_date && event.end_date !== event.date ? formatDateRange(event.date, event.end_date) : formatNorwegianDate(event.date)}</td>
          <td>${escapeHtml(event.title)}</td>
          <td>${categoryEmoji(event.category)} ${escapeHtml(categoryLabel(event.category))}</td>
          <td>${escapeHtml(event.note || "")}</td>
        </tr>
      `).join("")
    : `<tr><td colspan="4">Ingen datoer for dette utvalget.</td></tr>`;

  return `<!DOCTYPE html>
    <html lang="no">
    <head>
      <meta charset="UTF-8" />
      <title>Datoer - KBFB</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 900px; margin: 30px auto; color: #222; }
        h1 { text-align: center; margin-bottom: 2px; }
        p.meta { text-align: center; color: #555; margin-top: 0; }
        table { width: 100%; border-collapse: collapse; font-size: 0.9rem; margin-top: 20px; }
        th, td { border: 1px solid #ccc; padding: 8px 10px; text-align: left; }
        thead th { background: #f0f0f0; }
      </style>
    </head>
    <body>
      <h1>Datoer - Kirkerudbakken Friluftsbarnehage</h1>
      <p class="meta">${escapeHtml(label)} · hentet ut ${formatNorwegianDate(toDateKey(new Date()))}</p>
      <table>
        <thead>
          <tr><th>Dato</th><th>Tittel</th><th>Type</th><th>Notat</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </body>
    </html>`;
}

function exportDatesWord() {
  const blob = new Blob(["﻿", datoerPrintableHtml()], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const category = dateCategoryFilter?.value || "all";
  link.download = category === "all" ? "datoer.doc" : `datoer-${category}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const datesWordBtn = document.getElementById("datesWordBtn");
if (datesWordBtn) datesWordBtn.addEventListener("click", exportDatesWord);

async function initializeEvents() {
  // Also load employees here (if some other init on the page hasn't
  // already) so birthdays are available for the dashboard banner and
  // the merged upcoming-dates feed, on every page that runs this.
  await Promise.all([
    loadEventsFromSupabase(),
    loadClosureOverrides(),
    employeesCache.length ? Promise.resolve() : loadEmployeesFromSupabase()
  ]);

  renderEvents();
  renderDashboardEvents();
  renderWeekEvents();
  if (typeof renderQuickNotes === "function" && document.getElementById("quickNoteFeed")) renderQuickNotes();
}

initializeEvents();
/* ---------- VIKARER - SUPABASE ---------- */

const subForm = document.getElementById("subForm");
const subName = document.getElementById("subName");
const subDate = document.getElementById("subDate");
const subHours = document.getElementById("subHours");
const subMinutes = document.getElementById("subMinutes");

// Vikarene registrerer bare antall timer + minutter (ikke klokkeslett) -
// de brukte mye tid på å få eksakt riktig tid, mens det bare er timene som
// teller. Klokkeslett finnes på vaktlista. Standard: 7 t 30 min.
const SUB_DEFAULT_HOURS = 7;
const SUB_DEFAULT_MINUTES = 30;

function hourOptionsHtml(selected) {
  return Array.from({ length: 13 }, (_, h) =>
    `<option value="${h}" ${h === selected ? "selected" : ""}>${h} timer</option>`
  ).join("");
}

function minuteOptionsHtml(selected) {
  // Eldre vakter (registrert med klokkeslett) kan ha f.eks. 20 min - ta
  // med den verdien så "Endre" ikke stille runder den bort.
  const minutes = [0, 15, 30, 45];
  if (!minutes.includes(selected)) minutes.push(selected);
  return minutes.sort((a, b) => a - b).map(m =>
    `<option value="${m}" ${m === selected ? "selected" : ""}>${m} min</option>`
  ).join("");
}

function splitHours(hours) {
  const totalMinutes = Math.round(Number(hours || 0) * 60);
  return { h: Math.floor(totalMinutes / 60), m: totalMinutes % 60 };
}

function formatHoursMinutes(hours) {
  const { h, m } = splitHours(hours);
  return m ? `${h} t ${m} min` : `${h} t`;
}

// "Vanlig dag: 7 t 30 min" er forhåndsvalgt; "Annen tid" viser timer/minutter.
const subLengthNormal = document.getElementById("subLengthNormal");
const subLengthOther = document.getElementById("subLengthOther");
const subOtherLengthFields = document.getElementById("subOtherLengthFields");

function updateSubLengthVisibility() {
  const other = !!(subLengthOther && subLengthOther.checked);
  if (subOtherLengthFields) subOtherLengthFields.style.display = other ? "" : "none";
}

[subLengthNormal, subLengthOther].forEach(radio => {
  if (radio) radio.addEventListener("change", updateSubLengthVisibility);
});

function getSubFormHours() {
  if (!subLengthOther || !subLengthOther.checked) {
    return SUB_DEFAULT_HOURS + SUB_DEFAULT_MINUTES / 60;
  }
  return Number(subHours.value) + Number(subMinutes.value) / 60;
}

function resetSubHoursFields() {
  if (subHours) subHours.innerHTML = hourOptionsHtml(SUB_DEFAULT_HOURS);
  if (subMinutes) subMinutes.value = String(SUB_DEFAULT_MINUTES);
  if (subLengthNormal) subLengthNormal.checked = true;
  updateSubLengthVisibility();
}

resetSubHoursFields();
const subDepartment = document.getElementById("subDepartment");
const subNote = document.getElementById("subNote");
const subTableBody = document.getElementById("subTableBody");
const subSummary = document.getElementById("subSummary");
const clearSubs = document.getElementById("clearSubs");
const subEndDate = document.getElementById("subEndDate");
const subIsSick = document.getElementById("subIsSick");

const subPersonForm = document.getElementById("subPersonForm");
const subPersonName = document.getElementById("subPersonName");
const subPersonColor = document.getElementById("subPersonColor");
const subPersonList = document.getElementById("subPersonList");
const subMonthFilter = document.getElementById("subMonthFilter");

async function loadSubPeopleFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_subs")
    .select("*")
    .eq("active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Kunne ikke hente vikarer:", error);
    return [];
  }

  subPeopleCache = data || [];
  return subPeopleCache;
}

async function saveSubPersonToSupabase(name, color) {
  const { error } = await supabaseClient
    .from("kbfb_subs")
    .insert([{ name, color, active: true }]);

  if (error) {
    console.error("Kunne ikke legge til vikar:", error);
  }

  return !error;
}

function renderSubPeople() {
  if (subName) {
    subName.innerHTML = `<option value="">Velg vikar</option>`;

    // "Velg vikar" skal vise BÅDE de lette vikar-oppføringene (kbfb_subs,
    // lagt til via "Legg til vikar" her på siden) OG ansatte som er lagt
    // til med rollen "Vikar" via Admin-siden (kbfb_employees) - admin har
    // brukt begge skjemaene om hverandre for samme type person, så begge
    // må dukke opp her for at timer faktisk kan registreres på dem.
    const subPeopleNames = new Set(subPeopleCache.map(person => person.name));
    const employeeVikarNames = employeesCache
      .filter(employee => employee.role === "Vikar" && !subPeopleNames.has(employee.name))
      .map(employee => employee.name);

    [...subPeopleCache.map(person => person.name), ...employeeVikarNames].forEach(name => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      subName.appendChild(option);
    });

    // Lista bygges på nytt når employeesCache kommer inn - da forsvant
    // vikarens eget (låste) navn, så det må settes tilbake.
    applySubFormVisibility();
  }

  if (subPersonList) {
    subPersonList.innerHTML = subPeopleCache.length
      ? subPeopleCache.map(person => `
          <div class="compact-item">
            <strong>${renderVikarBadge(person.name)}</strong>
<span>Aktiv vikar</span>
          </div>
        `).join("")
      : `<p class="muted">Ingen vikarer lagt inn ennå.</p>`;
  }
}

if (subPersonForm) {
  subPersonForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = subPersonName.value.trim();

    if (!name) return;

    const alreadyExists = subPeopleCache.some(person =>
      person.name.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      alert("Denne vikaren finnes allerede.");
      return;
    }

    const saved = await saveSubPersonToSupabase(name, subPersonColor.value);
    if (!saved) {
      alert("Kunne ikke legge til vikar. Prøv igjen.");
      return;
    }

    await loadSubPeopleFromSupabase();

    subPersonName.value = "";
    renderSubPeople();
  });
}

async function loadSubsFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_sub_hours")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente vikarvakter:", error);
    return [];
  }

  subsCache = data || [];
  return subsCache;
}

async function saveSubToSupabase(sub) {
  const { error } = await supabaseClient
    .from("kbfb_sub_hours")
    .insert([{
      name: sub.name,
      date: sub.date,
      department: sub.department,
      start_time: sub.start_time,
      end_time: sub.end_time,
      hours: sub.hours,
      note: sub.note,
      is_sick: !!sub.is_sick
    }]);

  if (error) {
    console.error("Kunne ikke lagre vikarvakt:", error);
  }

  // 23505 = Postgres unique_violation - the DB has its own one-vakt-per-
  // vikar-per-dag constraint (kbfb_sub_hours_name_date_unique) as the
  // real guard. The caller's own subsCache-based check normally catches
  // this first, but that cache can be stale (e.g. two people registering
  // the same vikar's same day within moments of each other) - without
  // this, whoever loses that race saw a generic "kunne ikke lagre"
  // instead of "allerede registrert", with no indication why.
  return { ok: !error, duplicate: error?.code === "23505" };
}

async function deleteSubFromSupabase(id) {
  const { error } = await supabaseClient
    .from("kbfb_sub_hours")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Kunne ikke slette vikarvakt:", error);
  }
}

async function updateSubToSupabase(id, fields) {
  const { error } = await supabaseClient
    .from("kbfb_sub_hours")
    .update(fields)
    .eq("id", id);

  if (error) {
    console.error("Kunne ikke oppdatere vikarvakt:", error);
    return false;
  }

  return true;
}

const subDepartmentOptions = ["Sommerfuglen", "Regnbuen", "Begge", "Annet"];
let editingSubId = null;

function renderSubs() {
  if (!subTableBody || !subSummary) return;

  subTableBody.innerHTML = "";

  const visibleSubs = getVisibleSubs();

  if (!visibleSubs.length) {
    subSummary.innerHTML = `<p class="muted">Ingen vakter registrert ennå.</p>`;
    return;
  }

  const isAdmin = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;

  // Tabellen følger samme månedsvelger som oppsummeringen - ellers blir
  // den en lang liste over alle vakter noensinne.
  populateSubMonthFilter();
  const selectedMonth = subMonthFilter?.value || getCurrentMonthKey();
  const monthSubs = visibleSubs.filter(sub => sub.date && sub.date.slice(0, 7) === selectedMonth);

  if (!monthSubs.length) {
    subTableBody.innerHTML = `<tr><td colspan="7" class="muted">Ingen vakter i ${formatMonth(selectedMonth)}.</td></tr>`;
  }

  monthSubs.forEach(sub => {
    const row = document.createElement("tr");

    if (isAdmin && sub.id === editingSubId) {
      row.innerHTML = `
        <td><input type="date" class="sub-edit-date" value="${sub.date || ""}" /></td>
        <td>
          <select class="sub-edit-name">
            ${subPeopleCache.map(p => `<option value="${escapeHtml(p.name)}" ${p.name === sub.name ? "selected" : ""}>${escapeHtml(p.name)}</option>`).join("")}
          </select>
        </td>
        <td>
          <select class="sub-edit-department">
            ${subDepartmentOptions.map(d => `<option value="${d}" ${d === sub.department ? "selected" : ""}>${d}</option>`).join("")}
          </select>
        </td>
        <td>
          <select class="sub-edit-hours">${hourOptionsHtml(splitHours(sub.hours).h)}</select>
          <select class="sub-edit-minutes">${minuteOptionsHtml(splitHours(sub.hours).m)}</select>
        </td>
        <td><input type="text" class="sub-edit-note" value="${escapeHtml(sub.note)}" /></td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="secondary-btn" data-sub-save-id="${sub.id}">Lagre</button>
            <button class="secondary-btn" data-sub-cancel-id="${sub.id}">Avbryt</button>
          </div>
        </td>
      `;
    } else {
      row.innerHTML = `
        <td>${formatNorwegianDate(sub.date)}</td>
        <td>${renderVikarBadge(sub.name)}</td>
        <td>${sub.is_sick ? `🤒 Syk${sub.hours ? ` (${escapeHtml(sub.department)})` : ""}` : escapeHtml(sub.department)}</td>
        <td>${formatHoursMinutes(sub.hours)}</td>
        <td>${escapeHtml(sub.note)}</td>
        <td>${isAdmin ? `
          <div style="display: flex; gap: 6px;">
            <button class="secondary-btn" data-sub-edit-id="${sub.id}">Endre</button>
            <button class="kitchen-delete" data-sub-id="${sub.id}">Slett</button>
          </div>
        ` : ""}</td>
      `;
    }

    subTableBody.appendChild(row);
  });

  renderSubSummary();

  document.querySelectorAll("[data-sub-id]").forEach(button => {
    button.addEventListener("click", async () => {
      await deleteSubFromSupabase(button.dataset.subId);
      await loadSubsFromSupabase();
      renderSubs();
    });
  });

  document.querySelectorAll("[data-sub-edit-id]").forEach(button => {
    button.addEventListener("click", () => {
      editingSubId = button.dataset.subEditId;
      renderSubs();
    });
  });

  document.querySelectorAll("[data-sub-cancel-id]").forEach(button => {
    button.addEventListener("click", () => {
      editingSubId = null;
      renderSubs();
    });
  });

  document.querySelectorAll("[data-sub-save-id]").forEach(button => {
    button.addEventListener("click", async () => {
      const row = button.closest("tr");
      const hours = Number(row.querySelector(".sub-edit-hours").value) +
        Number(row.querySelector(".sub-edit-minutes").value) / 60;

      const saved = await updateSubToSupabase(button.dataset.subSaveId, {
        date: row.querySelector(".sub-edit-date").value,
        name: row.querySelector(".sub-edit-name").value,
        department: row.querySelector(".sub-edit-department").value,
        hours,
        note: row.querySelector(".sub-edit-note").value.trim()
      });

      if (!saved) {
        alert("Kunne ikke lagre endringen. Prøv igjen.");
        return;
      }

      editingSubId = null;
      await loadSubsFromSupabase();
      renderSubs();
    });
  });
}

function getSubPersonColor(name) {
  const person = subPeopleCache.find(p => p.name === name);
  return person?.color || "#f3f4f6";
}

// Noen vikarer har fått en mørk farge (f.eks. Sharlene, mørkeblå) - med
// fast mørk tekst ble navnet nesten uleselig. Velger hvit eller mørk tekst
// ut fra hvor lys bakgrunnsfargen er.
function readableTextColor(hex) {
  const match = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(hex || "").trim());
  if (!match) return "#243225";

  let value = match[1];
  if (value.length === 3) value = value.split("").map(c => c + c).join("");

  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness < 150 ? "#ffffff" : "#243225";
}

function renderVikarBadge(name) {
  const color = getSubPersonColor(name);
  return `${avatarSpanFor(name, "avatar-tiny")}<span class="vikar-badge" style="background:${escapeHtml(color)}; color:${readableTextColor(color)}">${escapeHtml(name)}</span>`;
}

// En vikar (som ikke er admin) skal bare se sine egne vakter i loggen og
// oppsummeringen - ikke timene til de andre vikarene.
function isVikarOnlyUser() {
  return typeof currentEmployee !== "undefined" && !!currentEmployee &&
    currentEmployee.role === "Vikar" && !currentEmployee.is_admin;
}

function getVisibleSubs() {
  // Før innloggingen er kjent vet vi ikke om dette er en vikar - vis ingenting
  // heller enn å blinke alles timer. auth.js kaller renderSubs() igjen etterpå.
  if (typeof currentEmployee === "undefined" || !currentEmployee) return [];
  if (!isVikarOnlyUser()) return subsCache;
  return subsCache.filter(sub => sub.name === currentEmployee.name);
}

function renderSubSummary() {
  if (!subSummary) return;

  const visibleSubs = getVisibleSubs();

  if (!visibleSubs.length) {
    subSummary.innerHTML = `<p class="muted">Ingen vakter registrert ennå.</p>`;
    return;
  }

  populateSubMonthFilter();

  const selectedMonth = subMonthFilter?.value || getCurrentMonthKey();

  const monthSubs = visibleSubs.filter(sub =>
    sub.date && sub.date.slice(0, 7) === selectedMonth
  );

  if (!monthSubs.length) {
    subSummary.innerHTML = `<p class="muted">Ingen vikarvakter i ${formatMonth(selectedMonth)}.</p>`;
    return;
  }

  const grouped = {};

  monthSubs.forEach(sub => {
    if (!grouped[sub.name]) {
      grouped[sub.name] = {
        name: sub.name,
        days: new Set(),
        hours: 0
      };
    }

    grouped[sub.name].days.add(sub.date);
    grouped[sub.name].hours += Number(sub.hours || 0);
  });

  const totalHours = Object.values(grouped)
    .reduce((sum, item) => sum + item.hours, 0);

  subSummary.innerHTML = `
    <p class="muted"><strong>${formatMonth(selectedMonth)}</strong> · totalt ${formatHoursMinutes(totalHours)}</p>

    <div class="vikar-card-grid">
      ${Object.values(grouped).sort((a, b) => a.name.localeCompare(b.name)).map(item => `
        <div class="vikar-card" style="background:${getSubPersonColor(item.name)};">
          ${avatarSpanFor(item.name, "avatar-tiny")}
          <strong class="vikar-card-name">${escapeHtml(item.name)}</strong>
          <span class="vikar-card-hours">${formatHoursMinutes(item.hours)}</span>
          <span class="vikar-card-days">${item.days.size} ${item.days.size === 1 ? "dag" : "dager"}</span>
        </div>
      `).join("")}
    </div>
  `;
}

function formatMonth(monthKey) {
  const [year, month] = monthKey.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("no-NO", {
    month: "long",
    year: "numeric"
  });
}
function getCurrentMonthKey() {
  return toMonthKey(new Date());
}

function populateSubMonthFilter() {
  if (!subMonthFilter) return;

  const currentValue = subMonthFilter.value || getCurrentMonthKey();

  const months = [...new Set(
    getVisibleSubs()
      .filter(sub => sub.date)
      .map(sub => sub.date.slice(0, 7))
  )].sort((a, b) => b.localeCompare(a));

  if (!months.includes(getCurrentMonthKey())) {
    months.unshift(getCurrentMonthKey());
  }

  subMonthFilter.innerHTML = months.map(month => `
    <option value="${month}">${formatMonth(month)}</option>
  `).join("");

  subMonthFilter.value = months.includes(currentValue)
    ? currentValue
    : getCurrentMonthKey();
}

function getWeekdaysBetween(startDate, endDate) {
  const dates = [];
  const current = new Date(startDate + "T12:00:00");
  const end = new Date(endDate + "T12:00:00");

  while (current <= end) {
    const day = current.getDay();

    if (day !== 0 && day !== 6) {
      dates.push(toDateKey(current));
    }

    current.setDate(current.getDate() + 1);
  }

  return dates;
}

if (subDate) {
  subDate.value = toDateKey(new Date());
}

// "Til dato" forvirret vikarene - de fleste jobber bare én dag. Feltet er
// derfor skjult til man krysser av for "flere dager på rad".
const subMultiDay = document.getElementById("subMultiDay");
const subEndDateField = document.getElementById("subEndDateField");
const subOneDayHint = document.getElementById("subOneDayHint");
const subSaveStatus = document.getElementById("subSaveStatus");
let subSaveStatusTimer = null;

function updateSubMultiDayVisibility() {
  const multi = !!(subMultiDay && subMultiDay.checked);
  if (subEndDateField) subEndDateField.style.display = multi ? "" : "none";
  if (subOneDayHint) subOneDayHint.style.display = multi ? "none" : "";
  if (subEndDate) {
    subEndDate.required = multi;
    if (!multi) subEndDate.value = "";
  }
}

if (subMultiDay) {
  subMultiDay.addEventListener("change", updateSubMultiDayVisibility);
}

function showSubSaveStatus(message, kind) {
  if (!subSaveStatus) return;
  subSaveStatus.textContent = message;
  subSaveStatus.className = `sub-save-status ${kind}`;
  subSaveStatus.style.display = "";
  subSaveStatus.scrollIntoView({ behavior: "smooth", block: "nearest" });

  clearTimeout(subSaveStatusTimer);
  subSaveStatusTimer = setTimeout(() => {
    subSaveStatus.style.display = "none";
  }, 12000);
}

function formatShortNorwegianDate(dateKey) {
  return new Date(dateKey + "T12:00:00").toLocaleDateString("no-NO", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

// Syk-avkrysningen er bare en logg for sykedage-oversikten til vikarer
// (loadVikarSickDaysFromSupabase) - Timer/Avdeling fylles ut som
// normalt uansett, siden vikaren skal ha betalt for den avtalte vakten
// sin selv om hun ble syk samme dag.
if (subForm) {
  subForm.addEventListener("submit", async event => {
    event.preventDefault();

    const isSick = !!(subIsSick && subIsSick.checked);
    const hours = getSubFormHours();
    const hoursText = formatHoursMinutes(hours);

    if (hours <= 0) {
      showSubSaveStatus("Velg hvor mange timer du jobbet.", "warn");
      return;
    }

    const startDate = subDate.value;
    const endDate = (subMultiDay?.checked && subEndDate.value) || subDate.value;

    if (endDate < startDate) {
      showSubSaveStatus("Siste dag kan ikke være før første dag. Sjekk datoene.", "warn");
      return;
    }

    const dates = getWeekdaysBetween(startDate, endDate);
    const savedDates = [];
    let anyFailed = false;
    let anyDuplicate = false;

    for (const date of dates) {
      const sub = {
        name: subName.value,
        date,
        department: subDepartment.value,
        start_time: null,
        end_time: null,
        hours,
        note: subNote.value.trim(),
        is_sick: isSick
      };

      // One vakt per vikar per dag - even if the time/avdeling differs from
      // an existing entry, it's still a double-booking on the same day.
      // Also stops someone from being marked both syk and on vakt same dag.
      const duplicate = subsCache.some(existing =>
        existing.name === sub.name &&
        existing.date === sub.date
      );

      if (duplicate) {
        anyDuplicate = true;
        continue;
      }

      const result = await saveSubToSupabase(sub);
      if (result.ok) {
        savedDates.push(date);
      } else if (result.duplicate) {
        anyDuplicate = true;
      } else {
        anyFailed = true;
      }
    }

    // Kort og enkel norsk - mange vikarer leser lite norsk.
    const messages = [];
    if (savedDates.length === 1) {
      messages.push(`Lagret! ${formatShortNorwegianDate(savedDates[0])}: ${hoursText}.`);
    } else if (savedDates.length > 1) {
      messages.push(`Lagret! ${savedDates.length} dager, ${hoursText} hver dag.`);
    } else if (!dates.length) {
      messages.push("Ingen hverdager valgt (lørdag og søndag blir ikke lagret).");
    }
    if (anyDuplicate) {
      messages.push("Noen dager var allerede lagret fra før. De ble ikke lagret to ganger.");
    }
    if (anyFailed) {
      messages.push("Noe gikk galt. Prøv igjen, eller si ifra til styrer.");
    }

    const allOk = savedDates.length > 0 && !anyDuplicate && !anyFailed;
    showSubSaveStatus(messages.join(" "), allOk ? "ok" : "warn");

    await loadSubsFromSupabase();

    subForm.reset();
    subDate.value = toDateKey(new Date());
    subEndDate.value = "";
    resetSubHoursFields();
    updateSubMultiDayVisibility();
    // reset() tømte også det låste vikarnavnet - sett det tilbake.
    applySubFormVisibility();

    renderSubs();
  });
}

if (clearSubs) {
  clearSubs.addEventListener("click", () => {
    alert("Tøm testdata er deaktivert.");
  });
}

function applySubFormVisibility() {
  const section = document.getElementById("subFormSection");
  if (!section || typeof currentEmployee === "undefined" || !currentEmployee) return;

  const isAdmin = !!currentEmployee.is_admin;
  const isVikar = currentEmployee.role === "Vikar";

  section.style.display = (isAdmin || isVikar) ? "" : "none";

  if (subName) {
    if (isVikar && !isAdmin) {
      subName.value = currentEmployee.name;
      subName.disabled = true;
    } else {
      subName.disabled = false;
    }
  }
}

async function initializeSubs() {
  await loadSubPeopleFromSupabase();
  await loadSubsFromSupabase();

  renderSubPeople();
  renderSubs();
  applySubFormVisibility();
}
if (subMonthFilter) {
  subMonthFilter.addEventListener("change", renderSubs);
}

initializeSubs();
/* ---------- FERIE / FRAVÆR - SUPABASE ---------- */

const overtimeSummary = document.getElementById("overtimeSummary");
// Måned i Lønnsoversikt: piler for forrige/neste, og månedsnavnet gjentas
// ved siden av hver overskrift så det aldri er tvil om hvilken måned tallene gjelder.
function updateMonthBar() {
  const select = document.getElementById("overtimeMonthFilter");
  if (!select) return;

  const index = select.selectedIndex;
  const prev = document.getElementById("overtimeMonthPrev");
  const next = document.getElementById("overtimeMonthNext");
  // Månedene ligger nyest først: "forrige måned" er neste valg nedover.
  if (prev) prev.disabled = index < 0 || index >= select.options.length - 1;
  if (next) next.disabled = index <= 0;

  const label = select.options[index]?.textContent.trim() || "";
  document.querySelectorAll("[data-month-tag]").forEach(tag => {
    tag.textContent = label ? `· ${label}` : "";
  });
}

function stepOvertimeMonth(direction) {
  const select = document.getElementById("overtimeMonthFilter");
  if (!select) return;
  const target = select.selectedIndex + direction;
  if (target < 0 || target >= select.options.length) return;
  select.selectedIndex = target;
  select.dispatchEvent(new Event("change"));
}

document.getElementById("overtimeMonthPrev")?.addEventListener("click", () => stepOvertimeMonth(1));
document.getElementById("overtimeMonthNext")?.addEventListener("click", () => stepOvertimeMonth(-1));

const overtimeMonthFilter = document.getElementById("overtimeMonthFilter");
if (overtimeMonthFilter) {
  overtimeMonthFilter.addEventListener("change", renderOvertimeSummary);
}

let absencesCache = [];
let employeeSettingsCache = [];

// Overtid auto-creates a paired "Avspasering opptjent" row (same hours,
// linked via linked_id both ways) so the comp-time ledger stays correct
// without a separate manual entry - this finds that counterpart from
// either side, so an edit to one can be mirrored onto the other.
function findLinkedAbsence(record) {
  if (!record) return null;
  return absencesCache.find(r => r.id === record.linked_id)
    || absencesCache.find(r => r.linked_id === record.id)
    || null;
}

async function loadEmployeeSettingsFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_employee_settings")
    .select("*");

  if (error) {
    console.error("Kunne ikke hente feriedager-innstillinger:", error);
    return [];
  }

  employeeSettingsCache = data || [];
  return employeeSettingsCache;
}

function getVacationDaysFor(name) {
  const setting = employeeSettingsCache.find(s => s.employee === name);
  return setting && setting.vacation_days != null ? setting.vacation_days : 25;
}

async function saveVacationDaysToSupabase(name, days) {
  const { data, error } = await supabaseClient
    .from("kbfb_employee_settings")
    .update({ vacation_days: days })
    .eq("employee", name)
    .select();

  if (error) {
    console.error("Kunne ikke oppdatere feriedager:", error);
    return;
  }

  if (!data || !data.length) {
    const { error: insertError } = await supabaseClient
      .from("kbfb_employee_settings")
      .insert([{ employee: name, vacation_days: days }]);

    if (insertError) {
      console.error("Kunne ikke opprette feriedager-rad:", insertError);
    }
  }
}

function getTjenestefriDaysFor(name) {
  const setting = employeeSettingsCache.find(s => s.employee === name);
  return setting && setting.tjenestefri_days != null ? setting.tjenestefri_days : 10;
}

// Omsorgsdager per kalenderår, satt av admin per ansatt (0 = ingen barn i
// omsorgsdag-alder). 10 = 1-2 barn, 15 = 3+ barn, dobbelt (20/30) for
// f.eks. alene-omsorg.
const OMSORGSDAGER_OPTIONS = [
  { value: 0, label: "Ingen barn under 12 år" },
  { value: 10, label: "10 dager (1–2 barn)" },
  { value: 15, label: "15 dager (3 barn eller flere)" },
  { value: 20, label: "20 dager (dobbel, 1–2 barn)" },
  { value: 30, label: "30 dager (dobbel, 3 barn eller flere)" }
];

function getOmsorgsdagerFor(name) {
  const setting = employeeSettingsCache.find(s => s.employee === name);
  return setting && setting.omsorgsdager_days != null ? Number(setting.omsorgsdager_days) : 0;
}

// Generell lagring av én kolonne i kbfb_employee_settings (oppdater, eller
// opprett raden hvis personen ikke har en ennå). Returnerer true/false.
async function saveEmployeeSettingField(name, field, value) {
  const { data, error } = await supabaseClient
    .from("kbfb_employee_settings")
    .update({ [field]: value })
    .eq("employee", name)
    .select();

  if (error) {
    console.error(`Kunne ikke oppdatere ${field}:`, error);
    return false;
  }

  if (!data || !data.length) {
    const { error: insertError } = await supabaseClient
      .from("kbfb_employee_settings")
      .insert([{ employee: name, [field]: value }]);

    if (insertError) {
      console.error(`Kunne ikke opprette innstillingsrad (${field}):`, insertError);
      return false;
    }
  }

  return true;
}

// Avspasering følger personen over nyttår (i motsetning til ferie, som
// nullstilles hvert kalenderår) - saldoen regnes derfor over ALLE år.
function getAvspaseringTotals(name, excludeIds = []) {
  let opptjent = 0;
  let brukt = 0;

  absencesCache.forEach(record => {
    if (record.name !== name || excludeIds.includes(record.id)) return;
    if (record.type === "Avspasering opptjent") opptjent += Number(record.hours || 0);
    brukt += getAvspaseringUsedHours(record);
  });

  return { opptjent, brukt, saldo: opptjent - brukt };
}

async function saveTjenestefriDaysToSupabase(name, days) {
  const { data, error } = await supabaseClient
    .from("kbfb_employee_settings")
    .update({ tjenestefri_days: days })
    .eq("employee", name)
    .select();

  if (error) {
    console.error("Kunne ikke oppdatere tjenestefri-dager:", error);
    return;
  }

  if (!data || !data.length) {
    const { error: insertError } = await supabaseClient
      .from("kbfb_employee_settings")
      .insert([{ employee: name, tjenestefri_days: days }]);

    if (insertError) {
      console.error("Kunne ikke opprette tjenestefri-rad:", insertError);
    }
  }
}

function renderVacationQuotaEditor() {
  const container = document.getElementById("vacationQuotaList");
  if (!container) return;

  container.innerHTML = employeesCache.filter(employee => employee.role !== "Gjest").map(employee => `
    <div class="summary-item">
      <strong>${escapeHtml(employee.name)}</strong>
      <span>
        Feriedager:
        <input type="number" min="0" step="1" class="vacation-days-input" data-employee="${escapeHtml(employee.name)}" value="${getVacationDaysFor(employee.name)}" style="width:60px;" />
        &nbsp;&nbsp;Tjenestefri-dager:
        <input type="number" min="0" step="1" class="tjenestefri-days-input" data-employee="${escapeHtml(employee.name)}" value="${getTjenestefriDaysFor(employee.name)}" style="width:60px;" />
      </span>
    </div>
  `).join("");

  container.querySelectorAll(".vacation-days-input").forEach(input => {
    input.addEventListener("change", async () => {
      const days = Number(input.value) || 0;
      await saveVacationDaysToSupabase(input.dataset.employee, days);
      await loadEmployeeSettingsFromSupabase();
      renderAbsences();
    });
  });

  container.querySelectorAll(".tjenestefri-days-input").forEach(input => {
    input.addEventListener("change", async () => {
      const days = Number(input.value) || 0;
      await saveTjenestefriDaysToSupabase(input.dataset.employee, days);
      await loadEmployeeSettingsFromSupabase();
      renderAbsences();
    });
  });
}

async function loadAbsencesFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_absences")
    .select("*")
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente fravær:", error);
    return [];
  }

  absencesCache = data || [];
  return absencesCache;
}

// Returns the inserted row (so callers can link related entries by id,
// e.g. Overtid <-> its auto-created Avspasering opptjent pair) or null
// on failure - callers that only care about success can still just
// check truthiness (`if (!saved)`).
async function saveAbsenceToSupabase(record) {
  const { data, error } = await supabaseClient
    .from("kbfb_absences")
    .insert([record])
    .select()
    .single();

  if (error) {
    console.error("Kunne ikke lagre fravær:", error);
    return null;
  }

  return data;
}

async function updateAbsenceRecordInSupabase(id, record) {
  const { error } = await supabaseClient
    .from("kbfb_absences")
    .update(record)
    .eq("id", id);

  if (error) {
    console.error("Kunne ikke oppdatere fravær:", error);
  }

  return !error;
}

async function deleteAbsenceFromSupabase(id) {
  const { error } = await supabaseClient
    .from("kbfb_absences")
    .delete()
    .eq("id", id);

  if (error) console.error("Kunne ikke slette fravær:", error);
}

async function updateAbsenceStatusInSupabase(id, status) {
  const { error } = await supabaseClient
    .from("kbfb_absences")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("Kunne ikke oppdatere status:", error);
  }
}

const shiftTypesFromAbsence = {
  "Ferie": "F",
  "Tjenestefri": "Tjenestefri",
  "Permisjon med lønn": "Velferdsperm",
  "Permisjon uten lønn": "Perm u/lønn",
  "Velferdspermisjon": "Velferdsperm",
  "Ønsker å avspasere": "AVS",
  "Egenmelding": "SYK",
  "Sykemelding": "SYK",
  "Omsorgsdager": "SB"
};

async function upsertShiftForApproval(week_start, department, employee, day_index, shift_value) {
  const { data: existing, error: selectError } = await supabaseClient
    .from("kbfb_shifts")
    .select("id")
    .eq("week_start", week_start)
    .eq("department", department)
    .eq("employee", employee)
    .eq("day_index", day_index)
    .maybeSingle();

  if (selectError) {
    console.error("Kunne ikke sjekke eksisterende vakt:", selectError);
    return;
  }

  if (existing) {
    const { error } = await supabaseClient
      .from("kbfb_shifts")
      .update({ shift_value })
      .eq("id", existing.id);

    if (error) console.error("Kunne ikke oppdatere vakt:", error);
  } else {
    const { error } = await supabaseClient
      .from("kbfb_shifts")
      .insert([{ week_start, department, employee, day_index, shift_value }]);

    if (error) console.error("Kunne ikke opprette vakt:", error);
  }
}

// Hvilken avdeling personen faktisk står under i vaktplanen. Raden i
// vaktplanen er det som teller (der vises SYK/F) - personallista kan ha
// tom eller annen avdeling (f.eks. styrer), så den brukes bare som reserve.
async function findScheduleDepartment(name) {
  const { data } = await supabaseClient
    .from("kbfb_shifts")
    .select("department, week_start")
    .eq("employee", name)
    .order("week_start", { ascending: false })
    .limit(1);

  const fromSchedule = data?.[0]?.department;
  if (fromSchedule) return fromSchedule;

  return employeesCache.find(e => e.name === name)?.department || null;
}

async function applyApprovedAbsenceToShifts(record) {
  const shiftValue = shiftTypesFromAbsence[record.type];
  if (!shiftValue) return;

  const department = await findScheduleDepartment(record.name);
  if (!department) {
    console.error("Fant ikke avdeling for", record.name, "- kan ikke oppdatere vaktplanen automatisk.");
    return;
  }

  const weekdays = getWeekdaysBetween(record.start_date, record.end_date);

  for (const dateStr of weekdays) {
    const date = new Date(dateStr + "T12:00:00");
    const weekStart = toDateKey(getMonday(date));
    const dayIndex = date.getDay() - 1;

    await upsertShiftForApproval(weekStart, department, record.name, dayIndex, shiftValue);
  }
}

// Felles regel for "hvor mange avspaseringstimer er brukt" - brukes av
// Ferie/avspasering-siden, avdelingsoversikten og Nøkkeltall, så tallene
// alltid stemmer overens. Føringer uten timer (bare datoer) teller 7,5 t
// per hverdag. Avslåtte ønsker teller ikke.
function getAvspaseringUsedHours(record) {
  if (record.type !== "Avspasering brukt" && record.type !== "Ønsker å avspasere") return 0;
  if (record.status === "Avslått") return 0;
  const hours = Number(record.hours || 0);
  return hours || countWeekdays(record.start_date, record.end_date) * 7.5;
}

function countWeekdays(startDate, endDate) {
  const dates = getWeekdaysBetween(startDate, endDate);
  return dates.length;
}

// Alt som teller som 50 % overtid: alle "Overtid"-føringer, pluss
// "Avspasering opptjent" uten koblet Overtid-føring (f.eks. admin sin
// egen) - all ekstra tid gir 50 %, uansett hvordan den ble ført.
// Unntak: "Bare avspasering" (valgt i skjemaet) gir timer til gode, men ingen
// overtidsbetaling. Den kjennes igjen på notatet.
const AVS_ONLY_NOTE = "Kun avspasering (ingen overtid)";

function isAvsOnlyRecord(record) {
  return record?.type === "Avspasering opptjent" && String(record.note || "").startsWith(AVS_ONLY_NOTE);
}

function isFiftyPercentOvertime(record) {
  if (record.type === "Overtid") return true;
  return record.type === "Avspasering opptjent" && !findLinkedAbsence(record) && !isAvsOnlyRecord(record);
}

// Overtid: alle får avspasering time for time OG 50 % overtid. Admin
// trenger bare se hvor mange timer hver person skal ha 50 % overtid for,
// per måned (etter datoen overtiden ble jobbet) - ingen "ført"-sporing.
// Måned-velgeren brukes også til vikarenes sykedager under.
function populateOvertimeMonthFilter() {
  if (!overtimeMonthFilter) return;

  const currentValue = overtimeMonthFilter.value || getCurrentMonthKey();

  const months = [...new Set([
    getCurrentMonthKey(),
    ...absencesCache
      .filter(record => (isFiftyPercentOvertime(record) || record.type === "Ekstra timer") && record.start_date)
      .map(record => record.start_date.slice(0, 7)),
    ...vikarSickDaysCache.filter(r => r.date).map(r => r.date.slice(0, 7)),
    ...subsCache.filter(r => r.date).map(r => r.date.slice(0, 7))
  ])].sort((a, b) => b.localeCompare(a));

  overtimeMonthFilter.innerHTML = months.map(month => `
    <option value="${month}">${formatMonth(month)}</option>
  `).join("");

  overtimeMonthFilter.value = months.includes(currentValue) ? currentValue : getCurrentMonthKey();
}

function groupOvertimeByName(records) {
  const grouped = {};
  records
    .sort((a, b) => (a.start_date || "").localeCompare(b.start_date || ""))
    .forEach(record => {
      if (!grouped[record.name]) grouped[record.name] = { hours: 0, entries: [] };
      grouped[record.name].hours += Number(record.hours) || 0;
      grouped[record.name].entries.push(record);
    });
  return Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b));
}

/* ----- KJØR LØNN: helskjerm-sjekkliste ----------------------------
   Samler alt som skal føres i lønn for en måned: påminnelsene dine,
   overtid, ekstra timer, vikartimer og egenmeldinger/omsorgsdager. Hver
   enkelt innføring krysses av (lagres som payroll_done_on). Det som
   kommer inn i ettertid er ikke avkrysset, og vises som etterslep. */

const PAYROLL_KIND_ORDER = ["overtid", "ekstra", "vikar", "syk", "perm"];
const PAYROLL_KIND_TITLE = {
  overtid: "Overtid (50 %)",
  ekstra: "Ekstra timer (vanlig lønn)",
  vikar: "Vikartimer (timelønn)",
  syk: "Egenmelding / sykemelding / omsorgsdager",
  perm: "Permisjon uten lønn (trekk)"
};

// Fraværstyper som føres i dager (ikke timer) og står under "Fravær".
const PAYROLL_DAY_KINDS = ["syk", "perm"];

function payrollRunEntries() {
  const entries = [];

  absencesCache.forEach(record => {
    if (!record.start_date || record.status === "Avslått") return;

    let kind = null;
    if (isFiftyPercentOvertime(record)) kind = "overtid";
    else if (record.type === "Ekstra timer") kind = "ekstra";
    else if (record.type === "Egenmelding" || record.type === "Sykemelding" || record.type === "Omsorgsdager") kind = "syk";
    else if (record.type === "Permisjon uten lønn" && record.status === "Godkjent") kind = "perm";
    if (!kind) return;

    const range = formatDateRange(record.start_date, record.end_date || record.start_date);
    let amount;
    if (PAYROLL_DAY_KINDS.includes(kind)) {
      // Vanlige røde dager er uansett fri og regnes ikke som permisjonsdager.
      const days = getWeekdaysBetween(record.start_date, record.end_date || record.start_date)
        .filter(day => kind !== "perm" || !holidayName(day) || holidayName(day).includes("(stengt)")).length;
      amount = `${days} ${days === 1 ? "dag" : "dager"}`;
    } else {
      amount = `${formatHoursNo(record.hours)} t`;
    }

    const typeText = kind === "syk" ? `${record.type} · ` : "";
    entries.push({
      table: "absences",
      ref: record,
      id: record.id,
      name: record.name,
      kind,
      month: record.start_date.slice(0, 7),
      date: record.start_date,
      amount,
      label: `${typeText}${range}${record.note ? ` · ${record.note}` : ""}`
    });
  });

  subsCache.forEach(record => {
    if (!record.date) return;
    const time = record.start_time && record.end_time ? ` · ${String(record.start_time).slice(0, 5)}–${String(record.end_time).slice(0, 5)}` : "";
    entries.push({
      table: "sub_hours",
      ref: record,
      id: record.id,
      name: record.name,
      kind: "vikar",
      month: record.date.slice(0, 7),
      date: record.date,
      amount: `${formatHoursNo(record.hours)} t`,
      label: `${formatNorwegianDate(record.date)}${time}${record.is_sick ? " · syk (betalt)" : ""}${record.note ? ` · ${record.note}` : ""}`
    });
  });

  return entries.map(entry => ({ ...entry, done: !!entry.ref.payroll_done_on }));
}

// Etterslep = innføringer som ble registrert ETTER at lønn for måneden ble
// ført (opprettet senere enn siste avkryssing i måneden), og som ikke er
// ført selv. Gamle ting som bare aldri ble krysset av regnes ikke med -
// ellers ville alt fra tidligere måneder dukket opp. Mangler opprettelsesdato,
// regnes bare forrige måned.
function payrollLateEntries(entries) {
  const lastDone = {};
  entries.forEach(entry => {
    if (!entry.done) return;
    const doneOn = String(entry.ref.payroll_done_on).slice(0, 10);
    if (!lastDone[entry.month] || doneOn > lastDone[entry.month]) lastDone[entry.month] = doneOn;
  });

  const now = new Date();
  const currentMonth = getCurrentMonthKey();
  const previousMonth = toMonthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));

  return entries.filter(entry => {
    if (entry.done || !lastDone[entry.month]) return false;
    const created = entry.ref.created_at ? String(entry.ref.created_at).slice(0, 10) : null;
    if (created) return created > lastDone[entry.month];
    return entry.month >= previousMonth && entry.month < currentMonth;
  });
}

async function setPayrollEntriesDone(entries, done) {
  const byTable = {};
  entries.forEach(entry => {
    if (!byTable[entry.table]) byTable[entry.table] = [];
    byTable[entry.table].push(entry);
  });

  for (const [table, list] of Object.entries(byTable)) {
    const { error } = await supabaseClient.rpc("kbfb_mark_payroll_done", {
      p_table: table,
      p_ids: list.map(entry => entry.id),
      p_done: done
    });

    if (error) {
      console.error("Kunne ikke lagre lønnsavkryssing:", error);
      alert("Kunne ikke lagre. Har du kjørt STEP 70 i Supabase?");
      return false;
    }

    list.forEach(entry => { entry.ref.payroll_done_on = done ? toDateKey(new Date()) : null; });
  }

  return true;
}

function updatePayrollRunHint() {
  const hint = document.getElementById("payrollRunHint");
  if (!hint) return;

  const entries = payrollRunEntries();
  const late = payrollLateEntries(entries);

  hint.innerHTML = late.length
    ? `<strong>⚠ ${late.length} ${late.length === 1 ? "innføring" : "innføringer"} kom etter forrige lønnskjøring</strong> og venter på å bli ført.`
    : "Samler påminnelser, overtid, ekstra timer, vikartimer og egenmeldinger, så du kan bekrefte hver enkelt innføring.";
}

async function openPayrollRun() {
  await Promise.all([loadAbsencesFromSupabase(), loadSubsFromSupabase(), loadPayrollNotes()]);

  // Lønn kjøres som regel tidlig i måneden for forrige måned.
  const today = new Date();
  const defaultMonth = today.getDate() <= 15
    ? toMonthKey(new Date(today.getFullYear(), today.getMonth() - 1, 1))
    : getCurrentMonthKey();
  let month = defaultMonth;
  let showDone = false;

  const overlay = document.createElement("div");
  overlay.className = "meeting-overlay payroll-run-overlay";
  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";

  const close = () => {
    overlay.remove();
    document.body.style.overflow = "";
    renderOvertimeSummary();
    updatePayrollRunHint();
  };

  const groupByName = list => {
    const grouped = {};
    list.forEach(entry => {
      if (!grouped[entry.name]) grouped[entry.name] = [];
      grouped[entry.name].push(entry);
    });
    Object.values(grouped).forEach(group => group.sort((a, b) => a.date.localeCompare(b.date)));
    return Object.entries(grouped).sort(([x], [y]) => x.localeCompare(y));
  };

  const PENCIL_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>`;

  // Blyant på føringer som kan endres (ikke vikartimer, de ligger i en annen liste).
  const lineHtml = entry => `
    <label class="pr-line${entry.done ? " pr-line-done" : ""}">
      <input type="checkbox" data-pr-entry="${entry.table}|${entry.id}" ${entry.done ? "checked" : ""} />
      <strong>${escapeHtml(entry.amount)}</strong>
      <span class="muted">${escapeHtml(entry.label)}</span>
      ${entry.table === "absences" ? `<button type="button" class="pr-icon-btn" data-pr-edit="${entry.table}|${entry.id}" title="Endre denne føringen">${PENCIL_ICON}</button>` : ""}
    </label>
  `;

  // Dialog: legg til (eller endre) overtid uten å forlate Kjør lønn.
  const openEntryDialog = ({ record = null, name = "" } = {}) => {
    const people = employeesCache
      .filter(employee => employee.role !== "Gjest")
      .map(employee => employee.name)
      .sort((x, y) => x.localeCompare(y));

    const backdrop = document.createElement("div");
    backdrop.className = "pr-dialog-backdrop";
    backdrop.innerHTML = `
      <div class="pr-dialog" role="dialog" aria-modal="true">
        <div class="pr-dialog-head">
          <h2>${record ? "Endre føring" : "Legg til overtid"}</h2>
          <button type="button" class="secondary-btn" data-pr-dialog-close>Lukk</button>
        </div>
        ${record ? "" : `
          <label class="pr-dialog-who">
            Hvem?
            <select data-pr-dialog-who>
              <option value="">Velg ansatt</option>
              ${people.map(person => `<option value="${escapeHtml(person)}" ${person === name ? "selected" : ""}>${escapeHtml(person)}</option>`).join("")}
            </select>
          </label>`}
        <div class="pr-dialog-body"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const closeDialog = () => backdrop.remove();
    backdrop.querySelector("[data-pr-dialog-close]").addEventListener("click", closeDialog);
    backdrop.addEventListener("click", event => { if (event.target === backdrop) closeDialog(); });

    const whoSelect = backdrop.querySelector("[data-pr-dialog-who]");

    const register = mountLeaveRegister(backdrop.querySelector(".pr-dialog-body"), {
      getEmployeeName: () => whoSelect?.value || "",
      kinds: ["personalmote", "ekstra"],
      silent: true,
      // Måneden du jobber med, ikke dagens dato (lønn kjøres for forrige måned).
      defaultDate: () => {
        if (month === getCurrentMonthKey()) return toDateKey(new Date());
        return toDateKey(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0));
      },
      onCancel: closeDialog,
      onSaved: saved => {
        closeDialog();
        month = saved.start_date.slice(0, 7);
        render();
      }
    });

    if (record) register.edit(record);
  };

  // Én gruppe (f.eks. all overtid): alle ansatte etter hverandre. Det som
  // allerede er ført skjules som standard, så lista krymper etter hvert.
  const kindBlockHtml = (kind, list) => {
    const doneCount = list.filter(entry => entry.done).length;
    const visible = showDone ? list : list.filter(entry => !entry.done);
    const heading = `
      <h3 class="pr-kind">${PAYROLL_KIND_TITLE[kind]}
        <span class="muted">${doneCount === list.length ? "✓ alt ført" : `${doneCount} av ${list.length} ført`}</span>
      </h3>
    `;
    if (!visible.length) return heading;

    return heading + `
      <div class="pr-grid">
        ${groupByName(visible).map(([name, items]) => {
          const total = PAYROLL_DAY_KINDS.includes(kind)
            ? ""
            : ` · ${formatHoursNo(items.reduce((sum, entry) => sum + (Number(entry.ref.hours) || 0), 0))} t`;
          return `
            <div class="pr-person" ${personColorStyle(name, kind === "vikar" ? getSubPersonColor(name) : undefined)}>
              <label class="pr-person-head">
                <input type="checkbox" data-pr-person="${escapeHtml(name)}|${kind}" ${items.every(entry => entry.done) ? "checked" : ""} />
                <strong>${escapeHtml(name)}</strong><span class="muted">${total}</span>
              </label>
              <button type="button" class="pr-icon-btn pr-add-btn" data-pr-add="${escapeHtml(name)}" title="Legg til overtid på ${escapeHtml(name)}">+</button>
              ${items.map(lineHtml).join("")}
            </div>
          `;
        }).join("")}
      </div>
    `;
  };

  const sectionHtml = (kinds, list) => kinds
    .map(kind => {
      const ofKind = list.filter(entry => entry.kind === kind);
      return ofKind.length ? kindBlockHtml(kind, ofKind) : "";
    })
    .join("");

  const render = () => {
    const all = payrollRunEntries();
    const monthEntries = all.filter(entry => entry.month === month);
    const lateEntries = payrollLateEntries(all).filter(entry => entry.month < month);
    const openNotes = payrollNotesCache.filter(note => !note.done);

    const shown = [...monthEntries, ...lateEntries];
    const doneCount = shown.filter(entry => entry.done).length;
    const months = [...new Set([getCurrentMonthKey(), defaultMonth, month, ...all.map(entry => entry.month)])]
      .sort((x, y) => y.localeCompare(x));

    overlay.innerHTML = `
      <div class="meeting-header">
        <div>
          <p class="eyebrow">Lønn</p>
          <h1>Kjør lønn - ${escapeHtml(formatMonth(month))}</h1>
          <p class="muted">${doneCount} av ${shown.length} innføringer ført · ${openNotes.length} ${openNotes.length === 1 ? "påminnelse" : "påminnelser"} igjen</p>
          <div class="pr-progress"><span style="width:${shown.length ? Math.round(doneCount / shown.length * 100) : 100}%"></span></div>
          <label class="pr-toggle"><input type="checkbox" id="payrollRunShowDone" ${showDone ? "checked" : ""} /> Vis også det som er ført</label>
          <label class="compact-filter">
            Måned
            <select id="payrollRunMonth">
              ${months.map(m => `<option value="${m}" ${m === month ? "selected" : ""}>${escapeHtml(formatMonth(m))}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="payroll-run-actions">
          <button type="button" class="secondary-btn" id="payrollRunAdd">+ Legg til overtid</button>
          <button type="button" class="primary-btn" id="payrollRunFinish">✓ Lønn kjørt (huk av resten)</button>
          <button type="button" class="secondary-btn" id="payrollRunClose">Lukk</button>
        </div>
      </div>

      <h2 class="meeting-subheading">1. Husk til lønnskjøring</h2>
      <div class="pr-notes">
        ${openNotes.length ? openNotes.map(note => `
          <label class="pr-line">
            <input type="checkbox" data-pr-note="${note.id}" />
            <strong>${escapeHtml(note.text)}</strong>
            ${note.employee_name ? `<span class="muted">Gjelder: ${escapeHtml(note.employee_name)}</span>` : ""}
          </label>
        `).join("") : `<p class="muted">Ingen påminnelser.</p>`}
      </div>

      ${lateEntries.length ? `
        <h2 class="meeting-subheading payroll-run-late">⚠ Etterslep fra tidligere måneder (kom etter lønnskjøringen)</h2>
        ${sectionHtml(["overtid", "ekstra", "vikar", "syk", "perm"], lateEntries)}
      ` : ""}

      <h2 class="meeting-subheading">2. Lønn - ${escapeHtml(formatMonth(month))}</h2>
      ${monthEntries.some(entry => !PAYROLL_DAY_KINDS.includes(entry.kind))
        ? sectionHtml(["overtid", "ekstra", "vikar"], monthEntries)
        : `<p class="muted">Ingen overtid, ekstra timer eller vikartimer i ${escapeHtml(formatMonth(month))}.</p>`}

      <h2 class="meeting-subheading">3. Fravær - ${escapeHtml(formatMonth(month))}</h2>
      ${monthEntries.some(entry => PAYROLL_DAY_KINDS.includes(entry.kind))
        ? sectionHtml(["syk", "perm"], monthEntries)
        : `<p class="muted">Ingen egenmeldinger, omsorgsdager eller permisjon uten lønn i ${escapeHtml(formatMonth(month))}.</p>`}
      <p class="muted side-note">📝 Husk å legge fravær inn offisielt i Weblønn også.</p>
    `;

    overlay.querySelector("#payrollRunClose").addEventListener("click", close);
    overlay.querySelector("#payrollRunAdd").addEventListener("click", () => openEntryDialog());

    overlay.querySelectorAll("[data-pr-add]").forEach(button => {
      button.addEventListener("click", () => openEntryDialog({ name: button.dataset.prAdd }));
    });

    overlay.querySelectorAll("[data-pr-edit]").forEach(button => {
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const [table, id] = button.dataset.prEdit.split("|");
        const entry = shown.find(item => item.table === table && String(item.id) === id);
        if (entry) openEntryDialog({ record: entry.ref });
      });
    });

    overlay.querySelector("#payrollRunMonth").addEventListener("change", event => {
      month = event.target.value;
      render();
    });

    overlay.querySelector("#payrollRunShowDone").addEventListener("change", event => {
      showDone = event.target.checked;
      render();
    });

    overlay.querySelector("#payrollRunFinish").addEventListener("click", async () => {
      const remaining = shown.filter(entry => !entry.done);
      if (!remaining.length && !openNotes.length) {
        alert("Alt er allerede ført.");
        return;
      }

      const noteText = openNotes.length ? `\n\nObs: ${openNotes.length} påminnelse(r) er ikke krysset av. De blir stående.` : "";
      if (!confirm(`Føre de ${remaining.length} gjenstående innføringene for ${formatMonth(month)} i lønn?${noteText}`)) return;

      if (remaining.length && !(await setPayrollEntriesDone(remaining, true))) return;
      render();
    });

    overlay.querySelectorAll("[data-pr-entry]").forEach(box => {
      box.addEventListener("change", async () => {
        const [table, id] = box.dataset.prEntry.split("|");
        const entry = shown.find(item => item.table === table && String(item.id) === id);
        if (!entry) return;

        if (!(await setPayrollEntriesDone([entry], box.checked))) {
          box.checked = !box.checked;
          return;
        }
        render();
      });
    });

    overlay.querySelectorAll("[data-pr-person]").forEach(box => {
      box.addEventListener("change", async () => {
        const sep = box.dataset.prPerson.lastIndexOf("|");
        const personName = box.dataset.prPerson.slice(0, sep);
        const personKind = box.dataset.prPerson.slice(sep + 1);
        const list = shown.filter(entry => entry.name === personName && entry.kind === personKind);
        if (!list.length) return;

        if (!(await setPayrollEntriesDone(list, box.checked))) {
          box.checked = !box.checked;
          return;
        }
        render();
      });
    });

    overlay.querySelectorAll("[data-pr-note]").forEach(box => {
      box.addEventListener("change", async () => {
        const { error } = await supabaseClient
          .from("kbfb_payroll_notes")
          .update({ done: true, done_at: new Date().toISOString() })
          .eq("id", box.dataset.prNote);

        if (error) {
          console.error("Kunne ikke oppdatere lønnsnotat:", error);
          alert("Kunne ikke lagre. Har du kjørt STEP 62 i Supabase?");
          box.checked = false;
          return;
        }

        await loadPayrollNotes();
        render();
        renderPayrollNotes();
      });
    });
  };

  render();
}

const payrollRunBtn = document.getElementById("payrollRunBtn");
if (payrollRunBtn) payrollRunBtn.addEventListener("click", openPayrollRun);

// Lønn for vikarer: timer jobbet per vikar i valgt måned (syke vikarer
// med avtalt vakt har timene sine med, jf. "Syk (men får fortsatt betalt)").
function renderVikarPaySummary() {
  const container = document.getElementById("vikarPaySummary");
  if (!container) return;

  const month = overtimeMonthFilter?.value || getCurrentMonthKey();
  const records = subsCache
    .filter(r => r.date && r.date.slice(0, 7) === month)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (!records.length) {
    container.innerHTML = `<p class="muted">Ingen vikarvakter registrert i ${formatMonth(month)}.</p>`;
    return;
  }

  const grouped = {};
  records.forEach(r => {
    if (!grouped[r.name]) grouped[r.name] = { hours: 0, entries: [] };
    grouped[r.name].hours += Number(r.hours) || 0;
    grouped[r.name].entries.push(r);
  });

  const total = records.reduce((sum, r) => sum + (Number(r.hours) || 0), 0);

  container.innerHTML = `
    <p class="muted"><strong>${formatHoursNo(total)} t</strong> vikartimer totalt i ${formatMonth(month)}</p>
    ${Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([name, info]) => `
      <div class="overtime-person" ${personColorStyle(name, getSubPersonColor(name))}>
        <strong>${avatarSpanFor(name, "avatar-tiny")}${escapeHtml(name)} · ${formatHoursNo(info.hours)} t timelønn</strong>
        <details class="overtime-details">
          <summary class="muted">Vis vakter (${info.entries.length})</summary>
          <ul class="overtime-lines">${info.entries.map(entry => `
            <li>
              <strong>${formatHoursNo(entry.hours)} t</strong> · ${formatNorwegianDate(entry.date)}${entry.start_time && entry.end_time ? ` · ${entry.start_time}–${entry.end_time}` : ""}${entry.is_sick ? " · 🤒 syk (betalt)" : ""}${entry.note ? ` · ${escapeHtml(entry.note)}` : ""}
            </li>
          `).join("")}</ul>
        </details>
      </div>
    `).join("")}
  `;
}

// Egenmeldingsdager og omsorgsdager per ansatt i valgt måned (hverdager),
// med hittil i år i parentes.
function renderSickLeaveSummary() {
  const container = document.getElementById("sickLeaveSummary");
  if (!container) return;

  const month = overtimeMonthFilter?.value || getCurrentMonthKey();
  const year = Number(month.slice(0, 4));
  const perPerson = {};

  absencesCache.forEach(record => {
    if (!record.start_date || record.status === "Avslått") return;
    if (record.type !== "Egenmelding" && record.type !== "Sykemelding" && record.type !== "Omsorgsdager") return;

    const daysInMonth = getWeekdaysBetween(record.start_date, record.end_date || record.start_date)
      .filter(day => day.slice(0, 7) === month).length;
    if (!daysInMonth) return;

    if (!perPerson[record.name]) perPerson[record.name] = { egenmelding: 0, sykemelding: 0, omsorg: 0, entries: [] };
    if (record.type === "Egenmelding") perPerson[record.name].egenmelding += daysInMonth;
    else if (record.type === "Sykemelding") perPerson[record.name].sykemelding += daysInMonth;
    else perPerson[record.name].omsorg += daysInMonth;
    perPerson[record.name].entries.push({ record, daysInMonth });
  });

  const names = Object.keys(perPerson).sort((a, b) => a.localeCompare(b));

  container.innerHTML = names.length
    ? names.map(name => {
        const p = perPerson[name];
        const yearStats = computeLeaveStats(name, year);
        return `
          <div class="overtime-person" ${personColorStyle(name)}>
            <strong>${escapeHtml(name)}</strong>
            <span class="muted">Egenmelding: <strong>${p.egenmelding}</strong> d (hittil i år ${yearStats.egenmelding}) · Sykemelding: <strong>${p.sykemelding}</strong> d (hittil i år ${yearStats.sykemelding || 0}) · Omsorgsdager: <strong>${p.omsorg}</strong> d (hittil i år ${yearStats.omsorg})</span>
            <ul class="overtime-lines">${p.entries
              .sort((a, b) => a.record.start_date.localeCompare(b.record.start_date))
              .map(({ record, daysInMonth }) => `
                <li>
                  <strong>${escapeHtml(record.type)}</strong> · ${formatDateRange(record.start_date, record.end_date || record.start_date)} · ${daysInMonth} ${daysInMonth === 1 ? "dag" : "dager"} i måneden${record.note ? ` · ${escapeHtml(record.note)}` : ""}
                </li>
              `).join("")}</ul>
          </div>
        `;
      }).join("")
    : `<p class="muted">Ingen egenmeldings-, sykemeldings- eller omsorgsdager i ${formatMonth(month)}.</p>`;
}

/* ----- Lønnskjøring: "Husk til lønnskjøring"-notater (kun admin) ----- */

let payrollNotesCache = [];

async function loadPayrollNotes() {
  const { data, error } = await supabaseClient
    .from("kbfb_payroll_notes")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Kunne ikke hente lønnsnotater:", error);
    return null;
  }

  payrollNotesCache = data || [];
  return payrollNotesCache;
}

// "Hvem det gjelder" kan være flere - lagres i employee_name som navn
// skilt med ", " (ansattnavn inneholder ikke komma), og vises som en
// fargebrikke per person.
const PAYROLL_WHO_SEPARATOR = ", ";

function payrollWhoNames() {
  return [...document.querySelectorAll("#payrollNoteWhoList input:checked")].map(box => box.value);
}

function updatePayrollWhoSummary() {
  const summary = document.getElementById("payrollNoteWhoSummary");
  if (!summary) return;

  const names = payrollWhoNames();
  summary.textContent = !names.length
    ? "Gjelder ingen bestemt"
    : names.length <= 2 ? names.join(" og ") : `${names.length} ansatte valgt`;
}

function populatePayrollWho() {
  const list = document.getElementById("payrollNoteWhoList");
  if (!list || list.dataset.populated === String(employeesCache.length) || !employeesCache.length) return;

  const checked = new Set(payrollWhoNames());
  list.innerHTML = employeesCache
    .filter(employee => employee.role !== "Gjest")
    .map(employee => `
      <label class="payroll-who-option">
        <input type="checkbox" value="${escapeHtml(employee.name)}" ${checked.has(employee.name) ? "checked" : ""} />
        ${escapeHtml(employee.name)}
      </label>
    `).join("");
  list.dataset.populated = String(employeesCache.length);

  list.querySelectorAll("input").forEach(box => box.addEventListener("change", updatePayrollWhoSummary));
  updatePayrollWhoSummary();
}

function payrollNoteHtml(note) {
  const who = note.employee_name
    ? note.employee_name.split(PAYROLL_WHO_SEPARATOR).filter(Boolean)
        .map(name => `<strong ${personColorStyle(name)} class="payroll-note-who">${escapeHtml(name)}</strong>`)
        .join(" ") + " "
    : "";

  return `
    <div class="payroll-note${note.done ? " payroll-note-done" : ""}">
      <label>
        <input type="checkbox" data-payroll-note-toggle="${note.id}" ${note.done ? "checked" : ""} />
        <span>${who}${escapeHtml(note.text)}</span>
      </label>
      <button class="kitchen-delete" type="button" data-payroll-note-delete="${note.id}" title="Slett notatet">✕</button>
    </div>
  `;
}

function renderPayrollNotes() {
  const openEl = document.getElementById("payrollNotes");
  const doneEl = document.getElementById("payrollNotesDone");
  if (!openEl || !doneEl) return;

  populatePayrollWho();

  const open = payrollNotesCache.filter(note => !note.done);
  const done = payrollNotesCache.filter(note => note.done)
    .sort((a, b) => (b.done_at || "").localeCompare(a.done_at || ""))
    .slice(0, 30);

  openEl.innerHTML = open.length
    ? open.map(payrollNoteHtml).join("")
    : `<p class="muted">Ingenting å huske akkurat nå.</p>`;
  doneEl.innerHTML = done.length ? done.map(payrollNoteHtml).join("") : `<p class="muted">Ingen ferdige ennå.</p>`;

  const badge = document.getElementById("payrollNotesBadge");
  if (badge) {
    badge.textContent = open.length;
    badge.style.display = open.length ? "" : "none";
  }

  document.querySelectorAll("[data-payroll-note-toggle]").forEach(box => {
    box.addEventListener("change", async () => {
      const { error } = await supabaseClient
        .from("kbfb_payroll_notes")
        .update({ done: box.checked, done_at: box.checked ? new Date().toISOString() : null })
        .eq("id", box.dataset.payrollNoteToggle);

      if (error) {
        console.error("Kunne ikke oppdatere lønnsnotat:", error);
        alert("Kunne ikke lagre. Har du kjørt STEP 62 i Supabase?");
        box.checked = !box.checked;
        return;
      }

      await loadPayrollNotes();
      renderPayrollNotes();
    });
  });

  document.querySelectorAll("[data-payroll-note-delete]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Slette dette notatet?")) return;
      await supabaseClient.from("kbfb_payroll_notes").delete().eq("id", button.dataset.payrollNoteDelete);
      await loadPayrollNotes();
      renderPayrollNotes();
    });
  });
}

async function initializePayrollNotes() {
  const form = document.getElementById("payrollNoteForm");
  if (!form) return;

  if (!employeesCache.length) await loadEmployeesFromSupabase();

  const loaded = await loadPayrollNotes();
  if (loaded === null) {
    document.getElementById("payrollNotes").innerHTML =
      `<p class="muted">Kunne ikke hente notatene. Har du kjørt STEP 62 i Supabase?</p>`;
    return;
  }
  renderPayrollNotes();

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const text = document.getElementById("payrollNoteText").value.trim();
    const employee = payrollWhoNames().join(PAYROLL_WHO_SEPARATOR) || null;
    if (!text) return;

    const { error } = await supabaseClient
      .from("kbfb_payroll_notes")
      .insert([{ text, employee_name: employee }]);

    if (error) {
      console.error("Kunne ikke lagre lønnsnotat:", error);
      alert("Kunne ikke lagre notatet. Har du kjørt STEP 62 i Supabase?");
      return;
    }

    form.reset();
    updatePayrollWhoSummary();
    await loadPayrollNotes();
    renderPayrollNotes();
  });
}

initializePayrollNotes();

// Ekstra timer til vanlig lønn (f.eks. personalmøte uten å ha jobbet på
// dagtid): ikke overtid og ikke avspasering, bare timer som skal ha
// vanlig timelønn.
function renderExtraHoursSummary() {
  const container = document.getElementById("extraHoursSummary");
  if (!container) return;

  const month = overtimeMonthFilter?.value || getCurrentMonthKey();
  const records = absencesCache.filter(record =>
    record.type === "Ekstra timer" && record.start_date && record.start_date.slice(0, 7) === month
  );
  const groups = groupOvertimeByName(records);

  container.innerHTML = records.length
    ? groups.map(([name, info]) => `
        <div class="overtime-person" ${personColorStyle(name)}>
          <strong>${escapeHtml(name)} · ${formatHoursNo(info.hours)} t vanlig lønn</strong>
          <details class="overtime-details">
            <summary class="muted">Vis datoer (${info.entries.length})</summary>
            <ul class="overtime-lines">${info.entries.map(entry => `
              <li>
                <strong>${formatHoursNo(entry.hours)} t</strong> · ${formatDateRange(entry.start_date, entry.end_date)}${entry.note ? ` · ${escapeHtml(entry.note)}` : ""}
              </li>
            `).join("")}</ul>
          </details>
        </div>
      `).join("")
    : `<p class="muted">Ingen ekstra timer til vanlig lønn i ${formatMonth(month)}.</p>`;
}

function renderOvertimeSummary() {
  if (!overtimeSummary) return;

  populateOvertimeMonthFilter();
  renderVikarSickDaysSummary();
  renderSickLeaveSummary();
  renderExtraHoursSummary();

  if (document.getElementById("vikarPaySummary")) {
    // subsCache fylles av initializeSubs() på alle sider, men kan
    // komme etter fravær - hent på nytt hvis den er tom.
    (subsCache.length ? Promise.resolve() : loadSubsFromSupabase()).then(() => {
      populateOvertimeMonthFilter();
      renderVikarPaySummary();
    });
  }

  const month = overtimeMonthFilter?.value || getCurrentMonthKey();
  const records = absencesCache.filter(record =>
    isFiftyPercentOvertime(record) && record.start_date && record.start_date.slice(0, 7) === month
  );
  const groups = groupOvertimeByName(records);
  const total = records.reduce((sum, r) => sum + (Number(r.hours) || 0), 0);

  overtimeSummary.innerHTML = records.length ? `
    <p class="muted"><strong>${formatHoursNo(total)} t</strong> med 50 % overtid totalt i ${formatMonth(month)}</p>

    ${groups.map(([name, info]) => `
      <div class="overtime-person" ${personColorStyle(name)}>
        <strong>${escapeHtml(name)} · ${formatHoursNo(info.hours)} t med 50 % overtid</strong>
        <details class="overtime-details">
          <summary class="muted">Vis datoer (${info.entries.length})</summary>
          <ul class="overtime-lines">${info.entries.map(entry => `
            <li>
              <strong>${formatHoursNo(entry.hours)} t</strong> · ${formatDateRange(entry.start_date, entry.end_date)}${entry.note ? ` · ${escapeHtml(entry.note)}` : ""}
            </li>
          `).join("")}</ul>
        </details>
      </div>
    `).join("")}
  ` : `<p class="muted">Ingen overtid registrert i ${formatMonth(month)}.</p>`;

  updatePayrollRunHint();
  updateMonthBar();
}

let vikarSickDaysCache = [];

// Vikarer don't go through kbfb_absences like faste ansatte - there's no
// Ferie/avspasering for them. A "Syk"-avkrysning on the vikarvakt-skjema
// (vikarer.html) is the only place this gets logged, so it needs its own
// fetch here rather than reusing absencesCache.
async function loadVikarSickDaysFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_sub_hours")
    .select("*")
    .eq("is_sick", true)
    .order("date", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente sykedager for vikarer:", error);
    return [];
  }

  vikarSickDaysCache = data || [];
  return vikarSickDaysCache;
}

function renderVikarSickDaysSummary() {
  const container = document.getElementById("vikarSickDaysSummary");
  if (!container) return;

  const selectedMonth = overtimeMonthFilter?.value || getCurrentMonthKey();
  const records = vikarSickDaysCache.filter(r => r.date && r.date.slice(0, 7) === selectedMonth);

  if (!records.length) {
    container.innerHTML = `<p class="muted">Ingen registrerte sykedager for vikarer i ${formatMonth(selectedMonth)}.</p>`;
    return;
  }

  const grouped = {};
  records.forEach(r => {
    if (!grouped[r.name]) grouped[r.name] = [];
    grouped[r.name].push(r);
  });

  container.innerHTML = Object.entries(grouped).map(([name, entries]) => `
    <div class="summary-item">
      <strong>${escapeHtml(name)} · ${entries.length} dag${entries.length === 1 ? "" : "er"}</strong>
      <span>${entries
        .map(e => `${formatNorwegianDate(e.date)}${e.note ? ` · ${escapeHtml(e.note)}` : ""}`)
        .join(" · ")}</span>
    </div>
  `).join("");
}

// Anonymous Gregorian algorithm (Computus) - Easter moves every year, so
// "påske" can't be a fixed date range like Christmas/summer can.
function getEasterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

// Romjulsuka specifically (26.-31. desember), not the whole Dec-Jan span -
// julaften/juledagene/nyttår are closed anyway, romjula is what actually
// needs staffing decisions.
function dateInChristmasWindow(dateKey) {
  const d = new Date(dateKey + "T12:00:00");
  return d.getMonth() === 11 && d.getDate() >= 26 && d.getDate() <= 31;
}

// Starts a few days before skjærtorsdag (Easter Sunday - 3) through 2.
// påskedag - matches the usual barnehage/skole påskeferie window.
function dateInEasterWindow(dateKey) {
  const d = new Date(dateKey + "T12:00:00");
  const easter = getEasterSunday(d.getFullYear());
  const start = new Date(easter);
  start.setDate(start.getDate() - 10);
  const end = new Date(easter);
  end.setDate(end.getDate() + 1);
  return d >= start && d <= end;
}

// Only the boundary weeks matter here - uke 28-30 is tvunget ferie for
// alle, so there's nothing to plan/decide there. 27 and 31 are where
// people's ferie actually starts/ends, which is what needs sorting out.
function dateInSummerWindow(dateKey) {
  const week = getWeekNumber(new Date(dateKey + "T12:00:00"));
  return week === 27 || week === 31;
}

function recordOverlapsWindow(record, matcherFn) {
  return getWeekdaysBetween(record.start_date, record.end_date || record.start_date).some(matcherFn);
}

function renderHolidayRequestGroups() {
  const julEl = document.getElementById("holidayRequestsJul");
  const paskeEl = document.getElementById("holidayRequestsPaske");
  const sommerEl = document.getElementById("holidayRequestsSommer");
  if (!julEl && !paskeEl && !sommerEl) return;

  const relevant = (absencesCache || []).filter(r =>
    r.type === "Ferie" || r.type === "Avspasering brukt" || r.type === "Ønsker å avspasere"
  );

  const renderGroup = (el, countEl, records) => {
    if (countEl) {
      const unanswered = records.filter(r => r.status === "Ønsket").length;
      countEl.textContent = `(${unanswered} ubesvart${unanswered === 1 ? "" : "e"})`;
    }

    if (!el) return;

    if (!records.length) {
      el.innerHTML = `<p class="muted">Ingen ønsker registrert.</p>`;
      return;
    }

    const sorted = [...records].sort((a, b) => a.start_date.localeCompare(b.start_date));
    el.innerHTML = sorted.map(record => `
      <div class="summary-item">
        <strong>${escapeHtml(record.name)}</strong>
        <span>${escapeHtml(record.type)} · ${formatDateRange(record.start_date, record.end_date)}</span>
        <span class="muted">${escapeHtml(record.status)}${record.note ? ` · ${escapeHtml(record.note)}` : ""}</span>
      </div>
    `).join("");
  };

  renderGroup(julEl, document.getElementById("holidayRequestsJulCount"), relevant.filter(r => recordOverlapsWindow(r, dateInChristmasWindow)));
  renderGroup(paskeEl, document.getElementById("holidayRequestsPaskeCount"), relevant.filter(r => recordOverlapsWindow(r, dateInEasterWindow)));
  renderGroup(sommerEl, document.getElementById("holidayRequestsSommerCount"), relevant.filter(r => recordOverlapsWindow(r, dateInSummerWindow)));
}

// Avdelingsleder can review (godkjenn/avslå/avventer) "Ønsker å
// avspasere" requests from their own department's staff, without being
// admin - notifyDepartmentLeadersOfAbsenceRequest() pushes them when one
// comes in. Doesn't extend to Ferie/Tjenestefri/etc. - those stay admin-only.
function canReviewAbsence(record) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  if (currentEmployee.is_admin) return true;

  if (!isDepartmentLeadRole(currentEmployee.role) || record.type !== "Ønsker å avspasere") return false;

  const requester = employeesCache.find(e => e.name === record.name);
  return !!requester && requester.department === currentEmployee.department;
}

// Whether this person could ever review *something* (used to decide if the
// "Til godkjenning" card is worth showing at all, regardless of whether
// there's anything pending for them right now).
function canReviewAnyAbsence() {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  return !!currentEmployee.is_admin || isDepartmentLeadRole(currentEmployee.role);
}

// Pulled out of the Føringer log so approving/avslå/avventer has one clear
// home instead of being buried in the last column of a long table - the
// log itself is now read-only history.
function renderPendingApprovalCard() {
  const card = document.getElementById("pendingApprovalCard");
  const list = document.getElementById("pendingApprovalList");
  if (!card || !list) return;

  // Admin godkjenner på Admin-siden (data-context="admin"); på Ferie/
  // fravær-siden vises kortet bare for avdelingsledere (data-context="leder").
  const isAdmin = !!currentEmployee?.is_admin;
  const allowed = card.dataset.context === "admin"
    ? isAdmin
    : !isAdmin && canReviewAnyAbsence();

  if (!allowed) {
    card.style.display = "none";
    return;
  }

  const pending = (absencesCache || []).filter(record =>
    (record.status === "Ønsket" || record.status === "Avventer") &&
    record.name !== currentEmployee?.name &&
    canReviewAbsence(record)
  );

  card.style.display = "";

  const badge = document.getElementById("pendingApprovalsBadge");
  if (badge) {
    badge.textContent = pending.length;
    badge.style.display = pending.length ? "" : "none";
  }

  if (!pending.length) {
    list.innerHTML = `<p class="muted">Ingen ventende søknader.</p>`;
    return;
  }

  const sorted = [...pending].sort((a, b) => a.start_date.localeCompare(b.start_date));

  list.innerHTML = sorted.map(record => `
    <div class="summary-item">
      <strong>${escapeHtml(record.name)} · ${escapeHtml(record.type)}</strong>
      <span>${formatDateRange(record.start_date, record.end_date)}${record.hours ? ` · ${record.hours} t` : ""}</span>
      ${record.note ? `<span class="muted">${escapeHtml(record.note)}</span>` : ""}
      ${record.type === "Velferdspermisjon" ? velferdLimitNote(record) : ""}
      ${record.status === "Avventer" ? `<span class="muted">⏳ Avventer${record.admin_comment ? `: ${escapeHtml(record.admin_comment)}` : ""}</span>` : ""}
      <div style="display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap;">
        <button class="primary-btn" data-approve-id="${record.id}">Godkjenn</button>
        <button class="secondary-btn" data-reject-id="${record.id}">Avslå</button>
        <button class="secondary-btn" data-hold-id="${record.id}">⏳ Avventer</button>
      </div>
      <div data-hold-box="${record.id}" style="display: none; margin-top: 8px; display: grid; gap: 6px;">
        <input type="text" placeholder="Hvorfor venter du? (valgfritt)" value="${escapeHtml(record.admin_comment || "")}" data-hold-comment-input="${record.id}" />
        <button class="secondary-btn" type="button" data-confirm-hold="${record.id}" style="width: fit-content;">Bekreft avventer</button>
      </div>
    </div>
  `).join("");

  bindPendingApprovalButtons(list);
}

async function notifyDepartmentLeadersOfAbsenceRequest(record) {
  const requester = employeesCache.find(e => e.name === record.name);
  if (!requester?.department) return;

  const { data, error } = await supabaseClient
    .from("kbfb_employees")
    .select("name")
    .or(DEPARTMENT_LEAD_ROLE_FILTER)
    .eq("department", requester.department);

  if (error || !data?.length) return;

  sendPushNotification(
    data.map(employee => employee.name),
    "Ønsker å avspasere",
    `${record.name} ønsker å avspasere ${formatDateRange(record.start_date, record.end_date)}`,
    "ferieogavspasering.html"
  );
}

// Types that represent an actual day (or days) away, as opposed to an
// hours-ledger entry (Overtid, Avspasering brukt/opptjent) or a same-day
// sick-log (Egenmelding/Sykemelding/Omsorgsdager) - those aren't "days
// off coming up" in the sense staff asked to see an overview of.
const upcomingDayOffTypes = [
  "Ferie", "Tjenestefri", "Ønsker å avspasere",
  "Permisjon med lønn", "Permisjon uten lønn", "Velferdspermisjon"
];

// Staff asked to be able to see their own upcoming ferie/avspasering at a
// glance, without digging through the full Føringer-log or Ansattoversikt
// (both of which show everyone, filtered/sorted for admin's needs, not "what's
// coming up for me"). Shows the logged-in person's own future-dated entries
// of the types above, earliest first, including still-pending ("Ønsket") ones
// so they can see what they've applied for - but not rejected ones.
function renderMyUpcomingDays() {
  const card = document.getElementById("myUpcomingDaysCard");
  const list = document.getElementById("myUpcomingDaysList");
  if (!card || !list) return;

  if (typeof currentEmployee === "undefined" || !currentEmployee) {
    card.style.display = "none";
    return;
  }

  const todayKey = toDateKey(new Date());

  const upcoming = (absencesCache || []).filter(record =>
    record.name === currentEmployee.name &&
    upcomingDayOffTypes.includes(record.type) &&
    record.status !== "Avslått" &&
    (record.end_date || record.start_date) >= todayKey
  );

  card.style.display = "";

  if (!upcoming.length) {
    list.innerHTML = `<p class="muted">Ingen kommende ferie eller avspasering registrert.</p>`;
    return;
  }

  const sorted = [...upcoming].sort((a, b) => a.start_date.localeCompare(b.start_date));

  const statusLabel = status => {
    if (status === "Ønsket") return "⏳ Venter godkjenning";
    if (status === "Avventer") return "⏳ Avventer";
    if (status === "Godkjent") return "✓ Godkjent";
    return escapeHtml(status || "Registrert");
  };

  list.innerHTML = sorted.map(record => `
    <div class="summary-item">
      <strong>${escapeHtml(record.type)}</strong>
      <span>${formatDateRange(record.start_date, record.end_date)} · ${countWeekdays(record.start_date, record.end_date)} dag(er)</span>
      <span class="muted">${statusLabel(record.status)}${record.note ? ` · ${escapeHtml(record.note)}` : ""}</span>
    </div>
  `).join("");
}

// Tegner alt som har med ferie/fravær å gjøre på den siden man er på.
// Hver del sjekker selv om elementet sitt finnes, så samme funksjon brukes
// både på Ferie/fravær-siden (personlig) og på Admin (godkjenning, lønn,
// ansattoversikt).
function renderAbsences() {
  renderClosureDays();
  renderMyUpcomingDays();
  renderOvertimeSummary();
  renderHolidayRequestGroups();
  renderPendingApprovalCard();
  renderDepartmentAbsenceOverview();
  renderMyLeavePage();
  renderAdminLeaveOverview();
  renderAdminSnapshot();
}

// Godkjenn / Avslå / Avventer-knappene i "Til godkjenning". Bundet her
// (ikke i en tabell lenger nede) så de virker uansett hvilken side kortet
// står på.
function bindPendingApprovalButtons(list) {
  list.querySelectorAll("[data-approve-id]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.approveId;
      const record = absencesCache.find(item => String(item.id) === String(id));

      button.disabled = true;
      await updateAbsenceStatusInSupabase(id, "Godkjent");

      if (record && shiftTypesFromAbsence[record.type]) {
        await applyApprovedAbsenceToShifts(record);
      }

      await loadAbsencesFromSupabase();
      renderAbsences();

      if (record) {
        sendPushNotification(
          [record.name],
          "Søknad godkjent",
          `${record.type} ${formatDateRange(record.start_date, record.end_date)} er godkjent`,
          "ferieogavspasering.html"
        );
      }
    });
  });

  list.querySelectorAll("[data-reject-id]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.rejectId;
      const record = absencesCache.find(item => String(item.id) === String(id));

      button.disabled = true;
      await updateAbsenceStatusInSupabase(id, "Avslått");
      await loadAbsencesFromSupabase();
      renderAbsences();

      if (record) {
        sendPushNotification(
          [record.name],
          "Søknad avslått",
          `${record.type} ${formatDateRange(record.start_date, record.end_date)} ble avslått`,
          "ferieogavspasering.html"
        );
      }
    });
  });

  list.querySelectorAll("[data-hold-id]").forEach(button => {
    button.addEventListener("click", () => {
      const box = list.querySelector(`[data-hold-box="${button.dataset.holdId}"]`);
      if (box) box.style.display = "grid";
    });
  });

  list.querySelectorAll("[data-confirm-hold]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.confirmHold;
      const record = absencesCache.find(item => String(item.id) === String(id));
      const commentInput = list.querySelector(`[data-hold-comment-input="${id}"]`);
      const comment = commentInput?.value.trim() || null;

      button.disabled = true;

      const { error } = await supabaseClient
        .from("kbfb_absences")
        .update({ status: "Avventer", admin_comment: comment })
        .eq("id", id);

      if (error) {
        console.error("Kunne ikke sette avventer-status:", error);
        alert("Kunne ikke lagre. Prøv igjen.");
        button.disabled = false;
        return;
      }

      await loadAbsencesFromSupabase();
      renderAbsences();

      if (record) {
        sendPushNotification(
          [record.name],
          "Søknad under vurdering",
          `${record.type} ${formatDateRange(record.start_date, record.end_date)} avventer${comment ? `: ${comment}` : ""}`,
          "ferieogavspasering.html"
        );
      }
    });
  });
}

// Admin sees everyone, Avdelingsleder sees only their own department -
// absencesCache is already scoped correctly by RLS (kbfb_absences_select_
// own_admin_or_department), so no extra client-side department filter is
// needed here. Ferie/avspasering totals are scoped to the current calendar
// year (matches how ferie quotas reset yearly); "planlagte datoer" pulls
// from the full cache so a booking spanning new year's still shows.
function renderDepartmentAbsenceOverview() {
  const card = document.getElementById("departmentAbsenceOverviewCard");
  const listEl = document.getElementById("departmentAbsenceOverviewList");
  if (!card || !listEl) return;

  // Admin-only doesn't need this card - the general Oversikt above
  // already lets Benjamin pick any employee from the dropdown. This card
  // is specifically for Avdelingsleder, who has no equivalent tool.
  if (typeof currentEmployee === "undefined" || !isDepartmentLeadRole(currentEmployee?.role)) {
    card.style.display = "none";
    return;
  }
  card.style.display = "";

  const currentYear = new Date().getFullYear();
  const todayKey = new Date().toISOString().slice(0, 10);
  const upcomingTypes = ["Ferie", "Avspasering brukt", "Ønsker å avspasere"];

  const grouped = {};
  const ensureEntry = name => {
    if (!grouped[name]) grouped[name] = { ferie: 0, omsorgsdager: 0, upcoming: [] };
    return grouped[name];
  };

  absencesCache.forEach(record => {
    const inCurrentYear = record.start_date && Number(record.start_date.slice(0, 4)) === currentYear;
    const days = countWeekdays(record.start_date, record.end_date);
    const hours = Number(record.hours || 0);

    if (inCurrentYear && record.status !== "Avslått") {
      if (record.type === "Ferie") ensureEntry(record.name).ferie += days;
      if (record.type === "Omsorgsdager") ensureEntry(record.name).omsorgsdager += days;
    }
    // Avspasering regnes over alle år (getAvspaseringTotals), men personen
    // må være med i lista selv om de bare har avspasering fra i fjor.
    if (record.type === "Avspasering opptjent") ensureEntry(record.name);

    if (upcomingTypes.includes(record.type) && record.end_date && record.end_date >= todayKey) {
      ensureEntry(record.name).upcoming.push(record);
    }
  });

  const names = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

  listEl.innerHTML = names.length
    ? names.map(name => {
      const t = grouped[name];
      const ferieTotal = getVacationDaysFor(name);
      const ferieIgjen = ferieTotal - t.ferie;
      const avsSaldo = getAvspaseringTotals(name).saldo;
      const omsorgQuota = getOmsorgsdagerFor(name);
      const employee = employeesCache.find(e => e.name === name);

      const upcomingHtml = t.upcoming
        .sort((a, b) => a.start_date.localeCompare(b.start_date))
        .map(r => `
          <div class="dept-absence-date">
            ${r.type === "Ferie" ? "🌴" : "🕐"} ${formatDateRange(r.start_date, r.end_date)}
            ${r.status === "Ønsket" ? `<span class="muted">(venter godkjenning)</span>` : ""}
          </div>
        `).join("");

      return `
        <div class="summary-item dept-absence-card">
          <strong>${escapeHtml(name)}</strong>${employee?.department ? ` <span class="muted">${escapeHtml(employee.department)}</span>` : ""}
          <div class="dept-absence-stats">
            <span>🌴 Ferie igjen: <strong>${ferieIgjen}</strong>/${ferieTotal} dager</span>
            <span>🕐 Avspasering igjen: <strong>${avsSaldo.toFixed(1)}</strong> t</span>
            ${omsorgQuota ? `<span>Omsorgsdager: <strong>${t.omsorgsdager}/${omsorgQuota}</strong> brukt</span>` : ""}
          </div>
          ${upcomingHtml || `<p class="muted">Ingen planlagte datoer.</p>`}
          <details class="dept-history" data-dept-history="${escapeHtml(name)}" ${deptHistoryOpen.has(name) ? "open" : ""}>
            <summary class="muted">Vis føringer (historikk)</summary>
            <div class="leave-entries"></div>
          </details>
          <details class="dept-history" data-dept-year="${escapeHtml(name)}">
            <summary class="muted">Vis årsoversikt ${currentYear}</summary>
            <div class="leave-year-view"></div>
          </details>
        </div>
      `;
    }).join("")
    : `<p class="muted">Ingen ansatte å vise ennå.</p>`;

  // Årsoversikt (kalender over ferie og fravær) - bare lesing.
  listEl.querySelectorAll("[data-dept-year]").forEach(details => {
    details.addEventListener("toggle", () => {
      if (details.open) {
        renderLeaveYearView(details.querySelector(".leave-year-view"), details.dataset.deptYear, currentYear, { check: false });
      }
    });
  });

  // Full historikk (alle år) per ansatt - bare lesing, siden pedagogen
  // ikke kan endre andres føringer. Tegnes når delen åpnes.
  listEl.querySelectorAll("[data-dept-history]").forEach(details => {
    const name = details.dataset.deptHistory;
    const fill = () => renderLeaveEntries(
      details.querySelector(".leave-entries"),
      absencesCache.filter(record => record.name === name)
    );

    if (details.open) fill();
    details.addEventListener("toggle", () => {
      if (details.open) {
        deptHistoryOpen.add(name);
        fill();
      } else {
        deptHistoryOpen.delete(name);
      }
    });
  });
}

const deptHistoryOpen = new Set();

const noApprovalNeededTypes = [
  "Overtid", "Ekstra timer", "Avspasering brukt", "Avspasering opptjent",
  "Egenmelding", "Sykemelding", "Omsorgsdager"
];

// Accepts either decimal hours ("1,25"/"1.25") or time:minutt ("1:15")
// and always returns decimal hours - "1:15" is unambiguous (1t 15min =
// 1.25), which plain decimal typing isn't (people naturally write
// "1,15" for 1t 15min, which is actually 1.15 = 1t 9min).
function parseHoursInput(raw) {
  const value = (raw || "").trim();
  if (!value) return null;

  const timeMatch = value.match(/^(\d+):([0-5]?\d)$/);
  if (timeMatch) {
    return Number(timeMatch[1]) + Number(timeMatch[2]) / 60;
  }

  // "10 min" / "10m" = 10 minutter, "2 t" / "2 timer" = 2 timer. Et rent
  // tall ("10") er alltid timer, så minutter må skrives med "min" eller 0:10.
  const minuteMatch = value.match(/^(\d+(?:[.,]\d+)?)\s*(?:min|m|minutt|minutter)$/i);
  if (minuteMatch) {
    return Number(minuteMatch[1].replace(",", ".")) / 60;
  }

  const hourMatch = value.match(/^(\d+(?:[.,]\d+)?)\s*(?:t|h|time|timer)$/i);
  if (hourMatch) {
    return Number(hourMatch[1].replace(",", "."));
  }

  const num = Number(value.replace(",", "."));
  return Number.isNaN(num) ? null : num;
}

/* ---------- FERIE / FRAVÆR - REGISTRERING (NY) ----------
   Ansatte velger hva de vil registrere med én knapp (Personalmøte, Jobbet
   ekstra, Ta ut avspasering, Ferie, Syk, Sykt barn, Annet) og får et lite
   skjema med bare de feltene som trengs.

   Overtid-regelen: ekstra jobbet tid gir ALLTID både avspasering time for
   time ("Avspasering opptjent", linket) OG en "Overtid"-føring som admin
   betaler 50 % tillegg for. "Avspasering opptjent" kan ikke velges direkte
   lenger - det var slik en personalmøte-føring endte uten overtid. */

const PERSONALMOTE_HOURS = 2.5;
const PERSONALMOTE_NOTE = "Personalmøte";
const FULL_DAY_HOURS = 7.5;

// Farge per valg (fra KBFB-paletten): det man FÅR er grønt, det man
// BRUKER har hver sin farge. Samme farge brukes på knappen, skjemaet,
// flisene i Min oversikt og i Mine føringer, så alt henger sammen.
const LEAVE_KIND_COLORS = {
  personalmote: "#4C6C4B",
  ekstra: "#6E8F5C",
  opptjent: "#6E8F5C",
  avspasering: "#3E6E86",
  ferie: "#C97A3F",
  syk: "#B5452E",
  sykt_barn: "#B5577A",
  annet: "#5B4432"
};

// Enkle strek-ikoner (ingen emojier), arver fargen via currentColor.
const LEAVE_KIND_ICONS = {
  personalmote: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M15 14.5c.6-.3 1.3-.5 2-.5 2.8 0 4 2.2 4 5"/></svg>',
  ekstra: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/></svg>',
  avspasering: '<svg viewBox="0 0 24 24"><path d="M4 20h16"/><path d="M6 20v-6a6 6 0 0 1 12 0v6"/><path d="M12 4v2M5 7l1.4 1.4M19 7l-1.4 1.4"/></svg>',
  ferie: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  syk: '<svg viewBox="0 0 24 24"><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/></svg>',
  sykt_barn: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  annet: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>'
};

const LEAVE_KINDS = {
  personalmote: { title: "Personalmøte", hint: "Du får: + 2,5 t avspasering og 50 % overtid for 2,5 t" },
  ekstra: { title: "Jobbet ekstra", hint: "Du får: + avspasering og 50 % overtid for timene" },
  avspasering: { title: "Ta ut avspasering", hint: "Trekkes fra: avspaseringen din" },
  ferie: { title: "Ferie", hint: "Trekkes fra: feriedagene dine" },
  syk: { title: "Syk", hint: "Egenmelding eller sykemelding" },
  sykt_barn: { title: "Sykt barn", hint: "Trekkes fra: omsorgsdagene dine" },
  annet: { title: "Annet", hint: "Tjenestefri, permisjon, velferd" }
};

function kindColorStyle(kind) {
  const color = LEAVE_KIND_COLORS[kind];
  return color ? `style="--kc: ${color};"` : "";
}

const OTHER_LEAVE_TYPES = ["Tjenestefri", "Velferdspermisjon", "Permisjon med lønn", "Permisjon uten lønn"];

// Hvilke felter hvert valg viser.
const LEAVE_KIND_FIELDS = {
  personalmote: ["date", "hours", "avsOnly", "ordinaryPay"],
  ekstra: ["date", "hours", "avsOnly", "ordinaryPay", "note"],
  avspasering: ["date", "multi", "hours", "note"],
  ferie: ["date", "multi", "note"],
  syk: ["sickType", "date", "multi", "note"],
  sykt_barn: ["date", "multi", "note"],
  annet: ["otherType", "date", "multi", "note"],
  opptjent: ["date", "hours", "note"]
};

function leaveKindForRecord(record) {
  switch (record.type) {
    case "Overtid":
    case "Ekstra timer": return record.note === PERSONALMOTE_NOTE ? "personalmote" : "ekstra";
    case "Ønsker å avspasere":
    case "Avspasering brukt": return "avspasering";
    case "Ferie": return "ferie";
    case "Egenmelding":
    case "Sykemelding": return "syk";
    case "Omsorgsdager": return "sykt_barn";
    case "Avspasering opptjent": return "opptjent";
    default: return OTHER_LEAVE_TYPES.includes(record.type) ? "annet" : "annet";
  }
}

function friendlyLeaveLabel(record) {
  if (record.type === "Overtid") return record.note === PERSONALMOTE_NOTE ? "Personalmøte" : "Jobbet ekstra";
  if (record.type === "Ekstra timer") return record.note === PERSONALMOTE_NOTE ? "Personalmøte (vanlig lønn)" : "Ekstra timer (vanlig lønn)";
  if (record.type === "Ønsker å avspasere") return "Avspasering";
  if (record.type === "Avspasering brukt") return "Avspasering tatt ut";
  if (record.type === "Omsorgsdager") return "Sykt barn (omsorgsdag)";
  return record.type || "";
}

function formatHoursNo(hours) {
  return String(Math.round(Number(hours || 0) * 100) / 100).replace(".", ",");
}

// Stats for én person i ett kalenderår (avspasering: alle år).
function computeLeaveStats(name, year, excludeIds = []) {
  const stats = {
    ferie: 0, tjenestefri: 0, omsorg: 0, egenmelding: 0, sykemelding: 0, velferd: 0,
    permisjon: 0, overtid: 0
  };

  absencesCache.forEach(record => {
    if (record.name !== name || record.status === "Avslått" || excludeIds.includes(record.id)) return;
    if (!record.start_date || Number(record.start_date.slice(0, 4)) !== year) return;

    const days = countWeekdays(record.start_date, record.end_date || record.start_date);

    switch (record.type) {
      case "Ferie": stats.ferie += days; break;
      case "Tjenestefri": stats.tjenestefri += days; break;
      case "Omsorgsdager": stats.omsorg += days; break;
      case "Egenmelding": stats.egenmelding += days; break;
      case "Sykemelding": stats.sykemelding += days; break;
      case "Velferdspermisjon": stats.velferd += days; break;
      case "Permisjon med lønn":
      case "Permisjon uten lønn": stats.permisjon += days; break;
      case "Overtid": stats.overtid += Number(record.hours || 0); break;
    }
  });

  stats.avspasering = getAvspaseringTotals(name, excludeIds).saldo;
  return stats;
}

function leaveStatTile(label, value, unit, sub, kind) {
  return `
    <div class="leave-stat${kind ? " leave-stat-kind" : ""}" ${kindColorStyle(kind)}>
      <span class="leave-stat-label">${label}</span>
      <span class="leave-stat-value">${value}<small>${unit}</small></span>
      ${sub ? `<span class="leave-stat-sub">${sub}</span>` : ""}
    </div>
  `;
}

// "Dager siden sist syk" - liten motivasjon, vises KUN for personen selv
// (ikke på Admin). Teller bare egen sykdom, ikke sykt barn.
function daysSinceLastSick(name) {
  const todayKey = toDateKey(new Date());
  let last = null;

  absencesCache.forEach(record => {
    if (record.name !== name || !sickAbsenceTypes.includes(record.type) || record.type === "Omsorgsdager") return;
    const end = record.end_date || record.start_date;
    if (!end || record.start_date > todayKey) return;
    const until = end > todayKey ? todayKey : end;
    if (!last || until > last) last = until;
  });

  if (!last) return null;
  const ms = new Date(todayKey + "T12:00:00") - new Date(last + "T12:00:00");
  return Math.max(0, Math.round(ms / 86400000));
}

// Kommentarene under "Dager siden sist syk" blir mer og mer absurde jo
// lenger man har vært frisk (à la timer spilt i Football Manager). Hvert
// trinn har flere varianter; hvilken som vises velges av antall dager, så
// den skifter fra dag til dag i stedet for å stå fast.
const SICK_STREAK_COMMENTS = [
  { from: 0, lines: [
    "God bedring! Ta det rolig - resten kan vente.",
    "Hvil i dag. Det er akkurat det kroppen ber om."
  ] },
  { from: 1, lines: [
    "God bedring! Kaffemaskinen har holdt varmen til deg.",
    "Velkommen tilbake - alle har savnet deg. Spesielt kaffemaskinen.",
    "Ta det med ro, du trenger ikke bevise noe."
  ] },
  { from: 7, lines: [
    "Over en uke! Immunforsvaret ditt har startet fanklubb.",
    "Godt jobba! Ingenting å melde.",
    "Én uke og ingen sykdom - en usannsynlig bragd for en barnehage."
  ] },
  { from: 30, lines: [
    "En hel måned! Barn kommer med alt mulig, og du står fortsatt.",
    "Sterkt! Du er kanskje allergisk mot å bli syk.",
    "Over en måned. Snart må noen sjekke om du er en robot."
  ] },
  { from: 90, lines: [
    "Over tre måneder - forskerne vil gjerne låne deg.",
    "Tre måneder uten snufs. Hva spiser du til frokost, egentlig?",
    "Imponerende. Immunforsvaret ditt kunne gjerne fått en lønnsøkning."
  ] },
  { from: 180, lines: [
    "Et halvt år! Er du menneske eller en duracell-kanin?",
    "Seks måneder uten sykdag. Barna smitter deg tydeligvis ikke engang.",
    "Over et halvt år - legen din begynner å lure på om du fortsatt eksisterer."
  ] },
  { from: 365, lines: [
    "Over et år - helt rått!",
    "Et helt år. Dette begynner å bli mistenkelig friskt.",
    "Over ett år uten sykdag. Noen bør lage en plakett."
  ] },
  { from: 540, lines: [
    "Halvannet år. Er du laget av Kvikk Lunsj?",
    "Halvannet år i frisk luft. Skogen har tydeligvis gjort jobben.",
    "Du har vært frisk lenger enn de fleste har hatt samme mobil."
  ] },
  { from: 730, lines: [
    "To år! Husker du i det hele tatt hvordan et nyseanfall føles?",
    "To år uten syk. Det er vitenskapelig umulig, men likevel her er vi.",
    "Fastlegen har sendt deg en julehilsen: 'Savner deg, men ikke så mye.'"
  ] },
  { from: 1095, lines: [
    "Tre år! Er det egentlig du som smitter virusene?",
    "Tre år uten sykdag. Vi vurderer å døpe en tur etter deg.",
    "Du er en lokal legende. Ikke gå ut i tordenvær."
  ] },
  { from: 1825, lines: [
    "Fem år. Vi har sluttet å regne.",
    "Fem år uten sykdag. Er du i det hele tatt en del av samme art som oss andre?",
    "Fem år! Dette er ikke lenger statistikk, det er mytologi."
  ] }
];

function sickStreakCheer(days) {
  let level = SICK_STREAK_COMMENTS[0];
  SICK_STREAK_COMMENTS.forEach(candidate => {
    if (days >= candidate.from) level = candidate;
  });
  return level.lines[days % level.lines.length];
}

function sickStreakTile(name) {
  const days = daysSinceLastSick(name);

  if (days === null) {
    return `
      <div class="leave-stat leave-stat-streak">
        <span class="leave-stat-label">Dager siden sist syk</span>
        <span class="leave-stat-value">Ingen<small> sykedager</small></span>
        <span class="leave-stat-sub">Ikke registrert noen ennå. Flott!</span>
      </div>
    `;
  }

  const cheer = sickStreakCheer(days);

  return `
    <div class="leave-stat leave-stat-streak">
      <span class="leave-stat-label">Dager siden sist syk</span>
      <span class="leave-stat-value">${days}<small> ${days === 1 ? "dag" : "dager"}</small></span>
      <span class="leave-stat-sub">${cheer}</span>
    </div>
  `;
}

// Egenmelding etter personalhåndboka: 24 kalenderdager i løpet av 12
// måneder, maks 8 dager per gang. Kvoten vises BARE for admin (Fravær per
// ansatt) - ansatte ser bare hvor mange dager de har hatt, ikke hvor mange
// de har "igjen".
const VELFERDSPERM_MAX_DAYS = 10;

// Vist under en velferdspermisjon-søknad i "Til godkjenning": hvor mange
// dager personen allerede har brukt i året (denne søknaden regnes ikke med
// i "før"-tallet), og om søknaden sender dem over grensen.
function velferdLimitNote(record) {
  const year = Number((record.start_date || "").slice(0, 4)) || new Date().getFullYear();
  const days = countWeekdays(record.start_date, record.end_date || record.start_date);
  const usedBefore = computeLeaveStats(record.name, year, [record.id]).velferd;
  const after = usedBefore + days;
  const over = after > VELFERDSPERM_MAX_DAYS;

  return `<span class="${over ? "leave-effect-warn" : "muted"}">${over ? "⚠ " : ""}Velferdspermisjon i ${year}: ${usedBefore} dager fra før → ${after}/${VELFERDSPERM_MAX_DAYS}${over ? " - over grensen på 2 uker, styret må innvilge" : ""}</span>`;
}
const EGENMELDING_DAYS_PER_12_MONTHS = 24;
const EGENMELDING_MAX_DAYS_PER_TIME = 8;

function egenmeldingLast12Months(name) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const fromKey = toDateKey(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate() + 1));

  let days = 0;
  let times = 0;
  let longest = 0;

  absencesCache.forEach(record => {
    if (record.name !== name || record.type !== "Egenmelding" || record.status === "Avslått") return;
    const start = record.start_date;
    const end = record.end_date || start;
    if (!start || end < fromKey || start > todayKey) return;

    // Kalenderdager (helg mellom to sykedager teller med, som i håndboka).
    const length = daysBetweenInclusive(start, end);
    days += length;
    times += 1;
    longest = Math.max(longest, length);
  });

  return { days, times, longest };
}

function egenmeldingAdminTile(name) {
  const e = egenmeldingLast12Months(name);
  const warnings = [];
  if (e.days > EGENMELDING_DAYS_PER_12_MONTHS) warnings.push(`Over ${EGENMELDING_DAYS_PER_12_MONTHS} dager`);
  if (e.longest > EGENMELDING_MAX_DAYS_PER_TIME) warnings.push(`Én gang over ${EGENMELDING_MAX_DAYS_PER_TIME} dager`);

  const sub = e.times
    ? `${e.times} ${e.times === 1 ? "gang" : "ganger"} · lengste ${e.longest} ${e.longest === 1 ? "dag" : "dager"}`
    : "Ingen siste 12 mnd";

  return `
    <div class="leave-stat leave-stat-kind${warnings.length ? " leave-stat-warn" : ""}" ${kindColorStyle("syk")}>
      <span class="leave-stat-label">Egenmelding siste 12 mnd</span>
      <span class="leave-stat-value">${e.days}/${EGENMELDING_DAYS_PER_12_MONTHS}<small> dager</small></span>
      <span class="leave-stat-sub">${sub}${warnings.length ? `<br><strong>${warnings.join(" · ")}</strong>` : ""}</span>
    </div>
  `;
}

function renderLeaveStats(container, name, year, { showSickStreak = false, adminDetails = false } = {}) {
  if (!container) return;
  if (!name) {
    container.innerHTML = `<p class="muted">Velg en ansatt.</p>`;
    return;
  }

  const s = computeLeaveStats(name, year);
  const ferieQuota = getVacationDaysFor(name);
  const tjQuota = getTjenestefriDaysFor(name);
  const omsorgQuota = getOmsorgsdagerFor(name);

  const tiles = [
    leaveStatTile("Ferie igjen", ferieQuota - s.ferie, " dager", `av ${ferieQuota} · ${s.ferie} brukt eller søkt`, "ferie"),
    leaveStatTile("Avspasering", formatHoursNo(s.avspasering), " t", "til gode (følger med over nyttår)", "avspasering")
  ];

  if (omsorgQuota || s.omsorg) {
    tiles.push(omsorgQuota
      ? leaveStatTile("Omsorgsdager", `${s.omsorg}/${omsorgQuota}`, "", `brukt · ${Math.max(0, omsorgQuota - s.omsorg)} igjen`, "sykt_barn")
      : leaveStatTile("Omsorgsdager", s.omsorg, " dager", "brukt (ingen kvote satt)", "sykt_barn"));
  }

  tiles.push(leaveStatTile("Tjenestefri", `${s.tjenestefri}/${tjQuota}`, "", "dager brukt", "annet"));
  tiles.push(adminDetails
    ? egenmeldingAdminTile(name)
    : leaveStatTile("Egenmelding", s.egenmelding, " dager", `i ${year}`, "syk"));
  if (s.sykemelding) tiles.push(leaveStatTile("Sykemelding", s.sykemelding, " dager", `i ${year}`, "syk"));
  // Velferdspermisjon med lønn: inntil 2 uker i kalenderåret (personalhåndboka
  // kap. 6) - utover det må styret innvilge mer.
  if (s.velferd || adminDetails) {
    const over = s.velferd > VELFERDSPERM_MAX_DAYS;
    tiles.push(leaveStatTile(
      "Velferdspermisjon",
      `${s.velferd}/${VELFERDSPERM_MAX_DAYS}`,
      "",
      over ? `⚠ ${s.velferd - VELFERDSPERM_MAX_DAYS} dager over grensen - styret må innvilge` : `dager brukt i ${year} (maks 2 uker)`,
      "annet"
    ));
  }
  if (s.permisjon) tiles.push(leaveStatTile("Permisjon", s.permisjon, " dager", `i ${year}`, "annet"));
  tiles.push(leaveStatTile("50 % overtid", formatHoursNo(s.overtid), " t", `i ${year}`, "ekstra"));

  if (showSickStreak) tiles.unshift(sickStreakTile(name));
  container.innerHTML = tiles.join("");
}

function leaveStatusChip(record) {
  const map = {
    "Ønsket": ["Venter på svar", "wait"],
    "Avventer": ["Avventer", "wait"],
    "Godkjent": ["Godkjent", "ok"],
    "Avslått": ["Avslått", "no"]
  };
  const [label, key] = map[record.status] || ["Registrert", "plain"];
  return `<span class="leave-status leave-status-${key}">${label}</span>`;
}

function leaveAmountText(record) {
  if (record.type === "Overtid") {
    const hasPair = !!findLinkedAbsence(record);
    return `${formatHoursNo(record.hours)} t · ${hasPair ? "avspasering og 50 % overtid" : "overtid (mangler avspasering)"}`;
  }
  if (record.type === "Avspasering opptjent") return `${formatHoursNo(record.hours)} t opptjent`;
  if (record.type === "Ekstra timer") return `${formatHoursNo(record.hours)} t · vanlig lønn`;

  const days = countWeekdays(record.start_date, record.end_date || record.start_date);
  const dayText = `${days} ${days === 1 ? "dag" : "dager"}`;
  if (record.hours && (record.type === "Ønsker å avspasere" || record.type === "Avspasering brukt")) {
    return `${formatHoursNo(record.hours)} t`;
  }
  return dayText;
}

// Overtid som er ført i lønn (eller avspaseringen som hører til den) er
// låst for den ansatte - ellers kan timene endres etter at lønna er kjørt,
// uten at noen merker det.
function isPaidOvertimeRecord(record) {
  if (record.type === "Overtid") return !!record.payroll_done_on;
  if (record.type === "Avspasering opptjent") return !!findLinkedAbsence(record)?.payroll_done_on;
  return false;
}

function canModifyLeave(record) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  if (currentEmployee.is_admin) return true;
  if (isPaidOvertimeRecord(record)) return false;
  return record.name === currentEmployee.name && (record.status === "Ønsket" || record.status === "Registrert" || !record.status);
}

// "Avspasering opptjent" som hører til en Overtid-føring vises ikke som
// egen linje - den er en del av Personalmøte/Jobbet ekstra-linjen.
function isHiddenLinkedOpptjent(record) {
  if (record.type !== "Avspasering opptjent") return false;
  const pair = findLinkedAbsence(record);
  return !!pair && pair.type === "Overtid";
}

// Filter-knapper over historikken. Personalmøte, jobbet ekstra og gammel
// "opptjent" er én gruppe; resten følger valgene i "Hva vil du registrere?".
const LEAVE_FILTER_GROUPS = [
  { key: "overtid", label: "Personalmøte og ekstra", kinds: ["personalmote", "ekstra", "opptjent"], color: "ekstra" },
  { key: "avspasering", label: "Avspasering", kinds: ["avspasering"], color: "avspasering" },
  { key: "ferie", label: "Ferie", kinds: ["ferie"], color: "ferie" },
  { key: "syk", label: "Syk", kinds: ["syk"], color: "syk" },
  { key: "sykt_barn", label: "Sykt barn", kinds: ["sykt_barn"], color: "sykt_barn" },
  { key: "annet", label: "Annet", kinds: ["annet"], color: "annet" }
];

// Fravær som ikke kan skje samme dag: syk, sykt barn, ferie og permisjoner.
// (Avspasering og ekstra timer regnes ikke med, de kan være noen timer.)
const FULL_DAY_ABSENCE_TYPES = ["Egenmelding", "Sykemelding", "Omsorgsdager", "Ferie", ...OTHER_LEAVE_TYPES];

// Finner en annen føring på samme person som dekker minst én av de samme
// arbeidsdagene, så dobbeltføringer kan oppdages og ryddes.
function findOverlappingAbsence(record) {
  if (!FULL_DAY_ABSENCE_TYPES.includes(record.type) || record.status === "Avslått" || !record.start_date) return null;

  const days = new Set(getWeekdaysBetween(record.start_date, record.end_date || record.start_date));
  if (!days.size) return null;

  return absencesCache.find(other =>
    other.id !== record.id &&
    other.name === record.name &&
    other.start_date &&
    other.status !== "Avslått" &&
    FULL_DAY_ABSENCE_TYPES.includes(other.type) &&
    getWeekdaysBetween(other.start_date, other.end_date || other.start_date).some(day => days.has(day))
  ) || null;
}

function renderLeaveEntries(container, records, { showName = false } = {}) {
  if (!container) return;

  const all = records
    .filter(record => !isHiddenLinkedOpptjent(record))
    .sort((a, b) => (b.start_date || "").localeCompare(a.start_date || ""));

  if (!all.length) {
    container.innerHTML = `<p class="muted">Ingen føringer å vise.</p>`;
    return;
  }

  // Filteret huskes på containeren, så det står seg når lista tegnes på nytt.
  const groupsPresent = LEAVE_FILTER_GROUPS.filter(group =>
    all.some(record => group.kinds.includes(leaveKindForRecord(record)))
  );
  let filterKey = container.dataset.filter || "alle";
  if (filterKey !== "alle" && !groupsPresent.some(g => g.key === filterKey)) filterKey = "alle";
  const activeGroup = groupsPresent.find(g => g.key === filterKey);
  const visible = activeGroup
    ? all.filter(record => activeGroup.kinds.includes(leaveKindForRecord(record)))
    : all;

  const filterBar = groupsPresent.length > 1 ? `
    <div class="leave-filter" role="group" aria-label="Filtrer føringer">
      <button type="button" class="leave-filter-chip${filterKey === "alle" ? " active" : ""}" data-leave-filter="alle">Alle <span>${all.length}</span></button>
      ${groupsPresent.map(group => {
        const count = all.filter(record => group.kinds.includes(leaveKindForRecord(record))).length;
        return `<button type="button" class="leave-filter-chip${filterKey === group.key ? " active" : ""}" data-leave-filter="${group.key}" ${kindColorStyle(group.color)}>${group.label} <span>${count}</span></button>`;
      }).join("")}
    </div>
  ` : "";

  const byMonth = {};
  visible.forEach(record => {
    const key = (record.start_date || "").slice(0, 7) || "ukjent";
    (byMonth[key] = byMonth[key] || []).push(record);
  });

  container.innerHTML = filterBar + Object.entries(byMonth).map(([month, list]) => `
    <div class="leave-month">
      <h3 class="leave-month-title">${month === "ukjent" ? "Uten dato" : formatMonth(month)}</h3>
      ${list.map(record => `
        <div class="leave-entry leave-entry-kind" ${kindColorStyle(leaveKindForRecord(record))}>
          <div class="leave-entry-main">
            <strong>${escapeHtml(friendlyLeaveLabel(record))}${showName ? ` <span class="muted">· ${escapeHtml(record.name)}</span>` : ""}</strong>
            <span class="muted">${formatDateRange(record.start_date, record.end_date)} · ${leaveAmountText(record)}</span>
            ${record.note && record.note !== PERSONALMOTE_NOTE ? `<span class="leave-entry-note">${escapeHtml(record.note)}</span>` : ""}
            ${record.admin_comment ? `<span class="leave-entry-note">Kommentar: ${escapeHtml(record.admin_comment)}</span>` : ""}
            ${(() => {
              const other = findOverlappingAbsence(record);
              return other
                ? `<span class="leave-entry-note leave-entry-overlap">Ført to ganger? Overlapper med ${escapeHtml(friendlyLeaveLabel(other).toLowerCase())} ${formatDateRange(other.start_date, other.end_date)}.</span>`
                : "";
            })()}
          </div>
          ${leaveStatusChip(record)}
          ${canModifyLeave(record) ? `
            <div class="leave-entry-actions">
              <button type="button" class="secondary-btn" data-leave-edit="${record.id}">Endre</button>
              <button type="button" class="kitchen-delete" data-leave-delete="${record.id}">Slett</button>
            </div>
          ` : `<span class="leave-entry-locked">${isPaidOvertimeRecord(record) ? "Ført i lønn. Feil? Spør styrer." : "Feil? Spør styrer om å endre."}</span>`}
        </div>
      `).join("")}
    </div>
  `).join("");

  container.querySelectorAll("[data-leave-filter]").forEach(button => {
    button.addEventListener("click", () => {
      container.dataset.filter = button.dataset.leaveFilter;
      renderLeaveEntries(container, records, { showName });
    });
  });

  container.querySelectorAll("[data-leave-edit]").forEach(button => {
    button.addEventListener("click", () => {
      const record = absencesCache.find(r => String(r.id) === String(button.dataset.leaveEdit));
      if (record && activeLeaveRegister) activeLeaveRegister.edit(record);
    });
  });

  container.querySelectorAll("[data-leave-delete]").forEach(button => {
    button.addEventListener("click", async () => {
      const record = absencesCache.find(r => String(r.id) === String(button.dataset.leaveDelete));
      if (!record) return;
      if (!confirm(`Slette «${friendlyLeaveLabel(record)}» ${formatDateRange(record.start_date, record.end_date)}?`)) return;

      button.disabled = true;
      // Slett også den linkede motparten (Overtid <-> Avspasering opptjent),
      // ellers blir avspasering eller overtid hengende igjen alene.
      const pair = findLinkedAbsence(record);
      await deleteAbsenceFromSupabase(record.id);
      if (pair) await deleteAbsenceFromSupabase(pair.id);

      await loadAbsencesFromSupabase();
      renderAbsences();
    });
  });
}

function populateLeaveYearSelect(select, name) {
  if (!select) return;

  const currentYear = new Date().getFullYear();
  const years = new Set([currentYear]);
  absencesCache.forEach(record => {
    if (record.start_date && (!name || record.name === name)) years.add(Number(record.start_date.slice(0, 4)));
  });

  const previous = select.value;
  const sorted = [...years].sort((a, b) => b - a);
  select.innerHTML = sorted.map(year => `<option value="${year}">${year}</option>`).join("");
  select.value = sorted.includes(Number(previous)) ? previous : String(currentYear);
}

/* ----- Stengte dager: velg per ansatt hva som brukes (Admin) -----
   Ferie, avspasering eller permisjon uten lønn for hver stengte dag.
   Hver valgte dag blir en vanlig, godkjent føring (med note "Stengt dag"),
   så den teller riktig i feriedager, avspasering og vaktplanen. */

const CLOSURE_CHOICES = [
  { value: "", label: "-" },
  { value: "Ferie", label: "Ferie" },
  { value: "Ønsker å avspasere", label: "Avspasering" },
  { value: "Permisjon uten lønn", label: "Perm. uten lønn" }
];
const CLOSURE_NOTE = "Stengt dag";

// Finner føringen som dekker en dag, hvis den er av en av de tre typene.
function closureRecordFor(name, date) {
  const types = CLOSURE_CHOICES.map(choice => choice.value).filter(Boolean).concat(["Avspasering brukt"]);
  return absencesCache.find(record =>
    record.name === name && types.includes(record.type) && record.status !== "Avslått" &&
    record.start_date && record.start_date <= date && (record.end_date || record.start_date) >= date
  );
}

function closureHoursFor(employee) {
  const pct = typeof salaryFor === "function" ? Number(salaryFor(employee.id)?.position_pct) : NaN;
  return Math.round(FULL_DAY_HOURS * ((pct > 0 ? pct : 100) / 100) * 100) / 100;
}

async function setClosureChoice(employee, date, value) {
  const existing = closureRecordFor(employee.name, date);
  const own = existing && existing.note === CLOSURE_NOTE && existing.start_date === date && (existing.end_date || existing.start_date) === date;

  if (own && existing.type === value) return true;
  if (existing && !own) return false;

  if (own) await removeClosureRecord(existing);
  if (!value) return true;

  const record = {
    name: employee.name,
    type: value,
    start_date: date,
    end_date: date,
    status: "Godkjent",
    note: CLOSURE_NOTE
  };
  if (value === "Ønsker å avspasere") record.hours = closureHoursFor(employee);

  const saved = await saveAbsenceToSupabase(record);
  if (saved) await applyApprovedAbsenceToShifts({ ...record, id: saved.id });
  return !!saved;
}

// Sletter en stengt-dag-føring og tømmer den tilhørende ruta i vaktplanen
// (bare hvis den fortsatt har verdien føringen satte der).
async function removeClosureRecord(record) {
  await deleteAbsenceFromSupabase(record.id);

  const expected = shiftTypesFromAbsence[record.type === "Avspasering brukt" ? "Ønsker å avspasere" : record.type];
  if (!expected) return;

  const date = new Date(record.start_date + "T12:00:00");
  const { error } = await supabaseClient
    .from("kbfb_shifts")
    .update({ shift_value: "" })
    .eq("employee", record.name)
    .eq("week_start", toDateKey(getMonday(date)))
    .eq("day_index", date.getDay() - 1)
    .eq("shift_value", expected);

  if (error) console.error("Kunne ikke tømme vaktplan-ruta:", error);
}

// ----- Godkjent ferie og fri -> vaktplanen (automatisk) -----
// Fyller bare TOMME ruter fra i dag og fremover. Det som allerede står i
// vaktplanen (en vakt, sykt osv.) endres aldri.

const SCHEDULE_LEAVE_TYPES = [
  "Ferie", "Tjenestefri", "Permisjon med lønn", "Permisjon uten lønn",
  "Velferdspermisjon", "Ønsker å avspasere"
];

async function syncApprovedLeaveToSchedule() {
  const todayKey = toDateKey(new Date());
  const wanted = {}; // navn -> { "weekStart|dayIndex": verdi }

  absencesCache
    .filter(record =>
      record.status === "Godkjent" && SCHEDULE_LEAVE_TYPES.includes(record.type) &&
      record.start_date && (record.end_date || record.start_date) >= todayKey)
    .forEach(record => {
      const value = shiftTypesFromAbsence[record.type];
      const from = record.start_date > todayKey ? record.start_date : todayKey;

      getWeekdaysBetween(from, record.end_date || record.start_date).forEach(dateKey => {
        // Vanlige røde dager hoppes over. Stengte dager (julaften osv.) tas med.
        const holiday = holidayName(dateKey);
        if (holiday && !holiday.includes("(stengt)")) return;

        const date = new Date(dateKey + "T12:00:00");
        const cell = `${toDateKey(getMonday(date))}|${date.getDay() - 1}`;
        (wanted[record.name] = wanted[record.name] || {})[cell] = value;
      });
    });

  let filled = 0;
  let conflicts = 0;

  for (const [name, cells] of Object.entries(wanted)) {
    const weeks = [...new Set(Object.keys(cells).map(cell => cell.split("|")[0]))].sort();

    const { data, error } = await supabaseClient
      .from("kbfb_shifts")
      .select("week_start, day_index, shift_value")
      .eq("employee", name)
      .gte("week_start", weeks[0])
      .lte("week_start", weeks[weeks.length - 1])
      .limit(2000);

    if (error) {
      console.error("Kunne ikke lese vaktplanen for", name, error);
      continue;
    }

    const current = {};
    (data || []).forEach(row => {
      const key = `${row.week_start}|${row.day_index}`;
      const value = (row.shift_value || "").trim();
      if (value || !current[key]) current[key] = value;
    });

    const missing = Object.entries(cells).filter(([cell, value]) => {
      const now = current[cell] || "";
      if (!now) return true;
      if (now !== value) conflicts += 1;
      return false;
    });

    if (!missing.length) continue;

    const department = await findScheduleDepartment(name);
    if (!department) continue;

    for (const [cell, value] of missing) {
      const [weekStart, dayIndex] = cell.split("|");
      await upsertShiftForApproval(weekStart, department, name, Number(dayIndex), value);
      filled += 1;
    }
  }

  return { filled, conflicts };
}

function bindLeaveScheduleSync() {
  const button = document.getElementById("syncLeaveToScheduleBtn");
  const status = document.getElementById("syncLeaveStatus");
  if (!button || button.dataset.bound) return;
  button.dataset.bound = "1";

  button.addEventListener("click", async () => {
    button.disabled = true;
    status.textContent = "Fyller inn ...";
    const { filled, conflicts } = await syncApprovedLeaveToSchedule();
    button.disabled = false;
    status.textContent = filled
      ? `Fylte inn ${filled} ${filled === 1 ? "dag" : "dager"} i vaktplanen.`
      : "Alt godkjent ferie og fri ligger allerede i vaktplanen.";
    if (conflicts) status.textContent += ` ${conflicts} dager har noe annet i vaktplanen og ble latt stå.`;
  });
}

async function saveClosureChoice(date, closed, name) {
  const { error } = await supabaseClient
    .from("kbfb_closure_days")
    .upsert({ date, closed, name: name || null }, { onConflict: "date" });

  if (error) {
    console.error("Kunne ikke lagre stengt dag:", error);
    alert("Kunne ikke lagre. Har du kjørt siste SQL-steg (STEP 72) i Supabase?");
    return false;
  }
  return true;
}

async function removeClosureChoice(date) {
  const { error } = await supabaseClient.from("kbfb_closure_days").delete().eq("date", date);
  if (error) {
    console.error("Kunne ikke fjerne stengt dag:", error);
    alert("Kunne ikke fjerne.");
    return false;
  }
  return true;
}

// Etter en endring: hent på nytt og tegn opp igjen.
async function refreshAfterClosureChange() {
  await loadClosureOverrides();
  resetHolidayCache();
  renderClosureDays();
  if (typeof renderWeekEvents === "function") renderWeekEvents();
}

function renderClosureToggles(year) {
  const box = document.getElementById("closureToggles");
  if (!box) return;

  const entries = closureEntriesFor(year).filter(entry => ![0, 6].includes(new Date(entry.date + "T12:00:00").getDay()) || entry.custom);

  box.innerHTML = `
    <h3>Hvilke dager er stengt i ${year}?</h3>
    <p class="muted">Huk av dagene det er stengt. Dagene uten hake er vanlige arbeidsdager, og er du ikke sikker kan du endre det senere. Ansatte som allerede har registrert ferie/avspasering på en dag du åpner, kan fjernes automatisk.</p>
    <div class="closure-toggle-list">
      ${entries.map(entry => `
        <label class="closure-toggle ${entry.closed ? "is-closed" : ""}">
          <input type="checkbox" data-closure-toggle="${entry.date}" data-closure-name="${escapeHtml(entry.name)}" ${entry.closed ? "checked" : ""}>
          <span><strong>${escapeHtml(formatShortDate(new Date(entry.date + "T12:00:00")))}</strong> ${escapeHtml(entry.name)}</span>
          ${entry.custom ? `<button type="button" class="link-btn" data-closure-remove="${entry.date}" title="Fjern denne dagen">Fjern</button>` : ""}
        </label>
      `).join("")}
    </div>
    <div class="closure-add">
      <input type="date" id="closureAddDate" min="${year}-01-01" max="${year}-12-31">
      <input type="text" id="closureAddName" placeholder="Navn, f.eks. Planleggingsdag" maxlength="60">
      <button type="button" class="secondary-btn" id="closureAddBtn">Legg til stengt dag</button>
    </div>
  `;

  box.querySelectorAll("[data-closure-toggle]").forEach(input => {
    input.addEventListener("change", async () => {
      const date = input.dataset.closureToggle;
      const closed = input.checked;

      if (!closed) {
        const own = absencesCache.filter(record =>
          record.note === CLOSURE_NOTE && record.start_date === date && (record.end_date || record.start_date) === date
        );
        if (own.length) {
          const remove = confirm(`${own.length} ansatte har allerede registrert ferie/avspasering/permisjon denne dagen. Fjerne disse registreringene også?\n\nOK = fjern dem. Avbryt = la dem stå.`);
          if (remove) {
            for (const record of own) await removeClosureRecord(record);
            await loadAbsencesFromSupabase();
            renderAbsences();
          }
        }
      }

      input.disabled = true;
      await saveClosureChoice(date, closed, input.dataset.closureName);
      await refreshAfterClosureChange();
    });
  });

  box.querySelectorAll("[data-closure-remove]").forEach(button => {
    button.addEventListener("click", async event => {
      event.preventDefault();
      if (await removeClosureChoice(button.dataset.closureRemove)) await refreshAfterClosureChange();
    });
  });

  box.querySelector("#closureAddBtn")?.addEventListener("click", async () => {
    const date = box.querySelector("#closureAddDate").value;
    const name = box.querySelector("#closureAddName").value.trim() || "Stengt";
    if (!date) {
      alert("Velg en dato først.");
      return;
    }
    if (await saveClosureChoice(date, true, name)) await refreshAfterClosureChange();
  });
}

function renderClosureDays() {
  const container = document.getElementById("closureMatrix");
  const yearSelect = document.getElementById("closureYear");
  if (!container || !yearSelect) return;

  const thisYear = new Date().getFullYear();
  if (!yearSelect.options.length) {
    yearSelect.innerHTML = [thisYear, thisYear + 1].map(y => `<option value="${y}">${y}</option>`).join("");
    yearSelect.addEventListener("change", renderClosureDays);
  }

  const year = Number(yearSelect.value) || thisYear;
  renderClosureToggles(year);
  const days = closureDaysFor(year);
  const people = employeesCache
    .filter(employee => employee.active !== false && employee.role !== "Vikar" && employee.role !== "Gjest")
    .sort((x, y) => x.name.localeCompare(y.name));

  if (!days.length || !people.length) {
    container.innerHTML = `<p class="muted">Ingen stengte dager i ${year} akkurat nå. Huk av en dag over hvis det er stengt.</p>`;
    return;
  }

  const options = (selected, disabled) => CLOSURE_CHOICES
    .map(choice => `<option value="${escapeHtml(choice.value)}" ${choice.value === selected ? "selected" : ""}>${escapeHtml(choice.label)}</option>`)
    .join("");

  container.innerHTML = `
    <div class="table-wrap">
      <table class="shift-table closure-table">
        <thead>
          <tr>
            <th>Ansatt</th>
            <th>Alle dager</th>
            ${days.map(day => `<th class="${day.easter ? "closure-easter" : ""}">${escapeHtml(formatShortDate(new Date(day.date + "T12:00:00")))}<br><span class="muted">${escapeHtml(day.name)}</span></th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${people.map(employee => `
            <tr>
              <td><strong>${escapeHtml(employee.name)}</strong></td>
              <td><select class="closure-all" data-closure-all="${employee.id}">${options("")}</select></td>
              ${days.map(day => {
                const record = closureRecordFor(employee.name, day.date);
                const own = record && record.note === CLOSURE_NOTE && record.start_date === day.date && (record.end_date || record.start_date) === day.date;
                const selected = record ? (record.type === "Avspasering brukt" ? "Ønsker å avspasere" : record.type) : "";
                return `<td><select class="closure-cell" data-closure-emp="${employee.id}" data-closure-date="${day.date}" ${record && !own ? `disabled title="Registrert i en lengre føring - endres under Føringer"` : ""}>${options(selected)}</select></td>`;
              }).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
    <p class="muted" id="closureStatus"></p>
  `;

  const statusEl = container.querySelector("#closureStatus");
  const finish = async message => {
    await loadAbsencesFromSupabase();
    renderAbsences();
    const el = document.getElementById("closureStatus");
    if (el) el.textContent = message;
  };

  container.querySelectorAll(".closure-cell").forEach(select => {
    select.addEventListener("change", async () => {
      const employee = employeesCache.find(e => String(e.id) === select.dataset.closureEmp);
      if (!employee) return;
      select.disabled = true;
      const ok = await setClosureChoice(employee, select.dataset.closureDate, select.value);
      await finish(ok ? `Lagret for ${employee.name}.` : `Kunne ikke endre ${employee.name} denne dagen.`);
    });
  });

  container.querySelectorAll(".closure-all").forEach(select => {
    select.addEventListener("change", async () => {
      if (!select.value && !confirm("Fjerne alle valgene dine for denne ansatte (de som er satt her)?")) {
        select.value = "";
        return;
      }
      const employee = employeesCache.find(e => String(e.id) === select.dataset.closureAll);
      if (!employee) return;
      const value = select.value;
      select.disabled = true;
      statusEl.textContent = "Lagrer ...";

      let skipped = 0;
      for (const day of days) {
        const ok = await setClosureChoice(employee, day.date, value);
        if (!ok) skipped += 1;
      }
      await finish(skipped
        ? `Lagret for ${employee.name}. ${skipped} dager hoppet over (allerede registrert i en lengre føring).`
        : `Lagret for ${employee.name}.`);
    });
  });
}

/* ----- Årsoversikt per ansatt: kalender over hele året -----
   Én rad per måned, én rute per dag, farget etter hva som er registrert
   (ferie, sykdom, omsorgsdager, avspasering, permisjon ...). Under vises
   dager som står som F i vaktplanen uten å være registrert som ferie. */

const LEAVE_YEAR_KINDS = {
  Ferie: { label: "Ferie", color: "#3f9b5a" },
  Egenmelding: { label: "Egenmelding", color: "#d9534f" },
  Sykemelding: { label: "Sykemelding", color: "#a3262a" },
  Omsorgsdager: { label: "Omsorgsdager", color: "#e8903a" },
  "Ønsker å avspasere": { label: "Avspasering", color: "#4a90d9" },
  Tjenestefri: { label: "Tjenestefri", color: "#8e6bbf" },
  Velferdspermisjon: { label: "Velferdspermisjon", color: "#b08a5a" },
  "Permisjon med lønn": { label: "Permisjon", color: "#9a9a9a" },
  "Permisjon uten lønn": { label: "Permisjon", color: "#9a9a9a" }
};

const MONTH_SHORT_NO = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
let leaveYearFRequest = 0;

// Dager i vaktplanen som står som F, hentet for ett år og én ansatt.
async function loadVaktplanFerieDays(name, year) {
  const { data, error } = await supabaseClient
    .from("kbfb_shifts")
    .select("week_start, day_index, shift_value")
    .eq("employee", name)
    .eq("shift_value", "F")
    .gte("week_start", `${year - 1}-12-20`)
    .lte("week_start", `${year}-12-31`);

  if (error) {
    console.warn("Kunne ikke hente F-dager fra vaktplanen:", error);
    return [];
  }

  return (data || [])
    .map(row => toDateKey(addDays(new Date(row.week_start + "T12:00:00"), row.day_index)))
    .filter(day => day.startsWith(String(year)))
    .sort();
}

function leaveYearCellMap(name, year) {
  const map = {};
  const rank = { Ferie: 1, Egenmelding: 3, Sykemelding: 4, Omsorgsdager: 3 };

  absencesCache.forEach(record => {
    if (record.name !== name || record.status === "Avslått" || !record.start_date) return;
    const kind = LEAVE_YEAR_KINDS[record.type];
    if (!kind) return;

    getWeekdaysBetween(record.start_date, record.end_date || record.start_date).forEach(day => {
      if (!day.startsWith(String(year))) return;
      const pending = record.status === "Ønsket" || record.status === "Avventer";
      const current = map[day];
      // Syk går foran ferie hvis begge ligger på samme dag.
      if (current && (rank[current.type] || 2) >= (rank[record.type] || 2)) return;
      map[day] = { type: record.type, kind, pending, note: record.note || "" };
    });
  });

  return map;
}

function renderLeaveYearGrid(name, year) {
  const cells = leaveYearCellMap(name, year);
  const usedTypes = new Set(Object.values(cells).map(cell => cell.kind.label));
  const legend = [...new Map(Object.values(LEAVE_YEAR_KINDS).map(kind => [kind.label, kind])).values()]
    .filter(kind => usedTypes.has(kind.label));

  const rows = [];
  for (let month = 0; month < 12; month++) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthCounts = {};
    let dayCells = "";

    for (let day = 1; day <= 31; day++) {
      if (day > daysInMonth) {
        dayCells += `<span class="ly-day ly-day-empty"></span>`;
        continue;
      }

      const date = new Date(year, month, day, 12);
      const key = toDateKey(date);
      const weekend = date.getDay() === 0 || date.getDay() === 6;
      const holiday = holidayName(key);
      const cell = cells[key];

      if (cell) monthCounts[cell.kind.label] = (monthCounts[cell.kind.label] || 0) + 1;

      const title = [
        `${day}. ${MONTH_SHORT_NO[month]}`,
        cell ? `${cell.kind.label}${cell.pending ? " (venter på svar)" : ""}${cell.note ? ` - ${cell.note}` : ""}` : "",
        holiday || ""
      ].filter(Boolean).join(" · ");

      const classes = ["ly-day", weekend ? "ly-day-weekend" : "", holiday ? "ly-day-holiday" : "", cell?.pending ? "ly-day-pending" : ""]
        .filter(Boolean).join(" ");

      dayCells += `<span class="${classes}" title="${escapeHtml(title)}"${cell ? ` style="background:${cell.kind.color}"` : ""}>${day}</span>`;
    }

    const summary = Object.entries(monthCounts).map(([label, count]) => `${count} ${label.toLowerCase()}`).join(", ");
    rows.push(`
      <div class="ly-row">
        <span class="ly-month">${MONTH_SHORT_NO[month]}</span>
        <div class="ly-days">${dayCells}</div>
        <span class="ly-summary">${escapeHtml(summary)}</span>
      </div>
    `);
  }

  return `
    <div class="ly-legend">
      ${legend.map(kind => `<span><i style="background:${kind.color}"></i>${escapeHtml(kind.label)}</span>`).join("")}
      <span><i class="ly-swatch-holiday"></i>Rød dag</span>
      <span><i class="ly-swatch-pending"></i>Venter på svar</span>
    </div>
    <div class="ly-grid">${rows.join("")}</div>
  `;
}

// Tegner årsoversikten i en boks. canFix = admin kan registrere F-dager fra vaktplanen som ferie.
function renderLeaveYearView(container, name, year, { canFix = false, check = true } = {}) {
  if (!container) return;
  if (!name) {
    container.innerHTML = "";
    return;
  }

  const request = ++leaveYearFRequest;

  container.innerHTML = `
    <h3 class="leave-subheading">Årsoversikt ${year}</h3>
    ${renderLeaveYearGrid(name, year)}
    ${check ? `<div class="ly-check muted">Sjekker vaktplanen ...</div>` : ""}
  `;

  if (!check) return;

  loadVaktplanFerieDays(name, year).then(fDays => {
    if (request !== leaveYearFRequest) return;
    const checkEl = container.querySelector(".ly-check");
    if (!checkEl) return;

    const covered = new Set();
    absencesCache.forEach(record => {
      if (record.name !== name || record.type !== "Ferie" || record.status === "Avslått" || !record.start_date) return;
      getWeekdaysBetween(record.start_date, record.end_date || record.start_date).forEach(day => covered.add(day));
    });

    const missing = fDays.filter(day => !covered.has(day));
    const registeredDays = [...covered].filter(day => day.startsWith(String(year))).length;

    if (!missing.length) {
      checkEl.className = "ly-check muted";
      checkEl.textContent = fDays.length
        ? `Vaktplanen og ferieføringene stemmer: ${registeredDays} feriedager registrert.`
        : `${registeredDays} feriedager registrert. Ingen F-dager i vaktplanen som mangler.`;
      return;
    }

    checkEl.className = "ly-check ly-check-warn";
    checkEl.innerHTML = `
      <strong>⚠ ${missing.length} ${missing.length === 1 ? "dag står" : "dager står"} som F i vaktplanen, men er ikke registrert som ferie</strong>
      og telles derfor ikke i feriedager igjen:
      ${missing.map(day => escapeHtml(formatNorwegianDate(day))).join(", ")}.
      ${canFix ? `<button type="button" class="secondary-btn ly-fix-btn">Registrer som ferie</button>` : `<span class="muted">Si fra til styrer.</span>`}
    `;

    checkEl.querySelector(".ly-fix-btn")?.addEventListener("click", async event => {
      if (!confirm(`Registrere ${missing.length} ${missing.length === 1 ? "dag" : "dager"} som ferie for ${name}?`)) return;
      event.target.disabled = true;

      // Sammenhengende hverdager blir én føring.
      const ranges = [];
      missing.forEach(day => {
        const last = ranges[ranges.length - 1];
        if (last && neighbourWorkday(last.end, 1) === day) last.end = day;
        else ranges.push({ start: day, end: day });
      });

      let failed = 0;
      for (const range of ranges) {
        const saved = await saveAbsenceToSupabase({
          name,
          type: "Ferie",
          start_date: range.start,
          end_date: range.end,
          status: "Godkjent",
          note: "Hentet fra vaktplanen (F)"
        });
        if (!saved) failed += 1;
      }

      await loadAbsencesFromSupabase();
      renderAbsences();
      if (failed) alert(`${failed} føring(er) kunne ikke lagres.`);
    });
  });
}

function recordsForYear(name, year) {
  return absencesCache.filter(record =>
    record.name === name &&
    (!record.start_date || Number(record.start_date.slice(0, 4)) === year)
  );
}

/* ----- Ferie/fravær-siden: alltid bare den innloggede selv ----- */

const leaveYearSelect = document.getElementById("leaveYear");
if (leaveYearSelect) leaveYearSelect.addEventListener("change", () => renderMyLeavePage());

function renderMyLeavePage() {
  const statsEl = document.getElementById("myLeaveStats");
  const entriesEl = document.getElementById("myLeaveEntries");
  if (!statsEl && !entriesEl) return;
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  const name = currentEmployee.name;
  populateLeaveYearSelect(leaveYearSelect, name);
  const year = Number(leaveYearSelect?.value) || new Date().getFullYear();

  renderLeaveStats(statsEl, name, year, { showSickStreak: true });
  renderLeaveYearView(document.getElementById("myLeaveYearView"), name, year);
  renderLeaveEntries(entriesEl, recordsForYear(name, year));
  activeLeaveRegister?.refreshHelp();
}

/* ----- Admin: ansattoversikt (velg ansatt) ----- */

const adminLeaveEmployee = document.getElementById("adminLeaveEmployee");
const adminLeaveYear = document.getElementById("adminLeaveYear");
if (adminLeaveEmployee) adminLeaveEmployee.addEventListener("change", () => renderAdminLeaveOverview());
if (adminLeaveYear) adminLeaveYear.addEventListener("change", () => renderAdminLeaveOverview());

// "+ Legg inn overtid for en ansatt" i Lønnskjøring: åpner Ferie og fravær per ansatt,
// ber deg velge ansatt, og åpner så "Jobbet ekstra"-skjemaet med en gang.
let pendingAdminOvertime = false;

function openAdminOvertimeForm() {
  pendingAdminOvertime = false;
  document.querySelector('#adminLeaveRegister .leave-tile[data-kind="ekstra"]')?.click();
}

// Alle knappene med data-admin-overtime (hurtigvalg øverst + i Lønnsoversikt)
// gjør det samme: åpne føringene per ansatt, be deg velge ansatt, åpne skjemaet.
if (adminLeaveEmployee) {
  const startAdminOvertime = () => {
    const card = adminLeaveEmployee.closest("details");
    if (card) card.open = true;
    adminLeaveEmployee.scrollIntoView({ behavior: "smooth", block: "center" });

    if (adminLeaveEmployee.value) {
      openAdminOvertimeForm();
    } else {
      pendingAdminOvertime = true;
      adminLeaveEmployee.focus();

      let hint = document.getElementById("adminPickHint");
      if (!hint) {
        hint = document.createElement("span");
        hint.id = "adminPickHint";
        hint.className = "muted";
        adminLeaveEmployee.insertAdjacentElement("afterend", hint);
      }
      hint.textContent = " ← Velg hvem overtiden gjelder, så åpnes skjemaet.";
    }
  };

  document.querySelectorAll("[data-admin-overtime]").forEach(button => {
    button.addEventListener("click", startAdminOvertime);
  });

  // Registrer ferie/fravær for en ansatt: åpner samme kort og lar deg velge ansatt.
  document.getElementById("adminQuickLeaveBtn")?.addEventListener("click", () => {
    const card = adminLeaveEmployee.closest("details");
    if (card) card.open = true;
    adminLeaveEmployee.scrollIntoView({ behavior: "smooth", block: "center" });
    adminLeaveEmployee.focus();
  });

  document.getElementById("adminQuickPayrollBtn")?.addEventListener("click", () => {
    document.getElementById("payrollRunBtn")?.click();
  });

  adminLeaveEmployee.addEventListener("change", () => {
    document.getElementById("adminPickHint")?.remove();
    if (pendingAdminOvertime && adminLeaveEmployee.value) openAdminOvertimeForm();
  });
}

function renderAdminLeaveOverview() {
  const statsEl = document.getElementById("adminLeaveStats");
  const entriesEl = document.getElementById("adminLeaveEntries");
  if (!statsEl || !adminLeaveEmployee) return;

  if (!adminLeaveEmployee.options.length) {
    populateEmployeeSelect("adminLeaveEmployee", { blankText: "Velg ansatt" });
  }

  const name = adminLeaveEmployee.value;
  populateLeaveYearSelect(adminLeaveYear, name);
  const year = Number(adminLeaveYear?.value) || new Date().getFullYear();

  const registerCard = document.getElementById("adminLeaveRegisterWrap");
  if (registerCard) registerCard.style.display = name ? "" : "none";

  renderLeaveStats(statsEl, name, year, { adminDetails: true });
  renderLeaveYearView(document.getElementById("adminLeaveYearView"), name, year, { canFix: true });
  if (entriesEl) {
    if (name) renderLeaveEntries(entriesEl, recordsForYear(name, year));
    else entriesEl.innerHTML = "";
  }
  activeLeaveRegister?.refreshHelp();
  renderSickFollowup();
}

/* ----- Admin: sykefravær over tid (oppfølging) ----- */

// Bruker samme ansatt-valg som "Fravær per ansatt" (adminLeaveEmployee).
const followupPeriod = document.getElementById("followupPeriod");
const followupFrom = document.getElementById("followupFrom");
const followupTo = document.getElementById("followupTo");

[followupFrom, followupTo].forEach(el => el?.addEventListener("change", () => renderSickFollowup()));
followupPeriod?.addEventListener("change", () => {
  const custom = followupPeriod.value === "custom";
  document.getElementById("followupFromWrap").style.display = custom ? "" : "none";
  document.getElementById("followupToWrap").style.display = custom ? "" : "none";
  renderSickFollowup();
});

function followupDateRange() {
  const today = new Date();
  const year = today.getFullYear();

  switch (followupPeriod?.value) {
    case "thisYear": return { from: `${year}-01-01`, to: `${year}-12-31` };
    case "lastYear": return { from: `${year - 1}-01-01`, to: `${year - 1}-12-31` };
    case "custom": return { from: followupFrom?.value || "", to: followupTo?.value || "" };
    default: {
      const start = new Date(today);
      start.setFullYear(start.getFullYear() - 1);
      start.setDate(start.getDate() + 1);
      return { from: toDateKey(start), to: toDateKey(today) };
    }
  }
}

function renderSickFollowup() {
  const summaryEl = document.getElementById("followupSummary");
  const entriesEl = document.getElementById("followupEntries");
  if (!summaryEl || !adminLeaveEmployee) return;

  const name = adminLeaveEmployee.value;
  const { from, to } = followupDateRange();

  if (!name) {
    summaryEl.innerHTML = `<p class="muted">Velg en ansatt øverst i "Ferie og fravær per ansatt".</p>`;
    entriesEl.innerHTML = "";
    return;
  }
  if (!from || !to || to < from) {
    summaryEl.innerHTML = `<p class="muted">Velg en gyldig periode (fra og til).</p>`;
    entriesEl.innerHTML = "";
    return;
  }

  const types = ["Egenmelding", "Sykemelding", "Omsorgsdager"];
  const rows = absencesCache
    .filter(r => r.name === name && types.includes(r.type) && r.status !== "Avslått" && r.start_date)
    .map(r => {
      const days = getWeekdaysBetween(r.start_date, r.end_date || r.start_date)
        .filter(day => day >= from && day <= to).length;
      return { record: r, days };
    })
    .filter(row => row.days > 0)
    .sort((a, b) => b.record.start_date.localeCompare(a.record.start_date));

  const sum = type => rows.filter(row => row.record.type === type).reduce((s, row) => s + row.days, 0);
  const times = type => rows.filter(row => row.record.type === type).length;
  const egenDays = sum("Egenmelding");
  const sykDays = sum("Sykemelding");
  const omsorgDays = sum("Omsorgsdager");
  const workdays = getWeekdaysBetween(from, to).length;
  const pct = workdays ? Math.round(((egenDays + sykDays) / workdays) * 1000) / 10 : 0;

  summaryEl.innerHTML = `
    <p class="muted">${formatNorwegianDate(from)} – ${formatNorwegianDate(to)} · ${workdays} hverdager</p>
    <div class="leave-stats">
      ${leaveStatTile("Egenmelding", egenDays, " dager", `${times("Egenmelding")} ${times("Egenmelding") === 1 ? "gang" : "ganger"}`, "syk")}
      ${leaveStatTile("Sykemelding", sykDays, " dager", `${times("Sykemelding")} ${times("Sykemelding") === 1 ? "gang" : "ganger"}`, "syk")}
      ${leaveStatTile("Omsorgsdager", omsorgDays, " dager", "sykt barn", "sykt_barn")}
      ${leaveStatTile("Eget sykefravær", `ca. ${String(pct).replace(".", ",")}`, " %", "egenmelding + sykemelding av hverdager", "syk")}
    </div>
  `;

  entriesEl.innerHTML = rows.length
    ? rows.map(({ record, days }) => `
        <div class="leave-entry">
          <div class="leave-entry-main">
            <strong>${record.type === "Omsorgsdager" ? "Omsorgsdager (sykt barn)" : record.type}</strong>
            <span class="muted">${formatDateRange(record.start_date, record.end_date || record.start_date)} · ${days} ${days === 1 ? "hverdag" : "hverdager"} i perioden</span>
            ${record.note ? `<span class="leave-entry-note">${escapeHtml(record.note)}</span>` : ""}
          </div>
        </div>
      `).join("")
    : `<p class="muted">Ingen egenmelding, sykemelding eller omsorgsdager i perioden.</p>`;
}

// Oversiktsrad øverst på Admin: det som trenger oppmerksomhet nå.
function renderAdminSnapshot() {
  const container = document.getElementById("adminSnapshot");
  if (!container || typeof currentEmployee === "undefined" || !currentEmployee?.is_admin) return;

  const todayKey = toDateKey(new Date());
  const monthKey = getCurrentMonthKey();

  const pending = absencesCache.filter(record =>
    (record.status === "Ønsket" || record.status === "Avventer") &&
    record.name !== currentEmployee.name &&
    canReviewAbsence(record)
  ).length;

  const overtimeHours = absencesCache
    .filter(record => isFiftyPercentOvertime(record) && record.start_date && record.start_date.slice(0, 7) === monthKey)
    .reduce((sum, record) => sum + (Number(record.hours) || 0), 0);

  const sickToday = [...new Set(absencesCache
    .filter(record =>
      ["Egenmelding", "Sykemelding", "Omsorgsdager"].includes(record.type) &&
      record.status !== "Avslått" &&
      record.start_date <= todayKey && (record.end_date || record.start_date) >= todayKey
    )
    .map(record => record.name))];

  container.innerHTML = [
    leaveStatTile("Til godkjenning", pending, "", pending ? "venter på deg" : "ingenting venter"),
    leaveStatTile("Overtid denne måneden", formatHoursNo(overtimeHours), " t", "med 50 %"),
    leaveStatTile("Syke i dag", sickToday.length, "", sickToday.length ? escapeHtml(sickToday.join(", ")) : "ingen")
  ].join("");
}

/* ----- Varsel til styrer: registrert etter lønnskjøring ----- */

// Styrer kjører lønn (ofte første uka i måneden) og markerer da overtiden
// som "ført i lønn". Registrerer noen noe som skjedde FØR den datoen, kom
// det ikke med - da får admin push-varsel. Siste lønnskjøring hentes fra
// databasen (kbfb_last_payroll_run), siden ansatte bare ser egne føringer.
// Er ingen lønn markert ennå: varsle for overtid fra en tidligere måned.
async function getLastPayrollRun() {
  try {
    const { data, error } = await supabaseClient.rpc("kbfb_last_payroll_run");
    if (error) return null;
    return data ? String(data).slice(0, 10) : null;
  } catch {
    return null;
  }
}

async function notifyAdminsOfLateRegistration(record, kindLabel) {
  if (!record.start_date) return;
  const todayKey = toDateKey(new Date());
  if (record.start_date > todayKey) return;

  // Overtid / ekstra timer: sen hvis lønn for den måneden allerede er påbegynt
  // (noe er krysset av i "Kjør lønn", STEP 70).
  let late;
  let lastRun = null;
  let monthLogic = false;
  if (record.type === "Overtid" || record.type === "Ekstra timer") {
    const { data: started, error: startedError } = await supabaseClient
      .rpc("kbfb_payroll_month_started", { p_month: record.start_date.slice(0, 7) });
    if (!startedError) {
      monthLogic = true;
      late = !!started;
    }
  }

  if (!monthLogic) {
    lastRun = await getLastPayrollRun();
    if (lastRun) {
      late = record.start_date <= lastRun;
    } else {
      const now = new Date();
      const monthStart = toDateKey(new Date(now.getFullYear(), now.getMonth(), 1));
      late = record.type === "Overtid" && record.start_date < monthStart;
    }
  }
  if (!late) return;

  const admins = employeesCache.filter(e => e.is_admin).map(e => e.name);
  if (!admins.length) return;

  const when = formatDateRange(record.start_date, record.end_date);
  const hours = record.type === "Overtid" ? ` (${formatHoursNo(record.hours)} t)` : "";
  const runText = monthLogic
    ? ` Lønn for ${formatMonth(record.start_date.slice(0, 7))} er allerede påbegynt.`
    : lastRun ? ` Siste lønn ble kjørt ${formatNorwegianDate(lastRun)}.` : "";

  sendPushNotification(
    admins,
    "Registrert etter lønnskjøring",
    `${record.name} førte ${kindLabel.toLowerCase()} ${when}${hours}.${runText}${record.type === "Overtid" || record.type === "Ekstra timer" ? " Se Kjør lønn på Admin." : ""}`,
    "admin.html"
  );
}

/* ----- Selve registreringsskjemaet ----- */

let activeLeaveRegister = null;

// Valgfritt (brukes av "Kjør lønn"): kinds = hvilke valg som vises, defaultDate =
// forhåndsvalgt dato, silent = ingen "registrert etter lønnskjøring"-varsel,
// onSaved/onCancel = hva som skjer etterpå.
function mountLeaveRegister(container, { getEmployeeName, kinds = null, defaultDate = null, silent = false, onSaved = null, onCancel = null }) {
  if (!container) return null;

  container.innerHTML = `
    <div class="leave-tiles">
      ${Object.entries(LEAVE_KINDS).filter(([kind]) => !kinds || kinds.includes(kind)).map(([kind, info]) => `
        <button type="button" class="leave-tile" data-kind="${kind}" ${kindColorStyle(kind)}>
          <span class="leave-tile-icon" aria-hidden="true">${LEAVE_KIND_ICONS[kind]}</span>
          <strong>${info.title}</strong>
          <span class="leave-tile-hint">${info.hint}</span>
        </button>
      `).join("")}
    </div>

    <form class="leave-form form-grid" hidden novalidate>
      <h3 class="wide-field leave-form-title"></h3>
      <p class="wide-field leave-form-help"></p>

      <fieldset class="wide-field leave-choice" data-f="sickType">
        <legend>Hva slags?</legend>
        <label class="leave-choice-option"><input type="radio" name="sickType" value="Egenmelding" checked /> <span><strong>Egenmelding</strong><br /><span class="muted">Du melder selv</span></span></label>
        <label class="leave-choice-option"><input type="radio" name="sickType" value="Sykemelding" /> <span><strong>Sykemelding</strong><br /><span class="muted">Fra lege</span></span></label>
      </fieldset>

      <label class="wide-field" data-f="otherType">
        Hva slags?
        <select name="otherType">
          ${OTHER_LEAVE_TYPES.map(type => `<option value="${type}">${type}</option>`).join("")}
        </select>
      </label>

      <label data-f="date">
        <span data-label="date">Dato</span>
        <input type="date" name="start" />
      </label>

      <label class="wide-field checkbox-field" data-f="multi">
        <input type="checkbox" name="multi" />
        Flere dager på rad?
      </label>

      <label data-f="end">
        Siste dag
        <input type="date" name="end" />
      </label>

      <label data-f="hours">
        <span data-label="hours">Timer</span>
        <input type="text" name="hours" placeholder="Timer, f.eks. 2,5 eller 1:15. 10 minutter = 0:10 eller 10 min" />
        <small class="muted" data-hours-help></small>
      </label>

      <label class="wide-field checkbox-field" data-f="avsOnly">
        <input type="checkbox" name="avsOnly" />
        Bare avspasering (timene til gode, men ingen overtidsbetaling)
      </label>

      <label class="wide-field checkbox-field" data-f="ordinaryPay">
        <input type="checkbox" name="ordinaryPay" />
        Bare ekstra timer til vanlig lønn (ikke overtid, ingen avspasering)
      </label>

      <label class="wide-field" data-f="note">
        <span data-label="note">Notat (valgfritt)</span>
        <input type="text" name="note" />
      </label>

      <div class="wide-field leave-effect" aria-live="polite">
        <strong>Når du trykker Lagre:</strong>
        <ul class="leave-effect-list"></ul>
      </div>

      <div class="wide-field leave-form-buttons">
        <button type="submit" class="primary-btn">Lagre</button>
        <button type="button" class="secondary-btn" data-cancel>Avbryt</button>
      </div>
    </form>

    <div class="leave-save-status" role="status" aria-live="polite" hidden></div>
  `;

  const tiles = container.querySelector(".leave-tiles");
  const form = container.querySelector(".leave-form");
  const statusEl = container.querySelector(".leave-save-status");
  const field = name => form.elements[name];
  let kind = null;
  let editing = null;
  let statusTimer = null;

  function showStatus(message, ok) {
    statusEl.textContent = message;
    statusEl.className = `leave-save-status ${ok ? "ok" : "warn"}`;
    statusEl.hidden = false;
    statusEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { statusEl.hidden = true; }, 12000);
  }

  function currentName() {
    return editing ? editing.name : getEmployeeName();
  }

  // Kort forklaring øverst i skjemaet.
  function helpText() {
    switch (kind) {
      case "personalmote": return "2,5 t er fylt inn. Endre bare hvis møtet var lengre eller kortere.";
      case "ekstra": return "Skriv hvor lenge du jobbet ekstra, og hvorfor.";
      case "avspasering": return "Velg dagen(e) du vil ha fri.";
      case "ferie": return "Velg dagen(e) du vil ha ferie.";
      case "syk": return "Velg dagen(e) du var syk.";
      case "sykt_barn": return "Velg dagen(e) du var hjemme med sykt barn.";
      case "annet": return "Velg hva slags fri, og dagen(e).";
      case "opptjent": return "Gammel føring av opptjent avspasering.";
      default: return "";
    }
  }

  // Stopper vanlige feil FØR lagring (vises også live i før/etter-boksen).
  // Returnerer en liste med feilmeldinger - tom liste = alt ok.
  function validationErrors() {
    const name = currentName();
    if (!name || !kind) return [];

    const fields = LEAVE_KIND_FIELDS[kind] || [];
    const start = field("start").value;
    const multi = fields.includes("multi") && field("multi").checked;
    const end = (multi && field("end").value) || start;
    const hours = parseHoursInput(field("hours").value);
    const todayKey = toDateKey(new Date());
    const thisYear = new Date().getFullYear();
    const errors = [];

    if (!start) return ["Velg dato."];
    if (multi && !field("end").value) errors.push("Velg siste dag, eller ta bort krysset for flere dager.");
    if (end < start) errors.push("Siste dag kan ikke være før første dag.");

    const startYear = Number(start.slice(0, 4));
    const endYear = Number(end.slice(0, 4));
    if (startYear < thisYear - 1 || endYear > thisYear + 1) errors.push("Sjekk året - datoen ser feil ut.");

    const dayKinds = ["avspasering", "ferie", "syk", "sykt_barn", "annet"];
    if (dayKinds.includes(kind) && end >= start && countWeekdays(start, end) === 0) {
      errors.push("Du har bare valgt lørdag/søndag. Velg en hverdag.");
    }

    const sickType = kind === "syk" ? (form.querySelector('input[name="sickType"]:checked')?.value || "Egenmelding") : null;

    if ((sickType === "Egenmelding" || kind === "sykt_barn") && start > todayKey) {
      errors.push("Du kan ikke melde syk fram i tid. Velg i dag eller en dag som har vært.");
    }
    if (sickType === "Egenmelding" && end >= start && daysBetweenInclusive(start, end) > EGENMELDING_MAX_DAYS_PER_TIME) {
      errors.push(`Egenmelding kan være maks ${EGENMELDING_MAX_DAYS_PER_TIME} dager. Er du syk lenger, trenger du sykemelding fra lege.`);
    }

    if (kind === "personalmote" || kind === "ekstra" || kind === "opptjent") {
      if (!(hours > 0)) errors.push("Skriv inn hvor mange timer.");
      else if (hours > 12) errors.push("Mer enn 12 timer på én dag? Sjekk timene.");
    } else if (hours != null && (hours <= 0 || hours > 24 * 31)) {
      errors.push("Sjekk timene.");
    }
    if (kind === "ekstra" && !field("note").value.trim()) errors.push("Skriv kort hva du jobbet med.");

    // Samme ting to ganger på samme dag(er)?
    const exclude = [];
    if (editing) {
      exclude.push(editing.id);
      const pair = findLinkedAbsence(editing);
      if (pair) exclude.push(pair.id);
    }
    const overlaps = types => absencesCache.find(r =>
      r.name === name && !exclude.includes(r.id) && types.includes(r.type) && r.status !== "Avslått" &&
      r.start_date <= end && (r.end_date || r.start_date) >= start
    );

    if (kind === "personalmote") {
      const dup = absencesCache.find(r =>
        r.name === name && !exclude.includes(r.id) && r.type === "Overtid" && r.note === PERSONALMOTE_NOTE && r.start_date === start
      );
      if (dup) errors.push("Du har allerede registrert personalmøte denne dagen.");
    }
    if (kind === "ferie") {
      const dup = overlaps(["Ferie"]);
      if (dup) errors.push(`Du har allerede ferie ${formatDateRange(dup.start_date, dup.end_date)}.`);
    }
    if (kind === "avspasering") {
      const dup = overlaps(["Ønsker å avspasere", "Avspasering brukt"]);
      if (dup) errors.push(`Du har allerede avspasering ${formatDateRange(dup.start_date, dup.end_date)}.`);
    }
    if (kind === "annet") {
      const dup = overlaps(OTHER_LEAVE_TYPES);
      if (dup) errors.push(`Du har allerede ${dup.type.toLowerCase()} ${formatDateRange(dup.start_date, dup.end_date)}.`);
    }

    return errors;
  }

  // "Når du trykker Lagre:" - viser før -> etter med personens egne tall,
  // og oppdateres mens skjemaet fylles ut, så det er helt tydelig hva
  // føringen gjør.
  function effectLines() {
    const name = currentName();
    if (!name || !kind) return [];

    const fields = LEAVE_KIND_FIELDS[kind] || [];
    const start = field("start").value;
    const end = (fields.includes("multi") && field("multi").checked && field("end").value) || start;
    const hours = parseHoursInput(field("hours").value) || 0;
    const year = start ? Number(start.slice(0, 4)) : new Date().getFullYear();

    // Ved endring: regn "før" uten føringen som endres (og motparten dens).
    const exclude = [];
    if (editing) {
      exclude.push(editing.id);
      const pair = findLinkedAbsence(editing);
      if (pair) exclude.push(pair.id);
    }

    const stats = computeLeaveStats(name, year, exclude);
    const days = start && end >= start ? countWeekdays(start, end) : 0;
    const dayText = n => `${n} ${n === 1 ? "dag" : "dager"}`;
    const lines = [];
    const arrow = (label, before, after, unit = "") => `${label}: <strong>${before}${unit} → ${after}${unit}</strong>`;

    if ((kind === "avspasering" || kind === "ferie" || kind === "syk" || kind === "sykt_barn" || kind === "annet") && start && days === 0) {
      lines.push(`<span class="leave-effect-warn">Datoene er bare lørdag/søndag - ingen dager telles.</span>`);
    }

    switch (kind) {
      case "personalmote":
      case "ekstra":
      case "opptjent": {
        const avs = stats.avspasering;
        const ordinaryPay = kind !== "opptjent" && !editing && !!field("ordinaryPay")?.checked;
        const avsOnly = kind !== "opptjent" && !editing && !!field("avsOnly")?.checked;

        if (avsOnly) {
          lines.push(arrow("Avspaseringen din", formatHoursNo(avs), formatHoursNo(avs + hours), " t"));
          lines.push("<strong>Ingen overtidsbetaling</strong> - bare timene til gode.");
        } else if (ordinaryPay) {
          lines.push(`Betales som <strong>vanlig lønn</strong> for ${formatHoursNo(hours)} t.`);
          lines.push("Ingen avspasering og ingen 50 % overtid.");
        } else {
          lines.push(arrow("Avspaseringen din", formatHoursNo(avs), formatHoursNo(avs + hours), " t"));
          if (kind !== "opptjent") lines.push(`50 % overtid på lønn for <strong>${formatHoursNo(hours)} t</strong>`);
        }
        lines.push("Trenger ikke godkjenning - lagres med en gang.");
        break;
      }
      case "avspasering": {
        const avs = stats.avspasering;
        const used = hours || days * FULL_DAY_HOURS;
        lines.push(arrow("Avspaseringen din", formatHoursNo(avs), formatHoursNo(avs - used), " t"));
        if (days) lines.push(`Fri: ${formatDateRange(start, end)} (${hours ? `${formatHoursNo(hours)} t` : `${dayText(days)} × ${formatHoursNo(FULL_DAY_HOURS)} t`})`);
        if (avs - used < 0) lines.push(`<span class="leave-effect-warn">Du har ikke nok timer til gode. Snakk med styrer.</span>`);
        lines.push(currentEmployee?.is_admin ? "Godkjennes med en gang (du er styrer)." : "Må godkjennes. Du får beskjed.");
        break;
      }
      case "ferie": {
        const quota = getVacationDaysFor(name);
        const left = quota - stats.ferie;
        lines.push(arrow(`Feriedager igjen i ${year}`, left, left - days));
        if (left - days < 0) lines.push(`<span class="leave-effect-warn">Det er flere dager enn du har igjen. Snakk med styrer.</span>`);
        lines.push(currentEmployee?.is_admin ? "Godkjennes med en gang (du er styrer)." : "Må godkjennes. Du får beskjed.");
        break;
      }
      case "syk": {
        const type = form.querySelector('input[name="sickType"]:checked')?.value || "Egenmelding";
        const key = type === "Sykemelding" ? "sykemelding" : "egenmelding";
        lines.push(arrow(`${type} i ${year}`, stats[key], stats[key] + days, " dager"));
        lines.push("Vises som SYK på vaktplanen med en gang.");
        break;
      }
      case "sykt_barn": {
        const quota = getOmsorgsdagerFor(name);
        if (quota) {
          lines.push(arrow(`Omsorgsdager brukt i ${year}`, `${stats.omsorg}/${quota}`, `${stats.omsorg + days}/${quota}`));
          if (stats.omsorg + days > quota) lines.push(`<span class="leave-effect-warn">Det er flere enn du har igjen. Snakk med styrer.</span>`);
        } else {
          lines.push(arrow(`Omsorgsdager brukt i ${year}`, stats.omsorg, stats.omsorg + days));
          lines.push(`<span class="leave-effect-warn">Du har ingen omsorgsdager registrert. Si ifra til styrer hvis det er feil.</span>`);
        }
        lines.push("Vises som SB på vaktplanen med en gang.");
        break;
      }
      case "annet": {
        const type = field("otherType").value;
        if (type === "Tjenestefri") {
          const quota = getTjenestefriDaysFor(name);
          lines.push(arrow(`Tjenestefri brukt i ${year}`, `${stats.tjenestefri}/${quota}`, `${stats.tjenestefri + days}/${quota}`));
        } else if (type === "Velferdspermisjon") {
          lines.push(arrow(`Velferdspermisjon brukt i ${year}`, `${stats.velferd}/${VELFERDSPERM_MAX_DAYS}`, `${stats.velferd + days}/${VELFERDSPERM_MAX_DAYS}`));
          if (stats.velferd + days > VELFERDSPERM_MAX_DAYS) {
            lines.push(`<span class="leave-effect-warn">Over grensen på 2 uker (${VELFERDSPERM_MAX_DAYS} dager) per år. Styret må innvilge det som er utover.</span>`);
          }
        } else {
          lines.push(`${type}: <strong>${dayText(days)}</strong>`);
        }
        lines.push(currentEmployee?.is_admin ? "Godkjennes med en gang (du er styrer)." : "Må godkjennes. Du får beskjed.");
        break;
      }
    }

    return lines;
  }

  function updateEffect() {
    const list = form.querySelector(".leave-effect-list");
    const errors = validationErrors();
    const box = form.querySelector(".leave-effect");
    if (box) box.classList.toggle("has-errors", errors.length > 0);
    if (list) {
      list.innerHTML = errors.length
        ? errors.map(error => `<li class="leave-effect-error">${escapeHtml(error)}</li>`).join("")
        : effectLines().map(line => `<li>${line}</li>`).join("");
    }
    const heading = box?.querySelector("strong");
    if (heading) heading.textContent = errors.length ? "Rett dette før du lagrer:" : "Når du trykker Lagre:";
  }

  function updateMultiVisibility() {
    const fields = LEAVE_KIND_FIELDS[kind] || [];
    const multi = fields.includes("multi") && field("multi").checked;
    form.querySelector('[data-f="end"]').hidden = !multi;
    if (!multi) field("end").value = "";
  }

  function setKind(newKind) {
    kind = newKind;
    form.style.setProperty("--kc", LEAVE_KIND_COLORS[kind] || "var(--green)");
    const fields = LEAVE_KIND_FIELDS[kind] || [];

    form.querySelectorAll("[data-f]").forEach(el => {
      el.hidden = !fields.includes(el.dataset.f);
    });
    // "Kun avspasering" velges bare når en ny føring lages, ikke ved endring.
    if (editing) {
      form.querySelector('[data-f="ordinaryPay"]').hidden = true;
      form.querySelector('[data-f="avsOnly"]').hidden = true;
    } else {
      field("ordinaryPay").checked = false;
      field("avsOnly").checked = false;
    }

    const name = getEmployeeName();
    const forWhom = currentEmployee?.is_admin && name && name !== currentEmployee.name ? ` for ${name}` : "";
    form.querySelector(".leave-form-title").textContent = editing
      ? `Endre: ${friendlyLeaveLabel(editing)}${editing.name !== currentEmployee?.name ? ` (${editing.name})` : ""}`
      : `${kind === "opptjent" ? "Avspasering opptjent" : LEAVE_KINDS[kind].title}${forWhom}`;

    form.querySelector('[data-label="date"]').textContent =
      kind === "personalmote" ? "Dato for møtet" : fields.includes("multi") ? "Første dag (eller eneste dag)" : "Dato";
    form.querySelector('[data-label="hours"]').textContent =
      kind === "avspasering" ? "Timer (bare hvis ikke hele dager)" : "Timer";
    form.querySelector("[data-hours-help]").textContent =
      kind === "avspasering" ? `Hele dager: la stå tom (${formatHoursNo(FULL_DAY_HOURS)} t per dag).` : "F.eks. 2,5 eller 1:15 (= 1 t 15 min)";
    form.querySelector('[data-label="note"]').textContent =
      kind === "ekstra" ? "Hva jobbet du med?" : "Notat (valgfritt)";

    form.querySelector(".leave-form-help").textContent = helpText();
    tiles.querySelectorAll(".leave-tile").forEach(tile => tile.classList.toggle("active", tile.dataset.kind === kind));
    updateMultiVisibility();
    updateEffect();
  }

  function resetFields() {
    form.reset();
    field("start").value = defaultDate ? defaultDate() : toDateKey(new Date());
    field("hours").value = "";
    field("note").value = "";
  }

  function open(newKind) {
    editing = null;
    tiles.hidden = false;
    resetFields();
    if (newKind === "personalmote") field("hours").value = formatHoursNo(PERSONALMOTE_HOURS);
    form.hidden = false;
    setKind(newKind);
    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function close() {
    editing = null;
    kind = null;
    form.hidden = true;
    tiles.hidden = false;
    tiles.querySelectorAll(".leave-tile").forEach(tile => tile.classList.remove("active"));
  }

  function edit(record) {
    editing = record;
    resetFields();
    tiles.hidden = true;
    form.hidden = false;

    const recordKind = leaveKindForRecord(record);
    field("start").value = record.start_date || "";
    const multi = record.end_date && record.end_date !== record.start_date;
    field("multi").checked = !!multi;
    field("end").value = multi ? record.end_date : "";
    field("hours").value = record.hours != null ? formatHoursNo(record.hours) : "";
    field("note").value = record.note && record.note !== PERSONALMOTE_NOTE ? record.note : "";
    if (recordKind === "syk") {
      form.querySelectorAll('input[name="sickType"]').forEach(radio => { radio.checked = radio.value === record.type; });
    }
    if (recordKind === "annet") field("otherType").value = record.type;

    setKind(recordKind);
    container.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  tiles.querySelectorAll(".leave-tile").forEach(tile => {
    tile.addEventListener("click", () => {
      if (!getEmployeeName()) {
        alert("Velg en ansatt først.");
        return;
      }
      open(tile.dataset.kind);
    });
  });

  field("multi").addEventListener("change", () => { updateMultiVisibility(); updateEffect(); });
  field("avsOnly").addEventListener("change", () => { if (field("avsOnly").checked) field("ordinaryPay").checked = false; });
  field("ordinaryPay").addEventListener("change", () => { if (field("ordinaryPay").checked) field("avsOnly").checked = false; });
  form.addEventListener("input", updateEffect);
  form.addEventListener("change", updateEffect);
  form.querySelector("[data-cancel]").addEventListener("click", () => {
    close();
    if (onCancel) onCancel();
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const name = currentName();
    if (!name || !kind) return;

    const fields = LEAVE_KIND_FIELDS[kind];
    const start = field("start").value;
    const end = (fields.includes("multi") && field("multi").checked && field("end").value) || start;
    const hours = parseHoursInput(field("hours").value);
    const note = field("note").value.trim();

    const errors = validationErrors();
    if (errors.length) {
      updateEffect();
      form.querySelector(".leave-effect")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return showStatus(errors[0], false);
    }

    const ordinaryPay = !editing && fields.includes("ordinaryPay") && !!field("ordinaryPay")?.checked;
    const avsOnly = !editing && fields.includes("avsOnly") && !!field("avsOnly")?.checked;
    const ordinaryPayType = ordinaryPay || editing?.type === "Ekstra timer";
    let type;
    let status;
    switch (kind) {
      case "personalmote":
      case "ekstra": type = avsOnly ? "Avspasering opptjent" : ordinaryPayType ? "Ekstra timer" : "Overtid"; status = "Registrert"; break;
      case "avspasering": type = editing?.type === "Avspasering brukt" ? "Avspasering brukt" : "Ønsker å avspasere"; status = "Ønsket"; break;
      case "ferie": type = "Ferie"; status = "Ønsket"; break;
      case "syk": type = form.querySelector('input[name="sickType"]:checked')?.value || "Egenmelding"; status = "Registrert"; break;
      case "sykt_barn": type = "Omsorgsdager"; status = "Registrert"; break;
      case "annet": type = field("otherType").value; status = "Ønsket"; break;
      case "opptjent": type = "Avspasering opptjent"; status = "Registrert"; break;
    }

    // Admin (styrer) trenger ingen godkjenning - verken for seg selv eller andre:
    // søknader er godkjent med en gang.
    if (status === "Ønsket" && currentEmployee?.is_admin) status = "Godkjent";
    if (type === "Avspasering brukt") status = "Registrert";

    const record = {
      name,
      type,
      start_date: start,
      end_date: end,
      hours: kind === "personalmote" || kind === "ekstra" || kind === "opptjent" || kind === "avspasering" ? hours : null,
      note: avsOnly
        ? `${AVS_ONLY_NOTE}${kind === "personalmote" ? ": Personalmøte" : note ? `: ${note}` : ""}`
        : kind === "personalmote" ? PERSONALMOTE_NOTE : note
    };

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    let ok;
    if (editing) {
      // Status beholdes ved endring (en godkjent søknad blir ikke "ønsket" igjen).
      const pair = findLinkedAbsence(editing);
      ok = await updateAbsenceRecordInSupabase(editing.id, record);
      if (ok && pair) {
        await updateAbsenceRecordInSupabase(pair.id, {
          hours: record.hours,
          start_date: record.start_date,
          end_date: record.end_date,
          ...(record.type === "Overtid" ? { note: `Fra overtid: ${record.note}` } : {})
        });
      }
    } else {
      // Syk / sykt barn kan allerede være registrert fra vaktplanen (SYK/SB
      // i en celle lager en føring automatisk). Da skal det ikke føres to
      // ganger: er alle dagene dekket fra før, lagres ingenting. Overlapper
      // det delvis, slås det sammen til én føring.
      let mergedFrom = [];
      let egenToTrim = [];
      if (sickAbsenceTypes.includes(type)) {
        await loadAbsencesFromSupabase();
        const group = type === "Omsorgsdager" ? ["Omsorgsdager"] : ["Egenmelding", "Sykemelding"];
        let overlapping = absencesCache.filter(r =>
          r.name === name && group.includes(r.type) && r.status !== "Avslått" &&
          r.start_date <= record.end_date && (r.end_date || r.start_date) >= record.start_date
        );

        // Sykemelding oppå en egenmelding (f.eks. egenmelding mandag, så
        // sykemeldt tirsdag-fredag): de skal være to ulike føringer. Egenmeldingen
        // beholdes for dagene før sykemeldingen, og klippes bort for dagene
        // sykemeldingen dekker.
        if (type === "Sykemelding") {
          egenToTrim = overlapping.filter(r => r.type === "Egenmelding");
          overlapping = overlapping.filter(r => r.type !== "Egenmelding");
        }

        const covering = overlapping.find(r =>
          r.start_date <= record.start_date && (r.end_date || r.start_date) >= record.end_date
        );

        if (covering) {
          submitButton.disabled = false;
          close();
          showStatus(`Allerede registrert: ${friendlyLeaveLabel(covering)} ${formatDateRange(covering.start_date, covering.end_date)}. Ingenting nytt ble lagt til.`, true);
          renderAbsences();
          return;
        }

        // Dager som henger rett sammen (f.eks. torsdag fra vaktplanen + fredag
        // her) blir også én føring - viktig for "antall ganger" egenmelding.
        overlapping.push(...absencesCache.filter(r =>
          r.name === name && r.type === type && r.status !== "Avslått" && !overlapping.includes(r) &&
          ((r.end_date || r.start_date) === neighbourWorkday(record.start_date, -1) ||
            r.start_date === neighbourWorkday(record.end_date, 1))
        ));

        if (overlapping.length) {
          record.start_date = overlapping.reduce((min, r) => (r.start_date < min ? r.start_date : min), record.start_date);
          record.end_date = overlapping.reduce((max, r) => ((r.end_date || r.start_date) > max ? (r.end_date || r.start_date) : max), record.end_date);
          mergedFrom = overlapping;
        }
      }

      const saved = await saveAbsenceToSupabase({ ...record, status });
      ok = !!saved;

      // Slett de gamle først ETTER at den sammenslåtte er lagret, så ingenting
      // forsvinner hvis lagringen feiler.
      if (saved && mergedFrom.length) {
        for (const old of mergedFrom) await deleteAbsenceFromSupabase(old.id);
      }

      if (saved && egenToTrim.length) {
        for (const egen of egenToTrim) {
          const egenEnd = egen.end_date || egen.start_date;
          const startsBefore = egen.start_date < record.start_date;
          const endsAfter = egenEnd > record.end_date;
          const beforeEnd = neighbourWorkday(record.start_date, -1);
          const afterStart = neighbourWorkday(record.end_date, 1);

          if (startsBefore && beforeEnd >= egen.start_date) {
            await updateAbsenceRecordInSupabase(egen.id, { end_date: beforeEnd });
            if (endsAfter && afterStart <= egenEnd) {
              await saveAbsenceToSupabase({
                name, type: "Egenmelding", start_date: afterStart, end_date: egenEnd,
                status: egen.status, note: egen.note || ""
              });
            }
          } else if (endsAfter && afterStart <= egenEnd) {
            await updateAbsenceRecordInSupabase(egen.id, { start_date: afterStart });
          } else {
            await deleteAbsenceFromSupabase(egen.id);
          }
        }
      }

      if (saved && type === "Overtid") {
        const paired = await saveAbsenceToSupabase({
          name,
          type: "Avspasering opptjent",
          start_date: start,
          end_date: end,
          hours,
          status: "Registrert",
          note: `Fra overtid: ${record.note}`,
          linked_id: saved.id
        });
        if (paired) await updateAbsenceRecordInSupabase(saved.id, { linked_id: paired.id });
        else ok = false;
      }

      if (saved && !silent) {
        notifyAdminsOfLateRegistration(
          { ...record, status },
          type === "Overtid" ? (kind === "personalmote" ? "Personalmøte" : "Jobbet ekstra") : friendlyLeaveLabel({ ...record, status })
        );
      }

      if (saved && type === "Ønsker å avspasere" && status === "Ønsket") {
        notifyDepartmentLeadersOfAbsenceRequest(record);
      }

      // Syk/sykt barn (og alt admin godkjenner direkte) skrives inn på vaktplanen.
      if (saved && (status === "Godkjent" || sickAbsenceTypes.includes(type)) && shiftTypesFromAbsence[type]) {
        await applyApprovedAbsenceToShifts({ ...record, status });
      }
    }

    submitButton.disabled = false;

    if (!ok) {
      showStatus("Noe gikk galt. Prøv igjen, eller si ifra til styrer.", false);
      return;
    }

    const label = editing ? "Endret" : "Lagret";
    const days = countWeekdays(record.start_date, record.end_date);
    let detail;
    if (type === "Overtid") detail = `+ ${formatHoursNo(hours)} t avspasering og 50 % overtid for ${formatHoursNo(hours)} t.`;
    else if (avsOnly) detail = `+ ${formatHoursNo(hours)} t avspasering (ingen overtidsbetaling).`;
    else if (status === "Ønsket") detail = `${formatDateRange(start, end)}. Venter på godkjenning.`;
    else detail = `${formatDateRange(record.start_date, record.end_date)} (${days} ${days === 1 ? "dag" : "dager"}).`;

    const prefix = type === "Overtid" ? (kind === "personalmote" ? "Personalmøte: " : "Jobbet ekstra: ") : "";
    close();
    showStatus(`${label}! ${prefix}${detail}`, true);

    await loadAbsencesFromSupabase();
    renderAbsences();
    if (onSaved) onSaved(record);
  });

  return {
    edit,
    refreshHelp() {
      if (kind && !form.hidden) updateEffect();
    }
  };
}

async function initializeAbsences() {
  const onLeavePage = !!document.getElementById("leaveRegister");
  const onAdminPage = !!document.getElementById("adminLeaveRegister");
  const hasLeaveUi = onLeavePage || onAdminPage ||
    document.getElementById("departmentAbsenceOverviewCard") ||
    document.getElementById("overtimeSummary");
  if (!hasLeaveUi) return;

  await loadEmployeesFromSupabase();
  await loadEmployeeSettingsFromSupabase();

  if (onLeavePage) {
    activeLeaveRegister = mountLeaveRegister(document.getElementById("leaveRegister"), {
      getEmployeeName: () => (typeof currentEmployee !== "undefined" && currentEmployee ? currentEmployee.name : "")
    });
  }

  if (onAdminPage) {
    populateEmployeeSelect("adminLeaveEmployee", { blankText: "Velg ansatt" });
    activeLeaveRegister = mountLeaveRegister(document.getElementById("adminLeaveRegister"), {
      getEmployeeName: () => adminLeaveEmployee?.value || ""
    });
  }

  await loadAbsencesFromSupabase();

  // Styrer trenger ikke godkjenning: søknader hun la inn FØR dette ble
  // automatisk (eller som ble stående som "venter") godkjennes nå. RLS
  // tillater ikke at man setter status på egne føringer, så de legges inn
  // på nytt som godkjent og den gamle slettes.
  if (await autoApproveOwnPendingAbsences()) await loadAbsencesFromSupabase();

  await loadVikarSickDaysFromSupabase();

  renderAbsences();

  if (onAdminPage && typeof currentEmployee !== "undefined" && currentEmployee?.is_admin) {
    bindLeaveScheduleSync();
    try {
      if (!sessionStorage.getItem("kbfb_leave_synced")) {
        sessionStorage.setItem("kbfb_leave_synced", "1");
        await syncApprovedLeaveToSchedule();
      }
    } catch (error) {
      console.warn("Automatisk fylling av vaktplan feilet:", error);
    }
  }
}

async function autoApproveOwnPendingAbsences() {
  if (typeof currentEmployee === "undefined" || !currentEmployee?.is_admin) return false;

  const pending = absencesCache.filter(record =>
    record.name === currentEmployee.name && (record.status === "Ønsket" || record.status === "Avventer")
  );
  if (!pending.length) return false;

  let changed = false;

  for (const old of pending) {
    const copy = {
      name: old.name,
      type: old.type,
      start_date: old.start_date,
      end_date: old.end_date,
      hours: old.hours,
      note: old.note,
      status: "Godkjent"
    };

    const saved = await saveAbsenceToSupabase(copy);
    if (!saved) continue;

    await deleteAbsenceFromSupabase(old.id);
    changed = true;

    if (shiftTypesFromAbsence[copy.type]) {
      await applyApprovedAbsenceToShifts({ ...copy, id: saved.id });
    }
  }

  return changed;
}

initializeAbsences();

/* ---------- ADMIN - ANSATTSTYRING ---------- */

// Canonical role labels - the exact strings the rest of the app looks
// for (employeeIsPedagogiskLederTier/employeeIsAssistentTier via
// substring, isSubstitute/isGuest via exact match, the Årshjul variant
// names, kbfb_can_edit_arsplan() on the SQL side). A dropdown instead of
// free text means a typo here can't silently break someone's own access.
const ROLE_OPTIONS = ["Leder", "Avdelingsleder", "Pedagogisk leder", "Assistent", "Vikar", "Gjest"];

// currentValue may be empty (never set) or something outside
// ROLE_OPTIONS (old data, or a typo from before this was a dropdown) -
// both are kept as their own option instead of silently swapped out,
// so nothing changes until someone deliberately picks a real role.
function roleSelectOptionsHtml(currentValue) {
  const value = currentValue || "";
  const known = ROLE_OPTIONS.includes(value);
  const options = value && !known ? [value, ...ROLE_OPTIONS] : ["", ...ROLE_OPTIONS];

  return options.map(role => {
    const label = role === "" ? "Ikke satt" : (role === value && !known ? `${role} (ukjent - velg riktig)` : role);
    return `<option value="${escapeHtml(role)}" ${role === value ? "selected" : ""}>${escapeHtml(label)}</option>`;
  }).join("");
}

// Det er bare to avdelinger - velges fra liste i stedet for å skrives.
// En avdeling som allerede står der men ikke er i lista beholdes som valg,
// så ingenting overskrives uten at du velger det selv.
const DEPARTMENT_OPTIONS = ["Sommerfuglen", "Regnbuen"];

function departmentSelectOptionsHtml(currentValue) {
  const value = currentValue || "";
  const known = DEPARTMENT_OPTIONS.includes(value);
  const options = value && !known ? ["", ...DEPARTMENT_OPTIONS, value] : ["", ...DEPARTMENT_OPTIONS];

  return options.map(department => {
    const label = department === "" ? "Ingen avdeling" : department;
    return `<option value="${escapeHtml(department)}" ${department === value ? "selected" : ""}>${escapeHtml(label)}</option>`;
  }).join("");
}

// Turns a raw Postgres/Supabase error into something an admin who isn't
// technical can actually act on, instead of a bare "kunne ikke lagre".
function describeSupabaseError(error) {
  if (!error) return "Ukjent feil.";
  if (error.code === "23505") return "Denne finnes allerede fra før.";
  if (error.code === "23502") return "Et påkrevd felt mangler verdi.";
  if (error.code === "42501" || error.message?.includes("row-level security")) {
    return "Du har ikke tilgang til å gjøre denne endringen. Sjekk at du er logget inn som admin.";
  }
  return error.message || "Ukjent feil.";
}

// supabase-js throws a generic "Edge Function returned a non-2xx status
// code" for ANY failed functions.invoke() call, regardless of what the
// function itself actually responded with - the real {error: "..."}
// JSON body is only reachable via error.context (the raw Response),
// which has to be read separately since invoke() already consumed it.
// Without this, every Edge Function failure in the admin UI looked
// identical no matter the real cause.
async function describeFunctionError(error, data) {
  if (data?.error) return data.error;

  if (error?.context && typeof error.context.json === "function") {
    try {
      const body = await error.context.json();
      if (body?.error) return body.error;
    } catch (_) {
      // Response body already read or not JSON - fall through.
    }
  }

  return error?.message || "Ukjent feil.";
}

const newEmployeeForm = document.getElementById("newEmployeeForm");
const newEmployeeName = document.getElementById("newEmployeeName");
const newEmployeeRole = document.getElementById("newEmployeeRole");
const newEmployeeDepartment = document.getElementById("newEmployeeDepartment");
const adminEmployeeList = document.getElementById("adminEmployeeList");
const adminEmployeeSearch = document.getElementById("adminEmployeeSearch");
const adminEmployeeFilter = document.getElementById("adminEmployeeFilter");
const adminEmployeeCount = document.getElementById("adminEmployeeCount");

const newEmployeeLoginForm = document.getElementById("newEmployeeLoginForm");
const loginEmployeeName = document.getElementById("loginEmployeeName");
const loginEmployeeRole = document.getElementById("loginEmployeeRole");
const loginEmployeeDepartment = document.getElementById("loginEmployeeDepartment");
const loginEmployeeEmail = document.getElementById("loginEmployeeEmail");
const loginEmployeePassword = document.getElementById("loginEmployeePassword");
const loginEmployeeStatus = document.getElementById("loginEmployeeStatus");

if (newEmployeeLoginForm) {
  newEmployeeLoginForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (loginEmployeeStatus) {
      loginEmployeeStatus.textContent = "Oppretter...";
    }

    const { data, error } = await supabaseClient.functions.invoke("create-employee-login", {
      body: {
        name: loginEmployeeName.value.trim(),
        role: loginEmployeeRole.value.trim(),
        department: loginEmployeeDepartment.value.trim(),
        email: loginEmployeeEmail.value.trim(),
        password: loginEmployeePassword.value
      }
    });

    if (error || data?.error) {
      const message = await describeFunctionError(error, data);
      console.error("Kunne ikke opprette ansatt med innlogging:", message);
      if (loginEmployeeStatus) {
        loginEmployeeStatus.textContent = `Feilet: ${message}. Prøv skjemaet lenger ned på siden i mellomtiden, eller spør Claude/utvikleren om hjelp.`;
      }
      return;
    }

    if (loginEmployeeStatus) {
      loginEmployeeStatus.textContent = `${loginEmployeeName.value.trim()} er lagt til med innlogging.`;
    }

    newEmployeeLoginForm.reset();
    await loadAllEmployeesForAdmin();
    renderAdminEmployeeTable();
  });
}

let adminEmployeesCache = [];

async function loadAllEmployeesForAdmin() {
  const { data, error } = await supabaseClient
    .from("kbfb_employees")
    .select("*")
    .order("name");

  if (error) {
    console.error("Kunne ikke hente ansatte (admin):", error);
    return [];
  }

  adminEmployeesCache = data || [];

  // Lista har allerede avatar_url (select *) - fyll bildecachen direkte, så
  // ansattkortene viser bilder med en gang i stedet for bare forbokstaver.
  adminEmployeesCache.forEach(employee => {
    if (employee.avatar_url) employeeAvatarCache[employee.name] = employee.avatar_url;
  });

  await loadSalariesForAdmin();

  return adminEmployeesCache;
}

// Lønn per ansatt (kbfb_salaries, bare admin kan lese). Feiler stille hvis
// add-lonn-ansatte.sql ikke er kjørt ennå - da vises bare en beskjed i kortet.
let salariesCache = [];
let salariesTableMissing = false;

async function loadSalariesForAdmin() {
  const { data, error } = await supabaseClient.from("kbfb_salaries").select("*");
  salariesTableMissing = !!error;
  if (error) console.warn("Kunne ikke hente lønn (er add-lonn-ansatte.sql kjørt?):", error);
  salariesCache = data || [];
}

function salaryFor(employeeId) {
  return salariesCache.find(s => String(s.employee_id) === String(employeeId)) || {};
}

function formatKr(value) {
  return Math.round(Number(value) || 0).toLocaleString("nb-NO");
}

async function saveSalaryField(employeeId, field, value) {
  const { error } = await supabaseClient
    .from("kbfb_salaries")
    .upsert({ employee_id: employeeId, [field]: value, updated_at: new Date().toISOString() }, { onConflict: "employee_id" });

  if (error) {
    console.error(`Kunne ikke lagre lønn (${field}):`, error);
    return false;
  }
  return true;
}

/* ----- Ny tariff (PBL-regulativ fra 01.05.2026) -----
   Grunnlønn pr. år i 100 % stilling. Appen kjenner ikke trinnet til hver
   ansatt, men lønnen matcher et trinn i gammel tariff (1.5.2025), og da er
   ny lønn gitt. Du ser en forhåndsvisning og velger hvem som skal oppdateres. */

const TARIFF_EFFECTIVE_FROM = "2026-05-01";
const TARIFF_ROWS = [
  {"group": "Assistent", "step": 1, "years": "0", "old": 403800, "now": 420500},
  {"group": "Assistent", "step": 2, "years": "4", "old": 410600, "now": 427800},
  {"group": "Assistent", "step": 3, "years": "8", "old": 422700, "now": 440900},
  {"group": "Assistent", "step": 4, "years": "10", "old": 463900, "now": 483000},
  {"group": "Assistent", "step": 5, "years": "16", "old": 499300, "now": 519300},
  {"group": "Fagarbeider", "step": 1, "years": "0", "old": 459900, "now": 478400},
  {"group": "Fagarbeider", "step": 2, "years": "4", "old": 470000, "now": 489000},
  {"group": "Fagarbeider", "step": 3, "years": "8", "old": 481600, "now": 501600},
  {"group": "Fagarbeider", "step": 4, "years": "10", "old": 522700, "now": 543700},
  {"group": "Fagarbeider", "step": 5, "years": "16", "old": 537900, "now": 559900},
  {"group": "Barnehagelærer", "step": 1, "years": "0", "old": 536400, "now": 558400},
  {"group": "Barnehagelærer", "step": 2, "years": "4", "old": 540600, "now": 562800},
  {"group": "Barnehagelærer", "step": 3, "years": "8", "old": 554600, "now": 577400},
  {"group": "Barnehagelærer", "step": 4, "years": "10", "old": 609600, "now": 634600},
  {"group": "Barnehagelærer", "step": 5, "years": "16", "old": 626100, "now": 651800},
  {"group": "Ped.leder", "step": 1, "years": "0", "old": 569900, "now": 593400},
  {"group": "Ped.leder", "step": 2, "years": "4", "old": 574100, "now": 597800},
  {"group": "Ped.leder", "step": 3, "years": "8", "old": 588100, "now": 612400},
  {"group": "Ped.leder", "step": 4, "years": "10", "old": 643600, "now": 670100},
  {"group": "Ped.leder", "step": 5, "years": "16", "old": 660100, "now": 687300},
  {"group": "Spes.ped", "step": 1, "years": "0", "old": 570200, "now": 594200},
  {"group": "Spes.ped", "step": 2, "years": "4", "old": 578300, "now": 602600},
  {"group": "Spes.ped", "step": 3, "years": "8", "old": 588400, "now": 613300},
  {"group": "Spes.ped", "step": 4, "years": "10", "old": 644100, "now": 671300},
  {"group": "Spes.ped", "step": 5, "years": "16", "old": 661800, "now": 689700},
  {"group": "Styrer", "step": 1, "years": "0–9,9", "old": 714200, "now": 745100},
  {"group": "Styrer", "step": 2, "years": "10-13,9", "old": 738200, "now": 770000},
  {"group": "Styrer", "step": 3, "years": "14-16,9", "old": 750900, "now": 783300},
  {"group": "Styrer", "step": 4, "years": "17-20,9", "old": 763300, "now": 796200},
  {"group": "Styrer", "step": 5, "years": "21-26,9", "old": 774400, "now": 807700},
  {"group": "Styrer", "step": 6, "years": "27-", "old": 818500, "now": 853600}
];

function tariffLabel(row) {
  return `${row.group} trinn ${row.step} (${row.years} år)`;
}

async function openTariffUpdate() {
  await loadSalariesForAdmin();

  const overlay = document.createElement("div");
  overlay.className = "meeting-overlay tariff-overlay";
  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";

  const close = () => {
    overlay.remove();
    document.body.style.overflow = "";
  };

  const people = adminEmployeesCache
    .filter(employee => employee.active !== false)
    .map(employee => ({ employee, salary: salaryFor(employee.id) }));

  const rows = people
    .filter(({ salary }) => Number(salary.base_salary) > 0)
    .map(({ employee, salary }) => {
      const base = Number(salary.base_salary);
      const oldMatch = TARIFF_ROWS.findIndex(row => row.old === base);
      const newMatch = TARIFF_ROWS.findIndex(row => row.now === base);
      return {
        employee,
        base,
        pick: oldMatch >= 0 ? oldMatch : newMatch,
        status: oldMatch >= 0 ? "old" : newMatch >= 0 ? "new" : "none",
        newValue: oldMatch >= 0 ? TARIFF_ROWS[oldMatch].now : null,
        apply: oldMatch >= 0
      };
    })
    .sort((a, b) => a.employee.name.localeCompare(b.employee.name));

  const withoutSalary = people.filter(({ salary }) => !(Number(salary.base_salary) > 0)).map(({ employee }) => employee.name);

  const render = () => {
    const canApply = row => row.newValue > 0 && row.newValue !== row.base;
    const picked = rows.filter(row => row.apply && canApply(row));

    overlay.innerHTML = `
      <div class="meeting-header">
        <div>
          <p class="eyebrow">Lønn</p>
          <h1>Ny tariff fra 01.05.2026</h1>
          <p class="muted">PBL-regulativet. Grunnlønn pr. år i 100 % stilling. Gammel lønn byttes til ny lønn, og «gjelder fra» settes til 01.05.2026. Tillegg, stillingsprosent og studietillegg (kr 14 000 / 28 000) endres ikke.</p>
        </div>
        <div class="payroll-run-actions">
          <button type="button" class="primary-btn" id="tariffApply" ${picked.length ? "" : "disabled"}>Oppdater ${picked.length} ${picked.length === 1 ? "ansatt" : "ansatte"}</button>
          <button type="button" class="secondary-btn" id="tariffClose">Lukk</button>
        </div>
      </div>

      <table class="shift-table tariff-table">
        <thead>
          <tr><th></th><th>Ansatt</th><th>Nå</th><th>Trinn i tariffen</th><th>Ny lønn</th><th>Økning</th></tr>
        </thead>
        <tbody>
          ${rows.map((row, index) => {
            const nearest = row.status === "none"
              ? TARIFF_ROWS.reduce((best, t) => {
                  const diff = Math.min(Math.abs(t.old - row.base), Math.abs(t.now - row.base));
                  return !best || diff < best.diff ? { t, diff } : best;
                }, null)
              : null;
            return `
              <tr class="${row.status === "new" ? "tariff-row-done" : row.status === "none" ? "tariff-row-warn" : ""}">
                <td><input type="checkbox" data-tariff-apply="${index}" ${row.apply && canApply(row) ? "checked" : ""} ${canApply(row) ? "" : "disabled"} /></td>
                <td><strong>${escapeHtml(row.employee.name)}</strong></td>
                <td>${formatKr(row.base)}</td>
                <td>
                  <select data-tariff-pick="${index}">
                    <option value="-1">${row.status === "none" ? "Ingen treff - velg trinn" : "-"}</option>
                    ${TARIFF_ROWS.map((t, i) => `<option value="${i}" ${i === row.pick ? "selected" : ""}>${escapeHtml(tariffLabel(t))}</option>`).join("")}
                  </select>
                  ${row.status === "new" ? `<span class="muted">Allerede ny tariff</span>` : ""}
                  ${nearest ? `<span class="muted">Nærmest: ${escapeHtml(tariffLabel(nearest.t))}</span>` : ""}
                </td>
                <td><input type="number" min="0" step="100" class="tariff-new-input" data-tariff-new="${index}" value="${row.newValue || ""}" placeholder="Skriv ny lønn" /></td>
                <td>${canApply(row) ? `+ ${formatKr(row.newValue - row.base)}` : ""}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
      ${rows.some(row => row.status === "none") ? `<p class="muted">Gul rad: lønnen stemmer ikke med noe trinn i gammel tariff (egendefinert eller allerede endret). Velg trinn selv, eller la den stå.</p>` : ""}
      ${withoutSalary.length ? `<p class="muted">Uten registrert grunnlønn (hoppes over): ${withoutSalary.map(escapeHtml).join(", ")}</p>` : ""}
      <p id="tariffStatus" class="muted"></p>
    `;

    overlay.querySelector("#tariffClose").addEventListener("click", close);

    overlay.querySelectorAll("[data-tariff-apply]").forEach(box => {
      box.addEventListener("change", () => {
        rows[Number(box.dataset.tariffApply)].apply = box.checked;
        render();
      });
    });

    overlay.querySelectorAll("[data-tariff-pick]").forEach(select => {
      select.addEventListener("change", () => {
        const row = rows[Number(select.dataset.tariffPick)];
        row.pick = Number(select.value);
        row.status = row.pick >= 0 && TARIFF_ROWS[row.pick].now === row.base ? "new" : row.pick >= 0 ? "old" : "none";
        if (row.pick >= 0) row.newValue = TARIFF_ROWS[row.pick].now;
        row.apply = row.newValue > 0 && row.newValue !== row.base;
        render();
      });
    });

    // Eller skriv inn ny lønn selv (f.eks. når lønnen ikke matcher et trinn).
    overlay.querySelectorAll("[data-tariff-new]").forEach(input => {
      input.addEventListener("change", () => {
        const row = rows[Number(input.dataset.tariffNew)];
        row.newValue = Number(input.value) || null;
        row.apply = row.newValue > 0 && row.newValue !== row.base;
        render();
      });
    });

    overlay.querySelector("#tariffApply").addEventListener("click", async () => {
      if (!picked.length) return;
      if (!confirm(`Oppdatere grunnlønn for ${picked.length} ansatte til ny tariff fra 01.05.2026? Dette kan ikke angres automatisk.`)) return;

      const statusEl = overlay.querySelector("#tariffStatus");
      let failed = 0;

      for (const row of picked) {
        const { error } = await supabaseClient.from("kbfb_salaries").upsert({
          employee_id: row.employee.id,
          base_salary: row.newValue,
          effective_from: TARIFF_EFFECTIVE_FROM,
          updated_at: new Date().toISOString()
        }, { onConflict: "employee_id" });

        if (error) {
          console.error("Kunne ikke oppdatere lønn:", row.employee.name, error);
          failed += 1;
        }
      }

      await loadSalariesForAdmin();
      if (typeof renderAdminEmployeeTable === "function") renderAdminEmployeeTable();

      if (failed) {
        statusEl.textContent = `${failed} kunne ikke oppdateres. Se konsollen.`;
        return;
      }

      alert(`Ferdig: ${picked.length} ansatte er oppdatert til ny tariff.`);
      close();
    });
  };

  render();
}

const tariffUpdateBtn = document.getElementById("tariffUpdateBtn");
if (tariffUpdateBtn) tariffUpdateBtn.addEventListener("click", openTariffUpdate);

async function updateEmployeeField(id, fields) {
  const { error } = await supabaseClient
    .from("kbfb_employees")
    .update(fields)
    .eq("id", id);

  if (error) {
    console.error("Kunne ikke oppdatere ansatt:", error);
    alert("Kunne ikke lagre endringen: " + describeSupabaseError(error));
    return false;
  }

  return true;
}

// Alle ansatte (Admin): ett kort per person i stedet for en bred tabell
// med 13 kolonner. Lukket kort = navn, rolle og merkelapper; åpnet kort =
// feltene gruppert (Om personen / Tilganger / Ferie og fravær / Innlogging).
// Hvilke kort som er åpne huskes når lista tegnes på nytt.
const openEmployeeCards = new Set();

function employeeCardSummaryHtml(employee) {
  const meta = [employee.role, employee.department].filter(Boolean).map(escapeHtml).join(" · ");
  const tags = [
    employee.is_admin ? `<span class="emp-tag">Admin</span>` : "",
    employee.active ? "" : `<span class="emp-tag emp-tag-muted">Ikke aktiv</span>`,
    employee.user_id ? "" : `<span class="emp-tag emp-tag-warn">Ingen innlogging</span>`
  ].join("");

  return `
    ${avatarSpanFor(employee.name, "avatar-tiny")}
    <span class="emp-card-title">
      <strong>${escapeHtml((employee.full_name || "").trim() || employee.name)}</strong>
      <span class="muted">${meta || "Rolle ikke satt"}</span>
    </span>
    <span class="emp-tags">${tags}</span>
    <span class="emp-saved" data-saved-for="${employee.id}" aria-live="polite"></span>
  `;
}

function employeeCheckboxHtml(employee, field, label, hint, checked) {
  return `
    <label class="emp-check">
      <input type="checkbox" class="admin-field" data-id="${employee.id}" data-field="${field}" ${checked ? "checked" : ""} />
      <span><strong>${label}</strong><br /><span class="muted">${hint}</span></span>
    </label>
  `;
}

// Lønn på ansattkortet: grunnlønn og tillegg er pr. år i 100 % stilling
// (som i lønnsbrevet), stillingsprosenten regner om til faktisk årslønn.
function employeeSalaryTotalsHtml(salary) {
  const yearly100 = (Number(salary.base_salary) || 0) + (Number(salary.allowance) || 0);
  if (!yearly100) return `<p class="muted emp-salary-total">Ingen lønn registrert.</p>`;

  const pct = Number(salary.position_pct) || 100;
  const actual = yearly100 * pct / 100;
  const parts = [`Årslønn <strong>${formatKr(yearly100)}</strong> i 100 %`];
  if (pct !== 100) parts.push(`<strong>${formatKr(actual)}</strong> i ${String(pct).replace(".", ",")} %`);
  parts.push(`ca. ${formatKr(actual / 12)} pr. måned`);

  return `<p class="emp-salary-total">${parts.join(" · ")}</p>`;
}

function employeeSalarySectionHtml(employee) {
  if (salariesTableMissing) {
    return `
      <section class="emp-group">
        <h4>Lønn</h4>
        <p class="muted">Kjør add-lonn-ansatte.sql i Supabase for å kunne registrere lønn her.</p>
      </section>
    `;
  }

  const salary = salaryFor(employee.id);
  const field = (key, label, type, extra = "") => `
    <label class="emp-field">
      <span class="emp-label">${label}</span>
      <input type="${type}" class="admin-salary" data-id="${employee.id}" data-salary="${key}" value="${escapeHtml(salary[key] ?? "")}" ${extra} />
    </label>
  `;

  return `
    <section class="emp-group">
      <h4>Lønn <span class="muted">(bare synlig for admin)</span></h4>
      <div class="emp-fields">
        ${field("base_salary", "Grunnlønn pr. år <span class=\"muted\">(100 %)</span>", "number", `min="0" step="100"`)}
        ${field("allowance", "Tillegg pr. år", "number", `min="0" step="1"`)}
        ${field("allowance_note", "Om tillegget <span class=\"muted\">(f.eks. midlertidig)</span>", "text")}
        ${field("position_pct", "Stilling %", "number", `min="0" max="100" step="1"`)}
        ${field("effective_from", "Gjelder fra", "date")}
      </div>
      <div data-salary-total-for="${employee.id}">${employeeSalaryTotalsHtml(salary)}</div>
    </section>
  `;
}

function employeeCardHtml(employee) {
  const name = escapeHtml(employee.name);
  const hasLeave = employee.role !== "Vikar" && employee.role !== "Gjest";
  const omsorg = getOmsorgsdagerFor(employee.name);
  const omsorgOptions = OMSORGSDAGER_OPTIONS.some(o => o.value === omsorg)
    ? OMSORGSDAGER_OPTIONS
    : [...OMSORGSDAGER_OPTIONS, { value: omsorg, label: `${omsorg} dager` }];

  // Samme faste farge som personen har på vaktplanen (colorForEmployee).
  // Ikke-aktive ansatte har ingen farge der, og får nøytralt kort.
  const color = colorForEmployee(employeesCache.find(e => e.name === employee.name));
  const colorStyle = color
    ? `style="--emp-color: ${color}; --emp-color-dark: ${darkenEmployeeColor(color, 0.35)};"`
    : "";

  return `
    <details class="emp-card${color ? " emp-card-colored" : ""}" data-emp-id="${employee.id}" ${colorStyle} ${openEmployeeCards.has(String(employee.id)) ? "open" : ""}>
      <summary class="emp-card-head">${employeeCardSummaryHtml(employee)}</summary>

      <div class="emp-card-body">
        <div class="emp-hero">
          ${avatarSpanFor(employee.name, "emp-photo")}
          <div class="emp-hero-text">
            <strong>${escapeHtml((employee.full_name || "").trim() || employee.name)}</strong>
            <span class="muted">${[employee.role, employee.department].filter(Boolean).map(escapeHtml).join(" · ") || "Rolle ikke satt"}</span>
            <label class="secondary-btn admin-avatar-upload-label">
              <span>${employeeAvatarCache[employee.name] ? "Bytt bilde" : "Last opp bilde"}</span>
              <input type="file" accept="image/*" class="admin-avatar-upload-input" data-id="${employee.id}" data-name="${name}" hidden />
            </label>
            <p class="muted admin-avatar-upload-status" data-status-for="${employee.id}"></p>
          </div>
        </div>

        <section class="emp-group">
          <h4>Om personen</h4>
          <div class="emp-fields">
            <div class="emp-field">
              <span class="emp-label">Navn</span>
              <button type="button" class="secondary-btn rename-employee-btn" data-rename-id="${employee.id}" data-rename-name="${name}">Bytt navn</button>
            </div>
            <label class="emp-field">
              <span class="emp-label">Fullt navn <span class="muted">(brukes i lista, kjørebok og lønnsbrev)</span></span>
              <input type="text" class="admin-field" data-id="${employee.id}" data-field="full_name" value="${escapeHtml(employee.full_name)}" placeholder="Fornavn Etternavn" />
            </label>
            <label class="emp-field">
              <span class="emp-label">Rolle</span>
              <select class="admin-field" data-id="${employee.id}" data-field="role">${roleSelectOptionsHtml(employee.role)}</select>
            </label>
            <label class="emp-field">
              <span class="emp-label">Avdeling</span>
              <select class="admin-field" data-id="${employee.id}" data-field="department">${departmentSelectOptionsHtml(employee.department)}</select>
            </label>
            <label class="emp-field">
              <span class="emp-label">Bursdag <span class="muted">(året spiller ingen rolle)</span></span>
              <input type="date" class="admin-field" data-id="${employee.id}" data-field="birthday" value="${employee.birthday || ""}" />
            </label>
            <label class="emp-field">
              <span class="emp-label">Ansatt fra <span class="muted">(brukes til jubileum)</span></span>
              <input type="date" class="admin-field" data-id="${employee.id}" data-field="start_date" value="${employee.start_date || ""}" />
            </label>
          </div>
        </section>

        <section class="emp-group">
          <h4>Tilganger</h4>
          <div class="emp-checks">
            ${employeeCheckboxHtml(employee, "active", "Aktiv", "Kan logge inn og vises i lister", employee.active)}
            ${employeeCheckboxHtml(employee, "is_admin", "Admin", "Full tilgang, også Admin og Nøkkeltall", employee.is_admin)}
            ${employeeCheckboxHtml(employee, "drives_car", "Kjører bil", "Kan føre kjørebok", employee.drives_car !== false)}
            ${employeeCheckboxHtml(employee, "arshjul_enabled", "Eget årshjul", "Mest for pedagoger", employee.arshjul_enabled !== false)}
          </div>
        </section>

        ${hasLeave ? `
        <section class="emp-group">
          <h4>Ferie og fravær <span class="muted">(per kalenderår)</span></h4>
          <div class="emp-fields">
            <label class="emp-field">
              <span class="emp-label">Feriedager</span>
              <input type="number" min="0" step="1" class="admin-setting" data-name="${name}" data-emp-id="${employee.id}" data-setting="vacation_days" value="${getVacationDaysFor(employee.name)}" />
            </label>
            <label class="emp-field">
              <span class="emp-label">Tjenestefri-dager</span>
              <input type="number" min="0" step="1" class="admin-setting" data-name="${name}" data-emp-id="${employee.id}" data-setting="tjenestefri_days" value="${getTjenestefriDaysFor(employee.name)}" />
            </label>
            <label class="emp-field">
              <span class="emp-label">Omsorgsdager</span>
              <select class="admin-setting" data-name="${name}" data-emp-id="${employee.id}" data-setting="omsorgsdager_days">
                ${omsorgOptions.map(o => `<option value="${o.value}" ${o.value === omsorg ? "selected" : ""}>${escapeHtml(o.label)}</option>`).join("")}
              </select>
            </label>
          </div>
        </section>
        ` : ""}

        ${hasLeave ? employeeSalarySectionHtml(employee) : ""}

        <section class="emp-group">
          <h4>Innlogging</h4>
          ${employee.user_id ? `
            <p class="muted">Har innlogging.</p>
            <div class="emp-inline">
              <input type="text" class="reset-password-input" data-id="${employee.id}" placeholder="Nytt passord" />
              <button type="button" class="secondary-btn reset-password-btn" data-id="${employee.id}">Nullstill passord</button>
            </div>
            <p class="muted emp-small" title="Kan ikke endres her - en feilklikk kan koble noen fra sin egen innlogging.">Bruker-ID: ${escapeHtml(employee.user_id)}</p>
          ` : `<p class="muted">Ingen innlogging koblet. Bruk «Legg til ny ansatt eller vikar» under lista for å lage en.</p>`}
        </section>

        <div class="emp-danger">
          <button type="button" class="kitchen-delete delete-employee-btn" data-id="${employee.id}">Slett ${name}</button>
        </div>
      </div>
    </details>
  `;
}

function flashEmployeeSaved(id, ok) {
  const el = document.querySelector(`.emp-saved[data-saved-for="${id}"]`);
  if (!el) return;
  el.textContent = ok ? "Lagret" : "Ikke lagret";
  el.classList.toggle("emp-saved-error", !ok);
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.textContent = ""; }, 2500);
}

function refreshEmployeeCardSummary(id) {
  const employee = adminEmployeesCache.find(e => String(e.id) === String(id));
  const head = document.querySelector(`.emp-card[data-emp-id="${id}"] > .emp-card-head`);
  if (employee && head) head.innerHTML = employeeCardSummaryHtml(employee);
}

// Personallista grupperes: leder alene øverst, så hver avdeling med
// pedagogisk leder først og de andre under, og vikarer i egen bolk til
// slutt. Avdeling styrer hvem som havner hvor; de uten avdeling havner
// i "Andre" så ingen forsvinner.
const EMPLOYEE_DEPARTMENT_ORDER = ["Regnbuen", "Sommerfuglen"];
const EMPLOYEE_DEPARTMENT_SHORT = { Regnbuen: "RB", Sommerfuglen: "SF" };

function adminEmployeeGroupsHtml(employees) {
  const byName = (a, b) => (a.name || "").localeCompare(b.name || "", "no");
  const isLeader = e => e.role === "Leder";
  const isVikar = e => e.role === "Vikar";
  const isDepartmentLead = e => /pedagog/i.test(e.role || "") && e.arshjul_enabled !== false;

  const groups = [];
  const leaders = employees.filter(isLeader).sort(byName);
  if (leaders.length) groups.push({ title: "Leder", lead: null, members: leaders, flat: true });

  const rest = employees.filter(e => !isLeader(e) && !isVikar(e));
  const departments = [...new Set(rest.map(e => e.department).filter(Boolean))].sort((a, b) => {
    const ia = EMPLOYEE_DEPARTMENT_ORDER.indexOf(a);
    const ib = EMPLOYEE_DEPARTMENT_ORDER.indexOf(b);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a.localeCompare(b, "no");
  });

  departments.forEach(department => {
    const people = rest.filter(e => e.department === department).sort(byName);
    const lead = people.find(isDepartmentLead) || null;
    const short = EMPLOYEE_DEPARTMENT_SHORT[department];
    groups.push({
      title: short ? `${short} · ${department}` : department,
      lead,
      members: people.filter(e => e !== lead)
    });
  });

  const others = rest.filter(e => !e.department).sort(byName);
  if (others.length) groups.push({ title: "Andre", lead: null, members: others, flat: true });

  const vikarer = employees.filter(isVikar).sort(byName);
  if (vikarer.length) groups.push({ title: "Vikarer", lead: null, members: vikarer, flat: true });

  return groups.map(group => `
    <section class="emp-group">
      <h3 class="emp-group-title">${escapeHtml(group.title)}</h3>
      ${group.lead ? employeeCardHtml(group.lead) : ""}
      <div class="${group.lead ? "emp-group-members" : ""}">
        ${group.members.map(employeeCardHtml).join("")}
      </div>
    </section>
  `).join("");
}

function renderAdminEmployeeTable() {
  if (!adminEmployeeList) return;

  const query = (adminEmployeeSearch?.value || "").trim().toLowerCase();
  const filter = adminEmployeeFilter?.value || "active";

  const visible = adminEmployeesCache.filter(employee => {
    if (filter === "active" && !employee.active) return false;
    if (filter === "inactive" && employee.active) return false;
    return !query || `${employee.name || ""} ${employee.full_name || ""}`.toLowerCase().includes(query);
  });

  if (adminEmployeeCount) {
    adminEmployeeCount.textContent = `${visible.length} ${visible.length === 1 ? "person" : "personer"}`;
  }

  adminEmployeeList.innerHTML = visible.length
    ? adminEmployeeGroupsHtml(visible)
    : `<p class="muted">Ingen treff.</p>`;

  adminEmployeeList.querySelectorAll(".emp-card").forEach(card => {
    card.addEventListener("toggle", () => {
      if (card.open) openEmployeeCards.add(card.dataset.empId);
      else openEmployeeCards.delete(card.dataset.empId);
    });
  });

  document.querySelectorAll(".reset-password-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.id;
      const input = document.querySelector(`.reset-password-input[data-id="${id}"]`);
      const employee = adminEmployeesCache.find(e => String(e.id) === String(id));
      const newPassword = input?.value.trim();

      if (!newPassword) {
        alert("Skriv inn et nytt passord først.");
        return;
      }

      button.disabled = true;
      button.textContent = "...";

      const { data, error } = await supabaseClient.functions.invoke("create-employee-login", {
        body: { action: "reset_password", user_id: employee.user_id, password: newPassword }
      });

      button.disabled = false;
      button.textContent = "Nullstill";

      if (error || data?.error) {
        alert("Kunne ikke nullstille passord: " + (await describeFunctionError(error, data)));
        return;
      }

      input.value = "";
      alert(`Passord nullstilt for ${employee.name}.`);
    });
  });

  document.querySelectorAll(".admin-field").forEach(field => {
    field.addEventListener("change", async () => {
      const id = field.dataset.id;
      const key = field.dataset.field;
      const value = field.type === "checkbox" ? field.checked : field.value.trim();

      const ok = await updateEmployeeField(id, { [key]: value === "" ? null : value });
      await loadAllEmployeesForAdmin();

      // Avdeling og rolle bestemmer hvilken bolk personen står i - tegn
      // lista på nytt så vedkommende flytter seg med en gang.
      if (ok && (key === "department" || key === "role")) {
        renderAdminEmployeeTable();
      } else {
        refreshEmployeeCardSummary(id);
      }
      flashEmployeeSaved(id, ok);
    });
  });

  document.querySelectorAll(".admin-setting").forEach(field => {
    field.addEventListener("change", async () => {
      const value = Number(field.value);
      if (!Number.isFinite(value) || value < 0) {
        flashEmployeeSaved(field.dataset.empId, false);
        return;
      }

      const ok = await saveEmployeeSettingField(field.dataset.name, field.dataset.setting, value);
      if (!ok && field.dataset.setting === "omsorgsdager_days") {
        alert("Kunne ikke lagre omsorgsdager. Har du kjørt add-omsorgsdager.sql i Supabase?");
      }
      await loadEmployeeSettingsFromSupabase();
      flashEmployeeSaved(field.dataset.empId, ok);
    });
  });

  document.querySelectorAll(".admin-salary").forEach(field => {
    field.addEventListener("change", async () => {
      const id = field.dataset.id;
      const key = field.dataset.salary;
      const raw = field.value.trim();
      let value = raw === "" ? null : raw;
      if (value !== null && field.type === "number") {
        value = Number(value);
        if (!Number.isFinite(value) || value < 0) {
          flashEmployeeSaved(id, false);
          return;
        }
      }

      const ok = await saveSalaryField(id, key, value);
      await loadSalariesForAdmin();
      const total = document.querySelector(`[data-salary-total-for="${id}"]`);
      if (total) total.innerHTML = employeeSalaryTotalsHtml(salaryFor(id));
      refreshEmployeeCardSummary(id);
      flashEmployeeSaved(id, ok);
    });
  });

  document.querySelectorAll(".admin-avatar-upload-input").forEach(input => {
    input.addEventListener("change", async () => {
      const file = input.files[0];
      if (!file) return;

      const id = input.dataset.id;
      const name = input.dataset.name;
      const statusEl = document.querySelector(`.admin-avatar-upload-status[data-status-for="${id}"]`);
      const labelEl = input.closest("label");

      await adminUploadAvatarForEmployee(id, name, file, labelEl, statusEl);
      input.value = "";
    });
  });

  document.querySelectorAll(".rename-employee-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const oldName = button.dataset.renameName;
      const newName = prompt(`Nytt navn for ${oldName}:`, oldName)?.trim();
      if (!newName || newName === oldName) return;

      const confirmed = confirm(
        `Endre navn fra "${oldName}" til "${newName}"?\n\nDette oppdaterer navnet overalt personen er registrert - vakter, fravær, kjørebok, meldinger og mer - ikke bare i denne lista.`
      );
      if (!confirmed) return;

      button.disabled = true;

      const { error } = await supabaseClient.rpc("kbfb_rename_employee", {
        old_name: oldName,
        new_name: newName
      });

      button.disabled = false;

      if (error) {
        console.error("Kunne ikke endre navn:", error);
        alert("Kunne ikke endre navn: " + describeSupabaseError(error));
        return;
      }

      await loadAllEmployeesForAdmin();
      renderAdminEmployeeTable();
    });
  });

  document.querySelectorAll(".delete-employee-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.id;
      const employee = adminEmployeesCache.find(e => String(e.id) === String(id));
      if (!employee) return;

      const confirmed = confirm(
        `Slette ${employee.name}? ${employee.user_id ? "Innloggingen deres slettes også." : ""} Dette kan ikke angres.`
      );
      if (!confirmed) return;

      button.disabled = true;
      button.textContent = "...";

      const { data, error } = await supabaseClient.functions.invoke("create-employee-login", {
        body: { action: "delete", employee_id: employee.id, user_id: employee.user_id || null }
      });

      if (error || data?.error) {
        alert("Kunne ikke slette: " + (await describeFunctionError(error, data)));
        button.disabled = false;
        button.textContent = "Slett";
        return;
      }

      await loadAllEmployeesForAdmin();
      renderAdminEmployeeTable();
    });
  });
}

if (newEmployeeForm) {
  newEmployeeForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = newEmployeeName.value.trim();
    if (!name) return;

    const alreadyExists = adminEmployeesCache.some(employee =>
      employee.name.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      alert("Det finnes allerede en ansatt med dette navnet.");
      return;
    }

    const { error } = await supabaseClient
      .from("kbfb_employees")
      .insert([{
        name,
        role: newEmployeeRole.value.trim() || null,
        department: newEmployeeDepartment.value.trim() || null,
        is_admin: false,
        active: true
      }]);

    if (error) {
      console.error("Kunne ikke legge til ansatt:", error);
      alert("Kunne ikke legge til ansatt: " + describeSupabaseError(error));
      return;
    }

    newEmployeeForm.reset();
    await loadAllEmployeesForAdmin();
    renderAdminEmployeeTable();
  });
}

async function loadPendingApprovalsSummary() {
  const container = document.getElementById("pendingApprovalsSummary");
  if (!container) return;

  const badge = document.getElementById("pendingApprovalsBadge");

  const { data, error } = await supabaseClient
    .from("kbfb_absences")
    .select("*")
    .eq("status", "Ønsket")
    .order("start_date");

  if (error) {
    console.error("Kunne ikke hente ubehandlede søknader:", error);
    container.innerHTML = `<p class="muted">Kunne ikke hente søknader.</p>`;
    return;
  }

  // Excludes admin's own requests - "du har 2 ubehandlede søknader" som
  // faktisk er dine egne er forvirrende, siden du uansett ikke godkjenner
  // deg selv her. De ligger fortsatt som "Ønsket" og synlige på Ferie/
  // avspasering som normalt, bare ikke i denne widgeten.
  const pending = (data || []).filter(record => record.name !== currentEmployee?.name);

  if (badge) {
    if (pending.length) {
      badge.textContent = pending.length;
      badge.style.display = "";
    } else {
      badge.style.display = "none";
    }
  }

  if (!pending.length) {
    container.innerHTML = `<p class="muted">Ingen ubehandlede søknader akkurat nå.</p>`;
    return;
  }

  container.innerHTML = pending.map(record => `
    <div class="summary-item">
      <strong>${escapeHtml(record.name)} · ${escapeHtml(record.type)}</strong>
      <span>${formatDateRange(record.start_date, record.end_date)}${record.note ? ` · ${escapeHtml(record.note)}` : ""}</span>
    </div>
  `).join("");
}

// The nav link to admin.html is already hidden from non-admins, but
// nothing stops someone typing the URL directly - this is the actual
// gate. Runs on every page (cheap early-return everywhere but admin.html).
function enforceAdminPageAccess() {
  const protectedPages = ["admin.html", "nokkeltall.html", "avvik.html", "hms.html", "lederutfordring.html", "oppgaver.html"];
  if (!protectedPages.some(page => window.location.pathname.endsWith(page))) return;
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  if (!currentEmployee.is_admin) {
    window.location.href = "dashboard.html";
  }
}

// Guest kitchen-iPad login: sensitive pages are hidden from the nav, but
// that alone doesn't stop someone typing the URL directly - this is the
// actual gate, same pattern as enforceAdminPageAccess.
function enforceGuestPageRestrictions() {
  const restrictedPages = ["ferieogavspasering.html"];
  if (!restrictedPages.some(page => window.location.pathname.endsWith(page))) return;
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  if (currentEmployee.role === "Gjest") {
    window.location.href = "dashboard.html";
  }
}

async function initializeAdmin() {
  if (!adminEmployeeList) return;

  // Feriedager/tjenestefri/omsorgsdager vises på hvert ansattkort.
  await Promise.all([loadAllEmployeesForAdmin(), loadEmployeeSettingsFromSupabase()]);
  renderAdminEmployeeTable();

  adminEmployeeSearch?.addEventListener("input", renderAdminEmployeeTable);
  adminEmployeeFilter?.addEventListener("change", renderAdminEmployeeTable);
  loadFeedbackForAdmin();
}

initializeAdmin();

/* ---------- ADMIN - NØKKELTALL ---------- */

const sickAbsenceTypes = ["Egenmelding", "Sykemelding", "Omsorgsdager"];
const countedAbsenceStatuses = ["Ønsket", "Godkjent"];

function daysBetweenInclusive(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const start = new Date(startDate + "T12:00:00");
  const end = new Date(endDate + "T12:00:00");
  return Math.max(1, Math.round((end - start) / 86400000) + 1);
}

// Reads a clock-time range like "08:00-16:00" or "08.00–16.00" out of a
// free-text shift value and returns the hours between them. Anything
// without a recognizable range (a plain name, "Maxi", etc.) returns 0 -
// it still counts as a shift, just not toward the hour total.
function parseShiftHours(shiftValue) {
  if (!shiftValue) return 0;
  const match = shiftValue.match(/(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  if (!match) return 0;

  const [, h1, m1, h2, m2] = match.slice(1).map(Number);
  const start = h1 + m1 / 60;
  let end = h2 + m2 / 60;
  if (end < start) end += 24;

  return Math.max(0, end - start);
}

// The "Vikar" row's shift_value is free text like "Kari 08:00-16:00" -
// split off the leading name part (if any) from the time/note after it.
function parseVikarName(shiftValue) {
  const match = (shiftValue || "").trim().match(/^([A-Za-zÆØÅæøå ]+?)(?=\s+\d|$)/);
  const name = match ? match[1].trim() : "";
  return name || "Ikke navngitt";
}

function currentPeriodRange(period) {
  const today = new Date();
  const todayKey = toDateKey(today);

  if (period === "month") {
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    return { start: toDateKey(firstOfMonth), end: todayKey };
  }

  const firstOfYear = new Date(today.getFullYear(), 0, 1);
  return { start: toDateKey(firstOfYear), end: todayKey };
}

function computeAbsenceStats(absences, periodStart, periodEnd) {
  const stats = {};

  absences.forEach(absence => {
    if (!absence.start_date || absence.start_date > periodEnd || absence.start_date < periodStart) return;

    // Avspasering lagres som "Registrert" (ingen godkjenning), så den kan
    // ikke filtreres på countedAbsenceStatuses - da ble kolonnen alltid "–".
    const usedAvspasering = getAvspaseringUsedHours(absence);
    if (!usedAvspasering && !countedAbsenceStatuses.includes(absence.status)) return;

    if (!stats[absence.name]) {
      stats[absence.name] = { sickDays: 0, vacationDays: 0, avspaseringHours: 0, permisjonDays: 0 };
    }

    const entry = stats[absence.name];
    const days = daysBetweenInclusive(absence.start_date, absence.end_date);

    if (sickAbsenceTypes.includes(absence.type)) {
      entry.sickDays += days;
    } else if (absence.type === "Ferie") {
      // Ferie telles i hverdager, som på Ferie/avspasering-siden.
      entry.vacationDays += countWeekdays(absence.start_date, absence.end_date);
    } else if (usedAvspasering) {
      entry.avspaseringHours += usedAvspasering;
    } else if ((absence.type || "").startsWith("Permisjon")) {
      entry.permisjonDays += days;
    }
  });

  return stats;
}

function renderAbsenceStatsTable(period) {
  const body = document.getElementById("absenceStatsTableBody");
  if (!body) return;

  const { start, end } = currentPeriodRange(period);
  const stats = computeAbsenceStats(absencesCache, start, end);
  const names = Object.keys(stats).sort((a, b) => a.localeCompare(b));

  body.innerHTML = names.length
    ? names.map(name => {
        const s = stats[name];
        return `
          <tr>
            <td><strong>${escapeHtml(name)}</strong></td>
            <td>${s.sickDays || "–"}</td>
            <td>${s.vacationDays || "–"}</td>
            <td>${s.avspaseringHours ? Number(s.avspaseringHours.toFixed(1)) : "–"}</td>
            <td>${s.permisjonDays || "–"}</td>
          </tr>
        `;
      }).join("")
    : `<tr><td colspan="5" class="muted">Ingen registrert fravær i perioden.</td></tr>`;

  // Rangert etter sum av sykefravær + ferie + permisjon (dager) - avsp.
  // holdes utenfor siden den telles i timer, ikke dager, og ville forvrengt
  // rangeringen hvis den ble blandet inn.
  const ranked = names
    .map(name => ({
      label: name,
      value: stats[name].sickDays + stats[name].vacationDays + stats[name].permisjonDays
    }))
    .filter(entry => entry.value > 0)
    .sort((a, b) => b.value - a.value);

  renderMiniBarChart("absenceRankingChart", ranked, { color: "#2f6b3f", unit: " d", horizontal: true });

  // Total sick days in the year-to-date view feeds the stat card up top.
  const statSickDaysYtd = document.getElementById("statSickDaysYtd");
  if (statSickDaysYtd && period === "year") {
    const total = names.reduce((sum, name) => sum + stats[name].sickDays, 0);
    statSickDaysYtd.textContent = total;
  }
}

// Avspasering opptjent/brukt always save with status "Registrert" (see
// noApprovalNeededTypes - they skip the godkjenn/avslå flow entirely), so
// unlike Ferie they must NOT be filtered by countedAbsenceStatuses or the
// saldo would come out zero for everyone. Ferie still needs that filter -
// an avslått ferieønske shouldn't count against the person's remaining days.
function computeAvspaseringAndFerieBalance() {
  const currentYear = new Date().getFullYear();
  const balances = {};

  const ensure = name => {
    if (!balances[name]) balances[name] = { avsOpptjent: 0, avsBrukt: 0, ferieDays: 0 };
    return balances[name];
  };

  absencesCache.forEach(absence => {
    // Avspasering følger med over nyttår - telles uansett år.
    if (absence.type === "Avspasering opptjent") {
      ensure(absence.name).avsOpptjent += Number(absence.hours || 0);
      return;
    }
    if (absence.type === "Avspasering brukt" || absence.type === "Ønsker å avspasere") {
      ensure(absence.name).avsBrukt += getAvspaseringUsedHours(absence);
      return;
    }

    if (!absence.start_date || Number(absence.start_date.slice(0, 4)) !== currentYear) return;

    // Samme regel som Ferie/avspasering-siden: hverdager, og alt som ikke
    // er avslått teller som brukt/planlagt.
    if (absence.type === "Ferie" && absence.status !== "Avslått") {
      ensure(absence.name).ferieDays += countWeekdays(absence.start_date, absence.end_date);
    }
  });

  return balances;
}

function renderAvspaseringAndFerieStats() {
  const saldoContainer = document.getElementById("avspaseringSaldoChart");
  if (!saldoContainer) return;

  const balances = computeAvspaseringAndFerieBalance();

  // Base the "ferie igjen" ranking on every fast ansatt, not just names
  // already in absencesCache - someone who hasn't logged ANY ferie yet
  // this year is exactly who this is supposed to surface, and they'd
  // otherwise be invisible (no entry in balances at all).
  const realEmployees = employeesCache.filter(e => e.role !== "Vikar" && e.role !== "Gjest");

  const saldoRanked = Object.keys(balances)
    .map(name => ({ label: name, value: Number((balances[name].avsOpptjent - balances[name].avsBrukt).toFixed(1)) }))
    .filter(entry => entry.value !== 0)
    .sort((a, b) => b.value - a.value);

  renderMiniBarChart("avspaseringSaldoChart", saldoRanked, { color: "#4a3aa7", unit: " t", horizontal: true });

  const ferieRanked = realEmployees
    .map(e => ({ label: e.name, value: getVacationDaysFor(e.name) - (balances[e.name]?.ferieDays || 0) }))
    .filter(entry => entry.value > 0)
    .sort((a, b) => b.value - a.value);

  renderMiniBarChart("ferieRemainingChart", ferieRanked, { color: "#eda100", unit: " d", horizontal: true });
}

// Private, admin-only detail view for one employee's full fravær-historikk
// - meant for spotting a pattern worth a samtale, not a stat to publish.
// Unlike the aggregated tables elsewhere, this shows every record
// regardless of status, so a declined/pending request is still visible
// for context.
function renderAbsenceDetailForEmployee(name) {
  const summaryEl = document.getElementById("absenceDetailSummary");
  const body = document.getElementById("absenceDetailTableBody");
  if (!summaryEl || !body) return;

  if (!name) {
    summaryEl.innerHTML = "";
    body.innerHTML = `<tr><td colspan="5" class="muted">Velg en ansatt over.</td></tr>`;
    return;
  }

  const records = absencesCache
    .filter(a => a.name === name)
    .sort((a, b) => (b.start_date || "").localeCompare(a.start_date || ""));

  if (!records.length) {
    summaryEl.innerHTML = `<p class="muted">Ingen registrert fravær for ${escapeHtml(name)}.</p>`;
    body.innerHTML = `<tr><td colspan="5" class="muted">Ingen fravær registrert.</td></tr>`;
    return;
  }

  const sickCases = records.filter(a => sickAbsenceTypes.includes(a.type));
  const sickDaysTotal = sickCases.reduce((sum, a) => sum + daysBetweenInclusive(a.start_date, a.end_date), 0);

  const twelveMonthsAgoKey = toDateKey(addDays(new Date(), -365));
  const recentSickCount = sickCases.filter(a => a.start_date && a.start_date >= twelveMonthsAgoKey).length;

  summaryEl.innerHTML = `
    <div class="dept-absence-stats">
      <span>🤒 Sykefravær totalt: <strong>${sickDaysTotal}</strong> dager over <strong>${sickCases.length}</strong> tilfeller</span>
      <span>📅 Siste 12 måneder: <strong>${recentSickCount}</strong> tilfeller</span>
    </div>
  `;

  body.innerHTML = records.map(record => `
    <tr>
      <td>${formatDateRange(record.start_date, record.end_date)}</td>
      <td>${escapeHtml(record.type)}</td>
      <td>${record.hours ? record.hours + " t" : daysBetweenInclusive(record.start_date, record.end_date) + " d"}</td>
      <td>${escapeHtml(record.status || "Registrert")}</td>
      <td>${escapeHtml(record.note || "")}</td>
    </tr>
  `).join("");
}

let nokkeltallShiftsCache = [];

// Loads every kbfb_shifts row with a week_start in the given range -
// separate from vakter.html's shiftsCache, which only ever holds the one
// week currently being viewed there.
async function loadShiftsForNokkeltall(weekStartFrom, weekStartTo) {
  const { data, error } = await supabaseClient
    .from("kbfb_shifts")
    .select("*")
    .gte("week_start", weekStartFrom)
    .lte("week_start", weekStartTo);

  if (error) {
    console.error("Kunne ikke hente vakter for nøkkeltall:", error);
    return [];
  }

  nokkeltallShiftsCache = data || [];
  return nokkeltallShiftsCache;
}

function computeVikarUsageByMonth(shifts) {
  const byMonth = {};

  shifts.forEach(shift => {
    if (shift.employee !== "Vikar") return;
    const value = (shift.shift_value || "").trim();
    if (!value) return;

    const date = addDays(new Date(shift.week_start + "T12:00:00"), shift.day_index);
    const monthKey = toMonthKey(date);
    const hours = parseShiftHours(value);

    if (!byMonth[monthKey]) byMonth[monthKey] = { shiftCount: 0, totalHours: 0, byPerson: {} };

    byMonth[monthKey].shiftCount += 1;
    byMonth[monthKey].totalHours += hours;

    const name = parseVikarName(value);
    byMonth[monthKey].byPerson[name] = (byMonth[monthKey].byPerson[name] || 0) + hours;
  });

  return byMonth;
}

function monthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("no-NO", { month: "long", year: "numeric" });
}

// Small dependency-free chart helper for Nøkkeltall - "horizontal" gives a
// ranked list of bars (one hue, direct-labeled by name - identity carried
// by the label, not by color, since every bar is the same series/metric).
// Vertical (SVG) gives a time-series trend, same one-hue rule. Both ship a
// native <title> hover tooltip - the simplest hover layer that always works.
function renderMiniBarChart(containerId, items, { color = "#2f6b3f", unit = "", horizontal = false, maxBars = 8 } = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const data = items.slice(0, maxBars);
  if (!data.length) {
    container.innerHTML = `<p class="muted">Ingen data å vise ennå.</p>`;
    return;
  }

  const maxValue = Math.max(...data.map(d => d.value), 1);

  if (horizontal) {
    container.innerHTML = `
      <div class="mini-bar-chart">
        ${data.map(d => `
          <div class="mini-bar-row" title="${escapeHtml(d.label)}: ${d.value}${unit}">
            <span class="mini-bar-label">${escapeHtml(d.label)}</span>
            <div class="mini-bar-track">
              <div class="mini-bar-fill" style="width:${Math.max((d.value / maxValue) * 100, 3)}%; background:${color};"></div>
            </div>
            <span class="mini-bar-value">${d.value}${unit}</span>
          </div>
        `).join("")}
      </div>
    `;
    return;
  }

  const width = 600, height = 190, padding = 30;
  const slot = (width - padding * 2) / data.length;
  const barWidth = Math.max(slot - 14, 10);

  const bars = data.map((d, i) => {
    const barHeight = Math.max((d.value / maxValue) * (height - padding * 2), 2);
    const x = padding + i * slot + (slot - barWidth) / 2;
    const y = height - padding - barHeight;
    return `
      <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="4" fill="${color}">
        <title>${escapeHtml(d.label)}: ${d.value}${unit}</title>
      </rect>
      <text x="${x + barWidth / 2}" y="${height - padding + 18}" text-anchor="middle" class="mini-chart-axis-label">${escapeHtml(d.shortLabel || d.label)}</text>
    `;
  }).join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="mini-chart-svg" preserveAspectRatio="xMidYMid meet">
      <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" class="mini-chart-baseline" />
      ${bars}
    </svg>
  `;
}

// Fixed order/colors so TV is always blue, TM always aqua, etc - same
// categorical slots used for the stat tiles, kept consistent site-wide.
const shiftTypeCodes = [
  { code: "TV", color: "#2a78d6" },
  { code: "TM", color: "#1baf7a" },
  { code: "MV", color: "#eda100" },
  { code: "SV", color: "#4a3aa7" }
];

function computeShiftTypeCounts(shifts, periodStart, periodEnd) {
  const supportRows = ["Vikar", "Foreldreinnsats", "Ekstra"];
  const counts = { TV: {}, TM: {}, MV: {}, SV: {} };
  const codes = ["TV", "TM", "MV", "SV"];

  shifts.forEach(shift => {
    if (supportRows.includes(shift.employee)) return;

    const value = (shift.shift_value || "").trim();
    if (!value) return;

    // Not just an exact "TV" - someone who typed extra detail into ANNET
    // (e.g. "TV-1245") is still working tidligvakt, so match by substring
    // rather than requiring the cell to be exactly the bare code.
    const matchedCode = codes.find(code => value.includes(code));
    if (!matchedCode) return;

    const dateKey = toDateKey(addDays(new Date(shift.week_start + "T12:00:00"), shift.day_index));
    if (dateKey < periodStart || dateKey > periodEnd) return;

    counts[matchedCode][shift.employee] = (counts[matchedCode][shift.employee] || 0) + 1;
  });

  return counts;
}

function renderShiftTypeStats(period) {
  const firstContainer = document.getElementById("shiftTypeChartTV");
  if (!firstContainer) return;

  const { start, end } = currentPeriodRange(period);
  const counts = computeShiftTypeCounts(nokkeltallShiftsCache, start, end);

  shiftTypeCodes.forEach(({ code, color }) => {
    const ranked = Object.entries(counts[code]).sort(([, a], [, b]) => b - a);
    renderMiniBarChart(`shiftTypeChart${code}`, ranked.map(([name, count]) => ({
      label: name,
      value: count
    })), { color, horizontal: true, maxBars: 6 });
  });
}

let vikarUsageByMonthCache = {};

function renderVikarTables() {
  const trendBody = document.getElementById("vikarTrendTableBody");
  const personBody = document.getElementById("vikarPersonTableBody");
  if (!trendBody || !personBody) return;

  const months = Object.keys(vikarUsageByMonthCache).sort();

  trendBody.innerHTML = months.length
    ? months.map(monthKey => {
        const m = vikarUsageByMonthCache[monthKey];
        return `
          <tr>
            <td><strong>${monthLabel(monthKey)}</strong></td>
            <td>${m.shiftCount}</td>
            <td>${m.totalHours ? m.totalHours.toFixed(1) + " t" : "–"}</td>
          </tr>
        `;
      }).join("")
    : `<tr><td colspan="3" class="muted">Ingen vikarvakter registrert i perioden.</td></tr>`;

  renderMiniBarChart("vikarTrendChart", months.map(monthKey => ({
    label: monthLabel(monthKey),
    shortLabel: monthLabel(monthKey).split(" ")[0].slice(0, 3),
    value: Number(vikarUsageByMonthCache[monthKey].totalHours.toFixed(1))
  })), { color: "#2f6b3f", unit: " t", maxBars: 12 });

  const currentMonthKey = toMonthKey(new Date());
  const currentMonth = vikarUsageByMonthCache[currentMonthKey];

  const statVikarHoursMonth = document.getElementById("statVikarHoursMonth");
  if (statVikarHoursMonth) {
    statVikarHoursMonth.textContent = currentMonth ? currentMonth.totalHours.toFixed(1) : "0";
  }

  if (!currentMonth || !Object.keys(currentMonth.byPerson).length) {
    personBody.innerHTML = `<tr><td colspan="3" class="muted">Ingen vikarvakter denne måneden.</td></tr>`;
    renderMiniBarChart("vikarPersonChart", [], { horizontal: true });
    return;
  }

  const personEntries = Object.entries(currentMonth.byPerson).sort(([, a], [, b]) => b - a);

  personBody.innerHTML = personEntries
    .map(([name, hours]) => {
      const shiftCount = nokkeltallShiftsCache.filter(shift =>
        shift.employee === "Vikar" &&
        parseVikarName(shift.shift_value) === name &&
        toMonthKey(addDays(new Date(shift.week_start + "T12:00:00"), shift.day_index)) === currentMonthKey
      ).length;

      return `
        <tr>
          <td><strong>${escapeHtml(name)}</strong></td>
          <td>${shiftCount}</td>
          <td>${hours ? hours.toFixed(1) + " t" : "–"}</td>
        </tr>
      `;
    }).join("");

  renderMiniBarChart("vikarPersonChart", personEntries.map(([name, hours]) => ({
    label: name,
    value: Number(hours.toFixed(1))
  })), { color: "#c9822e", unit: " t", horizontal: true });
}

async function loadStatCards() {
  const { count: openSwaps } = await supabaseClient
    .from("kbfb_shift_swap_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending");

  const statOpenSwaps = document.getElementById("statOpenSwaps");
  if (statOpenSwaps) statOpenSwaps.textContent = openSwaps ?? "0";

  const statPendingAbsences = document.getElementById("statPendingAbsences");
  const pendingCount = absencesCache.filter(a => a.status === "Ønsket").length;
  if (statPendingAbsences) statPendingAbsences.textContent = pendingCount;

  // Swap the tile to the warning status color when something actually
  // needs action - a real state change, not decoration.
  const pendingCard = document.getElementById("statPendingAbsencesCard");
  if (pendingCard) pendingCard.classList.toggle("stat-needs-attention", pendingCount > 0);
}

// Admin-only overview across EVERYONE's vaktbytte-forespørsler - the app
// elsewhere only ever queries "my own" (sent or received), even though
// admin RLS on kbfb_shift_swap_requests already allows reading all of
// them. Shows the from_shift_value/to_shift_value snapshot taken when the
// request was made, not a live re-fetch (unlike the personal inbox, which
// re-fetches because someone's about to act on it - here it's just a
// review list, so the snapshot is enough and avoids a fetch per row).
let allSwapsCache = [];

async function loadAllSwapsForNokkeltall() {
  const { data, error } = await supabaseClient
    .from("kbfb_shift_swap_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente vaktbytter:", error);
    return [];
  }

  allSwapsCache = data || [];
  return allSwapsCache;
}

function swapStatusBadge(status) {
  if (status === "pending") return `<span class="swap-status swap-status-pending">Venter</span>`;
  if (status === "accepted") return `<span class="swap-status swap-status-accepted">Godkjent</span>`;
  if (status === "declined") return `<span class="swap-status swap-status-declined">Avslått</span>`;
  return escapeHtml(status || "");
}

function renderSwapTable(statusFilter) {
  const body = document.getElementById("swapTableBody");
  if (!body) return;

  const filtered = statusFilter === "all"
    ? allSwapsCache
    : allSwapsCache.filter(req => req.status === statusFilter);

  if (!filtered.length) {
    body.innerHTML = `<tr><td colspan="6" class="muted">Ingen vaktbytter${statusFilter === "all" ? "" : " med denne statusen"}.</td></tr>`;
    return;
  }

  body.innerHTML = filtered.map(req => {
    const shiftDate = addDays(new Date(req.week_start + "T12:00:00"), req.day_index);
    return `
      <tr>
        <td>${formatNorwegianDate(toDateKey(shiftDate))}</td>
        <td><strong>${escapeHtml(req.from_employee)}</strong><br><span class="muted">${escapeHtml(req.from_shift_value || "–")}</span></td>
        <td><strong>${escapeHtml(req.to_employee)}</strong><br><span class="muted">${escapeHtml(req.to_shift_value || "–")}</span></td>
        <td>${escapeHtml(req.from_department)}${req.from_department !== req.to_department ? ` → ${escapeHtml(req.to_department)}` : ""}</td>
        <td>${swapStatusBadge(req.status)}${req.decline_reason ? `<br><span class="muted">${escapeHtml(req.decline_reason)}</span>` : ""}</td>
        <td>${req.created_at ? formatNorwegianDate(toDateKey(new Date(req.created_at))) : "–"}</td>
      </tr>
    `;
  }).join("");
}

async function initializeNokkeltall() {
  const container = document.getElementById("nokkeltallStats");
  if (!container) return;

  await loadAbsencesFromSupabase();
  await loadEmployeesFromSupabase();
  await loadEmployeeSettingsFromSupabase();
  renderAbsenceStatsTable("month");
  renderAbsenceStatsTable("year");
  renderAvspaseringAndFerieStats();
  await loadStatCards();

  await loadAllSwapsForNokkeltall();
  renderSwapTable("all");

  const swapStatusToggle = document.getElementById("swapStatusToggle");
  if (swapStatusToggle) {
    swapStatusToggle.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        swapStatusToggle.querySelectorAll("button").forEach(b => b.className = "secondary-btn");
        button.className = "primary-btn";
        renderSwapTable(button.dataset.status);
      });
    });
  }

  populateEmployeeSelect("absenceDetailEmployee", { blankText: "Velg ansatt" });
  const absenceDetailEmployee = document.getElementById("absenceDetailEmployee");
  if (absenceDetailEmployee) {
    absenceDetailEmployee.addEventListener("change", () => {
      renderAbsenceDetailForEmployee(absenceDetailEmployee.value);
    });
  }

  // At least 6 months back, and always back to 1. januar this year too -
  // "Hittil i år" needs the full year covered even when today is early in
  // the second half, not just a rolling 6-month window.
  const sixMonthsAgo = getMonday(addDays(new Date(), -180));
  const startOfYear = new Date(new Date().getFullYear(), 0, 1);
  const loadFrom = startOfYear < sixMonthsAgo ? startOfYear : sixMonthsAgo;
  await loadShiftsForNokkeltall(toDateKey(loadFrom), toDateKey(getMonday(new Date())));
  vikarUsageByMonthCache = computeVikarUsageByMonth(nokkeltallShiftsCache);
  renderVikarTables();
  renderShiftTypeStats("year");

  const periodToggle = document.getElementById("absenceStatsPeriodToggle");
  if (periodToggle) {
    periodToggle.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        periodToggle.querySelectorAll("button").forEach(b => b.className = "secondary-btn");
        button.className = "primary-btn";
        renderAbsenceStatsTable(button.dataset.period);
      });
    });
  }

  const shiftTypeToggle = document.getElementById("shiftTypePeriodToggle");
  if (shiftTypeToggle) {
    shiftTypeToggle.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        shiftTypeToggle.querySelectorAll("button").forEach(b => b.className = "secondary-btn");
        button.className = "primary-btn";
        renderShiftTypeStats(button.dataset.period);
      });
    });
  }

  setupNokkeltallExports();
}

/* ---------- EKSPORT (Excel via SheetJS, PDF via utskrift) ---------- */

function downloadWorkbook(sheetData, sheetName, fileName) {
  if (typeof XLSX === "undefined") {
    alert("Eksport-biblioteket lastet ikke inn. Sjekk internettforbindelsen og prøv igjen.");
    return;
  }

  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, fileName);
}

function setupNokkeltallExports() {
  const exportAbsenceExcel = document.getElementById("exportAbsenceExcel");
  const exportVikarExcel = document.getElementById("exportVikarExcel");
  const exportWeekExcel = document.getElementById("exportWeekExcel");
  const exportPrintPdf = document.getElementById("exportPrintPdf");

  if (exportAbsenceExcel) {
    exportAbsenceExcel.addEventListener("click", () => {
      const { start, end } = currentPeriodRange("year");
      const stats = computeAbsenceStats(absencesCache, start, end);
      const rows = [["Ansatt", "Sykefravær (dager)", "Ferie (dager)", "Avspasering brukt (timer)", "Permisjon (dager)"]];

      Object.entries(stats).forEach(([name, s]) => {
        rows.push([name, s.sickDays, s.vacationDays, Number(s.avspaseringHours.toFixed(1)), s.permisjonDays]);
      });

      downloadWorkbook(rows, "Fraværsstatistikk", `fravaersstatistikk-${toDateKey(new Date())}.xlsx`);
    });
  }

  if (exportVikarExcel) {
    exportVikarExcel.addEventListener("click", () => {
      const rows = [["Måned", "Antall vikarvakter", "Estimerte timer"]];

      Object.keys(vikarUsageByMonthCache).sort().forEach(monthKey => {
        const m = vikarUsageByMonthCache[monthKey];
        rows.push([monthLabel(monthKey), m.shiftCount, Number(m.totalHours.toFixed(1))]);
      });

      downloadWorkbook(rows, "Vikarbruk", `vikarbruk-${toDateKey(new Date())}.xlsx`);
    });
  }

  if (exportWeekExcel) {
    exportWeekExcel.addEventListener("click", async () => {
      const weekStart = toDateKey(getMonday(new Date()));
      const { data, error } = await supabaseClient
        .from("kbfb_shifts")
        .select("*")
        .eq("week_start", weekStart);

      if (error) {
        alert("Kunne ikke hente denne ukas vaktplan.");
        return;
      }

      const dayNames = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag"];
      const rows = [["Avdeling", "Ansatt", ...dayNames]];
      const byPerson = {};

      (data || []).forEach(shift => {
        const key = `${shift.department}__${shift.employee}`;
        if (!byPerson[key]) {
          byPerson[key] = { department: shift.department, employee: shift.employee, days: ["", "", "", "", ""] };
        }
        byPerson[key].days[shift.day_index] = shift.shift_value || "";
      });

      Object.values(byPerson)
        .sort((a, b) => a.department.localeCompare(b.department) || a.employee.localeCompare(b.employee))
        .forEach(row => rows.push([row.department, row.employee, ...row.days]));

      downloadWorkbook(rows, "Vaktplan", `vaktplan-uke-${getWeekNumber(getMonday(new Date()))}.xlsx`);
    });
  }

  if (exportPrintPdf) {
    exportPrintPdf.addEventListener("click", () => window.print());
  }
}

initializeNokkeltall();

/* ---------- FORBEDRINGSBEHOV (FEEDBACK) ---------- */

const feedbackForm = document.getElementById("feedbackForm");
const feedbackText = document.getElementById("feedbackText");
const feedbackStatus = document.getElementById("feedbackStatus");

if (feedbackForm) {
  feedbackForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (typeof currentEmployee === "undefined" || !currentEmployee) {
      if (feedbackStatus) feedbackStatus.textContent = "Fant ikke innlogget bruker. Prøv å laste siden på nytt.";
      return;
    }

    const { error } = await supabaseClient
      .from("kbfb_feedback")
      .insert([{ name: currentEmployee.name, text: feedbackText.value.trim() }]);

    if (error) {
      console.error("Kunne ikke sende inn forbedringsbehov:", error);
      if (feedbackStatus) feedbackStatus.textContent = "Kunne ikke sende inn. Prøv igjen.";
      return;
    }

    feedbackForm.reset();
    if (feedbackStatus) feedbackStatus.textContent = "Takk! Sendt inn.";
  });
}

async function loadFeedbackForAdmin() {
  const container = document.getElementById("feedbackAdminList");
  if (!container) return;

  const { data, error } = await supabaseClient
    .from("kbfb_feedback")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente forbedringsbehov:", error);
    container.innerHTML = `<p class="muted">Kunne ikke hente innspill.</p>`;
    return;
  }

  if (!data.length) {
    container.innerHTML = `<p class="muted">Ingen innspill ennå.</p>`;
    return;
  }

  container.innerHTML = data.map(item => `
    <div class="summary-item">
      <strong>${escapeHtml(item.name)} · ${formatNorwegianDate(item.created_at.slice(0, 10))}</strong>
      <span>${escapeHtml(item.text)}</span>
      <button class="secondary-btn" type="button" data-feedback-id="${item.id}" style="margin-top: 6px; width: fit-content;">Fjern</button>
    </div>
  `).join("");

  container.querySelectorAll("[data-feedback-id]").forEach(button => {
    button.addEventListener("click", async () => {
      await supabaseClient.from("kbfb_feedback").delete().eq("id", button.dataset.feedbackId);
      await loadFeedbackForAdmin();
    });
  });
}

/* ---------- AVVIK (avvikshåndtering - internt, admin-only for nå) ---------- */

let avvikCache = [];

const avvikForm = document.getElementById("avvikForm");
const avvikFormStatus = document.getElementById("avvikFormStatus");
const avvikDateField = document.getElementById("avvikDate");
const avvikListEl = document.getElementById("avvikList");
const avvikStatusFilter = document.getElementById("avvikStatusFilter");

if (avvikDateField) {
  avvikDateField.value = toDateKey(new Date());
}

if (avvikForm) {
  avvikForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (typeof currentEmployee === "undefined" || !currentEmployee) return;

    const { error } = await supabaseClient.from("kbfb_avvik").insert([{
      reported_by: currentEmployee.name,
      category: document.getElementById("avvikCategory").value,
      severity: document.getElementById("avvikSeverity").value,
      department: document.getElementById("avvikDepartment").value || null,
      date_occurred: avvikDateField.value,
      description: document.getElementById("avvikDescription").value.trim(),
      status: "Meldt"
    }]);

    if (error) {
      console.error("Kunne ikke registrere avvik:", error);
      if (avvikFormStatus) avvikFormStatus.textContent = "Kunne ikke lagre. Prøv igjen.";
      return;
    }

    avvikForm.reset();
    avvikDateField.value = toDateKey(new Date());
    if (avvikFormStatus) avvikFormStatus.textContent = "Avvik registrert.";
    await loadAvvikFromSupabase();
  });
}

async function loadAvvikFromSupabase() {
  if (!avvikListEl) return;

  const { data, error } = await supabaseClient
    .from("kbfb_avvik")
    .select("*")
    .order("date_occurred", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente avvik:", error);
    avvikListEl.innerHTML = `<p class="muted">Kunne ikke hente avvik.</p>`;
    return;
  }

  avvikCache = data || [];
  renderAvvikList();
}

function avvikStatusClass(status) {
  if (status === "Under behandling") return "under-behandling";
  if (status === "Lukket") return "lukket";
  return "meldt";
}

function avvikSeverityClass(severity) {
  if (severity === "Høy") return "hoy";
  if (severity === "Middels") return "middels";
  return "lav";
}

// HMS-tiles show a live count so you can see at a glance whether there's
// something to look at, without opening the section.
function updateHmsTileCounts() {
  const avvikCountEl = document.getElementById("hmsAvvikCount");
  if (avvikCountEl) {
    avvikCountEl.textContent = avvikCache.filter(item => item.status !== "Lukket").length;
  }

  const checklistCountEl = document.getElementById("hmsSjekklisterCount");
  if (checklistCountEl) {
    checklistCountEl.textContent = checklistsCache.length;
  }
}

function switchHmsSection(section) {
  document.querySelectorAll(".hms-section").forEach(el => {
    el.style.display = el.id === `hmsSection${section.charAt(0).toUpperCase()}${section.slice(1)}` ? "" : "none";
  });

  document.querySelectorAll(".hms-tile").forEach(tile => {
    tile.classList.toggle("active", tile.dataset.hmsSection === section);
  });
}

document.querySelectorAll(".hms-tile").forEach(tile => {
  tile.addEventListener("click", () => switchHmsSection(tile.dataset.hmsSection));
});

function renderAvvikList() {
  if (!avvikListEl) return;

  updateHmsTileCounts();

  const filter = avvikStatusFilter?.value || "open";
  const visible = avvikCache.filter(item => {
    if (filter === "all") return true;
    if (filter === "Lukket") return item.status === "Lukket";
    return item.status !== "Lukket";
  });

  if (!visible.length) {
    avvikListEl.innerHTML = `<p class="muted">Ingen avvik i denne visningen.</p>`;
    return;
  }

  avvikListEl.innerHTML = visible.map(item => `
    <div class="summary-item avvik-item">
      <div class="avvik-item-top">
        <strong>${escapeHtml(item.category)}${item.department ? ` · ${escapeHtml(item.department)}` : ""}</strong>
        <span class="avvik-tag ${avvikSeverityClass(item.severity)}">${escapeHtml(item.severity)}</span>
        <span class="avvik-tag ${avvikStatusClass(item.status)}">${escapeHtml(item.status)}</span>
      </div>
      <span>${formatNorwegianDate(item.date_occurred)} · Meldt av ${escapeHtml(item.reported_by)}</span>
      <p>${escapeHtml(item.description)}</p>

      <label class="wide-field">
        Tiltak / oppfølging
        <textarea rows="2" class="avvik-field" data-id="${item.id}" data-field="tiltak" placeholder="Hva gjøres for å følge opp?">${escapeHtml(item.tiltak || "")}</textarea>
      </label>

      <div class="avvik-item-controls">
        <label>
          Ansvarlig
          <input type="text" class="avvik-field" data-id="${item.id}" data-field="responsible" value="${escapeHtml(item.responsible || "")}" placeholder="Hvem følger opp?" />
        </label>
        <label>
          Status
          <select class="avvik-field" data-id="${item.id}" data-field="status">
            <option value="Meldt" ${item.status === "Meldt" ? "selected" : ""}>Meldt</option>
            <option value="Under behandling" ${item.status === "Under behandling" ? "selected" : ""}>Under behandling</option>
            <option value="Lukket" ${item.status === "Lukket" ? "selected" : ""}>Lukket</option>
          </select>
        </label>
      </div>
      ${item.status === "Lukket" && item.closed_at ? `<span class="muted">Lukket ${formatNorwegianDate(item.closed_at.slice(0, 10))} av ${escapeHtml(item.closed_by || "")}</span>` : ""}
    </div>
  `).join("");

  avvikListEl.querySelectorAll(".avvik-field").forEach(field => {
    field.addEventListener("change", async () => {
      const id = field.dataset.id;
      const key = field.dataset.field;
      const value = field.value.trim();

      const fields = { [key]: value === "" ? null : value };

      if (key === "status") {
        if (value === "Lukket") {
          fields.closed_at = new Date().toISOString();
          fields.closed_by = currentEmployee?.name || null;
        } else {
          fields.closed_at = null;
          fields.closed_by = null;
        }
      }

      const { error } = await supabaseClient.from("kbfb_avvik").update(fields).eq("id", id);
      if (error) {
        console.error("Kunne ikke oppdatere avvik:", error);
        alert("Kunne ikke lagre endringen.");
        return;
      }

      await loadAvvikFromSupabase();
    });
  });
}

if (avvikStatusFilter) {
  avvikStatusFilter.addEventListener("change", renderAvvikList);
}

loadAvvikFromSupabase();

/* ---------- HMS - SJEKKLISTER (admin-only for nå) ---------- */

let checklistsCache = [];
let checklistCompletionsCache = [];

async function loadChecklistsFromSupabase() {
  const container = document.getElementById("checklistList");
  if (!container) return;

  const { data, error } = await supabaseClient
    .from("kbfb_checklists")
    .select("*")
    .eq("active", true)
    .order("name");

  if (error) {
    console.error("Kunne ikke hente sjekklister:", error);
    container.innerHTML = `<p class="muted">Kunne ikke hente sjekklister.</p>`;
    return;
  }

  checklistsCache = data || [];
  await loadChecklistCompletionsFromSupabase();
  renderChecklists();
  renderChecklistLog();
}

async function loadChecklistCompletionsFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_checklist_completions")
    .select("*")
    .order("completed_at", { ascending: false })
    .limit(200);

  if (error) {
    console.error("Kunne ikke hente sjekkliste-brukslogg:", error);
    return [];
  }

  checklistCompletionsCache = data || [];
  return checklistCompletionsCache;
}

// checklistCompletionsCache is already sorted newest-first, so the first
// match per checklist is its most recent completion.
function lastCompletionFor(checklistId) {
  return checklistCompletionsCache.find(c => c.checklist_id === checklistId) || null;
}

function renderChecklists() {
  const container = document.getElementById("checklistList");
  if (!container) return;

  updateHmsTileCounts();

  if (!checklistsCache.length) {
    container.innerHTML = `<p class="muted">Ingen sjekklister lagt inn ennå.</p>`;
    return;
  }

  const grouped = {};
  checklistsCache.forEach(checklist => {
    const area = checklist.hms_omrade || "Annet";
    if (!grouped[area]) grouped[area] = [];
    grouped[area].push(checklist);
  });

  const areas = Object.keys(grouped).sort();

  container.innerHTML = areas.map(area => `
    <div class="checklist-area">
      <h3>${escapeHtml(area)}</h3>
      ${grouped[area].map(checklist => renderChecklistCard(checklist)).join("")}
    </div>
  `).join("");

  wireChecklistCards();
}

function renderChecklistCard(checklist) {
  const last = lastCompletionFor(checklist.id);
  const lastText = last
    ? `Sist utført: ${formatNorwegianDate(toDateKey(new Date(last.completed_at)))} av ${escapeHtml(last.completed_by)}`
    : "Aldri utført ennå";

  const items = checklist.items || [];

  return `
    <details class="card checklist-card">
      <summary class="section-heading">
        <div>
          <span class="details-toggle-icon">▸</span>
          <h2 style="display: inline;">${escapeHtml(checklist.name)}</h2>
        </div>
      </summary>

      ${checklist.beskrivelse ? `<p class="muted">${escapeHtml(checklist.beskrivelse)}</p>` : ""}

      <div class="checklist-meta">
        <span><strong>Avdeling:</strong> ${escapeHtml(checklist.avdeling)}</span>
        <span><strong>Gjentakelse:</strong> ${escapeHtml(checklist.gjentakelse)}</span>
        ${checklist.gjelder_for ? `<span><strong>Gjelder for:</strong> ${escapeHtml(checklist.gjelder_for)}</span>` : ""}
      </div>
      <p class="muted">${lastText}</p>

      <form class="checklist-run-form" data-checklist-id="${checklist.id}">
        <div class="checklist-items">
          ${items.map(item => `
            <label class="checklist-item">
              <input type="checkbox" data-item-id="${item.id}" />
              <span>${escapeHtml(item.text)}</span>
            </label>
          `).join("")}
        </div>

        <label class="wide-field">
          Notat (valgfritt)
          <input type="text" class="checklist-note-input" placeholder="F.eks. avvik funnet, tiltak..." />
        </label>

        <button class="primary-btn form-button" type="submit">✓ Fullfør sjekkliste</button>
      </form>
    </details>
  `;
}

function wireChecklistCards() {
  document.querySelectorAll(".checklist-run-form").forEach(form => {
    form.addEventListener("submit", async event => {
      event.preventDefault();

      if (typeof currentEmployee === "undefined" || !currentEmployee) return;

      const checklistId = form.dataset.checklistId;
      const checkedItems = Array.from(form.querySelectorAll('input[type="checkbox"]:checked'))
        .map(checkbox => Number(checkbox.dataset.itemId));
      const noteInput = form.querySelector(".checklist-note-input");
      const note = noteInput?.value.trim() || null;

      const { error } = await supabaseClient.from("kbfb_checklist_completions").insert([{
        checklist_id: checklistId,
        completed_by: currentEmployee.name,
        checked_items: checkedItems,
        note
      }]);

      if (error) {
        console.error("Kunne ikke lagre sjekkliste:", error);
        alert("Kunne ikke lagre. Prøv igjen.");
        return;
      }

      await loadChecklistCompletionsFromSupabase();
      renderChecklists();
      renderChecklistLog();
    });
  });
}

function renderChecklistLog() {
  const container = document.getElementById("checklistLog");
  if (!container) return;

  if (!checklistCompletionsCache.length) {
    container.innerHTML = `<p class="muted">Ingen sjekklister fullført ennå.</p>`;
    return;
  }

  container.innerHTML = checklistCompletionsCache.slice(0, 30).map(completion => {
    const checklist = checklistsCache.find(item => item.id === completion.checklist_id);
    const totalItems = checklist?.items?.length || 0;
    const checkedCount = (completion.checked_items || []).length;

    return `
      <div class="summary-item">
        <strong>${escapeHtml(checklist?.name || "Ukjent sjekkliste")}</strong>
        <span>${escapeHtml(completion.completed_by)} · ${formatNorwegianDate(toDateKey(new Date(completion.completed_at)))} · ${checkedCount}/${totalItems} avkrysset</span>
        ${completion.note ? `<span class="muted">${escapeHtml(completion.note)}</span>` : ""}
      </div>
    `;
  }).join("");
}

loadChecklistsFromSupabase();

/* ---------- MIN KONTO (passord + profilbilde) ---------- */

const changePasswordForm = document.getElementById("changePasswordForm");
const changePasswordStatus = document.getElementById("changePasswordStatus");

if (changePasswordForm) {
  changePasswordForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!changePasswordStatus) return;

    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (newPassword !== confirmPassword) {
      changePasswordStatus.textContent = "Passordene er ikke like.";
      return;
    }

    if (newPassword.length < 6) {
      changePasswordStatus.textContent = "Passordet må være minst 6 tegn.";
      return;
    }

    const { error } = await supabaseClient.auth.updateUser({ password: newPassword });

    if (error) {
      console.error("Kunne ikke bytte passord:", error);
      changePasswordStatus.textContent = "Kunne ikke bytte passord. Prøv igjen.";
      return;
    }

    changePasswordStatus.textContent = "Passord byttet ✓";
    changePasswordForm.reset();
  });
}

function renderMyAvatarPreview() {
  const preview = document.getElementById("myAvatarPreview");
  if (!preview || typeof currentEmployee === "undefined" || !currentEmployee) return;

  if (currentEmployee.avatar_url) {
    preview.style.backgroundImage = `url(${currentEmployee.avatar_url})`;
    preview.textContent = "";
  } else {
    preview.style.backgroundImage = "";
    preview.textContent = currentEmployee.name?.[0] || "?";
  }
}

const avatarUploadInput = document.getElementById("avatarUploadInput");
const avatarUploadStatus = document.getElementById("avatarUploadStatus");

async function loadEmployeeAvatars() {
  const { data, error } = await supabaseClient
    .from("kbfb_employees")
    .select("name, avatar_url");

  if (error) {
    console.error("Kunne ikke hente profilbilder:", error);
    return;
  }

  employeeAvatarCache = {};
  (data || []).forEach(emp => {
    if (emp.avatar_url) employeeAvatarCache[emp.name] = emp.avatar_url;
  });

  // This fetch is async and may resolve after other renders already ran
  // with an empty cache (showing initials) - re-run every consumer of
  // avatarSpanFor() now that photos are actually known. Keep this list in
  // sync with wherever avatarSpanFor() gets called from.
  if (typeof applyEmployeeAvatarsToGrid === "function") applyEmployeeAvatarsToGrid();
  if (typeof renderQuickNotes === "function") renderQuickNotes();
  if (typeof renderUserBadge === "function") renderUserBadge();
  if (typeof renderDashboardGreeting === "function") renderDashboardGreeting();
  if (typeof loadTodayShiftsForDashboard === "function") loadTodayShiftsForDashboard();
  if (typeof loadKindMessages === "function") loadKindMessages();
  if (typeof loadMyDirectMessages === "function") loadMyDirectMessages();
  if (typeof renderSupplies === "function") renderSupplies();
  if (typeof renderDashboardKitchenNotes === "function") renderDashboardKitchenNotes();
  if (typeof renderDashboardGreeting === "function") renderDashboardGreeting();
  if (typeof renderSubPeople === "function" && document.getElementById("subPersonList")) renderSubPeople();
  if (typeof renderSubs === "function" && document.getElementById("subTableBody")) renderSubs();
  if (typeof renderSubSummary === "function" && document.getElementById("subSummary")) renderSubSummary();
  if (typeof renderVikarPaySummary === "function" && document.getElementById("vikarPaySummary")) renderVikarPaySummary();
}

// Builds the HTML for a small round avatar next to someone's name -
// their photo if they have one, otherwise their initial.
function avatarSpanFor(name, sizeClass) {
  const url = employeeAvatarCache[name];
  const cls = `avatar${sizeClass ? " " + sizeClass : ""}`;

  if (url) {
    return `<span class="${cls}" style="background-image:url('${url}')"></span>`;
  }

  return `<span class="${cls}">${escapeHtml((name || "?")[0] || "?")}</span>`;
}

// Swaps the initial-letter placeholder avatars on the schedule grid for
// real photos, for anyone who has uploaded one.
function applyEmployeeAvatarsToGrid() {
  document.querySelectorAll(".department-table tbody tr[data-employee]").forEach(row => {
    const url = employeeAvatarCache[row.dataset.employee];
    const avatarSpan = row.querySelector(".person .avatar");
    if (!avatarSpan || !url) return;

    avatarSpan.style.backgroundImage = `url(${url})`;
    avatarSpan.textContent = "";
  });
}

// Admin quick-upload for someone else's avatar (see the "Bilde" column in
// Admin > Ansatte) - for people who keep forgetting to set their own photo
// under "Min konto". No interactive crop step like that one has - just
// auto center-crops to a square, same framing math as that cropper's
// untouched default view, so it still looks right without extra fiddling.
async function adminUploadAvatarForEmployee(employeeId, employeeName, file, labelEl, statusEl) {
  if (statusEl) statusEl.textContent = "Laster opp...";

  const blob = await new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 280;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const baseScale = Math.max(size / img.width, size / img.height);
        const drawW = img.width * baseScale;
        const drawH = img.height * baseScale;
        ctx.drawImage(img, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);
        canvas.toBlob(resolve, "image/png");
      };
      img.onerror = () => resolve(null);
      img.src = reader.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });

  if (!blob) {
    if (statusEl) statusEl.textContent = "Kunne ikke lese bildet.";
    return;
  }

  const filePath = `${employeeId}.png`;

  const { error: uploadError } = await supabaseClient.storage
    .from("avatars")
    .upload(filePath, blob, { upsert: true, contentType: "image/png" });

  if (uploadError) {
    console.error("Kunne ikke laste opp bilde:", uploadError);
    if (statusEl) statusEl.textContent = "Kunne ikke laste opp bilde.";
    return;
  }

  const { data: publicUrlData } = supabaseClient.storage
    .from("avatars")
    .getPublicUrl(filePath);

  const publicUrl = `${publicUrlData.publicUrl}?v=${Date.now()}`;

  const { error: rpcError } = await supabaseClient.rpc("kbfb_admin_update_avatar", {
    target_employee_id: employeeId,
    new_avatar_url: publicUrl
  });

  if (rpcError) {
    console.error("Kunne ikke lagre bilde:", rpcError);
    if (statusEl) statusEl.textContent = "Kunne ikke lagre bilde. Sjekk at du er logget inn som admin.";
    return;
  }

  employeeAvatarCache[employeeName] = publicUrl;
  applyEmployeeAvatarsToGrid();

  // Oppdater også bildet i toppen av ansattkortet på Admin.
  const adminEntry = adminEmployeesCache.find(e => String(e.id) === String(employeeId));
  if (adminEntry) {
    adminEntry.avatar_url = publicUrl;
    refreshEmployeeCardSummary(employeeId);

    const bigPhoto = document.querySelector(`.emp-card[data-emp-id="${employeeId}"] .emp-photo`);
    if (bigPhoto) {
      bigPhoto.style.backgroundImage = `url('${publicUrl}')`;
      bigPhoto.textContent = "";
    }
  }

  const avatarEl = labelEl?.querySelector(".avatar");
  if (avatarEl) {
    avatarEl.style.backgroundImage = `url(${publicUrl})`;
    avatarEl.textContent = "";
  }

  if (statusEl) statusEl.textContent = "Bilde lagret ✓";
}

async function uploadAvatarBlob(blob) {
  if (!avatarUploadStatus || typeof currentEmployee === "undefined" || !currentEmployee) return;

  avatarUploadStatus.textContent = "Laster opp...";

  const filePath = `${currentEmployee.id}.png`;

  const { error: uploadError } = await supabaseClient.storage
    .from("avatars")
    .upload(filePath, blob, { upsert: true, contentType: "image/png" });

  if (uploadError) {
    console.error("Kunne ikke laste opp bilde:", uploadError);
    avatarUploadStatus.textContent = "Kunne ikke laste opp bilde.";
    return;
  }

  const { data: publicUrlData } = supabaseClient.storage
    .from("avatars")
    .getPublicUrl(filePath);

  const publicUrl = `${publicUrlData.publicUrl}?v=${Date.now()}`;

  const { error: rpcError } = await supabaseClient.rpc("kbfb_update_own_avatar", { new_avatar_url: publicUrl });

  if (rpcError) {
    console.error("Kunne ikke lagre bilde:", rpcError);
    avatarUploadStatus.textContent = "Kunne ikke lagre bilde.";
    return;
  }

  currentEmployee.avatar_url = publicUrl;
  employeeAvatarCache[currentEmployee.name] = publicUrl;

  renderMyAvatarPreview();
  applyEmployeeAvatarsToGrid();
  if (typeof renderQuickNotes === "function") renderQuickNotes();
  if (typeof renderUserBadge === "function") renderUserBadge();

  avatarUploadStatus.textContent = "Bilde lagret ✓";
}

/* ---- Avatar cropper: pick a photo, drag to reposition, zoom, save ---- */

let avatarCropperState = null;
const avatarCropCanvas = document.getElementById("avatarCropCanvas");
const avatarCropperSection = document.getElementById("avatarCropperSection");
const avatarZoomSlider = document.getElementById("avatarZoomSlider");
const avatarCropSave = document.getElementById("avatarCropSave");
const avatarCropCancel = document.getElementById("avatarCropCancel");

function clampAvatarCropOffset(state) {
  const size = state.canvas.width;
  const drawW = state.img.width * state.baseScale * state.scale;
  const drawH = state.img.height * state.baseScale * state.scale;
  const maxX = Math.max(0, (drawW - size) / 2);
  const maxY = Math.max(0, (drawH - size) / 2);
  state.offsetX = Math.min(maxX, Math.max(-maxX, state.offsetX));
  state.offsetY = Math.min(maxY, Math.max(-maxY, state.offsetY));
}

function drawAvatarCropper() {
  if (!avatarCropperState) return;
  const { ctx, canvas, img, baseScale, scale, offsetX, offsetY } = avatarCropperState;
  const drawW = img.width * baseScale * scale;
  const drawH = img.height * baseScale * scale;
  const x = canvas.width / 2 - drawW / 2 + offsetX;
  const y = canvas.height / 2 - drawH / 2 + offsetY;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, x, y, drawW, drawH);
}

function openAvatarCropper(file) {
  if (!avatarCropCanvas) return;

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const ctx = avatarCropCanvas.getContext("2d");
      const baseScale = Math.max(
        avatarCropCanvas.width / img.width,
        avatarCropCanvas.height / img.height
      );

      avatarCropperState = {
        img, ctx, canvas: avatarCropCanvas,
        baseScale, scale: 1, offsetX: 0, offsetY: 0,
        dragging: false, lastX: 0, lastY: 0
      };

      if (avatarZoomSlider) avatarZoomSlider.value = 1;
      drawAvatarCropper();
      if (avatarCropperSection) avatarCropperSection.style.display = "grid";
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function closeAvatarCropper() {
  avatarCropperState = null;
  if (avatarCropperSection) avatarCropperSection.style.display = "none";
  if (avatarUploadInput) avatarUploadInput.value = "";
}

function avatarPointerPos(event) {
  const point = event.touches ? event.touches[0] : event;
  return { x: point.clientX, y: point.clientY };
}

if (avatarCropCanvas) {
  avatarCropCanvas.addEventListener("mousedown", event => {
    if (!avatarCropperState) return;
    avatarCropperState.dragging = true;
    const pos = avatarPointerPos(event);
    avatarCropperState.lastX = pos.x;
    avatarCropperState.lastY = pos.y;
  });

  avatarCropCanvas.addEventListener("touchstart", event => {
    if (!avatarCropperState) return;
    avatarCropperState.dragging = true;
    const pos = avatarPointerPos(event);
    avatarCropperState.lastX = pos.x;
    avatarCropperState.lastY = pos.y;
  });

  const moveHandler = event => {
    if (!avatarCropperState || !avatarCropperState.dragging) return;
    event.preventDefault();
    const pos = avatarPointerPos(event);
    avatarCropperState.offsetX += pos.x - avatarCropperState.lastX;
    avatarCropperState.offsetY += pos.y - avatarCropperState.lastY;
    avatarCropperState.lastX = pos.x;
    avatarCropperState.lastY = pos.y;
    clampAvatarCropOffset(avatarCropperState);
    drawAvatarCropper();
  };

  window.addEventListener("mousemove", moveHandler);
  window.addEventListener("touchmove", moveHandler, { passive: false });

  const endHandler = () => {
    if (avatarCropperState) avatarCropperState.dragging = false;
  };

  window.addEventListener("mouseup", endHandler);
  window.addEventListener("touchend", endHandler);
}

if (avatarZoomSlider) {
  avatarZoomSlider.addEventListener("input", () => {
    if (!avatarCropperState) return;
    avatarCropperState.scale = Number(avatarZoomSlider.value);
    clampAvatarCropOffset(avatarCropperState);
    drawAvatarCropper();
  });
}

if (avatarCropCancel) {
  avatarCropCancel.addEventListener("click", closeAvatarCropper);
}

if (avatarCropSave) {
  avatarCropSave.addEventListener("click", () => {
    if (!avatarCropperState) return;

    avatarCropperState.canvas.toBlob(blob => {
      if (blob) uploadAvatarBlob(blob);
      closeAvatarCropper();
    }, "image/png");
  });
}

if (avatarUploadInput) {
  avatarUploadInput.addEventListener("change", () => {
    const file = avatarUploadInput.files?.[0];
    if (file) openAvatarCropper(file);
  });
}

/* ---------- BESTILLINGER ---------- */

const supplyForm = document.getElementById("supplyForm");
const supplyItem = document.getElementById("supplyItem");
const supplyPriority = document.getElementById("supplyPriority");
const supplyOpenList = document.getElementById("supplyOpenList");
const supplyOrderedList = document.getElementById("supplyOrderedList");
const supplyOrderedSection = document.getElementById("supplyOrderedSection");
const supplyDeclinedList = document.getElementById("supplyDeclinedList");
const supplyDeclinedSection = document.getElementById("supplyDeclinedSection");

let suppliesCache = [];

const supplyPriorityLabel = {
  haster: "🔥 Haster",
  snart: "⚠️ Trengs snart",
  nice_to_have: "🙂 Hadde vært fint å ha"
};

const supplyPriorityRank = { haster: 0, snart: 1, nice_to_have: 2 };

async function loadSuppliesFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_supplies")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Kunne ikke hente bestillinger:", error);
    return [];
  }

  suppliesCache = data || [];
  return suppliesCache;
}

// "14. des." - med årstall bare hvis det ikke er i år.
function supplyDate(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  const options = { day: "numeric", month: "short" };
  if (date.getFullYear() !== new Date().getFullYear()) options.year = "numeric";
  return date.toLocaleDateString("nb-NO", options);
}

function renderSupplies() {
  if (!supplyOpenList) return;

  const isAdmin = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;
  const open = [...suppliesCache.filter(s => !s.ordered && !s.declined)]
    .sort((a, b) => (supplyPriorityRank[a.priority] ?? 1) - (supplyPriorityRank[b.priority] ?? 1));
  const ordered = suppliesCache.filter(s => s.ordered);
  const declined = suppliesCache.filter(s => s.declined);

  supplyOpenList.innerHTML = open.length
    ? `<div class="supply-list">${open.map(s => `
      <div class="supply-item${s.priority === "haster" ? " urgent" : s.priority === "snart" ? " soon" : ""}">
        <div class="supply-item-top">
          <span class="supply-item-name">${escapeHtml(s.item)}</span>
          <span class="supply-priority-badge ${s.priority}">${supplyPriorityLabel[s.priority] || ""}</span>
        </div>
        <div class="supply-meta">${avatarSpanFor(s.requested_by, "avatar-tiny")}Meldt av ${escapeHtml(s.requested_by)} · ${supplyDate(s.created_at)}</div>
        ${isAdmin ? `
          <div class="supply-actions">
            <button class="secondary-btn" type="button" data-mark-ordered="${s.id}">Merk som bestilt</button>
            <button class="secondary-btn" type="button" data-decline-supply="${s.id}">Avslå</button>
            <button class="secondary-btn" type="button" data-delete-supply="${s.id}">Fjern</button>
          </div>
          <div class="supply-inline-form" data-order-box="${s.id}" style="display: none;">
            <input type="text" placeholder="Kommentar (valgfritt)..." data-order-note-input="${s.id}" />
            <button class="secondary-btn" type="button" data-confirm-order="${s.id}" style="width: fit-content;">Bekreft bestilling</button>
          </div>
          <div class="supply-inline-form" data-decline-box="${s.id}" style="display: none;">
            <input type="text" placeholder="Grunn (valgfritt)..." data-decline-note-input="${s.id}" />
            <button class="secondary-btn" type="button" data-confirm-decline="${s.id}" style="width: fit-content;">Bekreft avslag</button>
          </div>
        ` : ""}
      </div>
    `).join("")}</div>`
    : `<p class="muted">Ingenting meldt inn ennå. 🎉</p>`;

  if (supplyOrderedSection) {
    supplyOrderedSection.style.display = ordered.length ? "" : "none";
  }

  if (supplyOrderedList) {
    supplyOrderedList.innerHTML = `<div class="supply-list">${ordered.map(s => `
      <div class="supply-item done">
        <div class="supply-item-top">
          <span class="supply-item-name">✓ ${escapeHtml(s.item)}</span>
          <span class="supply-status-tag ordered">Bestilt</span>
        </div>
        <div class="supply-meta">${avatarSpanFor(s.requested_by, "avatar-tiny")}Meldt av ${escapeHtml(s.requested_by)} · ${supplyDate(s.created_at)}${s.ordered_at ? ` · Bestilt ${supplyDate(s.ordered_at)}` : ""}${s.admin_note ? ` · ${escapeHtml(s.admin_note)}` : ""}</div>
        ${isAdmin ? `<div class="supply-actions"><button class="secondary-btn" type="button" data-delete-supply="${s.id}">Fjern</button></div>` : ""}
      </div>
    `).join("")}</div>`;
  }

  if (supplyDeclinedSection) {
    supplyDeclinedSection.style.display = declined.length ? "" : "none";
  }

  if (supplyDeclinedList) {
    supplyDeclinedList.innerHTML = `<div class="supply-list">${declined.map(s => `
      <div class="supply-item done">
        <div class="supply-item-top">
          <span class="supply-item-name">${escapeHtml(s.item)}</span>
          <span class="supply-status-tag declined">Avslått</span>
        </div>
        <div class="supply-meta">${avatarSpanFor(s.requested_by, "avatar-tiny")}Meldt av ${escapeHtml(s.requested_by)} · ${supplyDate(s.created_at)}${s.declined_at ? ` · Avslått ${supplyDate(s.declined_at)}` : ""}${s.admin_note ? ` · ${escapeHtml(s.admin_note)}` : ""}</div>
        ${isAdmin ? `<div class="supply-actions"><button class="secondary-btn" type="button" data-delete-supply="${s.id}">Fjern</button></div>` : ""}
      </div>
    `).join("")}</div>`;
  }

  document.querySelectorAll("[data-mark-ordered]").forEach(button => {
    button.addEventListener("click", () => {
      const box = document.querySelector(`[data-order-box="${button.dataset.markOrdered}"]`);
      if (box) box.style.display = "grid";
    });
  });

  document.querySelectorAll("[data-confirm-order]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.confirmOrder;
      const noteInput = document.querySelector(`[data-order-note-input="${id}"]`);
      const note = noteInput?.value.trim() || null;

      button.disabled = true;
      const { error } = await supabaseClient
        .from("kbfb_supplies")
        .update({ ordered: true, ordered_at: new Date().toISOString(), admin_note: note })
        .eq("id", id);

      if (error) {
        alert("Kunne ikke merke som bestilt: " + error.message);
        button.disabled = false;
        return;
      }

      await loadSuppliesFromSupabase();
      renderSupplies();
    });
  });

  document.querySelectorAll("[data-decline-supply]").forEach(button => {
    button.addEventListener("click", () => {
      const box = document.querySelector(`[data-decline-box="${button.dataset.declineSupply}"]`);
      if (box) box.style.display = "grid";
    });
  });

  document.querySelectorAll("[data-confirm-decline]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.confirmDecline;
      const noteInput = document.querySelector(`[data-decline-note-input="${id}"]`);
      const note = noteInput?.value.trim() || null;

      button.disabled = true;
      const { error } = await supabaseClient
        .from("kbfb_supplies")
        .update({ declined: true, declined_at: new Date().toISOString(), admin_note: note })
        .eq("id", id);

      if (error) {
        alert("Kunne ikke avslå: " + error.message);
        button.disabled = false;
        return;
      }

      await loadSuppliesFromSupabase();
      renderSupplies();
    });
  });

  document.querySelectorAll("[data-delete-supply]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      const { error } = await supabaseClient
        .from("kbfb_supplies")
        .delete()
        .eq("id", button.dataset.deleteSupply);

      if (error) {
        alert("Kunne ikke fjerne: " + error.message);
        button.disabled = false;
        return;
      }

      await loadSuppliesFromSupabase();
      renderSupplies();
    });
  });
}

if (supplyForm) {
  supplyForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (typeof currentEmployee === "undefined" || !currentEmployee) {
      alert("Fant ikke innlogget bruker. Prøv å laste siden på nytt.");
      return;
    }

    const { error } = await supabaseClient
      .from("kbfb_supplies")
      .insert([{
        item: supplyItem.value.trim(),
        requested_by: currentEmployee.name,
        priority: supplyPriority?.value || "nice_to_have"
      }]);

    if (error) {
      console.error("Kunne ikke legge til bestilling:", error);
      alert("Kunne ikke legge til. Prøv igjen.");
      return;
    }

    supplyForm.reset();
    await loadSuppliesFromSupabase();
    renderSupplies();
  });
}

async function initializeSupplies() {
  if (!supplyOpenList) return;
  await loadSuppliesFromSupabase();
  renderSupplies();
}

initializeSupplies();

/* ---------- ÅRSHJUL ----------
   A circular SVG wheel, one per rolle-variant (Leder / Pedagogisk leder /
   Assistent) - admin fills in innhold via the form, everyone else just
   browses. "Rammen" (the wheel itself) works with zero items in it; each
   month wedge just shows empty until something's added. */

const NORWEGIAN_MONTHS = [
  "Januar", "Februar", "Mars", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Desember"
];

// Soft seasonal colors, reusing the same palette as personal vaktplan
// colors elsewhere in the app - winter/spring/summer/høst.
const ARSHJUL_MONTH_COLORS = [
  "#bfdbfe", "#bfdbfe", // jan, feb - vinter (blå)
  "#bbf7d0", "#bbf7d0", "#bbf7d0", // mar-mai - vår (grønn)
  "#fde68a", "#fde68a", "#fde68a", // jun-aug - sommer (gul)
  "#fed7aa", "#fed7aa", "#fed7aa", // sep-nov - høst (oransje)
  "#bfdbfe" // des - vinter (blå)
];

let arshjulItemsCache = [];
let arshjulSubitemsCache = [];
let arshjulSelectedVariant = "Leder";
let arshjulSelectedMonth = null;
let arshjulOpenSubitemIds = new Set();
let arshjulOpenNotatIds = new Set();

// Pedagogisk leder is the one variant that isn't one shared wheel - each
// pedagog gets their own separate årshjul + rutiner (own content, own
// checkmarks), picked here. null outside that variant, or before a
// pedagog has been picked/known yet.
let arshjulSelectedOwner = null;

// Who the Pedagogisk leder owner-picker offers: everyone currently in
// that role tier (not hardcoded names) who hasn't been opted out via
// "Årshjul?" in Admin (arshjul_enabled - for someone who's genuinely a
// pedagog but doesn't need their own wheel, without misrepresenting
// their actual role to make them disappear).
function pedagogiskLederEmployees() {
  return employeesCache.filter(e => {
    const role = (e.role || "").toLowerCase();
    const isPedagog = role.includes("pedagog") || role.includes("pedleder") || role.includes("avdelingsleder");
    return isPedagog && e.arshjul_enabled !== false;
  });
}

// Pedagog / Pedleder / Avdelingsleder are all the same tier in this
// barnehage (a department lead is also the pedagogical leader).
function employeeIsPedagogiskLederTier() {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  const role = (currentEmployee.role || "").toLowerCase();
  return role.includes("pedagog") || role.includes("pedleder") || role.includes("avdelingsleder");
}

function employeeIsAssistentTier() {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  return (currentEmployee.role || "").toLowerCase().includes("assistent");
}

// Leder (admin) can edit every variant. Pedagogisk leder can edit the
// Pedagogisk leder + Assistent wheels/rutiner (not Leder). Assistent can
// only edit their own Assistent wheel/rutiner. Vikar/Gjest/anyone else: none.
// Doesn't apply to Pedagogisk leder items/rutiner themselves anymore (those
// are per-person - see canEditArshjulOwner) - only to the shared Leder and
// Assistent variants, and to whether someone belongs to the tier at all.
function canEditArshjulVariant(variant) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  if (currentEmployee.is_admin) return true;

  if (variant === "Pedagogisk leder") return employeeIsPedagogiskLederTier();
  if (variant === "Assistent") return employeeIsPedagogiskLederTier() || employeeIsAssistentTier();
  return false;
}

// Whether the current user can edit one specific Pedagogisk leder item/
// rutine (own årshjul, separate per pedagog) - only that pedagog
// themselves, or admin. ownerName null means it's not a per-person row
// (Leder/Assistent) - falls back to the shared-tier check above.
function canEditArshjulOwner(variant, ownerName) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  if (currentEmployee.is_admin) return true;
  if (ownerName) return currentEmployee.name === ownerName;
  return canEditArshjulVariant(variant);
}

// Årsplan is one shared document for the whole barnehage (not per
// wheel-variant) - Leder, pedagogene (Pedagog/Pedleder/Avdelingsleder) og
// assistenter kan alle komme med innspill (redigeringer vises som rødt
// innsatt tekst inntil noen godkjenner/nullstiller dem - se
// diffArsplanWords), everyone else can only read it.
function canEditArsplan() {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return false;
  return !!currentEmployee.is_admin || employeeIsPedagogiskLederTier() || employeeIsAssistentTier();
}

function arshjulPolarPoint(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
}

function arshjulWedgePath(cx, cy, r, startAngle, endAngle) {
  const p1 = arshjulPolarPoint(cx, cy, r, startAngle);
  const p2 = arshjulPolarPoint(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx},${cy} L ${p1.x},${p1.y} A ${r},${r} 0 ${largeArc} 1 ${p2.x},${p2.y} Z`;
}

async function loadArshjulItemsFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_arshjul_items")
    .select("*")
    .order("month");

  if (error) {
    console.error("Kunne ikke hente årshjul:", error);
    return [];
  }

  arshjulItemsCache = data || [];
  return arshjulItemsCache;
}

async function loadArshjulSubitemsFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_arshjul_subitems")
    .select("*")
    .order("created_at");

  if (error) {
    console.error("Kunne ikke hente sjekkpunkter:", error);
    return [];
  }

  arshjulSubitemsCache = data || [];
  return arshjulSubitemsCache;
}

async function refreshArshjulData() {
  await Promise.all([loadArshjulItemsFromSupabase(), loadArshjulSubitemsFromSupabase()]);
  renderArshjulWheel();
  renderArshjulMonthDetail();
}

function itemsForArshjulMonth(variant, month) {
  return arshjulItemsCache.filter(item =>
    item.variant === variant &&
    item.month === month &&
    (variant !== "Pedagogisk leder" || item.owner_name === arshjulSelectedOwner)
  );
}

function subitemsForArshjulItem(itemId) {
  return arshjulSubitemsCache.filter(sub => sub.arshjul_item_id === itemId);
}

function renderArshjulWheel() {
  const container = document.getElementById("arshjulWheel");
  if (!container) return;

  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const r = 140;

  const wedges = NORWEGIAN_MONTHS.map((name, index) => {
    const month = index + 1;
    const midAngle = index * 30;
    const startAngle = midAngle - 15;
    const endAngle = midAngle + 15;
    const labelPoint = arshjulPolarPoint(cx, cy, r * 0.68, midAngle);
    const hasItems = itemsForArshjulMonth(arshjulSelectedVariant, month).length > 0;
    const isSelected = arshjulSelectedMonth === month;

    return `
      <path
        d="${arshjulWedgePath(cx, cy, r, startAngle, endAngle)}"
        fill="${ARSHJUL_MONTH_COLORS[index]}"
        class="arshjul-wedge${isSelected ? " selected" : ""}"
        data-month="${month}"
        stroke="#fffdf7"
        stroke-width="2"
      ></path>
      <text x="${labelPoint.x}" y="${labelPoint.y}" class="arshjul-month-label" text-anchor="middle" data-month="${month}">${name.slice(0, 3)}</text>
      ${hasItems ? `<circle cx="${labelPoint.x}" cy="${labelPoint.y + 14}" r="4" class="arshjul-dot" data-month="${month}"></circle>` : ""}
    `;
  }).join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${size} ${size}" class="arshjul-svg">
      ${wedges}
      <circle cx="${cx}" cy="${cy}" r="46" class="arshjul-center"></circle>
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="arshjul-center-label">${escapeHtml(arshjulSelectedVariant === "Pedagogisk leder" && arshjulSelectedOwner ? arshjulSelectedOwner : arshjulSelectedVariant)}</text>
    </svg>
  `;

  container.querySelectorAll("[data-month]").forEach(el => {
    el.addEventListener("click", () => selectArshjulMonth(Number(el.dataset.month)));
  });
}

function renderArshjulMonthDetail() {
  const titleEl = document.getElementById("arshjulMonthTitle");
  const listEl = document.getElementById("arshjulMonthItems");
  if (!titleEl || !listEl) return;

  const canEdit = canEditArshjulOwner(arshjulSelectedVariant, arshjulSelectedVariant === "Pedagogisk leder" ? arshjulSelectedOwner : null);

  if (!arshjulSelectedMonth) {
    titleEl.textContent = "Velg en måned";
    listEl.innerHTML = `<p class="muted">Trykk på en måned i hjulet for å se hva som skjer da.</p>`;
    const addFormEl = document.getElementById("arshjulAddForm");
    if (addFormEl) addFormEl.style.display = canEdit ? "" : "none";
    return;
  }

  titleEl.textContent = `${NORWEGIAN_MONTHS[arshjulSelectedMonth - 1]} - ${arshjulSelectedVariant === "Pedagogisk leder" && arshjulSelectedOwner ? arshjulSelectedOwner : arshjulSelectedVariant}`;

  const items = itemsForArshjulMonth(arshjulSelectedVariant, arshjulSelectedMonth);

  listEl.innerHTML = items.length
    ? items.map(item => {
      const subitems = subitemsForArshjulItem(item.id);
      const doneCount = subitems.filter(sub => sub.completed).length;
      const isOpen = arshjulOpenSubitemIds.has(String(item.id));
      const notatOpen = !!item.notat || arshjulOpenNotatIds.has(String(item.id));

      return `
      <div class="summary-item arshjul-item${item.completed ? " arshjul-item-completed" : ""}">
        <label class="arshjul-item-check">
          <input type="checkbox" data-arshjul-toggle-id="${item.id}" ${item.completed ? "checked" : ""} ${canEdit ? "" : "disabled"} />
          <strong>${escapeHtml(item.title)}</strong>
        </label>
        ${item.description ? `<span>${escapeHtml(item.description)}</span>` : ""}
        ${canEdit
          ? (notatOpen
              ? `<input type="text" class="arshjul-notat-input" data-arshjul-notat-id="${item.id}" value="${escapeHtml(item.notat || "")}" placeholder="Notat (valgfritt)" />`
              : `<button class="arshjul-inline-btn" type="button" data-arshjul-add-notat-id="${item.id}">+ notat</button>`)
          : (item.notat ? `<span class="muted">📝 ${escapeHtml(item.notat)}</span>` : "")}
        ${(subitems.length || isOpen) ? `
          <details class="arshjul-subitems" data-arshjul-subitems-id="${item.id}" ${isOpen ? "open" : ""}>
            <summary><span class="details-toggle-icon">▸</span> Sjekkliste${subitems.length ? ` (${doneCount}/${subitems.length})` : ""}</summary>
            <div class="arshjul-subitem-list">
              ${subitems.map(sub => `
                <label class="arshjul-subitem${sub.completed ? " arshjul-subitem-completed" : ""}">
                  <input type="checkbox" data-arshjul-subitem-toggle-id="${sub.id}" ${sub.completed ? "checked" : ""} ${canEdit ? "" : "disabled"} />
                  <span>${escapeHtml(sub.text)}</span>
                  ${canEdit ? `<button class="kitchen-delete" type="button" data-arshjul-subitem-delete-id="${sub.id}">✕</button>` : ""}
                </label>
              `).join("")}
            </div>
            ${canEdit ? `
              <form class="arshjul-subitem-form" data-arshjul-subitem-form-id="${item.id}">
                <input type="text" placeholder="Nytt sjekkpunkt..." required />
                <button type="submit" class="secondary-btn">Legg til</button>
              </form>
            ` : ""}
          </details>
        ` : (canEdit ? `<button class="arshjul-inline-btn" type="button" data-arshjul-add-subitems-id="${item.id}">+ sjekkliste</button>` : "")}
        ${canEdit ? `
          <div class="arshjul-item-controls">
            <span class="arshjul-move-label">Flytt til:</span>
            <select class="arshjul-move-select" data-arshjul-move-id="${item.id}">
              ${NORWEGIAN_MONTHS.map((name, idx) => `<option value="${idx + 1}" ${idx + 1 === item.month ? "selected" : ""}>${name}</option>`).join("")}
            </select>
            ${typeof currentEmployee !== "undefined" && currentEmployee?.is_admin ? `
              <select class="arshjul-move-select" data-arshjul-copy-id="${item.id}" title="Kopier til oppgavene til et møte" aria-label="Ta opp på møte">
                <option value="">↗ Ta opp på…</option>
                ${TASK_MEETING_PROJECTS.map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("")}
              </select>
            ` : ""}
            <button class="secondary-btn arshjul-edit-btn" type="button" data-arshjul-edit-id="${item.id}">Rediger</button>
            <button class="kitchen-delete" type="button" data-arshjul-delete-id="${item.id}">Slett</button>
          </div>
        ` : ""}
      </div>
    `;
    }).join("")
    : `<p class="muted">Ingenting lagt inn for denne måneden ennå.</p>`;

  listEl.querySelectorAll("[data-arshjul-toggle-id]").forEach(checkbox => {
    checkbox.addEventListener("change", async () => {
      const id = checkbox.dataset.arshjulToggleId;

      const { error } = await supabaseClient
        .from("kbfb_arshjul_items")
        .update({ completed: checkbox.checked })
        .eq("id", id);

      if (error) {
        console.error("Kunne ikke oppdatere årshjul-punkt:", error);
        checkbox.checked = !checkbox.checked;
        return;
      }

      await refreshArshjulData();
    });
  });

  listEl.querySelectorAll("[data-arshjul-notat-id]").forEach(input => {
    input.addEventListener("change", async () => {
      const id = input.dataset.arshjulNotatId;
      const notat = input.value.trim() || null;

      const { error } = await supabaseClient
        .from("kbfb_arshjul_items")
        .update({ notat })
        .eq("id", id);

      if (error) {
        console.error("Kunne ikke lagre notat:", error);
        alert("Kunne ikke lagre notatet. Prøv igjen.");
        return;
      }

      await loadArshjulItemsFromSupabase();
    });
  });

  // "Ta opp på ledermøte" o.l.: kopierer punktet til Oppgaver under valgt
  // møtemappe. Originalen blir stående i årshjulet.
  listEl.querySelectorAll("[data-arshjul-copy-id]").forEach(select => {
    select.addEventListener("change", async () => {
      const project = select.value;
      const first = select.options[0];
      if (!project) return;
      select.value = "";

      const item = arshjulItemsCache.find(candidate => String(candidate.id) === String(select.dataset.arshjulCopyId));
      if (!item) return;

      const { data: existing, error: lookupError } = await supabaseClient
        .from("kbfb_tasks")
        .select("id")
        .eq("project", project)
        .eq("text", item.title)
        .eq("completed", false)
        .limit(1);

      let result = "✓ Kopiert";
      if (lookupError) {
        console.error("Kunne ikke sjekke oppgaver:", lookupError);
        result = "! Feilet";
      } else if (existing?.length) {
        result = "✓ Finnes fra før";
      } else {
        const { error } = await supabaseClient.from("kbfb_tasks").insert([{
          project,
          text: item.title,
          note: item.notat || item.description || null,
          due_date: null,
          priority: 4
        }]);

        if (error) {
          console.error("Kunne ikke kopiere til oppgaver:", error);
          result = "! Feilet";
        }
      }

      first.textContent = result;
      setTimeout(() => {
        if (first.isConnected) first.textContent = "↗ Ta opp på…";
      }, 2000);
    });
  });

  listEl.querySelectorAll("[data-arshjul-edit-id]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.arshjulEditId;
      const item = arshjulItemsCache.find(candidate => String(candidate.id) === String(id));
      if (!item) return;

      document.getElementById("arshjulEditId").value = item.id;
      document.getElementById("arshjulItemMonth").value = String(item.month);
      document.getElementById("arshjulItemTitle").value = item.title;
      document.getElementById("arshjulItemDescription").value = item.description || "";

      document.getElementById("arshjulFormHeading").textContent = "Rediger punkt";
      document.getElementById("arshjulFormSubmit").textContent = "Lagre endring";
      document.getElementById("arshjulFormCancel").style.display = "";

      document.getElementById("arshjulAddForm").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  listEl.querySelectorAll("[data-arshjul-add-subitems-id]").forEach(button => {
    button.addEventListener("click", () => {
      arshjulOpenSubitemIds.add(String(button.dataset.arshjulAddSubitemsId));
      renderArshjulMonthDetail();
    });
  });

  listEl.querySelectorAll("[data-arshjul-add-notat-id]").forEach(button => {
    button.addEventListener("click", () => {
      arshjulOpenNotatIds.add(String(button.dataset.arshjulAddNotatId));
      renderArshjulMonthDetail();
    });
  });

  listEl.querySelectorAll("[data-arshjul-move-id]").forEach(select => {
    select.addEventListener("click", event => event.stopPropagation());
    select.addEventListener("change", async () => {
      const id = select.dataset.arshjulMoveId;
      const newMonth = Number(select.value);

      const { error } = await supabaseClient
        .from("kbfb_arshjul_items")
        .update({ month: newMonth })
        .eq("id", id);

      if (error) {
        console.error("Kunne ikke flytte årshjul-punkt:", error);
        alert("Kunne ikke flytte punktet. Prøv igjen.");
        return;
      }

      arshjulSelectedMonth = newMonth;
      await refreshArshjulData();
    });
  });

  listEl.querySelectorAll("[data-arshjul-delete-id]").forEach(button => {
    button.addEventListener("click", async event => {
      event.stopPropagation();
      await supabaseClient.from("kbfb_arshjul_items").delete().eq("id", button.dataset.arshjulDeleteId);
      await refreshArshjulData();
    });
  });

  listEl.querySelectorAll("[data-arshjul-subitems-id]").forEach(details => {
    details.addEventListener("toggle", () => {
      const id = details.dataset.arshjulSubitemsId;
      if (details.open) arshjulOpenSubitemIds.add(id);
      else arshjulOpenSubitemIds.delete(id);
    });
  });

  listEl.querySelectorAll("[data-arshjul-subitem-toggle-id]").forEach(checkbox => {
    checkbox.addEventListener("change", async () => {
      const id = checkbox.dataset.arshjulSubitemToggleId;

      const { error } = await supabaseClient
        .from("kbfb_arshjul_subitems")
        .update({ completed: checkbox.checked })
        .eq("id", id);

      if (error) {
        console.error("Kunne ikke oppdatere sjekkpunkt:", error);
        checkbox.checked = !checkbox.checked;
        return;
      }

      await refreshArshjulData();
    });
  });

  listEl.querySelectorAll("[data-arshjul-subitem-delete-id]").forEach(button => {
    button.addEventListener("click", async event => {
      event.preventDefault();
      await supabaseClient.from("kbfb_arshjul_subitems").delete().eq("id", button.dataset.arshjulSubitemDeleteId);
      await refreshArshjulData();
    });
  });

  listEl.querySelectorAll("[data-arshjul-subitem-form-id]").forEach(form => {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const input = form.querySelector("input[type=text]");
      const text = input.value.trim();
      if (!text) return;

      const itemId = form.dataset.arshjulSubitemFormId;
      arshjulOpenSubitemIds.add(String(itemId));

      const { error } = await supabaseClient.from("kbfb_arshjul_subitems").insert([{
        arshjul_item_id: itemId,
        text
      }]);

      if (error) {
        console.error("Kunne ikke legge til sjekkpunkt:", error);
        alert("Kunne ikke lagre sjekkpunktet. Prøv igjen.");
        return;
      }

      await refreshArshjulData();
    });
  });

  const monthSelect = document.getElementById("arshjulItemMonth");
  if (monthSelect) monthSelect.value = String(arshjulSelectedMonth);

  const addFormEl = document.getElementById("arshjulAddForm");
  if (addFormEl) addFormEl.style.display = canEdit ? "" : "none";
}

function selectArshjulMonth(month) {
  arshjulSelectedMonth = month;
  renderArshjulWheel();
  renderArshjulMonthDetail();
}

// Which pedagog's wheel shows by default when switching to Pedagogisk
// leder: yourself if you're one of them, otherwise whoever's first -
// keeps the current pick if it's still valid (e.g. flipping to another
// variant and back shouldn't reset it).
function updateArshjulOwnerToggle() {
  const toggleEl = document.getElementById("arshjulOwnerToggle");
  const hintEl = document.getElementById("arshjulOwnerHint");
  if (!toggleEl) return;

  if (arshjulSelectedVariant !== "Pedagogisk leder") {
    toggleEl.style.display = "none";
    if (hintEl) hintEl.style.display = "none";
    arshjulSelectedOwner = null;
    return;
  }

  const pedagoger = pedagogiskLederEmployees();
  const me = typeof currentEmployee !== "undefined" ? currentEmployee : null;

  if (!arshjulSelectedOwner || !pedagoger.some(e => e.name === arshjulSelectedOwner)) {
    const self = pedagoger.find(e => e.name === me?.name);
    arshjulSelectedOwner = self ? self.name : (pedagoger[0]?.name || null);
  }

  toggleEl.style.display = pedagoger.length ? "" : "none";
  if (hintEl) hintEl.style.display = pedagoger.length ? "" : "none";

  toggleEl.innerHTML = pedagoger.map(e => `
    <button type="button" class="${e.name === arshjulSelectedOwner ? "primary-btn" : "secondary-btn"}" data-owner="${escapeHtml(e.name)}">${escapeHtml(e.name)}</button>
  `).join("");

  toggleEl.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      arshjulSelectedOwner = button.dataset.owner;
      updateArshjulOwnerToggle();
      renderArshjulWheel();
      renderArshjulMonthDetail();
      renderRoutines();
    });
  });
}

function selectArshjulVariant(variant) {
  arshjulSelectedVariant = variant;

  document.querySelectorAll("#arshjulVariantToggle button").forEach(button => {
    const isActive = button.dataset.variant === variant;
    button.className = isActive ? "primary-btn" : "secondary-btn";
  });

  updateArshjulOwnerToggle();
  renderArshjulWheel();
  renderArshjulMonthDetail();
  renderRoutines();
}

let routinesCache = [];
const ROUTINE_FREQUENCIES = ["Daglig", "Ukentlig", "Månedlig"];

async function loadRoutinesFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_arshjul_routines")
    .select("*")
    .order("created_at");

  if (error) {
    console.error("Kunne ikke hente rutiner:", error);
    return [];
  }

  routinesCache = data || [];
  return routinesCache;
}

function renderRoutines() {
  const isPersonal = arshjulSelectedVariant === "Pedagogisk leder";
  const canEdit = canEditArshjulOwner(arshjulSelectedVariant, isPersonal ? arshjulSelectedOwner : null);

  ROUTINE_FREQUENCIES.forEach(frequency => {
    const listEl = document.getElementById(`routineList${frequency}`);
    if (!listEl) return;

    const items = routinesCache.filter(r =>
      r.variant === arshjulSelectedVariant &&
      r.frequency === frequency &&
      (!isPersonal || r.owner_name === arshjulSelectedOwner)
    );

    listEl.innerHTML = items.length
      ? items.map(item => `
        <div class="routine-item">
          <label class="routine-item-check">
            <input type="checkbox" data-routine-toggle-id="${item.id}" ${item.completed ? "checked" : ""} ${canEdit ? "" : "disabled"} />
            <span${item.completed ? ` class="routine-item-done"` : ""}>${escapeHtml(item.title)}</span>
          </label>
          ${canEdit ? `<button class="routine-delete-btn" type="button" data-routine-delete-id="${item.id}" title="Slett">×</button>` : ""}
        </div>
      `).join("")
      : `<p class="muted">Ingenting lagt inn ennå.</p>`;

    listEl.querySelectorAll("[data-routine-toggle-id]").forEach(checkbox => {
      checkbox.addEventListener("change", async () => {
        const { error } = await supabaseClient
          .from("kbfb_arshjul_routines")
          .update({ completed: checkbox.checked })
          .eq("id", checkbox.dataset.routineToggleId);

        if (error) {
          console.error("Kunne ikke oppdatere rutine:", error);
          checkbox.checked = !checkbox.checked;
          return;
        }

        await loadRoutinesFromSupabase();
        renderRoutines();
      });
    });

    listEl.querySelectorAll("[data-routine-delete-id]").forEach(button => {
      button.addEventListener("click", async () => {
        if (!confirm("Slette denne rutinen?")) return;

        const { error } = await supabaseClient
          .from("kbfb_arshjul_routines")
          .delete()
          .eq("id", button.dataset.routineDeleteId);

        if (error) {
          console.error("Kunne ikke slette rutine:", error);
          alert("Kunne ikke slette. Prøv igjen.");
          return;
        }

        await loadRoutinesFromSupabase();
        renderRoutines();
      });
    });
  });

  const addFormEl = document.getElementById("routineAddForm");
  if (addFormEl) addFormEl.style.display = canEdit ? "" : "none";
}

function initializeRoutineForm() {
  const form = document.getElementById("routineForm");
  if (!form) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const frequency = document.getElementById("routineFrequency").value;
    const title = document.getElementById("routineTitle").value.trim();

    const { error } = await supabaseClient.from("kbfb_arshjul_routines").insert([{
      variant: arshjulSelectedVariant,
      frequency,
      title,
      owner_name: arshjulSelectedVariant === "Pedagogisk leder" ? arshjulSelectedOwner : null
    }]);

    if (error) {
      console.error("Kunne ikke legge til rutine:", error);
      alert("Kunne ikke lagre. Prøv igjen.");
      return;
    }

    form.reset();
    await loadRoutinesFromSupabase();
    renderRoutines();
  });
}

async function initializeArshjul() {
  const wheelEl = document.getElementById("arshjulWheel");
  if (!wheelEl) return;

  const monthSelect = document.getElementById("arshjulItemMonth");
  if (monthSelect && !monthSelect.options.length) {
    monthSelect.innerHTML = NORWEGIAN_MONTHS.map((name, index) =>
      `<option value="${index + 1}">${name}</option>`
    ).join("");
  }

  document.querySelectorAll("#arshjulVariantToggle button").forEach(button => {
    button.addEventListener("click", () => selectArshjulVariant(button.dataset.variant));
  });

  updateArshjulOwnerToggle();
  await refreshArshjulData();

  await loadRoutinesFromSupabase();
  renderRoutines();
  initializeRoutineForm();

  const addForm = document.getElementById("arshjulItemForm");
  const cancelBtn = document.getElementById("arshjulFormCancel");

  function resetArshjulFormToAddMode() {
    addForm.reset();
    document.getElementById("arshjulEditId").value = "";
    document.getElementById("arshjulFormHeading").textContent = "+ Legg til punkt";
    document.getElementById("arshjulFormSubmit").textContent = "Legg til";
    cancelBtn.style.display = "none";
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", resetArshjulFormToAddMode);
  }

  if (addForm) {
    addForm.addEventListener("submit", async event => {
      event.preventDefault();

      const editId = document.getElementById("arshjulEditId").value;
      const month = Number(document.getElementById("arshjulItemMonth").value);
      const title = document.getElementById("arshjulItemTitle").value.trim();
      const description = document.getElementById("arshjulItemDescription").value.trim() || null;

      const { error } = editId
        ? await supabaseClient.from("kbfb_arshjul_items").update({ month, title, description }).eq("id", editId)
        : await supabaseClient.from("kbfb_arshjul_items").insert([{
            variant: arshjulSelectedVariant,
            month,
            title,
            description,
            owner_name: arshjulSelectedVariant === "Pedagogisk leder" ? arshjulSelectedOwner : null
          }]);

      if (error) {
        console.error("Kunne ikke lagre årshjul-punkt:", error);
        alert("Kunne ikke lagre. Prøv igjen.");
        return;
      }

      resetArshjulFormToAddMode();
      document.getElementById("arshjulItemMonth").value = String(month);
      arshjulSelectedMonth = month;

      await refreshArshjulData();
    });
  }
}

initializeArshjul();

let arsplanSectionsCache = [];
let arsplanEditingIds = new Set();

async function loadArsplanFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_arsplan_sections")
    .select("*")
    .order("sort_order");

  if (error) {
    console.error("Kunne ikke hente årsplan:", error);
    return [];
  }

  arsplanSectionsCache = data || [];
  return arsplanSectionsCache;
}

// Word-level LCS diff: finds which words in currentText are new
// (inserted/changed) relative to originalText, so only the words that
// were literally typed as an edit render red - not the whole paragraph
// just because something in it changed. Deletions aren't shown (nothing
// left to render for text that's no longer there). Tokenizes on
// whitespace-vs-non-whitespace runs so spaces/newlines are preserved
// exactly when reassembled.
function diffArsplanWords(originalText, currentText) {
  const tokenize = text => text.match(/\S+|\s+/g) || [];
  const a = tokenize(originalText || "");
  const b = tokenize(currentText || "");
  const n = a.length;
  const m = b.length;

  const lcs = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  const parts = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      parts.push({ text: b[j], inserted: false });
      i++; j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      i++;
    } else {
      parts.push({ text: b[j], inserted: true });
      j++;
    }
  }
  while (j < m) {
    parts.push({ text: b[j], inserted: true });
    j++;
  }

  return parts;
}

// Renders a section's current_text as HTML, wrapping only the inserted/
// changed words in .arsplan-inserted - see diffArsplanWords() above.
function renderArsplanBody(section) {
  if (section.current_text === section.original_text) {
    return escapeHtml(section.current_text || "").replace(/\n/g, "<br>");
  }

  const parts = diffArsplanWords(section.original_text, section.current_text);

  const runs = [];
  parts.forEach(part => {
    const last = runs[runs.length - 1];
    if (last && last.inserted === part.inserted) {
      last.text += part.text;
    } else {
      runs.push({ text: part.text, inserted: part.inserted });
    }
  });

  return runs.map(run => {
    const html = escapeHtml(run.text).replace(/\n/g, "<br>");
    return run.inserted ? `<span class="arsplan-inserted">${html}</span>` : html;
  }).join("");
}

function renderArsplan() {
  const listEl = document.getElementById("arsplanSections");
  if (!listEl) return;

  const canEdit = canEditArsplan();

  listEl.innerHTML = arsplanSectionsCache.length
    ? arsplanSectionsCache.map(section => {
      const isRevised = section.current_text !== section.original_text;
      const isEditing = canEdit && arsplanEditingIds.has(String(section.id));

      if (isEditing) {
        return `
          <article class="arsplan-section arsplan-section-editing">
            <div class="arsplan-section-head">
              <h2>${escapeHtml(section.heading)}</h2>
              ${isRevised ? `<span class="arsplan-revised-badge">Endret siden godkjenning</span>` : ""}
            </div>
            <textarea class="arsplan-textarea" data-arsplan-text-id="${section.id}" rows="8">${escapeHtml(section.current_text)}</textarea>
            <div class="arsplan-edit-actions">
              <button class="primary-btn" type="button" data-arsplan-save-id="${section.id}">Lagre</button>
              <button class="secondary-btn" type="button" data-arsplan-cancel-id="${section.id}">Avbryt</button>
              <button class="kitchen-delete" type="button" data-arsplan-delete-id="${section.id}">Slett seksjon</button>
            </div>
          </article>
        `;
      }

      return `
        <details class="arsplan-section">
          <summary class="arsplan-section-head">
            <span class="details-toggle-icon">▸</span>
            <h2>${escapeHtml(section.heading)}</h2>
            ${isRevised ? `<span class="arsplan-revised-badge">Endret siden godkjenning</span>` : ""}
            ${canEdit ? `<button class="arsplan-inline-btn" type="button" data-arsplan-edit-id="${section.id}">Rediger</button>` : ""}
          </summary>
          <div class="arsplan-body">${renderArsplanBody(section)}</div>
        </details>
      `;
    }).join("")
    : `<p class="muted">Ingen seksjoner lagt inn ennå.</p>`;

  listEl.querySelectorAll("[data-arsplan-edit-id]").forEach(button => {
    // Rediger sits inside <summary> now that sections are collapsible -
    // stop the click from also toggling open/closed on its way there.
    button.addEventListener("click", event => {
      event.stopPropagation();
      arsplanEditingIds.add(String(button.dataset.arsplanEditId));
      renderArsplan();
    });
  });

  listEl.querySelectorAll("[data-arsplan-cancel-id]").forEach(button => {
    button.addEventListener("click", () => {
      arsplanEditingIds.delete(String(button.dataset.arsplanCancelId));
      renderArsplan();
    });
  });

  listEl.querySelectorAll("[data-arsplan-save-id]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.arsplanSaveId;
      const textarea = listEl.querySelector(`[data-arsplan-text-id="${id}"]`);

      const { error } = await supabaseClient
        .from("kbfb_arsplan_sections")
        .update({
          current_text: textarea.value,
          updated_by: currentEmployee?.name || null,
          updated_at: new Date().toISOString()
        })
        .eq("id", id);

      if (error) {
        console.error("Kunne ikke lagre årsplan-seksjon:", error);
        alert("Kunne ikke lagre. Prøv igjen.");
        return;
      }

      arsplanEditingIds.delete(String(id));
      await loadArsplanFromSupabase();
      renderArsplan();
    });
  });

  listEl.querySelectorAll("[data-arsplan-delete-id]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Slette denne seksjonen fra årsplanen?")) return;
      const id = button.dataset.arsplanDeleteId;
      await supabaseClient.from("kbfb_arsplan_sections").delete().eq("id", id);
      arsplanEditingIds.delete(String(id));
      await loadArsplanFromSupabase();
      renderArsplan();
    });
  });

  const addSectionEl = document.getElementById("arsplanAddSection");
  if (addSectionEl) addSectionEl.style.display = canEdit ? "" : "none";

  const approveBtn = document.getElementById("arsplanApproveBtn");
  if (approveBtn) approveBtn.style.display = canEdit && arsplanSectionsCache.length ? "" : "none";
}

async function approveArsplanRevision() {
  if (!canEditArsplan() || !arsplanSectionsCache.length) return;
  if (!confirm("Godkjenne denne revisjonen? Alle endringer blir låst inn som den nye, gjeldende utgaven av årsplanen.")) return;

  const snapshot = arsplanSectionsCache.map(s => ({ heading: s.heading, text: s.current_text }));

  const { error: versionError } = await supabaseClient.from("kbfb_arsplan_versions").insert([{
    approved_by: currentEmployee?.name || null,
    snapshot
  }]);

  if (versionError) {
    console.error("Kunne ikke lagre årsplan-versjon:", versionError);
    alert("Kunne ikke godkjenne. Prøv igjen.");
    return;
  }

  for (const section of arsplanSectionsCache) {
    await supabaseClient
      .from("kbfb_arsplan_sections")
      .update({ original_text: section.current_text })
      .eq("id", section.id);
  }

  await loadArsplanFromSupabase();
  renderArsplan();
  alert("Revisjonen er godkjent - dette er nå den gjeldende årsplanen.");
}

function arsplanPrintableHtml() {
  const bodyHtml = arsplanSectionsCache.map(section => `
    <h2>${escapeHtml(section.heading)}</h2>
    <p>${escapeHtml(section.current_text).replace(/\n/g, "<br>")}</p>
  `).join("");

  return `<!DOCTYPE html>
    <html lang="no">
    <head>
      <meta charset="UTF-8" />
      <title>Årsplan - KBFB</title>
      <style>
        body { font-family: Georgia, serif; max-width: 800px; margin: 40px auto; line-height: 1.5; color: #234d31; }
        h1 { text-align: center; }
        h2 { margin-top: 32px; border-bottom: 2px solid #234d31; padding-bottom: 4px; }
      </style>
    </head>
    <body>
      <h1>Årsplan - Kirkerudbakken Friluftsbarnehage</h1>
      ${bodyHtml}
    </body>
    </html>`;
}

function exportArsplanPdf() {
  if (!arsplanSectionsCache.length) {
    alert("Ingen seksjoner å eksportere ennå.");
    return;
  }

  const win = window.open("", "_blank");
  if (!win) {
    alert("Nettleseren blokkerte popup-vinduet. Tillat popup for denne siden og prøv igjen.");
    return;
  }

  win.document.write(arsplanPrintableHtml());
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

function exportArsplanWord() {
  if (!arsplanSectionsCache.length) {
    alert("Ingen seksjoner å eksportere ennå.");
    return;
  }

  const blob = new Blob(["﻿", arsplanPrintableHtml()], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "arsplan.doc";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function initializeArsplan() {
  const container = document.getElementById("arsplanSections");
  if (!container) return;

  await loadArsplanFromSupabase();
  renderArsplan();

  const form = document.getElementById("arsplanSectionForm");
  if (form) {
    form.addEventListener("submit", async event => {
      event.preventDefault();

      const heading = document.getElementById("arsplanNewHeading").value.trim();
      const text = document.getElementById("arsplanNewText").value.trim();
      const sortOrder = arsplanSectionsCache.length
        ? Math.max(...arsplanSectionsCache.map(s => s.sort_order || 0)) + 1
        : 0;

      const { error } = await supabaseClient.from("kbfb_arsplan_sections").insert([{
        heading,
        original_text: text,
        current_text: text,
        sort_order: sortOrder,
        updated_by: currentEmployee?.name || null
      }]);

      if (error) {
        console.error("Kunne ikke legge til seksjon:", error);
        alert("Kunne ikke lagre. Prøv igjen.");
        return;
      }

      form.reset();
      await loadArsplanFromSupabase();
      renderArsplan();
    });
  }

  const approveBtn = document.getElementById("arsplanApproveBtn");
  if (approveBtn) approveBtn.addEventListener("click", approveArsplanRevision);

  const printBtn = document.getElementById("arsplanPrintBtn");
  if (printBtn) printBtn.addEventListener("click", exportArsplanPdf);

  const wordBtn = document.getElementById("arsplanWordBtn");
  if (wordBtn) wordBtn.addEventListener("click", exportArsplanWord);
}

initializeArsplan();

/* ---------- KJØREBOK - SUPABASE ---------- */

let kjorebokEntriesCache = [];
let kjorebokRatesCache = { id: null, bil_sats: 5, passasjer_sats: 1 };
let editingKjorebokId = null;

const kjorebokForm = document.getElementById("kjorebokForm");
const kjorebokName = document.getElementById("kjorebokName");
const kjorebokDate = document.getElementById("kjorebokDate");
const kjorebokRoute = document.getElementById("kjorebokRoute");
const kjorebokKm = document.getElementById("kjorebokKm");
const kjorebokPassengers = document.getElementById("kjorebokPassengers");
const kjorebokParking = document.getElementById("kjorebokParking");
const kjorebokOther = document.getElementById("kjorebokOther");
const kjorebokCarNumber = document.getElementById("kjorebokCarNumber");
const kjorebokPurpose = document.getElementById("kjorebokPurpose");
const kjorebokPassengerName = document.getElementById("kjorebokPassengerName");
const kjorebokPassengerNameField = document.getElementById("kjorebokPassengerNameField");
const kjorebokFilter = document.getElementById("kjorebokFilter");
const kjorebokTableBody = document.getElementById("kjorebokTableBody");
const kjorebokTableFoot = document.getElementById("kjorebokTableFoot");
const kjorebokSubmitBtn = document.getElementById("kjorebokSubmitBtn");
const kjorebokCancelEditBtn = document.getElementById("kjorebokCancelEditBtn");

function startEditingKjorebokEntry(entry) {
  editingKjorebokId = entry.id;

  if (kjorebokName) kjorebokName.value = entry.name;
  if (kjorebokDate) kjorebokDate.value = entry.date;
  if (kjorebokRoute) kjorebokRoute.value = entry.route || "";
  if (kjorebokKm) kjorebokKm.value = entry.km;
  if (kjorebokPassengers) kjorebokPassengers.value = entry.passengers || 0;
  if (kjorebokParking) kjorebokParking.value = entry.parking || 0;
  if (kjorebokOther) kjorebokOther.value = entry.other_expenses || 0;
  if (kjorebokCarNumber) kjorebokCarNumber.value = entry.car_number || "";
  if (kjorebokPurpose) kjorebokPurpose.value = entry.purpose || "";
  if (kjorebokPassengerName) kjorebokPassengerName.value = entry.passenger_name || "";
  updateKjorebokPassengerNameVisibility();

  if (kjorebokSubmitBtn) kjorebokSubmitBtn.textContent = "Oppdater kjøring";
  if (kjorebokCancelEditBtn) kjorebokCancelEditBtn.style.display = "";

  document.getElementById("kjorebokFormSection")?.scrollIntoView({ behavior: "smooth" });
}

// Kopier en tidligere tur: lagres med en gang som en NY føring med
// dagens dato (samme rute, km, passasjerer, utlegg, bil og formål), og
// dukker opp i "Ikke utbetalt". Trenger det justeres, bruker man Endre.
// Satsene er dagens satser (som for alle nye føringer).
async function copyKjorebokEntry(entry, button) {
  if (typeof currentEmployee === "undefined" || !currentEmployee) return;

  // Vanlige ansatte kan bare føre på seg selv (samme regel som skjemaet).
  if (!currentEmployee.is_admin && entry.name !== currentEmployee.name) return;

  if (button) button.disabled = true;

  const record = {
    name: entry.name,
    date: toDateKey(new Date()),
    route: entry.route || "",
    km: Number(entry.km) || 0,
    passengers: Number(entry.passengers) || 0,
    parking: Number(entry.parking) || 0,
    other_expenses: Number(entry.other_expenses) || 0,
    purpose: entry.purpose || "",
    passenger_name: entry.passenger_name || "",
    car_number: entry.car_number || "",
    bil_sats: kjorebokRatesCache.bil_sats,
    passasjer_sats: kjorebokRatesCache.passasjer_sats
  };

  const saved = await saveKjorebokEntryToSupabase(record);
  if (button) button.disabled = false;

  if (!saved) {
    alert("Kunne ikke kopiere kjøreturen. Prøv igjen.");
    return;
  }

  await loadKjorebokEntriesFromSupabase();
  renderKjorebok();

  const status = document.getElementById("kjorebokFormStatus");
  if (status) {
    status.textContent = `Kopiert og lagret med dagens dato (${formatNorwegianDate(record.date)}). Bruk Endre hvis noe skal justeres.`;
    setTimeout(() => { status.textContent = ""; }, 6000);
  }
}

document.addEventListener("click", event => {
  const button = event.target.closest?.("[data-kjorebok-copy]");
  if (!button) return;

  const entry = kjorebokEntriesCache.find(item => String(item.id) === String(button.dataset.kjorebokCopy));
  if (entry) copyKjorebokEntry(entry, button);
});

function stopEditingKjorebokEntry() {
  editingKjorebokId = null;
  if (kjorebokSubmitBtn) kjorebokSubmitBtn.textContent = "Lagre kjøring";
  if (kjorebokCancelEditBtn) kjorebokCancelEditBtn.style.display = "none";
}

if (kjorebokCancelEditBtn) {
  kjorebokCancelEditBtn.addEventListener("click", () => {
    stopEditingKjorebokEntry();
    kjorebokForm?.reset();
    lockKjorebokFormToSelf();
    if (kjorebokDate) kjorebokDate.value = toDateKey(new Date());
    updateKjorebokPassengerNameVisibility();
  });
}

async function loadKjorebokRatesFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_kjorebok_rates")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Kunne ikke hente kjørebok-satser:", error);
    return kjorebokRatesCache;
  }

  if (data) kjorebokRatesCache = data;
  return kjorebokRatesCache;
}

async function saveKjorebokRatesToSupabase(bilSats, passasjerSats) {
  if (!kjorebokRatesCache.id) {
    const { error } = await supabaseClient
      .from("kbfb_kjorebok_rates")
      .insert([{ bil_sats: bilSats, passasjer_sats: passasjerSats }]);

    if (error) {
      console.error("Kunne ikke lagre satser:", error);
      return false;
    }
    return true;
  }

  const { error } = await supabaseClient
    .from("kbfb_kjorebok_rates")
    .update({ bil_sats: bilSats, passasjer_sats: passasjerSats, updated_at: new Date().toISOString() })
    .eq("id", kjorebokRatesCache.id);

  if (error) {
    console.error("Kunne ikke lagre satser:", error);
    return false;
  }
  return true;
}

async function loadKjorebokEntriesFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_kjorebok_entries")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente kjørebok:", error);
    return [];
  }

  kjorebokEntriesCache = data || [];
  return kjorebokEntriesCache;
}

async function saveKjorebokEntryToSupabase(record) {
  const { error } = await supabaseClient
    .from("kbfb_kjorebok_entries")
    .insert([record]);

  if (error) {
    console.error("Kunne ikke lagre kjøring:", error);
    return false;
  }
  return true;
}

async function deleteKjorebokEntryFromSupabase(id) {
  const { error } = await supabaseClient
    .from("kbfb_kjorebok_entries")
    .delete()
    .eq("id", id);

  if (error) console.error("Kunne ikke slette kjøring:", error);
}

async function updateKjorebokEntryToSupabase(id, record) {
  const { error } = await supabaseClient
    .from("kbfb_kjorebok_entries")
    .update(record)
    .eq("id", id);

  if (error) {
    console.error("Kunne ikke oppdatere kjøring:", error);
    return false;
  }
  return true;
}

// Samme formel som KBFBs egen "Kjørebok 2026.xlsx" (bekreftet fra de
// faktiske celleformlene i filen, ikke gjettet fra kolonneoppsettet):
// km * bilsats, pluss - bare hvis det var passasjerer med - km *
// passasjersats * antall passasjerer. Satsene lagres PER RAD (snapshot
// fra da den ble ført), så en satsendring neste år ikke endrer beløpet
// på kjøreturer som allerede er ført og ev. sendt til lønn.
// Slår sammen formål/passasjernavn/bil nr til én lesbar, HTML-escaped
// tekst for visning i tabell, PDF/Word og Excel - lagres separat i
// databasen (passenger_name kreves av regnskapsfører når det er
// passasjerer med).
function formatKjorebokPurposeDisplay(entry) {
  const parts = [escapeHtml(entry.purpose || "")];
  if (entry.passenger_name) parts.push(`Passasjer: ${escapeHtml(entry.passenger_name)}`);
  if (entry.car_number) parts.push(`Bil: ${escapeHtml(entry.car_number)}`);
  return parts.filter(Boolean).join(" · ");
}

function calculateKjorebokSum(km, passengers, bilSats, passasjerSats) {
  const kmNum = Number(km) || 0;
  const base = kmNum * (Number(bilSats) || 0);
  const passengerAmount = (Number(passengers) || 0) > 0
    ? kmNum * (Number(passasjerSats) || 0) * Number(passengers)
    : 0;
  return base + passengerAmount;
}

// Regnskapsfører krever passasjernavn dokumentert når det var
// passasjerer med - ikke bare hvor mange. Feltet vises og blir
// påkrevd bare når "Antall passasjerer" > 0.
function updateKjorebokPassengerNameVisibility() {
  if (!kjorebokPassengerNameField || !kjorebokPassengerName || !kjorebokPassengers) return;

  const hasPassengers = (Number(kjorebokPassengers.value) || 0) > 0;
  kjorebokPassengerNameField.style.display = hasPassengers ? "" : "none";
  kjorebokPassengerName.required = hasPassengers;
  if (!hasPassengers) kjorebokPassengerName.value = "";
}

function lockKjorebokFormToSelf() {
  if (!kjorebokName || typeof currentEmployee === "undefined" || !currentEmployee) return;

  if (!currentEmployee.is_admin) {
    kjorebokName.value = currentEmployee.name;
    kjorebokName.disabled = true;
  } else {
    kjorebokName.disabled = false;
  }
}

function lockKjorebokFilterToSelf() {
  if (!kjorebokFilter || typeof currentEmployee === "undefined" || !currentEmployee) return;

  if (currentEmployee.is_admin) {
    kjorebokFilter.disabled = false;
    kjorebokFilter.value = currentEmployee.name;
  } else {
    kjorebokFilter.innerHTML = `<option value="${escapeHtml(currentEmployee.name)}">${escapeHtml(currentEmployee.name)}</option>`;
    kjorebokFilter.value = currentEmployee.name;
    kjorebokFilter.disabled = true;
  }
}

// Oversikten viser ALT som ikke er utbetalt (ingen månedsvisning). En
// kjøretur regnes som utbetalt når den er sendt inn til utbetaling
// (submitted_at satt) - da ligger den i Historikk i stedet.
function getFilteredKjorebokEntries() {
  const selectedName = kjorebokFilter?.value || "all";

  return kjorebokEntriesCache.filter(entry =>
    !entry.submitted_at && (selectedName === "all" || entry.name === selectedName)
  );
}

function kjorebokExportYear(groups) {
  const years = groups.flatMap(group => group.entries.map(entry => Number((entry.date || "").slice(0, 4))).filter(Boolean));
  return years.length ? Math.max(...years) : new Date().getFullYear();
}

// Historikk: innsendte kjøreturer, én blokk per innsending (alle som ble
// sendt samtidig), nyeste først. Respekterer "Vis ansatt".
function renderKjorebokHistory() {
  const container = document.getElementById("kjorebokHistory");
  if (!container) return;

  const selectedName = kjorebokFilter?.value || "all";
  const submitted = kjorebokEntriesCache.filter(entry =>
    entry.submitted_at && (selectedName === "all" || entry.name === selectedName)
  );

  if (!submitted.length) {
    container.innerHTML = `<p class="muted">Ingenting sendt inn ennå.</p>`;
    return;
  }

  const batches = {};
  submitted.forEach(entry => {
    if (!batches[entry.submitted_at]) batches[entry.submitted_at] = [];
    batches[entry.submitted_at].push(entry);
  });

  const isAdmin = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;
  const keys = Object.keys(batches).sort((a, b) => b.localeCompare(a));

  container.innerHTML = keys.map(key => {
    const groups = getGroupedKjorebokData(batches[key]);
    const total = groups.reduce((sum, group) => sum + group.grandTotal, 0);
    const sentDate = toDateKey(new Date(key));

    return `
      <details class="overtime-person" data-kjorebok-batch="${escapeHtml(key)}">
        <summary>
          <strong>Sendt ${formatNorwegianDate(sentDate)}</strong>
          <span class="muted"> · ${groups.length} ${groups.length === 1 ? "ansatt" : "ansatte"} · ${batches[key].length} ${batches[key].length === 1 ? "kjøretur" : "kjøreturer"} · ${total.toFixed(2)} kr</span>
        </summary>
        ${groups.map(group => `
          <div class="kjorebok-history-person">
            <strong>${escapeHtml(group.name)}</strong>
            <span class="muted">${group.totalKm.toFixed(1)} km · ${group.grandTotal.toFixed(2)} kr</span>
            <ul class="overtime-lines">
              ${group.entries.map(entry => `
                <li>${formatNorwegianDate(entry.date)} · ${escapeHtml(entry.route || "")} · ${entry.km} km <button type="button" class="kjorebok-copy-btn" data-kjorebok-copy="${entry.id}" title="Lag en ny kjøretur basert på denne">Kopier</button></li>
              `).join("")}
            </ul>
          </div>
        `).join("")}
        <div class="arsplan-toolbar" style="margin-top: 8px;">
          <button type="button" class="secondary-btn" data-kjorebok-batch-excel="${escapeHtml(key)}">📊 Last ned Excel</button>
          ${isAdmin ? `<button type="button" class="kitchen-delete" data-kjorebok-batch-undo="${escapeHtml(key)}">Angre innsending</button>` : ""}
        </div>
      </details>
    `;
  }).join("");

  container.querySelectorAll("[data-kjorebok-batch-excel]").forEach(button => {
    button.addEventListener("click", () => {
      const key = button.dataset.kjorebokBatchExcel;
      exportKjorebokExcel(batches[key], toDateKey(new Date(key)));
    });
  });

  container.querySelectorAll("[data-kjorebok-batch-undo]").forEach(button => {
    button.addEventListener("click", async () => {
      const key = button.dataset.kjorebokBatchUndo;
      if (!confirm("Angre innsendingen? Kjøreturene flyttes tilbake til Ikke utbetalt.")) return;

      const ok = await markKjorebokSubmitted(batches[key].map(entry => entry.id), null);
      if (ok) {
        await loadKjorebokEntriesFromSupabase();
        renderKjorebok();
      }
    });
  });
}

async function markKjorebokSubmitted(ids, value) {
  if (!ids.length) return true;

  const { error } = await supabaseClient
    .from("kbfb_kjorebok_entries")
    .update({ submitted_at: value })
    .in("id", ids);

  if (error) {
    console.error("Kunne ikke oppdatere innsending:", error);
    alert("Kunne ikke lagre. Har du kjørt STEP 60 (kolonnen submitted_at) i Supabase?");
    return false;
  }
  return true;
}

function renderKjorebok() {
  if (!kjorebokTableBody) return;

  renderKjorebokHistory();

  const records = getFilteredKjorebokEntries();
  const isAdmin = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;

  if (!records.length) {
    kjorebokTableBody.innerHTML = `<tr><td colspan="9" class="muted">Ingen kjøreturer som venter på utbetaling.</td></tr>`;
    if (kjorebokTableFoot) kjorebokTableFoot.innerHTML = "";
    return;
  }

  const sorted = [...records].sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  kjorebokTableBody.innerHTML = sorted.map(entry => {
    const sum = calculateKjorebokSum(entry.km, entry.passengers, entry.bil_sats, entry.passasjer_sats);
    const canModify = isAdmin || entry.name === currentEmployee?.name;

    return `
    <tr>
      <td>${formatNorwegianDate(entry.date)}</td>
      <td>${escapeHtml(entry.route || "")}</td>
      <td>${entry.km}</td>
      <td>${entry.passengers || 0}</td>
      <td>${sum.toFixed(2)}</td>
      <td>${Number(entry.parking || 0).toFixed(2)}</td>
      <td>${Number(entry.other_expenses || 0).toFixed(2)}</td>
      <td>${formatKjorebokPurposeDisplay(entry)}</td>
      <td>${canModify ? `
        <button class="secondary-btn" data-edit-kjorebok-id="${entry.id}">Endre</button>
        <button class="secondary-btn" data-kjorebok-copy="${entry.id}" title="Lag en ny kjøretur basert på denne">Kopier</button>
        <button class="kitchen-delete" data-kjorebok-id="${entry.id}">Slett</button>
      ` : ""}</td>
    </tr>
  `;
  }).join("");

  const totalKm = sorted.reduce((sum, e) => sum + (Number(e.km) || 0), 0);
  const totalSum = sorted.reduce((sum, e) => sum + calculateKjorebokSum(e.km, e.passengers, e.bil_sats, e.passasjer_sats), 0);
  const totalParking = sorted.reduce((sum, e) => sum + (Number(e.parking) || 0), 0);
  const totalOther = sorted.reduce((sum, e) => sum + (Number(e.other_expenses) || 0), 0);
  const grandTotal = totalSum + totalParking + totalOther;

  if (kjorebokTableFoot) {
    kjorebokTableFoot.innerHTML = `
      <tr class="headcount-row">
        <td><strong>Sum</strong></td>
        <td></td>
        <td><strong>${totalKm.toFixed(1)}</strong></td>
        <td></td>
        <td><strong>${totalSum.toFixed(2)}</strong></td>
        <td><strong>${totalParking.toFixed(2)}</strong></td>
        <td><strong>${totalOther.toFixed(2)}</strong></td>
        <td colspan="2"><strong>Totalt: ${grandTotal.toFixed(2)} kr</strong></td>
      </tr>
    `;
  }

  kjorebokTableBody.querySelectorAll("[data-edit-kjorebok-id]").forEach(button => {
    button.addEventListener("click", () => {
      const entry = kjorebokEntriesCache.find(item => String(item.id) === String(button.dataset.editKjorebokId));
      if (entry) startEditingKjorebokEntry(entry);
    });
  });

  kjorebokTableBody.querySelectorAll("[data-kjorebok-id]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Slette denne kjøreturen?")) return;
      await deleteKjorebokEntryFromSupabase(button.dataset.kjorebokId);
      await loadKjorebokEntriesFromSupabase();
      renderKjorebok();
    });
  });
}

// Delt av PDF/Word/Excel-eksporten - filtrerer på valgt ansatt + måned
// (samme som live-tabellen), grupperer per ansatt og regner ut
// linjesummer/totaler ÉN gang, så alle tre eksportformatene garantert
// viser akkurat samme tall.
function getGroupedKjorebokData(records = null) {
  records = records || getFilteredKjorebokEntries();
  const grouped = {};

  records.forEach(entry => {
    if (!grouped[entry.name]) grouped[entry.name] = [];
    grouped[entry.name].push(entry);
  });

  const names = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

  return names.map(name => {
    const entries = [...grouped[name]].sort((a, b) => (a.date || "").localeCompare(b.date || ""));

    const totalKm = entries.reduce((sum, e) => sum + (Number(e.km) || 0), 0);
    const totalSum = entries.reduce((sum, e) => sum + calculateKjorebokSum(e.km, e.passengers, e.bil_sats, e.passasjer_sats), 0);
    const totalParking = entries.reduce((sum, e) => sum + (Number(e.parking) || 0), 0);
    const totalOther = entries.reduce((sum, e) => sum + (Number(e.other_expenses) || 0), 0);

    return {
      name,
      entries,
      totalKm,
      totalSum,
      totalParking,
      totalOther,
      grandTotal: totalSum + totalParking + totalOther
    };
  });
}

// Bygger en signeringsklar versjon av det som er filtrert akkurat nå
// (valgt ansatt + måned), gruppert per ansatt - matcher oppsettet i
// KBFBs eget "Kjørebok"-skjema (satser, sum-rad, to signaturfelt,
// samme faste fotnoter om privatkjøring/utlegg).
function kjorebokPrintableHtml() {
  const groups = getGroupedKjorebokData();

  const periodLabel = "Ikke utbetalt";

  const sectionsHtml = groups.length
    ? groups.map(({ name, entries, totalKm, totalSum, totalParking, totalOther, grandTotal }) => {
      const rowsHtml = entries.map(entry => {
        const sum = calculateKjorebokSum(entry.km, entry.passengers, entry.bil_sats, entry.passasjer_sats);
        return `
          <tr>
            <td>${formatNorwegianDate(entry.date)}</td>
            <td>${escapeHtml(entry.route || "")}</td>
            <td>${entry.km}</td>
            <td>${entry.passengers || 0}</td>
            <td>${sum.toFixed(2)}</td>
            <td>${Number(entry.parking || 0).toFixed(2)}</td>
            <td>${Number(entry.other_expenses || 0).toFixed(2)}</td>
            <td>${formatKjorebokPurposeDisplay(entry)}</td>
          </tr>
        `;
      }).join("");

      return `
        <div class="kjorebok-print-section">
          <h2>${escapeHtml(employeeFullName(name))}</h2>
          <p class="kjorebok-print-meta">Periode: ${escapeHtml(periodLabel)}</p>
          <table>
            <thead>
              <tr>
                <th>Dato</th><th>Kjøring til - fra</th><th>Km</th><th>Pass.</th>
                <th>Sum kr</th><th>Parkering/Bom</th><th>Andre utlegg</th><th>Formål / passasjer</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
            <tfoot>
              <tr>
                <td><strong>Sum</strong></td><td></td>
                <td><strong>${totalKm.toFixed(1)}</strong></td><td></td>
                <td><strong>${totalSum.toFixed(2)}</strong></td>
                <td><strong>${totalParking.toFixed(2)}</strong></td>
                <td><strong>${totalOther.toFixed(2)}</strong></td>
                <td><strong>Totalt: ${grandTotal.toFixed(2)} kr</strong></td>
              </tr>
            </tfoot>
          </table>
          <div class="kjorebok-print-signatures">
            <div>Dato og underskrift</div>
            <div>Dato og underskrift Attestant</div>
          </div>
        </div>
      `;
    }).join("<div class='kjorebok-print-pagebreak'></div>")
    : `<p>Ingen kjøreturer å eksportere for dette utvalget.</p>`;

  return `<!DOCTYPE html>
    <html lang="no">
    <head>
      <meta charset="UTF-8" />
      <title>Kjørebok - KBFB</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 900px; margin: 30px auto; color: #222; }
        h1 { text-align: center; }
        h2 { margin-top: 28px; border-bottom: 2px solid #234d31; padding-bottom: 4px; }
        .kjorebok-print-meta { color: #555; margin: 0 0 8px; }
        table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
        th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
        thead th { background: #f0f0f0; }
        tfoot td { background: #f7f7f7; }
        .kjorebok-print-signatures { display: flex; justify-content: space-between; margin-top: 40px; }
        .kjorebok-print-signatures div { border-top: 1px solid #333; padding-top: 6px; width: 45%; }
        .kjorebok-print-pagebreak { page-break-after: always; }
        .kjorebok-print-footnotes { margin-top: 40px; font-size: 0.8rem; color: #555; }
      </style>
    </head>
    <body>
      <h1>Kjørebok - Kirkerudbakken Friluftsbarnehage</h1>
      ${sectionsHtml}
      <div class="kjorebok-print-footnotes">
        <p>Privatkjøring skal ikke tas med på listen. Eventuelle utgifter til parkering, bompenger m.m. inngår ikke i den angitte km-satsen. Slike utgifter må dokumenteres med egne bilag.</p>
        <p>Bilagene kan med fordel stiftes sammen på kjøreboka.</p>
      </div>
    </body>
    </html>`;
}

// Filnavn som sier hvem og når, f.eks. "Kjørebok Mari Hansen 2026-10-08"
// eller "Kjørebok alle ansatte 2026-10-08" - ikke bare "kjorebok" hver
// gang. sentDate settes for innsendinger fra Historikk ("... sendt ...").
function kjorebokFileBase(groups, sentDate = "") {
  const who = groups.length === 1 ? employeeFullName(groups[0].name) : "alle ansatte";
  const when = sentDate ? `sendt ${sentDate}` : toDateKey(new Date());
  return `Kjørebok ${who} ${when}`.replace(/[\\/:*?"<>|]/g, "").trim();
}

function exportKjorebokPdf() {
  const win = window.open("", "_blank");
  if (!win) {
    alert("Nettleseren blokkerte popup-vinduet. Tillat popup for denne siden og prøv igjen.");
    return;
  }

  win.document.write(kjorebokPrintableHtml());
  win.document.close();
  // Nettleseren foreslår tittelen som filnavn når man lagrer som PDF.
  win.document.title = kjorebokFileBase(getGroupedKjorebokData());
  win.focus();
  setTimeout(() => win.print(), 300);
}

function exportKjorebokWord() {
  const blob = new Blob(["﻿", kjorebokPrintableHtml()], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${kjorebokFileBase(getGroupedKjorebokData())}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Excel-eksport: fyller KBFBs egen "Kjørebok 2026.xlsx"-mal
// (kjorebok-mal.xlsx i prosjektet) i stedet for å bygge et eget ark -
// da blir filen helt lik malen (oppsett, farger, logo, utskriftsområde,
// skjulte regnekolonner og formler). Ett ark per ansatt; har noen mer enn
// 33 kjøringer (malens rader), fortsetter det på et nytt ark med samme
// oppsett. ExcelJS brukes fordi SheetJS ikke skriver celle-stiler.
const KJOREBOK_TEMPLATE_FIRST_ROW = 7;
const KJOREBOK_TEMPLATE_LAST_ROW = 39;
const KJOREBOK_TEMPLATE_ROWS = KJOREBOK_TEMPLATE_LAST_ROW - KJOREBOK_TEMPLATE_FIRST_ROW + 1;

function fillKjorebokSheet(ws, { name, entries, carText, exportYear, bilSats, passasjerSats }) {
  ws.getCell("B2").value = `KJØREBOK ${exportYear}`;
  ws.getCell("D3").value = "Kirkerudbakken Friluftsbarnehage";
  ws.getCell("D4").value = employeeFullName(name);
  ws.getCell("D5").value = carText;
  ws.getCell("J4").value = bilSats;
  ws.getCell("J5").value = passasjerSats;

  let sumKm = 0;
  let sumKr = 0;
  let sumParking = 0;
  let sumOther = 0;
  let sumPassengerPrice = 0;

  for (let i = 0; i < KJOREBOK_TEMPLATE_ROWS; i++) {
    const r = KJOREBOK_TEMPLATE_FIRST_ROW + i;
    const entry = entries[i];

    const km = Number(entry?.km) || 0;
    const passengers = Number(entry?.passengers) || 0;
    const parking = Number(entry?.parking) || 0;
    const other = Number(entry?.other_expenses) || 0;
    const rowSum = calculateKjorebokSum(km, passengers, bilSats, passasjerSats);
    const passengerPrice = passengers * passasjerSats * km;

    sumKm += km;
    sumKr += rowSum;
    sumParking += parking;
    sumOther += other;
    sumPassengerPrice += passengerPrice;

    ws.getCell(`B${r}`).value = entry?.date ? new Date(`${entry.date}T12:00:00Z`) : null;
    ws.getCell(`B${r}`).numFmt = "dd.mm.yyyy";
    ws.getCell(`C${r}`).value = entry?.route || null;
    ws.getCell(`E${r}`).value = entry ? km : null;
    ws.getCell(`F${r}`).value = entry ? passengers : null;
    ws.getCell(`H${r}`).value = entry && parking ? parking : null;
    ws.getCell(`I${r}`).value = entry && other ? other : null;
    ws.getCell(`J${r}`).value = entry
      ? ([entry.purpose, entry.passenger_name].filter(Boolean).join(" - ") || null)
      : null;

    // Formlene (felles-formler i malen) skrives eksplisitt per rad, med
    // ferdig utregnet verdi, så summene vises også der Excel ikke
    // regner ut selv (beskyttet visning, mobil, e-postforhåndsvisning).
    ws.getCell(`G${r}`).value = {
      formula: `IF(F${r}>0,(E${r}*$J$4)+((E${r}*$J$5)*F${r}),(E${r}*$J$4))`,
      result: rowSum
    };
    ws.getCell(`M${r}`).value = { formula: `+F${r}*$J$5*E${r}`, result: passengerPrice };
  }

  const first = KJOREBOK_TEMPLATE_FIRST_ROW;
  const last = KJOREBOK_TEMPLATE_LAST_ROW;
  ws.getCell("E40").value = { formula: `SUM(E${first}:E${last})`, result: sumKm };
  ws.getCell("G40").value = { formula: `SUM(G${first}:G${last})`, result: sumKr };
  ws.getCell("H40").value = { formula: `SUM(H${first}:H${last})`, result: sumParking };
  ws.getCell("I40").value = { formula: `SUM(I${first}:I${last})`, result: sumOther };
  ws.getCell("J40").value = { formula: "+I40+H40+G40", result: sumOther + sumParking + sumKr };
  ws.getCell("M40").value = { formula: `SUM(M${first}:M${last})`, result: sumPassengerPrice };
}

async function buildKjorebokWorkbook(groups, { exportYear, bilSats, passasjerSats }) {
  const response = await fetch("kjorebok-mal.xlsx");
  if (!response.ok) throw new Error("Fant ikke kjorebok-mal.xlsx");

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await response.arrayBuffer());
  wb.calcProperties = { fullCalcOnLoad: true };

  const templateSheet = wb.worksheets[0];
  let templateUsed = false;
  const usedNames = new Set();

  const uniqueSheetName = base => {
    // Arknavn kan ikke være over 31 tegn eller inneholde [ ] : * ? / \
    const safe = (base || "Ansatt").replace(/[\[\]:*?/\\]/g, "").slice(0, 28) || "Ansatt";
    let candidate = safe;
    let n = 2;
    while (usedNames.has(candidate.toLowerCase())) candidate = `${safe} ${n++}`;
    usedNames.add(candidate.toLowerCase());
    return candidate;
  };

  groups.forEach(({ name, entries }) => {
    const cars = [...new Set(entries.map(e => e.car_number).filter(Boolean))];
    const carText = cars.join(", ");
    const pages = [];
    for (let i = 0; i < entries.length || i === 0; i += KJOREBOK_TEMPLATE_ROWS) {
      pages.push(entries.slice(i, i + KJOREBOK_TEMPLATE_ROWS));
    }

    pages.forEach((pageEntries, pageIndex) => {
      const sheetName = uniqueSheetName(pageIndex === 0 ? employeeFullName(name) : `${employeeFullName(name)} ${pageIndex + 1}`);
      let ws;
      if (!templateUsed) {
        ws = templateSheet;
        ws.name = sheetName;
        templateUsed = true;
      } else {
        // Ny side = kopi av malarket (stiler, sammenslåinger, skjulte
        // kolonner) pluss logoen, som ligger utenfor arkmodellen.
        ws = wb.addWorksheet(sheetName);
        const model = JSON.parse(JSON.stringify(templateSheet.model));
        ws.model = Object.assign(model, {
          id: ws.id,
          name: sheetName,
          orderNo: ws.orderNo,
          mergeCells: templateSheet.model.merges
        });
      }

      fillKjorebokSheet(ws, { name, entries: pageEntries, carText, exportYear, bilSats, passasjerSats });
    });
  });

  return wb;
}

async function exportKjorebokExcel(records = null, sentDate = "") {
  if (typeof ExcelJS === "undefined") {
    alert("Excel-eksport kunne ikke lastes (sjekk internettforbindelsen) - prøv igjen, eller bruk PDF/Word i mellomtiden.");
    return;
  }

  const groups = getGroupedKjorebokData(records);
  if (!groups.length) {
    alert("Ingen kjøreturer å eksportere for dette utvalget.");
    return;
  }

  const exportYear = kjorebokExportYear(groups);

  let wb;
  try {
    wb = await buildKjorebokWorkbook(groups, {
      exportYear,
      bilSats: Number(kjorebokRatesCache.bil_sats) || 0,
      passasjerSats: Number(kjorebokRatesCache.passasjer_sats) || 0
    });
  } catch (error) {
    console.error("Kunne ikke lage Excel-fil:", error);
    alert("Kunne ikke lage Excel-filen. Prøv igjen, eller bruk PDF/Word i mellomtiden.");
    return;
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${kjorebokFileBase(groups, sentDate)}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function initializeKjorebok() {
  if (!kjorebokForm && !kjorebokTableBody) return;

  await loadEmployeesFromSupabase();
  await loadKjorebokRatesFromSupabase();
  await loadKjorebokEntriesFromSupabase();

  populateEmployeeSelect("kjorebokName", { excludeNonDrivers: true });
  populateEmployeeSelect("kjorebokFilter", { includeBlank: false, includeAll: true, excludeNonDrivers: true });

  lockKjorebokFormToSelf();
  lockKjorebokFilterToSelf();

  if (kjorebokDate) kjorebokDate.value = toDateKey(new Date());

  const rateBilInput = document.getElementById("kjorebokRateBil");
  const ratePassasjerInput = document.getElementById("kjorebokRatePassasjer");
  if (rateBilInput) rateBilInput.value = kjorebokRatesCache.bil_sats;
  if (ratePassasjerInput) ratePassasjerInput.value = kjorebokRatesCache.passasjer_sats;

  renderKjorebok();
  updateKjorebokPassengerNameVisibility();

  if (kjorebokFilter) kjorebokFilter.addEventListener("change", renderKjorebok);
  if (kjorebokPassengers) kjorebokPassengers.addEventListener("input", updateKjorebokPassengerNameVisibility);

  if (kjorebokForm) {
    kjorebokForm.addEventListener("submit", async event => {
      event.preventDefault();

      const passengers = Number(kjorebokPassengers.value) || 0;

      if (passengers > 0 && !kjorebokPassengerName.value.trim()) {
        alert("Passasjernavn må fylles ut når det var passasjerer med på turen (krav fra regnskapsfører).");
        kjorebokPassengerName.focus();
        return;
      }

      // Editing keeps the entry's ORIGINAL rate snapshot rather than
      // re-stamping today's rates - otherwise fixing a typo on an old
      // entry would silently re-price it if satser have changed since
      // (defeats the whole point of snapshotting, see calculateKjorebokSum
      // comment above).
      const editingEntry = editingKjorebokId
        ? kjorebokEntriesCache.find(item => String(item.id) === String(editingKjorebokId))
        : null;

      const record = {
        name: kjorebokName.value,
        date: kjorebokDate.value,
        route: kjorebokRoute.value.trim(),
        km: Number(kjorebokKm.value) || 0,
        passengers,
        parking: Number(kjorebokParking.value) || 0,
        other_expenses: Number(kjorebokOther.value) || 0,
        purpose: kjorebokPurpose.value.trim(),
        passenger_name: kjorebokPassengerName.value.trim(),
        car_number: kjorebokCarNumber.value.trim(),
        bil_sats: editingEntry ? editingEntry.bil_sats : kjorebokRatesCache.bil_sats,
        passasjer_sats: editingEntry ? editingEntry.passasjer_sats : kjorebokRatesCache.passasjer_sats
      };

      const statusEl = document.getElementById("kjorebokFormStatus");

      const saved = editingKjorebokId
        ? await updateKjorebokEntryToSupabase(editingKjorebokId, record)
        : await saveKjorebokEntryToSupabase(record);

      if (!saved) {
        if (statusEl) statusEl.textContent = "";
        alert("Kunne ikke lagre kjøring. Prøv igjen.");
        return;
      }

      const wasEditing = !!editingKjorebokId;
      stopEditingKjorebokEntry();

      await loadKjorebokEntriesFromSupabase();

      const currentName = kjorebokName.value;
      kjorebokForm.reset();
      kjorebokName.value = currentName;
      lockKjorebokFormToSelf();
      if (kjorebokDate) kjorebokDate.value = toDateKey(new Date());
      if (kjorebokPassengers) kjorebokPassengers.value = 0;
      if (kjorebokParking) kjorebokParking.value = 0;
      if (kjorebokOther) kjorebokOther.value = 0;
      updateKjorebokPassengerNameVisibility();

      renderKjorebok();

      if (statusEl) statusEl.textContent = wasEditing ? "✓ Oppdatert!" : "✓ Lagret! Se den i Oversikt under.";
    });
  }

  const saveRatesBtn = document.getElementById("kjorebokSaveRates");
  if (saveRatesBtn) {
    saveRatesBtn.addEventListener("click", async () => {
      const bilSats = Number(rateBilInput?.value) || 0;
      const passasjerSats = Number(ratePassasjerInput?.value) || 0;
      const ratesStatus = document.getElementById("kjorebokRatesStatus");

      const ok = await saveKjorebokRatesToSupabase(bilSats, passasjerSats);
      if (!ok) {
        if (ratesStatus) ratesStatus.textContent = "Kunne ikke lagre satser.";
        return;
      }

      await loadKjorebokRatesFromSupabase();
      if (ratesStatus) ratesStatus.textContent = "✓ Satser lagret. Gjelder for nye kjøreturer fra nå av.";
    });
  }

  const printBtn = document.getElementById("kjorebokPrintBtn");
  if (printBtn) printBtn.addEventListener("click", exportKjorebokPdf);

  const wordBtn = document.getElementById("kjorebokWordBtn");
  if (wordBtn) wordBtn.addEventListener("click", exportKjorebokWord);

  const excelBtn = document.getElementById("kjorebokExcelBtn");
  if (excelBtn) excelBtn.addEventListener("click", () => exportKjorebokExcel());

  // "Sendt inn til utbetaling": alt som vises i Ikke utbetalt (valgt
  // ansatt, eller alle) flyttes til Historikk og oversikten nullstilles.
  const payoutBtn = document.getElementById("kjorebokSubmitPayoutBtn");
  if (payoutBtn) {
    payoutBtn.addEventListener("click", async () => {
      const records = getFilteredKjorebokEntries();
      if (!records.length) {
        alert("Det er ingen kjøreturer som venter på utbetaling.");
        return;
      }

      const groups = getGroupedKjorebokData(records);
      const total = groups.reduce((sum, group) => sum + group.grandTotal, 0);
      const who = groups.length === 1 ? groups[0].name : `${groups.length} ansatte`;

      if (!confirm(`Markere ${records.length} kjøreturer (${total.toFixed(2)} kr) for ${who} som sendt inn til utbetaling? De flyttes til Historikk.`)) return;

      payoutBtn.disabled = true;
      const ok = await markKjorebokSubmitted(records.map(entry => entry.id), new Date().toISOString());
      payoutBtn.disabled = false;

      if (ok) {
        await loadKjorebokEntriesFromSupabase();
        renderKjorebok();
      }
    });
  }
}

initializeKjorebok();

/* ---------- LEDERUTFORDRINGEN ---------- */

let leaderChallengesCache = [];
let leaderChallengeLogCache = [];
let leaderChallengeViewDate = new Date(); // may land on a weekend - display handles that

function isWeekday(date) {
  const day = date.getDay();
  return day !== 0 && day !== 6;
}

// Steps to the next weekday in the given direction (+1/-1), skipping
// straight over a weekend either way (Fri -> Mon going forward, etc.).
function stepToAdjacentWeekday(date, direction) {
  const next = addDays(date, direction);
  return isWeekday(next) ? next : stepToAdjacentWeekday(next, direction);
}

const LEADER_LEVELS = [
  { min: 0, title: "Fersk leder", icon: "🌱" },
  { min: 5, title: "Leder i vekst", icon: "🌿" },
  { min: 15, title: "Rutinert leder", icon: "🌳" },
  { min: 30, title: "Inspirerende leder", icon: "⭐" },
  { min: 50, title: "Erfaren leder", icon: "🏅" },
  { min: 80, title: "Ledestjerne", icon: "🏆" },
  { min: 120, title: "Legendarisk leder", icon: "👑" }
];

function getLeaderLevel(totalCompleted) {
  let current = LEADER_LEVELS[0];
  for (const lvl of LEADER_LEVELS) {
    if (totalCompleted >= lvl.min) current = lvl;
  }
  return current;
}

// Deterministic day -> challenge index off a fixed epoch (not "today minus
// install date"), so the rotation is stable across reloads/devices and
// cycles through all 150 before repeating. Weekday-only: reuses
// getWeekdaysBetween, which already skips Sat/Sun entirely, so a weekend
// date naturally lands on the same index as the Friday before it - the
// rotation simply doesn't advance over the weekend, it just resumes
// Monday where Friday left off.
function leaderChallengeIndexForDate(date, totalCount) {
  const epoch = new Date(2026, 0, 1); // a Thursday - a weekday
  const weekdayCount = getWeekdaysBetween(toDateKey(epoch), toDateKey(date)).length;
  return ((weekdayCount - 1) % totalCount + totalCount) % totalCount;
}

// Counts backward through consecutive completed WEEKDAYS. If today is a
// weekday and not done yet, starts from the previous weekday instead (an
// unclicked "today" shouldn't zero out an otherwise-intact streak). If
// today is a weekend, starts from Friday - there's no challenge to have
// missed on a weekend, so it shouldn't break the streak either.
function computeLeaderStreak() {
  const doneDates = new Set(leaderChallengeLogCache.map(l => l.challenge_date));
  const today = new Date();

  let cursor;
  if (isWeekday(today)) {
    cursor = doneDates.has(toDateKey(today)) ? today : stepToAdjacentWeekday(today, -1);
  } else {
    cursor = stepToAdjacentWeekday(today, -1);
  }

  let streak = 0;
  while (doneDates.has(toDateKey(cursor))) {
    streak++;
    cursor = stepToAdjacentWeekday(cursor, -1);
  }

  return streak;
}

async function loadLeaderChallengesFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_leader_challenges")
    .select("*")
    .order("sort_order");

  if (error) {
    console.error("Kunne ikke hente lederutfordringer:", error);
    return [];
  }

  leaderChallengesCache = data || [];
  return leaderChallengesCache;
}

async function loadLeaderChallengeLogFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_leader_challenge_log")
    .select("*");

  if (error) {
    console.error("Kunne ikke hente lederutfordring-logg:", error);
    return [];
  }

  leaderChallengeLogCache = data || [];
  return leaderChallengeLogCache;
}

function renderLeaderChallengeStats() {
  const streak = computeLeaderStreak();
  const total = leaderChallengeLogCache.length;
  const level = getLeaderLevel(total);

  const streakEl = document.getElementById("challengeStreak");
  if (streakEl) streakEl.textContent = streak;

  const levelIconEl = document.getElementById("challengeLevelIcon");
  if (levelIconEl) levelIconEl.textContent = level.icon;

  const levelTitleEl = document.getElementById("challengeLevelTitle");
  if (levelTitleEl) levelTitleEl.textContent = level.title;

  const totalEl = document.getElementById("challengeTotalDone");
  if (totalEl) totalEl.textContent = total;
}

function renderLeaderChallengeDisplay() {
  const textEl = document.getElementById("challengeText");
  const categoryEl = document.getElementById("challengeCategory");
  const dayLabelEl = document.getElementById("challengeDayLabel");
  const doneBtn = document.getElementById("challengeDoneBtn");
  const doneNote = document.getElementById("challengeDoneNote");
  if (!textEl || !leaderChallengesCache.length) return;

  const viewDate = leaderChallengeViewDate;
  const viewDateKey = toDateKey(viewDate);
  const isToday = viewDateKey === toDateKey(new Date());

  if (dayLabelEl) {
    dayLabelEl.textContent = isToday ? "I dag" : formatNorwegianDate(viewDateKey);
  }

  if (!isWeekday(viewDate)) {
    if (categoryEl) categoryEl.textContent = "";
    textEl.textContent = "Vær en god leder hjemme, du 🌿";
    if (doneBtn) doneBtn.style.display = "none";
    if (doneNote) doneNote.style.display = "none";
    return;
  }

  const index = leaderChallengeIndexForDate(viewDate, leaderChallengesCache.length);
  const challenge = leaderChallengesCache[index];

  textEl.textContent = challenge.text;
  if (categoryEl) categoryEl.textContent = challenge.category || "";

  const alreadyDone = leaderChallengeLogCache.some(l => l.challenge_date === viewDateKey);

  if (doneBtn) {
    doneBtn.style.display = isToday ? "" : "none";
    doneBtn.disabled = alreadyDone;
    doneBtn.textContent = alreadyDone ? "✓ Gjort i dag" : "✓ Merk som gjort i dag";
  }

  if (doneNote) doneNote.style.display = isToday && alreadyDone ? "" : "none";
}

function renderLeaderChallengeAllList() {
  const container = document.getElementById("challengeAllList");
  if (!container) return;

  const doneChallengeIds = new Set(leaderChallengeLogCache.map(l => l.challenge_id).filter(Boolean));

  container.innerHTML = leaderChallengesCache.map(c => `
    <div class="summary-item leader-challenge-row">
      <span class="muted">#${c.sort_order + 1} · ${escapeHtml(c.category || "")}</span>
      <strong>${doneChallengeIds.has(c.id) ? "✓ " : ""}${escapeHtml(c.text)}</strong>
    </div>
  `).join("");
}

async function initializeLederutfordring() {
  const container = document.getElementById("challengeText");
  if (!container) return;

  await loadLeaderChallengesFromSupabase();
  await loadLeaderChallengeLogFromSupabase();

  renderLeaderChallengeStats();
  renderLeaderChallengeDisplay();
  renderLeaderChallengeAllList();

  const doneBtn = document.getElementById("challengeDoneBtn");
  if (doneBtn) {
    doneBtn.addEventListener("click", async () => {
      const todayKey = toDateKey(new Date());
      const index = leaderChallengeIndexForDate(new Date(), leaderChallengesCache.length);
      const challenge = leaderChallengesCache[index];
      if (!challenge) return;

      const { error } = await supabaseClient.from("kbfb_leader_challenge_log").insert([{
        challenge_date: todayKey,
        challenge_id: challenge.id
      }]);

      if (error) {
        console.error("Kunne ikke lagre fullført utfordring:", error);
        alert("Kunne ikke lagre. Prøv igjen.");
        return;
      }

      await loadLeaderChallengeLogFromSupabase();
      renderLeaderChallengeStats();
      renderLeaderChallengeDisplay();
      renderLeaderChallengeAllList();
    });
  }

  const prevBtn = document.getElementById("challengePrevBtn");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      leaderChallengeViewDate = stepToAdjacentWeekday(leaderChallengeViewDate, -1);
      renderLeaderChallengeDisplay();
    });
  }

  const nextBtn = document.getElementById("challengeNextBtn");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      leaderChallengeViewDate = stepToAdjacentWeekday(leaderChallengeViewDate, 1);
      renderLeaderChallengeDisplay();
    });
  }
}

initializeLederutfordring();

/* ---------- OPPGAVER ---------- */

const TASK_PROJECTS = ["Inbox", "Ledermøte", "Styremøte", "Foreldremøte", "Personalmøte", "SU-møte"];


// Matches Todoist's own P1-P4 colors, since that's the convention already
// familiar from the tool this page replaces - P1 red, P2 orange, P3 blue,
// P4 no color at all (default, nothing to flag).
const TASK_PRIORITY_COLORS = { 1: "#e34948", 2: "#eb6834", 3: "#2a78d6", 4: null };

let tasksCache = [];
let taskSelectedProject = "Inbox";
let editingTaskId = null;

async function loadTasksFromSupabase() {
  const { data, error } = await supabaseClient
    .from("kbfb_tasks")
    .select("*")
    .order("created_at");

  if (error) {
    console.error("Kunne ikke hente oppgaver:", error);
    return [];
  }

  tasksCache = data || [];
  return tasksCache;
}

function renderTaskLists() {
  const headingEl = document.getElementById("taskListHeading");
  const activeEl = document.getElementById("taskActiveList");
  const completedEl = document.getElementById("taskCompletedList");
  if (!activeEl || !completedEl) return;

  if (headingEl) headingEl.textContent = taskSelectedProject;
  renderAgendaSuggestions();
  window.taskGame?.render();

  // "Lim inn en agenda" brukes bare på møtemappene, ikke i Inbox.
  const pasteCard = document.getElementById("agendaPasteCard");
  if (pasteCard) pasteCard.style.display = taskSelectedProject === "Inbox" ? "none" : "";

  const projectTasks = tasksCache.filter(t => t.project === taskSelectedProject);
  const active = projectTasks
    .filter(t => !t.completed)
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      const aDate = a.due_date || "9999-99-99";
      const bDate = b.due_date || "9999-99-99";
      return aDate.localeCompare(bDate);
    });
  // Fullførte vises bare for de siste 30 dagene, maks 20 - eldre ligger
  // fortsatt i databasen, de blir bare ikke rotet med her.
  const completedCutoff = new Date();
  completedCutoff.setDate(completedCutoff.getDate() - 30);
  const completedAll = projectTasks
    .filter(t => t.completed)
    .sort((a, b) => (b.completed_at || "").localeCompare(a.completed_at || ""));
  const completedRecent = completedAll.filter(t => !t.completed_at || new Date(t.completed_at) >= completedCutoff);
  const completed = completedRecent.slice(0, 20);
  const completedHidden = completedAll.length - completed.length;

  const todayKey = toDateKey(new Date());

  const taskPriorityLabels = { 1: "Prioritet 1", 2: "Prioritet 2", 3: "Prioritet 3" };
  const showPriority = !TASK_MEETING_PROJECTS.includes(taskSelectedProject);

  function renderTaskRow(t) {
    const color = showPriority ? TASK_PRIORITY_COLORS[t.priority] : null;
    const isOverdue = t.due_date && t.due_date < todayKey;
    return `
      <div class="summary-item task-row" style="${color ? `border-left-color:${color};` : ""}">
        <label class="task-row-check">
          <input type="checkbox" data-task-toggle-id="${t.id}" />
          ${showPriority ? `<span class="task-priority-dot" style="${color ? `border-color:${color}; background:${color};` : ""}"></span>` : ""}
          <strong class="task-text-editable" data-task-edit-id="${t.id}" title="Klikk for å endre">${escapeHtml(t.text)} <span class="task-edit-hint">✏️</span></strong>
        </label>
        ${t.note ? `<span class="muted">${escapeHtml(t.note)}</span>` : ""}
        ${t.due_date ? `<span class="task-due${isOverdue ? " task-due-overdue" : ""}">${formatNorwegianDate(t.due_date)}</span>` : ""}
        <select class="task-copy-select" data-task-copy-id="${t.id}" title="Kopier til en møtemappe (f.eks. Ledermøte)" aria-label="Kopier til møtemappe">
          <option value="">↗</option>
          ${TASK_MEETING_PROJECTS.filter(p => p !== t.project).map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("")}
        </select>
        <button class="kitchen-delete" type="button" data-task-delete-id="${t.id}">Slett</button>
      </div>
    `;
  }

  activeEl.innerHTML = active.length
    ? (showPriority
      ? [1, 2, 3, 4].map(p => {
        const group = active.filter(t => t.priority === p);
        if (!group.length) return "";
        const heading = taskPriorityLabels[p]
          ? `<h3 class="task-priority-heading" style="color:${TASK_PRIORITY_COLORS[p]};">${taskPriorityLabels[p]}</h3>`
          : "";
        return heading + group.map(renderTaskRow).join("");
      }).join("")
      : active.map(renderTaskRow).join(""))
    : `<p class="muted">Ingen aktive oppgaver i ${escapeHtml(taskSelectedProject)}.</p>`;

  completedEl.innerHTML = completed.length
    ? completed.map(t => `
        <div class="summary-item task-row task-row-completed">
          <label class="task-row-check">
            <input type="checkbox" data-task-toggle-id="${t.id}" checked />
            <strong>${escapeHtml(t.text)}</strong>
          </label>
          ${t.completed_at ? `<span class="muted">${formatNorwegianDate(String(t.completed_at).slice(0, 10))}</span>` : ""}
          <button class="kitchen-reopen" type="button" data-task-reopen-id="${t.id}">Gjenåpne</button>
          <button class="kitchen-delete" type="button" data-task-delete-id="${t.id}">Slett</button>
        </div>
      `).join("") + (completedHidden > 0
        ? `<p class="muted">Viser de siste fullførte (maks 20, siste 30 dager). ${completedHidden} eldre er skjult.</p>`
        : "")
    : `<p class="muted">Ingen fullførte oppgaver de siste 30 dagene i ${escapeHtml(taskSelectedProject)}.</p>`;

  completedEl.querySelectorAll("[data-task-reopen-id]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      await supabaseClient
        .from("kbfb_tasks")
        .update({ completed: false, completed_at: null })
        .eq("id", button.dataset.taskReopenId);

      await loadTasksFromSupabase();
      renderTaskLists();
    });
  });

  activeEl.querySelectorAll("[data-task-toggle-id]").forEach(checkbox => {
    checkbox.addEventListener("change", async () => {
      const rect = checkbox.getBoundingClientRect();
      const task = tasksCache.find(t => String(t.id) === String(checkbox.dataset.taskToggleId));

      const { error } = await supabaseClient
        .from("kbfb_tasks")
        .update({ completed: true, completed_at: new Date().toISOString() })
        .eq("id", checkbox.dataset.taskToggleId);

      await loadTasksFromSupabase();
      renderTaskLists();

      if (error) {
        console.error("Kunne ikke krysse av oppgaven:", error);
        return;
      }

      // Poeng og feiring (taskgame.js) for Inbox-oppgaver.
      if (task && task.project === "Inbox") {
        const inboxEmpty = !tasksCache.some(t => t.project === "Inbox" && !t.completed);
        window.taskGame?.onTaskCompleted(task, rect, { inboxEmpty });
      }
    });
  });

  completedEl.querySelectorAll("[data-task-toggle-id]").forEach(checkbox => {
    checkbox.addEventListener("change", async () => {
      await supabaseClient
        .from("kbfb_tasks")
        .update({ completed: false, completed_at: null })
        .eq("id", checkbox.dataset.taskToggleId);

      await loadTasksFromSupabase();
      renderTaskLists();
    });
  });

  // Kopierer oppgaven (tekst + notat) til en møtemappe, f.eks. "Ta opp på
  // ledermøte". Originalen blir stående; finnes den allerede der, lages
  // det ikke en dobbel.
  activeEl.querySelectorAll("[data-task-copy-id]").forEach(select => {
    select.addEventListener("change", async () => {
      const target = select.value;
      const first = select.options[0];
      if (!target) return;

      const task = tasksCache.find(item => String(item.id) === String(select.dataset.taskCopyId));
      select.value = "";
      if (!task) return;

      const exists = tasksCache.some(item => item.project === target && !item.completed && item.text === task.text);
      let result = "✓";

      if (exists) {
        result = "✓";
        first.title = `Finnes allerede i ${target}`;
      } else {
        const { error } = await supabaseClient.from("kbfb_tasks").insert([{
          project: target,
          text: task.text,
          note: task.note || null,
          due_date: null,
          priority: 4
        }]);

        if (error) {
          console.error("Kunne ikke kopiere oppgave:", error);
          result = "!";
        } else {
          await loadTasksFromSupabase();
        }
      }

      first.textContent = result;
      setTimeout(() => {
        // Hele lista tegnes på nytt etter kopiering; bare nullstill hvis
        // elementet fortsatt står der.
        if (first.isConnected) first.textContent = "↗";
      }, 1500);
    });
  });

  activeEl.querySelectorAll("[data-task-edit-id]").forEach(el => {
    el.addEventListener("click", event => {
      // The text sits inside the checkbox <label> - without this, clicking
      // it to edit would also toggle the checkbox underneath it.
      event.preventDefault();
      event.stopPropagation();

      const task = tasksCache.find(item => String(item.id) === String(el.dataset.taskEditId));
      if (task) startEditingTask(task);
    });
  });

  activeEl.querySelectorAll("[data-task-delete-id]").forEach(button => {
    button.addEventListener("click", async () => {
      await supabaseClient.from("kbfb_tasks").delete().eq("id", button.dataset.taskDeleteId);
      await loadTasksFromSupabase();
      renderTaskLists();
    });
  });

  completedEl.querySelectorAll("[data-task-delete-id]").forEach(button => {
    button.addEventListener("click", async () => {
      await supabaseClient.from("kbfb_tasks").delete().eq("id", button.dataset.taskDeleteId);
      await loadTasksFromSupabase();
      renderTaskLists();
    });
  });
}

function startEditingTask(task) {
  editingTaskId = task.id;

  const textEl = document.getElementById("taskText");
  const noteEl = document.getElementById("taskNote");
  const dueDateEl = document.getElementById("taskDueDate");
  const priorityEl = document.getElementById("taskPriority");
  const submitBtn = document.getElementById("taskSubmitBtn");
  const cancelBtn = document.getElementById("taskCancelEditBtn");

  if (textEl) textEl.value = task.text;
  if (noteEl) noteEl.value = task.note || "";
  if (dueDateEl) dueDateEl.value = task.due_date || "";
  if (priorityEl) priorityEl.value = String(task.priority);
  const moreEl = document.getElementById("taskMore");
  if (moreEl) moreEl.open = !!(task.note || task.due_date);
  if (submitBtn) submitBtn.textContent = "Oppdater oppgave";
  if (cancelBtn) cancelBtn.style.display = "";

  document.getElementById("taskForm")?.scrollIntoView({ behavior: "smooth" });
}

function stopEditingTask() {
  editingTaskId = null;
  const submitBtn = document.getElementById("taskSubmitBtn");
  const cancelBtn = document.getElementById("taskCancelEditBtn");
  if (submitBtn) submitBtn.textContent = "Legg til";
  if (cancelBtn) cancelBtn.style.display = "none";
}

/* ---------- MØTEAGENDA ----------
   Ansatte kan melde inn tillegg til en møteagenda (fra Hjem). Admin ser
   dem under møtemappa på Oppgaver, og i "Gjennomfør møte" (helskjerm)
   står de sammen med oppgavene, med avkrysning. */

let agendaSuggestionsCache = [];

async function loadAgendaSuggestions() {
  const { data, error } = await supabaseClient
    .from("kbfb_agenda_suggestions")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Kunne ikke hente agenda-tillegg:", error);
    return null;
  }

  agendaSuggestionsCache = data || [];
  return agendaSuggestionsCache;
}

function openAgendaSuggestionsFor(project) {
  return agendaSuggestionsCache.filter(item => item.project === project && !item.done);
}

// Hjem: ansatte melder inn tillegg + ser egne åpne forslag.
async function initializeAgendaSuggestForm() {
  const form = document.getElementById("agendaSuggestForm");
  if (!form) return;

  const status = document.getElementById("agendaSuggestStatus");
  const mine = document.getElementById("agendaSuggestMine");

  const renderMine = () => {
    if (!mine || typeof currentEmployee === "undefined" || !currentEmployee) return;
    const items = agendaSuggestionsCache.filter(item => item.author === currentEmployee.name && !item.done);
    mine.innerHTML = items.length
      ? `<p class="muted">Dine tillegg som ikke er tatt opp ennå:</p>` + items.map(item => `
          <div class="compact-item">
            <strong>${escapeHtml(item.project)}</strong>
            <span>${escapeHtml(item.text)}</span>
            <button type="button" class="kitchen-delete" data-agenda-suggest-delete="${item.id}" style="margin-top: 4px;">Fjern</button>
          </div>
        `).join("")
      : "";

    mine.querySelectorAll("[data-agenda-suggest-delete]").forEach(button => {
      button.addEventListener("click", async () => {
        await supabaseClient.from("kbfb_agenda_suggestions").delete().eq("id", button.dataset.agendaSuggestDelete);
        await loadAgendaSuggestions();
        renderMine();
      });
    });
  };

  await loadAgendaSuggestions();
  renderMine();

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (typeof currentEmployee === "undefined" || !currentEmployee) return;

    const project = document.getElementById("agendaSuggestProject").value;
    const text = document.getElementById("agendaSuggestText").value.trim();
    if (!text) return;

    const { error } = await supabaseClient.from("kbfb_agenda_suggestions").insert([{
      project,
      text,
      author: currentEmployee.name
    }]);

    if (error) {
      console.error("Kunne ikke lagre agenda-tillegg:", error);
      if (status) status.textContent = "Kunne ikke lagre. Prøv igjen.";
      return;
    }

    form.reset();
    if (status) {
      status.textContent = `Lagt til på agendaen for ${project} ✓`;
      setTimeout(() => { status.textContent = ""; }, 4000);
    }

    await loadAgendaSuggestions();
    renderMine();
  });
}

initializeAgendaSuggestForm();

// Oppgaver (admin): tillegg fra ansatte under valgt møtemappe.
function renderAgendaSuggestions() {
  const container = document.getElementById("agendaSuggestions");
  const startBtn = document.getElementById("meetingStartBtn");
  const isMeeting = TASK_MEETING_PROJECTS.includes(taskSelectedProject);

  if (startBtn) startBtn.style.display = isMeeting ? "" : "none";
  if (!container) return;

  const items = isMeeting ? openAgendaSuggestionsFor(taskSelectedProject) : [];
  if (!items.length) {
    container.style.display = "none";
    container.innerHTML = "";
    return;
  }

  container.style.display = "";
  container.innerHTML = `
    <p class="muted"><strong>Tillegg fra ansatte (${items.length})</strong></p>
    ${items.map(item => `
      <div class="summary-item task-row">
        <strong>${escapeHtml(item.text)}</strong>
        <span class="muted">Fra ${escapeHtml(item.author)}</span>
        <div style="display: flex; gap: 6px;">
          <button type="button" class="kitchen-reopen" data-agenda-to-task="${item.id}">Legg til som oppgave</button>
          <button type="button" class="kitchen-delete" data-agenda-dismiss="${item.id}">✕</button>
        </div>
      </div>
    `).join("")}
  `;

  container.querySelectorAll("[data-agenda-to-task]").forEach(button => {
    button.addEventListener("click", async () => {
      const item = agendaSuggestionsCache.find(s => String(s.id) === String(button.dataset.agendaToTask));
      if (!item) return;

      button.disabled = true;
      const { error } = await supabaseClient.from("kbfb_tasks").insert([{
        project: item.project,
        text: item.text,
        note: `Fra ${item.author}`,
        due_date: null,
        priority: 4
      }]);

      if (error) {
        console.error("Kunne ikke lage oppgave av tillegg:", error);
        button.disabled = false;
        return;
      }

      await supabaseClient.from("kbfb_agenda_suggestions").update({ done: true }).eq("id", item.id);
      await loadAgendaSuggestions();
      await loadTasksFromSupabase();
      renderTaskLists();
    });
  });

  container.querySelectorAll("[data-agenda-dismiss]").forEach(button => {
    button.addEventListener("click", async () => {
      await supabaseClient.from("kbfb_agenda_suggestions").update({ done: true }).eq("id", button.dataset.agendaDismiss);
      await loadAgendaSuggestions();
      renderAgendaSuggestions();
    });
  });
}

// "Gjennomfør møte": agenda i helskjerm med avkrysning. Oppgavene som
// var åpne da møtet startet (og tilleggene fra ansatte) står på lista;
// det som krysses av holdes synlig, gjennomstreket, til møtet avsluttes.
function startMeeting(project) {
  const taskIds = tasksCache.filter(t => t.project === project && !t.completed)
    .sort((a, b) => (a.priority - b.priority) || (a.due_date || "9999").localeCompare(b.due_date || "9999"))
    .map(t => t.id);
  const suggestionIds = openAgendaSuggestionsFor(project).map(s => s.id);

  const overlay = document.createElement("div");
  overlay.className = "meeting-overlay";
  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";

  const close = async () => {
    if (document.fullscreenElement) await document.exitFullscreen?.().catch(() => {});
    overlay.remove();
    document.body.style.overflow = "";
    await loadTasksFromSupabase();
    await loadAgendaSuggestions();
    renderTaskLists();
  };

  const render = () => {
    overlay.classList.remove("meeting-welcome");
    const tasks = taskIds.map(id => tasksCache.find(t => t.id === id)).filter(Boolean);
    const suggestions = suggestionIds.map(id => agendaSuggestionsCache.find(s => s.id === id)).filter(Boolean);

    const total = tasks.length + suggestions.length;
    const done = tasks.filter(t => t.completed).length + suggestions.filter(s => s.done).length;

    overlay.innerHTML = `
      <div class="meeting-header">
        <div>
          <p class="eyebrow">Møte</p>
          <h1>${escapeHtml(project)} - agenda</h1>
          <p class="muted">${formatNorwegianDate(toDateKey(new Date()))} · ${done} av ${total} punkter tatt opp</p>
        </div>
        <button type="button" class="primary-btn" id="meetingEndBtn">Avslutt møte</button>
      </div>

      ${total ? "" : `<p class="muted">Ingen punkter på agendaen.</p>`}

      <div class="meeting-list">
        ${tasks.map((task, index) => `
          <label class="meeting-item${task.completed ? " meeting-item-done" : ""}">
            <input type="checkbox" data-meeting-task="${task.id}" ${task.completed ? "checked" : ""} />
            <span>
              <strong>${index + 1}. ${escapeHtml(task.text)}</strong>
              ${task.note ? `<span class="muted">${escapeHtml(task.note)}</span>` : ""}
              ${task.due_date ? `<span class="muted">Frist ${formatNorwegianDate(task.due_date)}</span>` : ""}
            </span>
          </label>
        `).join("")}

        ${suggestions.length ? `<h2 class="meeting-subheading">Tillegg fra de ansatte</h2>` : ""}
        ${suggestions.map(item => `
          <label class="meeting-item${item.done ? " meeting-item-done" : ""}">
            <input type="checkbox" data-meeting-suggestion="${item.id}" ${item.done ? "checked" : ""} />
            <span>
              <strong>${escapeHtml(item.text)}</strong>
              <span class="muted">Fra ${escapeHtml(item.author)}</span>
            </span>
          </label>
        `).join("")}
      </div>
    `;

    overlay.querySelector("#meetingEndBtn").addEventListener("click", close);

    overlay.querySelectorAll("[data-meeting-task]").forEach(box => {
      box.addEventListener("change", async () => {
        const task = tasksCache.find(t => String(t.id) === String(box.dataset.meetingTask));
        if (!task) return;

        const completed = box.checked;
        const completedAt = completed ? new Date().toISOString() : null;
        task.completed = completed;
        task.completed_at = completedAt;
        render();

        await supabaseClient.from("kbfb_tasks")
          .update({ completed, completed_at: completedAt })
          .eq("id", task.id);
      });
    });

    overlay.querySelectorAll("[data-meeting-suggestion]").forEach(box => {
      box.addEventListener("change", async () => {
        const item = agendaSuggestionsCache.find(s => String(s.id) === String(box.dataset.meetingSuggestion));
        if (!item) return;

        item.done = box.checked;
        render();

        await supabaseClient.from("kbfb_agenda_suggestions")
          .update({ done: box.checked })
          .eq("id", item.id);
      });
    });
  };

  showMeetingWelcome(overlay, project, taskIds, suggestionIds.length, render, close);
  overlay.requestFullscreen?.().catch(() => {});
}

// Velkomstskjermen som vises før agendaen, med et av forsidebildene bak.
// Nye saker kan skrives inn her og legges bakerst på agendaen.
function showMeetingWelcome(overlay, project, taskIds, suggestionCount, onStart, onClose) {
  const name = project.startsWith("SU") ? project : project.toLowerCase();

  overlay.classList.add("meeting-welcome");
  overlay.innerHTML = `
    <button type="button" class="meeting-welcome-close" id="meetingWelcomeClose">Lukk</button>
    <div class="meeting-welcome-content">
      <p class="meeting-welcome-date">${formatNorwegianDate(toDateKey(new Date()))}</p>
      <h1>Velkommen til ${escapeHtml(name)}</h1>
      <p class="meeting-welcome-text">Så fint at dere er her. Hent en kopp noe varmt, finn en god plass og senk skuldrene.</p>
      <form class="meeting-welcome-form" id="meetingWelcomeForm">
        <label for="meetingWelcomeInput">Hva vil dere ta opp?</label>
        <div>
          <input type="text" id="meetingWelcomeInput" autocomplete="off" placeholder="Skriv en sak og trykk Enter" />
          <button type="submit" id="meetingWelcomeAdd">Legg til</button>
        </div>
      </form>
      <ul class="meeting-welcome-added" id="meetingWelcomeAdded"></ul>
      <button type="button" class="meeting-welcome-start" id="meetingWelcomeStart">Start møtet</button>
      <p class="meeting-welcome-count" id="meetingWelcomeCount"></p>
    </div>
  `;

  const form = overlay.querySelector("#meetingWelcomeForm");
  const input = overlay.querySelector("#meetingWelcomeInput");
  const addButton = overlay.querySelector("#meetingWelcomeAdd");
  const list = overlay.querySelector("#meetingWelcomeAdded");
  const count = overlay.querySelector("#meetingWelcomeCount");
  let saving = null;

  const showCount = () => {
    const total = taskIds.length + suggestionCount;
    count.textContent = total ? `${total} ${total === 1 ? "sak" : "saker"} på agendaen` : "";
  };

  const showAdded = task => {
    const item = document.createElement("li");
    item.innerHTML = `<span>${escapeHtml(task.text)}</span><button type="button" aria-label="Fjern saken">✕</button>`;
    item.querySelector("button").addEventListener("click", async () => {
      const { error } = await supabaseClient.from("kbfb_tasks").delete().eq("id", task.id);
      if (error) {
        console.error("Kunne ikke fjerne saken:", error);
        alert("Kunne ikke fjerne saken. Prøv igjen.");
        return;
      }
      taskIds.splice(taskIds.indexOf(task.id), 1);
      item.remove();
      showCount();
    });
    list.appendChild(item);
  };

  // Returnerer false hvis saken ikke ble lagret, så teksten ikke mistes.
  const addItem = () => {
    if (saving) return saving;
    const text = input.value.trim();
    if (!text) return Promise.resolve(true);

    addButton.disabled = true;
    saving = (async () => {
      const { data, error } = await supabaseClient.from("kbfb_tasks")
        .insert([{ project, text, note: null, due_date: null, priority: 4 }])
        .select()
        .single();
      saving = null;
      addButton.disabled = false;

      if (error) {
        console.error("Kunne ikke lagre saken:", error);
        alert("Kunne ikke lagre saken. Prøv igjen.");
        return false;
      }

      tasksCache.push(data);
      taskIds.push(data.id);
      input.value = "";
      showAdded(data);
      showCount();
      return true;
    })();
    return saving;
  };

  form.addEventListener("submit", event => {
    event.preventDefault();
    addItem();
  });
  // Står det noe uskrevet i feltet, tas det med før møtet starter.
  overlay.querySelector("#meetingWelcomeStart").addEventListener("click", async () => {
    if (await addItem()) onStart();
  });
  overlay.querySelector("#meetingWelcomeClose").addEventListener("click", onClose);
  showCount();

  // Lastes etterpå, så fullskjerm ikke må vente på databasen.
  loadHeroPhotosFromSupabase().then(photos => {
    if (!photos.length) return;
    const pinned = photos.find(isHeroPinActive);
    const photo = pinned || photos[Math.floor(Math.random() * photos.length)];
    overlay.style.setProperty("--meeting-photo-url", `url("${photo.photo_url}")`);
  });
}

/* ----- Lim inn agenda -> oppgaver (Oppgaver) -----
   Tar en agenda (tekst fra e-post) og lager ett punkt per linje med
   nummer/kulepunkt. Underpunkter blir notat på punktet over. */

function parseAgendaText(raw) {
  const lines = String(raw || "").replace(/\r/g, "").split("\n");
  const timeLine = /^\s*\d{1,2}[.:]\d{2}\b/;

  const classify = line => {
    if (!line.trim()) return { type: "blank" };
    if (/^\s*(agenda|dagsorden|saksliste)\b/i.test(line)) return { type: "skip" };

    let m;
    const indent = line.match(/^\s*/)[0].replace(/\t/g, "  ").length;

    if (timeLine.test(line)) return { type: "num", indent, text: line.trim() };
    if ((m = line.match(/^\s*\d+\.\d+(?:\.\d+)*\.?\s+(.+)$/))) return { type: "sub", indent, text: m[1].trim() };
    if ((m = line.match(/^\s*(?:sak\s*\d+(?:\s*\/\s*\d+)?\s*[:.\-–—)]?|\d+\s*[.)]|\d+\s+[-–—])\s*(.+)$/i))) return { type: "num", indent, text: m[1].trim() };
    if ((m = line.match(/^\s*(?:[-–—•*·▪●◦○■□]|[a-zæøå]\s*\))\s+(.+)$/i))) return { type: "bullet", indent, text: m[1].trim() };
    return { type: "plain", indent, text: line.trim() };
  };

  const classified = lines.map(classify);
  const hasNum = classified.some(c => c.type === "num");
  const hasMarker = classified.some(c => ["num", "sub", "bullet"].includes(c.type));

  const items = [];
  let current = null;
  const start = text => {
    current = { text, note: [] };
    items.push(current);
  };

  classified.forEach(c => {
    if (c.type === "blank" || c.type === "skip") return;

    // Ingen nummer eller kulepunkt i det hele tatt: hver linje er et punkt.
    if (!hasMarker) {
      start(c.text);
      return;
    }

    if (c.type === "num") {
      start(c.text);
    } else if (c.type === "sub") {
      if (current) current.note.push(c.text);
      else start(c.text);
    } else if (c.type === "bullet") {
      // Kulepunkt under nummererte punkter (eller innrykket) er underpunkter.
      if (current && (hasNum || c.indent >= 2)) current.note.push(c.text);
      else start(c.text);
    } else if (current) {
      // Linje uten markør etter et punkt: fortsettelse. Før første punkt: tittel, hoppes over.
      current.note.push(c.text);
    }
  });

  return items.map(item => ({ text: item.text, note: item.note.join(" · ") }));
}

function initializeAgendaPaste() {
  const card = document.getElementById("agendaPasteCard");
  if (!card) return;

  const textarea = document.getElementById("agendaPasteText");
  const preview = document.getElementById("agendaPastePreview");
  const target = document.getElementById("agendaPasteTarget");

  const showTarget = () => { if (target) target.textContent = taskSelectedProject; };
  showTarget();
  document.getElementById("taskProjectToggle")?.addEventListener("click", () => setTimeout(showTarget, 0));

  const clear = () => {
    textarea.value = "";
    preview.innerHTML = "";
  };

  document.getElementById("agendaPasteClear")?.addEventListener("click", clear);

  document.getElementById("agendaPasteParse")?.addEventListener("click", () => {
    const items = parseAgendaText(textarea.value);
    showTarget();

    if (!items.length) {
      preview.innerHTML = `<p class="muted">Fant ingen punkter. Lim inn agendaen først.</p>`;
      return;
    }

    preview.innerHTML = `
      <h3 class="agenda-paste-heading">${items.length} ${items.length === 1 ? "punkt" : "punkter"} til <strong>${escapeHtml(taskSelectedProject)}</strong></h3>
      <p class="muted">Fjern haken eller rett teksten på det som ikke skal med.</p>
      <div class="agenda-paste-list">
        ${items.map((item, index) => `
          <label class="agenda-paste-item">
            <input type="checkbox" checked data-ap-check="${index}">
            <span class="agenda-paste-fields">
              <input type="text" data-ap-text="${index}" value="${escapeHtml(item.text)}">
              <input type="text" class="agenda-paste-note" data-ap-note="${index}" value="${escapeHtml(item.note)}" placeholder="Notat (underpunkter)">
            </span>
          </label>`).join("")}
      </div>
      <button type="button" class="primary-btn" id="agendaPasteSave">Legg til punktene</button>
    `;

    document.getElementById("agendaPasteSave").addEventListener("click", async event => {
      const rows = [];
      const now = Date.now();

      preview.querySelectorAll("[data-ap-check]").forEach(box => {
        if (!box.checked) return;
        const index = box.dataset.apCheck;
        const text = preview.querySelector(`[data-ap-text="${index}"]`).value.trim();
        const note = preview.querySelector(`[data-ap-note="${index}"]`).value.trim();
        if (!text) return;

        // Egen opprettelsestid per punkt, så rekkefølgen fra agendaen beholdes.
        rows.push({
          project: taskSelectedProject,
          text,
          note: note || null,
          priority: TASK_MEETING_PROJECTS.includes(taskSelectedProject) ? 4 : 3,
          created_at: new Date(now + rows.length * 1000).toISOString()
        });
      });

      if (!rows.length) {
        alert("Ingen punkter er valgt.");
        return;
      }

      event.target.disabled = true;
      const { error } = await supabaseClient.from("kbfb_tasks").insert(rows);

      if (error) {
        console.error("Kunne ikke lagre agendapunkter:", error);
        alert("Kunne ikke lagre punktene. Prøv igjen.");
        event.target.disabled = false;
        return;
      }

      clear();
      await loadTasksFromSupabase();
      renderTaskLists();
      preview.innerHTML = `<p class="muted">✓ Lagt til ${rows.length} ${rows.length === 1 ? "punkt" : "punkter"} i ${escapeHtml(taskSelectedProject)}.</p>`;
    });
  });
}

async function initializeTasks() {
  const container = document.getElementById("taskActiveList");
  if (!container) return;

  await loadTasksFromSupabase();
  await loadAgendaSuggestions();
  renderTaskLists();
  // Spillkortet lastes i bakgrunnen, så resten av siden ikke venter på det.
  window.taskGame?.init(tasksCache).then(() => window.taskGame.render());

  document.getElementById("meetingStartBtn")?.addEventListener("click", () => startMeeting(taskSelectedProject));

  const cancelEditBtn = document.getElementById("taskCancelEditBtn");
  if (cancelEditBtn) {
    cancelEditBtn.addEventListener("click", () => {
      stopEditingTask();
      document.getElementById("taskForm")?.reset();
      document.getElementById("taskPriority").value = "1";
      document.getElementById("taskMore")?.removeAttribute("open");
    });
  }

  const priorityField = document.getElementById("taskPriorityField");

  function updateTaskPriorityFieldVisibility() {
    if (priorityField) priorityField.style.display = TASK_MEETING_PROJECTS.includes(taskSelectedProject) ? "none" : "";
  }
  updateTaskPriorityFieldVisibility();

  const projectToggle = document.getElementById("taskProjectToggle");
  if (projectToggle) {
    projectToggle.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        projectToggle.querySelectorAll("button").forEach(b => b.className = "secondary-btn");
        button.className = "primary-btn";
        taskSelectedProject = button.dataset.project;
        updateTaskPriorityFieldVisibility();
        renderTaskLists();
      });
    });
  }

  const taskForm = document.getElementById("taskForm");
  if (taskForm) {
    taskForm.addEventListener("submit", async event => {
      event.preventDefault();

      const text = document.getElementById("taskText").value.trim();
      const note = document.getElementById("taskNote").value.trim() || null;
      const dueDate = document.getElementById("taskDueDate").value || null;
      const priority = TASK_MEETING_PROJECTS.includes(taskSelectedProject)
        ? 4
        : Number(document.getElementById("taskPriority").value);

      const fields = { text, note, due_date: dueDate, priority };

      const { error } = editingTaskId
        ? await supabaseClient.from("kbfb_tasks").update(fields).eq("id", editingTaskId)
        : await supabaseClient.from("kbfb_tasks").insert([{ project: taskSelectedProject, ...fields }]);

      if (error) {
        console.error("Kunne ikke lagre oppgave:", error);
        alert("Kunne ikke lagre. Prøv igjen.");
        return;
      }

      stopEditingTask();
      taskForm.reset();
      document.getElementById("taskPriority").value = "1";
      document.getElementById("taskMore")?.removeAttribute("open");
      document.getElementById("taskText").focus();

      await loadTasksFromSupabase();
      renderTaskLists();
    });
  }
}

initializeTasks();
initializeAgendaPaste();

/* ---------- FILARKIV (filarkiv.html) ----------
   Admin laster opp flere filer om gangen til en privat bucket; alle
   innloggede kan åpne dem via korte signerte lenker. */

let documentsCache = [];

function documentFileIcon(fileName) {
  const ext = (fileName.split(".").pop() || "").toLowerCase();
  if (["pdf"].includes(ext)) return "📕";
  if (["doc", "docx", "odt"].includes(ext)) return "📄";
  if (["xls", "xlsx", "csv"].includes(ext)) return "📊";
  if (["ppt", "pptx"].includes(ext)) return "📽️";
  if (["jpg", "jpeg", "png", "gif", "webp", "heic"].includes(ext)) return "🖼️";
  return "📎";
}

function documentSizeText(bytes) {
  const size = Number(bytes) || 0;
  if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
  if (size >= 1024) return `${Math.round(size / 1024)} kB`;
  return size ? `${size} B` : "";
}

async function loadDocuments() {
  const { data, error } = await supabaseClient
    .from("kbfb_documents")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Kunne ikke hente dokumenter:", error);
    return null;
  }

  documentsCache = data || [];
  return documentsCache;
}

let documentFeedbackCache = [];
const documentFeedbackOpen = new Set();
const documentGroupsOpen = new Set();
let documentSearchText = "";
let documentCategoryFilter = "";

const DOCUMENT_FEEDBACK_KINDS = {
  kommentar: "Kommentar",
  utdatert: "Utdatert",
  oppdateres: "Må oppdateres"
};

async function loadDocumentFeedback() {
  const { data, error } = await supabaseClient
    .from("kbfb_document_feedback")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Kunne ikke hente innspill til dokumenter:", error);
    return null;
  }

  documentFeedbackCache = data || [];
  return documentFeedbackCache;
}

function documentFeedbackPanelHtml(doc, feedback, isAdmin) {
  const me = typeof currentEmployee !== "undefined" ? currentEmployee?.name : null;

  const items = feedback.length
    ? feedback.map(item => `
        <div class="document-feedback-item${item.resolved ? " document-feedback-resolved" : ""}">
          <div>
            <strong>${escapeHtml(item.author)}</strong>
            <span class="document-flag document-flag-${escapeHtml(item.kind)}">${escapeHtml(DOCUMENT_FEEDBACK_KINDS[item.kind] || item.kind)}</span>
            <span class="muted">${item.created_at ? formatNorwegianDate(String(item.created_at).slice(0, 10)) : ""}</span>
            ${item.text ? `<p>${escapeHtml(item.text)}</p>` : ""}
          </div>
          <div class="document-feedback-actions">
            ${isAdmin ? `<button type="button" class="kitchen-reopen" data-document-feedback-resolve="${item.id}" data-resolve-to="${item.resolved ? "0" : "1"}">${item.resolved ? "Åpne igjen" : "Løst ✓"}</button>` : ""}
            ${isAdmin || item.author === me ? `<button type="button" class="kitchen-delete" data-document-feedback-delete="${item.id}" title="Slett innspillet">✕</button>` : ""}
          </div>
        </div>
      `).join("")
    : `<p class="muted">Ingen innspill ennå.</p>`;

  return `
    <div class="document-feedback">
      ${items}
      <form class="document-feedback-form" data-document-feedback-form="${doc.id}">
        <select aria-label="Type innspill">
          ${Object.entries(DOCUMENT_FEEDBACK_KINDS).map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}
        </select>
        <input type="text" placeholder="Skriv kort hva som bør endres eller kommenteres" />
        <button class="primary-btn" type="submit">Send</button>
      </form>
    </div>
  `;
}

function renderDocuments() {
  const list = document.getElementById("documentArchiveList");
  if (!list) return;

  const isAdmin = typeof currentEmployee !== "undefined" && !!currentEmployee?.is_admin;
  // Pedagoger / avdelingsledere kan også slette filer (STEP 71).
  const canDeleteDocs = isAdmin || (typeof currentEmployee !== "undefined" && isDepartmentLeadRole(currentEmployee?.role));

  if (!documentsCache.length) {
    list.innerHTML = `<p class="muted">Ingen dokumenter lastet opp ennå.</p>`;
    return;
  }

  // Søk + kategorivelger. Kategoriene (med antall) vises som valg øverst;
  // søket matcher tittel, filnavn og kategori, alle ordene må treffe.
  const searchWords = documentSearchText.toLowerCase().split(/\s+/).filter(Boolean);
  const categoryOf = doc => doc.category || "Andre dokumenter";

  const allCategories = {};
  documentsCache.forEach(doc => {
    const key = categoryOf(doc);
    allCategories[key] = (allCategories[key] || 0) + 1;
  });
  const categoryNames = Object.keys(allCategories).sort((a, b) => a.localeCompare(b, "no"));
  if (documentCategoryFilter && !allCategories[documentCategoryFilter]) documentCategoryFilter = "";

  const chipsEl = document.getElementById("documentCategoryChips");
  if (chipsEl) {
    chipsEl.innerHTML = [
      `<button type="button" class="document-chip${documentCategoryFilter ? "" : " document-chip-active"}" data-document-category="">Alle (${documentsCache.length})</button>`,
      ...categoryNames.map(name =>
        `<button type="button" class="document-chip${documentCategoryFilter === name ? " document-chip-active" : ""}" data-document-category="${escapeHtml(name)}">${escapeHtml(name)} (${allCategories[name]})</button>`
      )
    ].join("");

    chipsEl.querySelectorAll("[data-document-category]").forEach(button => {
      button.addEventListener("click", () => {
        documentCategoryFilter = button.dataset.documentCategory;
        renderDocuments();
      });
    });
  }

  const visibleDocs = documentsCache.filter(doc => {
    if (documentCategoryFilter && categoryOf(doc) !== documentCategoryFilter) return false;
    if (!searchWords.length) return true;
    const haystack = `${doc.title} ${doc.file_name} ${categoryOf(doc)}`.toLowerCase();
    return searchWords.every(word => haystack.includes(word));
  });

  if (!visibleDocs.length) {
    list.innerHTML = `<p class="muted">Ingen dokumenter passer med søket.</p>`;
    return;
  }

  const byCategory = {};
  visibleDocs.forEach(doc => {
    const key = categoryOf(doc);
    if (!byCategory[key]) byCategory[key] = [];
    byCategory[key].push(doc);
  });

  // Kategoriene er sammenleggbare: lukket som standard når det er mange,
  // åpne når man søker, har valgt en kategori eller bare én passer.
  const names = Object.keys(byCategory).sort((a, b) => a.localeCompare(b, "no"));
  const expandAll = searchWords.length > 0 || !!documentCategoryFilter || names.length === 1;

  list.innerHTML = names.map(category => `
    <details class="document-group" data-document-group="${escapeHtml(category)}" ${expandAll || documentGroupsOpen.has(category) ? "open" : ""}>
      <summary><span class="details-toggle-icon">▸</span> <strong>${escapeHtml(category)}</strong> <span class="muted">(${byCategory[category].length})</span></summary>
    ${byCategory[category].map(doc => {
      const feedback = documentFeedbackCache.filter(item => item.document_id === doc.id);
      const open = feedback.filter(item => !item.resolved);
      const flags = open.filter(item => item.kind !== "kommentar");
      const flagText = flags.some(item => item.kind === "utdatert") ? "⚠ Utdatert" : flags.length ? "⚠ Må oppdateres" : "";
      const panelOpen = documentFeedbackOpen.has(String(doc.id));

      return `
      <div class="document-card document-card-file">
        <button type="button" class="document-open" data-document-open="${doc.id}">
          <span class="document-card-icon">${documentFileIcon(doc.file_name)}</span>
          <span class="document-card-body">
            <strong>${escapeHtml(doc.title)}${flagText ? ` <span class="document-flag">${flagText}</span>` : ""}</strong>
            <span class="muted">${escapeHtml([documentSizeText(doc.size_bytes), doc.created_at ? formatNorwegianDate(String(doc.created_at).slice(0, 10)) : ""].filter(Boolean).join(" · "))}</span>
          </span>
        </button>
        <button type="button" class="document-feedback-toggle" data-document-download="${doc.id}" title="Last ned">⬇</button>
        <button type="button" class="document-feedback-toggle" data-document-feedback-toggle="${doc.id}" title="Innspill og kommentarer">💬${open.length ? ` ${open.length}` : ""}</button>
        ${isAdmin ? `<button type="button" class="document-feedback-toggle" data-document-rename="${doc.id}" title="Endre navn eller kategori">✏️</button>` : ""}
        ${canDeleteDocs ? `<button type="button" class="kitchen-delete" data-document-delete="${doc.id}" title="Slett dokumentet">✕</button>` : ""}
      </div>
      ${panelOpen ? documentFeedbackPanelHtml(doc, feedback, isAdmin) : ""}
    `;
    }).join("")}
    </details>
  `).join("");

  list.querySelectorAll("[data-document-group]").forEach(group => {
    group.addEventListener("toggle", () => {
      const name = group.dataset.documentGroup;
      if (group.open) documentGroupsOpen.add(name);
      else documentGroupsOpen.delete(name);
    });
  });

  list.querySelectorAll("[data-document-feedback-toggle]").forEach(button => {
    button.addEventListener("click", () => {
      const id = String(button.dataset.documentFeedbackToggle);
      if (documentFeedbackOpen.has(id)) documentFeedbackOpen.delete(id);
      else documentFeedbackOpen.add(id);
      renderDocuments();
    });
  });

  list.querySelectorAll("[data-document-feedback-form]").forEach(form => {
    form.addEventListener("submit", async event => {
      event.preventDefault();

      const documentId = form.dataset.documentFeedbackForm;
      const kind = form.querySelector("select").value;
      const text = form.querySelector("input[type=text]").value.trim();

      // "Utdatert"/"Må oppdateres" kan sendes uten tekst; en kommentar trenger tekst.
      if (kind === "kommentar" && !text) return;
      if (typeof currentEmployee === "undefined" || !currentEmployee) return;

      const { error } = await supabaseClient.from("kbfb_document_feedback").insert([{
        document_id: documentId,
        author: currentEmployee.name,
        kind,
        text: text || null
      }]);

      if (error) {
        console.error("Kunne ikke lagre innspill:", error);
        alert("Kunne ikke lagre innspillet. Har du kjørt STEP 64 i Supabase?");
        return;
      }

      await loadDocumentFeedback();
      renderDocuments();
    });
  });

  list.querySelectorAll("[data-document-feedback-resolve]").forEach(button => {
    button.addEventListener("click", async () => {
      const resolve = button.dataset.resolveTo === "1";
      await supabaseClient
        .from("kbfb_document_feedback")
        .update({ resolved: resolve, resolved_at: resolve ? new Date().toISOString() : null })
        .eq("id", button.dataset.documentFeedbackResolve);

      await loadDocumentFeedback();
      renderDocuments();
    });
  });

  list.querySelectorAll("[data-document-feedback-delete]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Slette dette innspillet?")) return;
      await supabaseClient.from("kbfb_document_feedback").delete().eq("id", button.dataset.documentFeedbackDelete);
      await loadDocumentFeedback();
      renderDocuments();
    });
  });

  // Visning uten nedlasting: PDF, bilder og tekst vises rett i nettleseren;
  // Word/Excel/PowerPoint vises i Microsofts gratis visningstjeneste (den
  // henter filen via en kortlevd lenke). Alt annet lastes ned.
  const documentViewMode = fileName => {
    const ext = (fileName.split(".").pop() || "").toLowerCase();
    if (["pdf", "jpg", "jpeg", "png", "gif", "webp", "txt"].includes(ext)) return "inline";
    if (["doc", "docx", "xls", "xlsx", "ppt", "pptx", "pps", "ppsx", "odt"].includes(ext)) return "office";
    return "download";
  };

  list.querySelectorAll("[data-document-open]").forEach(button => {
    button.addEventListener("click", async () => {
      const doc = documentsCache.find(d => String(d.id) === String(button.dataset.documentOpen));
      if (!doc) return;

      const mode = documentViewMode(doc.file_name);

      // Åpnes i et eget vindu som lages FØR vi venter på lenka, ellers
      // blokkerer nettleseren popupen.
      const win = window.open("", "_blank");
      const options = mode === "download" ? { download: doc.file_name } : undefined;
      const { data, error } = await supabaseClient.storage
        .from("filarkiv")
        .createSignedUrl(doc.file_path, mode === "office" ? 3600 : 300, options);

      if (error || !data?.signedUrl) {
        console.error("Kunne ikke åpne dokument:", error);
        win?.close();
        alert("Kunne ikke åpne dokumentet. Prøv igjen.");
        return;
      }

      const target = mode === "office"
        ? `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(data.signedUrl)}`
        : data.signedUrl;

      if (win) win.location = target;
      else window.location.href = target;
    });
  });

  list.querySelectorAll("[data-document-download]").forEach(button => {
    button.addEventListener("click", async () => {
      const doc = documentsCache.find(d => String(d.id) === String(button.dataset.documentDownload));
      if (!doc) return;

      const { data, error } = await supabaseClient.storage
        .from("filarkiv")
        .createSignedUrl(doc.file_path, 120, { download: doc.file_name });

      if (error || !data?.signedUrl) {
        console.error("Kunne ikke laste ned dokument:", error);
        alert("Kunne ikke laste ned dokumentet. Prøv igjen.");
        return;
      }

      window.location.href = data.signedUrl;
    });
  });

  // Endre visningsnavn (og eventuelt kategori). Selve filen i lagringen
  // beholder sitt interne navn; "file_name" brukes ved nedlasting, så det
  // oppdateres med samme filendelse som originalen.
  list.querySelectorAll("[data-document-rename]").forEach(button => {
    button.addEventListener("click", async () => {
      const doc = documentsCache.find(d => String(d.id) === String(button.dataset.documentRename));
      if (!doc) return;

      const newTitle = prompt("Nytt navn på dokumentet:", doc.title);
      if (newTitle === null) return;

      const title = newTitle.trim();
      if (!title) return;

      const newCategory = prompt("Kategori (la stå for å beholde, tøm for ingen kategori):", doc.category || "");
      const category = newCategory === null ? doc.category : (newCategory.trim() || null);

      const ext = (doc.file_name.match(/\.[^.]+$/) || [""])[0];
      const update = { title, category, file_name: title.toLowerCase().endsWith(ext.toLowerCase()) ? title : `${title}${ext}` };

      const { error } = await supabaseClient.from("kbfb_documents").update(update).eq("id", doc.id);
      if (error) {
        console.error("Kunne ikke endre dokument:", error);
        alert("Kunne ikke endre dokumentet. Prøv igjen.");
        return;
      }

      await loadDocuments();
      renderDocuments();
    });
  });

  list.querySelectorAll("[data-document-delete]").forEach(button => {
    button.addEventListener("click", async () => {
      const doc = documentsCache.find(d => String(d.id) === String(button.dataset.documentDelete));
      if (!doc) return;
      if (!confirm(`Slette "${doc.title}"? Dette kan ikke angres.`)) return;

      await supabaseClient.storage.from("filarkiv").remove([doc.file_path]);
      const { error } = await supabaseClient.from("kbfb_documents").delete().eq("id", doc.id);
      if (error) {
        console.error("Kunne ikke slette dokument:", error);
        alert("Kunne ikke slette dokumentet.");
        return;
      }

      await loadDocuments();
      renderDocuments();
    });
  });
}

async function initializeFilarkiv() {
  const list = document.getElementById("documentArchiveList");
  if (!list) return;

  const loaded = await loadDocuments();
  if (loaded === null) {
    list.innerHTML = `<p class="muted">Kunne ikke hente dokumentene. Har du kjørt STEP 63 i Supabase?</p>`;
  } else {
    await loadDocumentFeedback();
    renderDocuments();
  }

  document.getElementById("documentSearch")?.addEventListener("input", event => {
    documentSearchText = event.target.value.trim();
    renderDocuments();
  });

  const form = document.getElementById("documentUploadForm");
  const status = document.getElementById("documentUploadStatus");
  if (!form) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const formCategory = document.getElementById("documentCategory").value.trim() || null;

    // Hel mappe: undermappenavnet blir kategorien ("04 HMS og beredskap"
    // -> "HMS og beredskap"; tall-prefikset brukes bare til rekkefølge).
    // Velges selve kategorimappa, brukes dens navn.
    const categoryFromPath = file => {
      const parts = (file.webkitRelativePath || "").split("/").filter(Boolean);
      if (parts.length < 2) return null;
      const folder = parts.length >= 3 ? parts[1] : parts[0];
      return folder.replace(/^\d+\s+/, "").trim() || null;
    };
    const skipFile = file => /^(_|thumbs\.db$|~\$)/i.test(file.name) || /\.(tmp|lnk|ini)$/i.test(file.name);

    const picked = [...document.getElementById("documentFiles").files];
    const folderFiles = [...(document.getElementById("documentFolder")?.files || [])];
    const entries = [
      ...picked.map(file => ({ file, category: formCategory })),
      ...folderFiles.filter(file => !skipFile(file)).map(file => ({ file, category: categoryFromPath(file) || formCategory }))
    ];
    const files = entries.map(entry => entry.file);
    if (!files.length) return;

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    let uploaded = 0;
    const failed = [];

    for (const [index, { file, category }] of entries.entries()) {
      if (status) status.textContent = `Laster opp ${index + 1} av ${files.length}: ${file.name} ...`;

      // Supabase Storage tåler ikke alle tegn i filnøkler (æøå, mellomrom
      // osv.), så lagringsnavnet gjøres trygt - det opprinnelige navnet
      // beholdes i tabellen og vises i arkivet.
      const safeName = file.name
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/[^A-Za-z0-9._-]+/g, "_");
      const path = `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safeName}`;

      const { error: uploadError } = await supabaseClient.storage
        .from("filarkiv")
        .upload(path, file, { contentType: file.type || "application/octet-stream" });

      if (uploadError) {
        console.error("Kunne ikke laste opp fil:", file.name, uploadError);
        failed.push(file.name);
        continue;
      }

      const { error: insertError } = await supabaseClient.from("kbfb_documents").insert([{
        title: file.name.replace(/\.[^.]+$/, ""),
        category,
        file_path: path,
        file_name: file.name,
        size_bytes: file.size,
        uploaded_by: (typeof currentEmployee !== "undefined" && currentEmployee?.name) || null
      }]);

      if (insertError) {
        console.error("Kunne ikke lagre dokument:", file.name, insertError);
        await supabaseClient.storage.from("filarkiv").remove([path]);
        failed.push(file.name);
        continue;
      }

      uploaded++;
    }

    submitButton.disabled = false;
    form.reset();

    if (status) {
      status.textContent = failed.length
        ? `${uploaded} lastet opp. Disse feilet: ${failed.join(", ")}. Har du kjørt STEP 63 i Supabase?`
        : `${uploaded} ${uploaded === 1 ? "dokument" : "dokumenter"} lastet opp ✓`;
    }

    await loadDocuments();
    renderDocuments();
  });
}

initializeFilarkiv();

/* ---------- HJELP (hjelp.html) ----------
   Enkelt søk: viser bare spørsmålene som inneholder ordene man skriver
   (i spørsmålet eller svaret), åpner dem, og skjuler tomme temaer. */
(function initHelpPage() {
  const search = document.getElementById("helpSearch");
  if (!search) return;

  const items = [...document.querySelectorAll(".help-section .faq")];
  const sections = [...document.querySelectorAll(".help-section")];
  const noResults = document.getElementById("helpNoResults");
  const normalize = text => (text || "").toLowerCase().normalize("NFC");

  items.forEach(item => { item.dataset.search = normalize(item.textContent); });

  function applySearch() {
    const words = normalize(search.value).split(/\s+/).filter(Boolean);
    let shown = 0;

    items.forEach(item => {
      const match = words.every(word => item.dataset.search.includes(word));
      item.hidden = !match;
      if (match) shown += 1;
    });

    // Få treff: åpne dem, så svaret vises med en gang. Mange treff: vis
    // bare spørsmålene, ellers blir det en vegg av tekst.
    const openAll = words.length > 0 && words.join("").length >= 3 && shown <= 8;
    items.forEach(item => { item.open = openAll && !item.hidden; });

    sections.forEach(section => {
      section.hidden = !section.querySelector(".faq:not([hidden])");
    });

    if (noResults) noResults.hidden = shown > 0;
  }

  search.addEventListener("input", applySearch);

  // Lenke rett til et tema (#tema-...) - tøm søket så temaet faktisk vises.
  document.querySelectorAll(".help-topics a").forEach(link => {
    link.addEventListener("click", () => {
      if (search.value) {
        search.value = "";
        applySearch();
      }
    });
  });
})();

/* ---------- Innholdsfortegnelse (Personalhåndbok/Vedtekter) ----------
   Trykk på et punkt i innholdet åpner (og scroller til) den lukkede
   seksjonen, i stedet for bare å hoppe forbi den. */
(function initTocOpensSections() {
  const links = document.querySelectorAll('.handbok-toc a[href^="#"]');
  if (!links.length) return;

  const openFromId = id => {
    const target = id && document.getElementById(id);
    if (target && target.tagName === "DETAILS") {
      target.open = true;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  links.forEach(link => {
    link.addEventListener("click", () => openFromId(link.getAttribute("href").slice(1)));
  });

  window.addEventListener("hashchange", () => openFromId(decodeURIComponent(location.hash.slice(1))));
  openFromId(decodeURIComponent(location.hash.slice(1)));
})();

/* ---------- Søk i Personalhåndbok og Vedtekter ----------
   Skriver man i søkefeltet, vises bare seksjonene som inneholder alle
   ordene, de åpnes, og treffene markeres. Tomt felt gjenoppretter lista
   slik den var (med de seksjonene som var åpne). */
(function initHandbookSearch() {
  const input = document.getElementById("handbokSearch");
  if (!input) return;

  const sections = [...document.querySelectorAll("main details.card")].filter(item => item.querySelector(".handbok-body"));
  const toc = document.getElementById("handbokInnhold") || document.getElementById("vedtekterInnhold");
  const partHeadings = [...document.querySelectorAll(".vedtekter-part")];
  const noResults = document.getElementById("handbokNoResults");
  const normalize = text => (text || "").toLowerCase().normalize("NFC");

  sections.forEach(section => { section.dataset.search = normalize(section.textContent); });

  let searching = false;
  let savedOpen = new Set();

  const clearMarks = () => {
    document.querySelectorAll("mark.handbok-mark").forEach(mark => {
      mark.replaceWith(document.createTextNode(mark.textContent));
    });
    sections.forEach(section => section.normalize());
  };

  const highlight = (root, words) => {
    const escapeRegex = word => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp("(" + words.map(escapeRegex).join("|") + ")", "gi");
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(node => {
      if (!node.nodeValue.trim() || node.parentElement.closest("mark")) return;
      pattern.lastIndex = 0;
      if (!pattern.test(node.nodeValue)) return;

      const fragment = document.createDocumentFragment();
      node.nodeValue.split(pattern).forEach((part, index) => {
        if (index % 2 === 1) {
          const mark = document.createElement("mark");
          mark.className = "handbok-mark";
          mark.textContent = part;
          fragment.appendChild(mark);
        } else if (part) {
          fragment.appendChild(document.createTextNode(part));
        }
      });
      node.replaceWith(fragment);
    });
  };

  const apply = () => {
    const words = normalize(input.value).split(/\s+/).filter(Boolean);
    clearMarks();

    if (!words.length) {
      if (searching) {
        sections.forEach(section => {
          section.hidden = false;
          section.open = savedOpen.has(section);
        });
        searching = false;
      }
      if (toc) toc.hidden = false;
      partHeadings.forEach(heading => { heading.hidden = false; });
      if (noResults) noResults.hidden = true;
      return;
    }

    if (!searching) {
      savedOpen = new Set(sections.filter(section => section.open));
      searching = true;
    }

    let shown = 0;
    sections.forEach(section => {
      const match = words.every(word => section.dataset.search.includes(word));
      section.hidden = !match;
      if (match) {
        shown += 1;
        section.open = true;
        highlight(section, words);
      }
    });

    if (toc) toc.hidden = true;
    partHeadings.forEach(heading => { heading.hidden = true; });
    if (noResults) noResults.hidden = shown > 0;
  };

  input.addEventListener("input", apply);
})();
