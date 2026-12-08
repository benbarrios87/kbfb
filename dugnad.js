/* ===== DUGNAD =====
   Alle skriver opp ting som må fikses. Admin setter dem opp til en dugnad
   (første tirsdag i mai og september) og skriver ut listen til selve dagen. */
(function () {
  const listBox = document.getElementById("dugnadLists");
  if (!listBox) return;

  const form = document.getElementById("dugnadForm");
  const titleInput = document.getElementById("dugnadTitle");
  const detailsInput = document.getElementById("dugnadDetails");
  const photoInput = document.getElementById("dugnadPhoto");
  const submitBtn = document.getElementById("dugnadSubmit");
  const cancelBtn = document.getElementById("dugnadCancel");
  const statusText = document.getElementById("dugnadStatus");
  const nextText = document.getElementById("dugnadNext");

  let tasks = [];
  let editingId = null;

  const pad = n => String(n).padStart(2, "0");
  const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dateText = key => new Date(`${key}T12:00:00`).toLocaleDateString("nb-NO", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });

  // Første tirsdag i mai og september. Faller den på 1. mai, tas uka etter.
  function nextDugnads(count) {
    const today = dateKey(new Date());
    const found = [];
    for (let year = new Date().getFullYear(); found.length < count; year += 1) {
      for (const month of [4, 8]) {
        const d = new Date(year, month, 1, 12);
        while (d.getDay() !== 2) d.setDate(d.getDate() + 1);
        if (month === 4 && d.getDate() === 1) d.setDate(8);
        if (dateKey(d) >= today && found.length < count) found.push(dateKey(d));
      }
    }
    return found;
  }

  const me = () => (typeof currentEmployee !== "undefined" ? currentEmployee : null);
  const isAdmin = () => !!me()?.is_admin;

  async function load() {
    const { data, error } = await supabaseClient
      .from("kbfb_dugnad_tasks")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Kunne ikke hente dugnadsoppgaver:", error);
      listBox.innerHTML = `<section class="card"><p class="muted">Kunne ikke hente listen. Er databasen satt opp (STEP 78 i supabase-auth-setup.sql)?</p></section>`;
      return;
    }

    tasks = data || [];
    render();
  }

  const writtenBy = task => `Skrevet opp av ${task.created_by} ${new Date(task.created_at).toLocaleDateString("nb-NO", { day: "numeric", month: "short" })}`;

  function itemHtml(task) {
    const done = !!task.done_at;
    const ownOpen = !done && !task.dugnad_date && me()?.name === task.created_by;
    const options = nextDugnads(3);
    if (task.dugnad_date && !options.includes(task.dugnad_date)) options.unshift(task.dugnad_date);

    const buttons = [];
    if (isAdmin() && !done) {
      buttons.push(`
        <select class="dugnad-select" data-dugnad-date="${task.id}" aria-label="Sett opp til dugnad">
          <option value="">Ikke satt opp</option>
          ${options.map(key => `<option value="${key}"${key === task.dugnad_date ? " selected" : ""}>Dugnad ${escapeHtml(dateText(key))}</option>`).join("")}
        </select>
        <button class="secondary-btn" type="button" data-dugnad-done="${task.id}">Gjort</button>`);
    }
    if (isAdmin() && done) {
      buttons.push(`<button class="secondary-btn" type="button" data-dugnad-undo="${task.id}">Angre</button>`);
    }
    if (isAdmin() || ownOpen) {
      if (!done) buttons.push(`<button class="secondary-btn" type="button" data-dugnad-edit="${task.id}">Rediger</button>`);
      buttons.push(`<button class="secondary-btn" type="button" data-dugnad-delete="${task.id}">Slett</button>`);
    }

    return `
      <div class="supply-item${done ? " done" : ""}">
        <div class="dugnad-item-body">
          ${task.photo_url ? `<img class="dugnad-thumb" src="${escapeHtml(task.photo_url)}" alt="" data-dugnad-photo="${task.id}" />` : ""}
          <div>
            <span class="supply-item-name">${escapeHtml(task.title)}</span>
            ${task.details ? `<p class="dugnad-details">${escapeHtml(task.details)}</p>` : ""}
            <div class="supply-meta">${escapeHtml(writtenBy(task))}</div>
          </div>
        </div>
        ${buttons.length ? `<div class="supply-actions">${buttons.join("")}</div>` : ""}
      </div>`;
  }

  function cardHtml(eyebrow, heading, items, emptyText, extra = "") {
    return `
      <section class="card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">${eyebrow}</p>
            <h2>${heading}</h2>
          </div>
          ${extra}
        </div>
        ${items.length ? `<div class="supply-list">${items.map(itemHtml).join("")}</div>` : `<p class="muted">${emptyText}</p>`}
      </section>`;
  }

  function render() {
    const open = tasks.filter(t => !t.done_at);
    const waiting = open.filter(t => !t.dugnad_date);
    const dates = [...new Set(open.filter(t => t.dugnad_date).map(t => t.dugnad_date))].sort();
    const done = tasks.filter(t => t.done_at).sort((a, b) => b.done_at.localeCompare(a.done_at));
    const today = dateKey(new Date());

    const planned = dates.map(key => cardHtml(
      key < today ? "Ikke gjort ennå" : "Satt opp",
      `Dugnad ${escapeHtml(dateText(key))}`,
      open.filter(t => t.dugnad_date === key),
      "",
      `<div class="dugnad-export">
        <button class="secondary-btn" type="button" data-dugnad-print="${key}">Skriv ut</button>
        <button class="secondary-btn" type="button" data-dugnad-pdf="${key}">Last ned PDF</button>
      </div>`
    )).join("");

    const exportBar = open.length ? `
      <div class="dugnad-export">
        <span class="muted">Hele listen:</span>
        <button class="secondary-btn" type="button" data-dugnad-print="">Skriv ut</button>
        <button class="secondary-btn" type="button" data-dugnad-pdf="">Last ned PDF</button>
      </div>` : "";

    listBox.innerHTML =
      exportBar +
      planned +
      cardHtml("Venter", "Skrevet opp", waiting, "Ingenting nytt skrevet opp.") +
      (done.length ? `
        <details class="card">
          <summary class="section-heading">
            <div><span class="details-toggle-icon">▸</span><h2 style="display: inline;">Gjort (${done.length})</h2></div>
          </summary>
          <div class="supply-list">${done.map(itemHtml).join("")}</div>
        </details>` : "");
  }

  function resetForm() {
    editingId = null;
    form.reset();
    submitBtn.textContent = "Skriv opp";
    cancelBtn.hidden = true;
  }

  async function uploadPhoto(file) {
    const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `dugnad/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
    const { error } = await supabaseClient.storage
      .from("shared-photos")
      .upload(path, file, { contentType: file.type || "image/jpeg" });
    if (error) throw error;
    return supabaseClient.storage.from("shared-photos").getPublicUrl(path).data.publicUrl;
  }

  form?.addEventListener("submit", async event => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (!title || !me()) return;

    submitBtn.disabled = true;
    statusText.textContent = "Lagrer ...";

    try {
      const fields = { title, details: detailsInput.value.trim() || null };
      const file = photoInput.files?.[0];
      if (file) fields.photo_url = await uploadPhoto(file);

      const { error } = editingId
        ? await supabaseClient.from("kbfb_dugnad_tasks").update(fields).eq("id", editingId)
        : await supabaseClient.from("kbfb_dugnad_tasks").insert([{ ...fields, created_by: me().name }]);
      if (error) throw error;

      const wasEditing = !!editingId;
      resetForm();
      statusText.textContent = wasEditing ? "Endringen er lagret." : "Lagret! Den står nå på listen under.";
      await load();
    } catch (error) {
      console.error("Kunne ikke lagre dugnadsoppgave:", error);
      statusText.textContent = "Kunne ikke lagre: " + (error.message || "ukjent feil");
    } finally {
      submitBtn.disabled = false;
    }
  });

  cancelBtn?.addEventListener("click", () => {
    resetForm();
    statusText.textContent = "";
  });

  async function change(id, fields) {
    const { error } = await supabaseClient.from("kbfb_dugnad_tasks").update(fields).eq("id", id);
    if (error) alert("Kunne ikke lagre: " + error.message);
    await load();
  }

  listBox.addEventListener("change", event => {
    const select = event.target.closest("[data-dugnad-date]");
    if (select) change(select.dataset.dugnadDate, { dugnad_date: select.value || null });
  });

  listBox.addEventListener("click", async event => {
    const hit = name => event.target.closest(`[data-${name}]`);
    let el;

    if ((el = hit("dugnad-done"))) {
      change(el.dataset.dugnadDone, { done_at: new Date().toISOString() });
    } else if ((el = hit("dugnad-undo"))) {
      change(el.dataset.dugnadUndo, { done_at: null });
    } else if ((el = hit("dugnad-delete"))) {
      const task = tasks.find(t => String(t.id) === el.dataset.dugnadDelete);
      if (!task || !confirm(`Slette «${task.title}»?`)) return;
      const { error } = await supabaseClient.from("kbfb_dugnad_tasks").delete().eq("id", task.id);
      if (error) alert("Kunne ikke slette: " + error.message);
      if (editingId === task.id) resetForm();
      await load();
    } else if ((el = hit("dugnad-edit"))) {
      const task = tasks.find(t => String(t.id) === el.dataset.dugnadEdit);
      if (!task) return;
      editingId = task.id;
      titleInput.value = task.title;
      detailsInput.value = task.details || "";
      photoInput.value = "";
      submitBtn.textContent = "Lagre endringen";
      cancelBtn.hidden = false;
      statusText.textContent = task.photo_url ? "Velg et nytt bilde bare hvis du vil bytte det." : "";
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      titleInput.focus({ preventScroll: true });
    } else if ((el = hit("dugnad-photo"))) {
      const overlay = document.createElement("div");
      overlay.className = "photo-lightbox";
      overlay.innerHTML = `<img src="${escapeHtml(el.src)}" alt="" />`;
      overlay.addEventListener("click", () => overlay.remove());
      document.body.appendChild(overlay);
    } else if ((el = hit("dugnad-print"))) {
      printList(el.dataset.dugnadPrint);
    } else if ((el = hit("dugnad-pdf"))) {
      const button = el;
      button.disabled = true;
      button.textContent = "Lager PDF ...";
      try {
        await downloadPdf(button.dataset.dugnadPdf);
      } catch (error) {
        console.error("Kunne ikke lage PDF:", error);
        alert("Kunne ikke lage PDF. Prøv «Skriv ut» og velg «Lagre som PDF».");
      }
      button.disabled = false;
      button.textContent = "Last ned PDF";
    }
  });

  // Én dugnad (key = dato) eller hele den åpne listen (tom key).
  function exportSections(key) {
    const open = tasks.filter(t => !t.done_at);
    const dates = key ? [key] : [...new Set(open.filter(t => t.dugnad_date).map(t => t.dugnad_date))].sort();
    const sections = dates.map(date => ({
      heading: `Dugnad ${dateText(date)}`,
      items: open.filter(t => t.dugnad_date === date)
    }));
    const waiting = open.filter(t => !t.dugnad_date);
    if (!key && waiting.length) sections.push({ heading: "Skrevet opp, ikke satt opp ennå", items: waiting });
    return sections;
  }

  async function printList(key) {
    document.getElementById("dugnadPrint")?.remove();

    const sheet = document.createElement("div");
    sheet.id = "dugnadPrint";
    sheet.innerHTML = `
      <p>Kirkerudbakken Friluftsbarnehage</p>
      ${exportSections(key).map(section => `
        <h1>${escapeHtml(section.heading)}</h1>
        <ol>
          ${section.items.map(t => `
            <li>
              ${t.photo_url ? `<img src="${escapeHtml(t.photo_url)}" alt="" />` : ""}
              <strong>${escapeHtml(t.title)}</strong>
              ${t.details ? `<p>${escapeHtml(t.details)}</p>` : ""}
              <p><small>${escapeHtml(writtenBy(t))}</small></p>
              <p class="dugnad-print-line">Hvem tar den: ______________________ &nbsp; Gjort: &#9744;</p>
            </li>`).join("")}
        </ol>`).join("")}`;
    document.body.appendChild(sheet);
    document.body.classList.add("dugnad-printing");

    // Vent på bildene før utskriftsvinduet åpnes.
    await Promise.all([...sheet.querySelectorAll("img")].map(img =>
      img.complete ? null : new Promise(resolve => { img.onload = img.onerror = resolve; })
    ));

    window.addEventListener("afterprint", () => {
      document.body.classList.remove("dugnad-printing");
      sheet.remove();
    }, { once: true });
    window.print();
  }

  const JSPDF_SRC = "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js";

  function loadJsPdf() {
    if (window.jspdf) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = JSPDF_SRC;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error("Fikk ikke lastet PDF-verktøyet")); };
      document.head.appendChild(script);
    });
  }

  // Bildet skaleres ned til en liten JPEG. Går det ikke, utelates bildet.
  function photoData(url) {
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const scale = Math.min(1, 700 / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          resolve({ data: canvas.toDataURL("image/jpeg", 0.8), ratio: canvas.height / canvas.width });
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  // PDF-skriften har ikke emojier o.l. - de tas bort så teksten ikke blir rot.
  const pdfText = value => String(value || "").replace(/[^\x20-\x7E -ÿ–—‘’“”\n]/g, "").trim();

  async function downloadPdf(key) {
    await loadJsPdf();
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    const left = 18;
    const right = 192;
    const bottom = 282;
    let y = 18;

    const room = height => {
      if (y + height > bottom) {
        doc.addPage();
        y = 18;
      }
    };

    doc.setFont("helvetica", "normal").setFontSize(10);
    doc.text("Kirkerudbakken Friluftsbarnehage", left, y);
    y += 9;

    for (const section of exportSections(key)) {
      room(30);
      doc.setFont("helvetica", "bold").setFontSize(15);
      doc.text(pdfText(section.heading), left, y);
      y += 8;

      for (const [index, task] of section.items.entries()) {
        const photo = task.photo_url ? await photoData(task.photo_url) : null;
        const photoWidth = photo ? Math.min(42, 34 / photo.ratio) : 0;
        const photoHeight = photo ? photoWidth * photo.ratio : 0;
        const width = right - left - 8 - (photo ? 46 : 0);

        doc.setFont("helvetica", "bold").setFontSize(11);
        const titleLines = doc.splitTextToSize(pdfText(task.title), width);
        doc.setFont("helvetica", "normal").setFontSize(10);
        const detailLines = task.details ? doc.splitTextToSize(pdfText(task.details), width) : [];
        const textHeight = titleLines.length * 5 + detailLines.length * 4.5 + 15;
        const height = Math.max(textHeight, photoHeight) + 5;

        room(height);
        if (photo) doc.addImage(photo.data, "JPEG", right - photoWidth, y - 3, photoWidth, photoHeight);

        doc.setFont("helvetica", "bold").setFontSize(11);
        doc.text(`${index + 1}.`, left, y);
        doc.text(titleLines, left + 8, y);
        let line = y + titleLines.length * 5;
        doc.setFont("helvetica", "normal").setFontSize(10);
        if (detailLines.length) {
          doc.text(detailLines, left + 8, line);
          line += detailLines.length * 4.5;
        }
        doc.setFontSize(8.5).setTextColor(110);
        doc.text(pdfText(writtenBy(task)), left + 8, line);
        doc.setFontSize(10).setTextColor(0);
        line += 8;
        doc.text("Hvem tar den: ______________________     Gjort:", left + 8, line);
        doc.rect(left + 8 + doc.getTextWidth("Hvem tar den: ______________________     Gjort:") + 2, line - 3.2, 3.6, 3.6);

        y += height;
        doc.setDrawColor(180).line(left, y - 3, right, y - 3);
        doc.setDrawColor(0);
        y += 3;
      }
      y += 4;
    }

    doc.save(key ? `dugnad-${key}.pdf` : `dugnadsliste-${dateKey(new Date())}.pdf`);
  }

  // Vent til vi vet hvem som er logget inn før listen tegnes.
  const timer = setInterval(() => {
    if (!me()) return;
    clearInterval(timer);
    load();
  }, 150);

  if (nextText) nextText.textContent = `Neste dugnad: ${dateText(nextDugnads(1)[0])}.`;
})();
