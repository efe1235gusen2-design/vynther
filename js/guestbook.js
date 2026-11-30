/* Duvar notları: Supabase ortak defteri + tıklanarak okunan yapışkan notlar. */
(function () {
  const cfg = window.GUESTBOOK_CONFIG || {};
  const panel = document.getElementById("guestbook");
  const close = document.getElementById("guestbook-close");
  const form = document.getElementById("guestbook-form");
  const nameInput = document.getElementById("guest-name");
  const messageInput = document.getElementById("guest-message");
  const submit = document.getElementById("guest-submit");
  const status = document.getElementById("guestbook-status");
  const notes = document.getElementById("guestbook-notes");
  const reader = document.getElementById("guestbook-reader");
  const readerBack = document.getElementById("guestbook-reader-back");
  const readerName = document.getElementById("guestbook-reader-name");
  const readerMessage = document.getElementById("guestbook-reader-message");
  const readerTime = document.getElementById("guestbook-reader-time");
  const configured = cfg.url && cfg.anonKey &&
    !String(cfg.url).includes("SUPABASE_") && !String(cfg.anonKey).includes("SUPABASE_");

  function openPanel() {
    panel.hidden = false;
    panel.classList.add("on");
    reader.hidden = true;
    form.hidden = false;
    load();
  }
  function closePanel() {
    panel.classList.remove("on");
    window.setTimeout(() => { if (!panel.classList.contains("on")) panel.hidden = true; }, 250);
  }
  window.addEventListener("open-wall-notes", openPanel);
  close.addEventListener("click", closePanel);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePanel(); });

  function headers(extra) {
    return Object.assign({ apikey: cfg.anonKey, "Content-Type": "application/json" }, extra || {});
  }
  function showNote(row) {
    readerName.textContent = row.name || "Gezgin";
    readerMessage.textContent = row.message || "";
    const date = new Date(row.created_at);
    readerTime.textContent = Number.isNaN(date.getTime()) ? "" : date.toLocaleString("tr-TR");
    form.hidden = true;
    notes.hidden = true;
    reader.hidden = false;
  }
  readerBack.addEventListener("click", () => {
    reader.hidden = true;
    notes.hidden = false;
    form.hidden = false;
  });

  function render(rows) {
    notes.replaceChildren();
    if (!rows || !rows.length) {
      const empty = document.createElement("p");
      empty.className = "gb-empty";
      empty.textContent = "Duvara henüz not bırakılmamış. İlk hatırayı sen ekle!";
      notes.appendChild(empty);
      return;
    }
    rows.forEach((row, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gb-sticky";
      button.style.setProperty("--tilt", (index % 2 ? "2deg" : "-2deg"));
      const pin = document.createElement("i"); pin.textContent = "✦";
      const who = document.createElement("strong"); who.textContent = row.name;
      const preview = document.createElement("span"); preview.textContent = row.message;
      const date = document.createElement("time");
      const d = new Date(row.created_at);
      date.textContent = Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("tr-TR");
      button.append(pin, who, preview, date);
      button.addEventListener("click", () => showNote(row));
      notes.appendChild(button);
    });
  }

  /* Supabase ulaşılamazsa / tablo yoksa notlar bu tarayıcıda yerel olarak saklanır; defter yine çalışır. */
  const LS = "vynther_guestbook_local";
  const localRead = () => { try { return JSON.parse(localStorage.getItem(LS) || "[]"); } catch (_) { return []; } };
  const localAdd = row => { try { const a = localRead(); a.unshift(row); localStorage.setItem(LS, JSON.stringify(a.slice(0, 40))); return true; } catch (_) { return false; } };
  async function reason(res, err) {
    if (!res) return "internet/CORS bağlantısı kurulamadı";
    let j = {}; try { j = await res.json(); } catch (_) {}
    if (res.status === 404 || j.code === "PGRST205" || j.code === "42P01") return "guestbook_notes tablosu yok (SUPABASE-GUESTBOOK.sql çalıştırılmamış)";
    if (res.status === 401 || res.status === 403 || j.code === "42501") return "yetki hatası (RLS politikası/anahtar)";
    return "HTTP " + res.status + (j.message ? " · " + j.message : "");
  }

  async function load() {
    if (!configured) {
      status.textContent = "Ortak defter bağlantısı yapılandırılmamış.";
      return;
    }
    let res = null;
    try {
      res = await fetch(cfg.url.replace(/\/$/, "") +
        "/rest/v1/guestbook_notes?select=id,name,message,created_at&order=created_at.desc&limit=40",
        { headers: headers() });
      if (!res.ok) throw new Error("load");
      render(await res.json());
      status.textContent = "En yeni notlar önce gösterilir · Bir nota dokun, oku";
    } catch (_) {
      const why = await reason(res);
      render(localRead());
      status.textContent = "Ortak defter kapalı (" + why + "). Notların şimdilik bu tarayıcıda saklanıyor.";
    }
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!configured) { status.textContent = "Ortak defter bağlantısı henüz hazır değil."; return; }
    const name = nameInput.value.trim().slice(0, 30);
    const message = messageInput.value.trim().slice(0, 240);
    if (!name || !message) { status.textContent = "İsim ve not alanlarını doldur."; return; }
    submit.disabled = true;
    status.textContent = "Notun duvara ekleniyor…";
    let res = null;
    try {
      res = await fetch(cfg.url.replace(/\/$/, "") + "/rest/v1/guestbook_notes",
        { method: "POST", headers: headers({ Prefer: "return=minimal" }),
          body: JSON.stringify({ name, message }) });
      if (!res.ok) throw new Error("insert");
      messageInput.value = "";
      status.textContent = "Notun duvara yapıştırıldı!";
      await load();
    } catch (_) {
      const why = await reason(res);
      if (localAdd({ name, message, created_at: new Date().toISOString() })) {
        messageInput.value = ""; render(localRead());
        status.textContent = "Ortak defter kapalı (" + why + "). Notun bu tarayıcıya yapıştırıldı.";
      } else status.textContent = "Not kaydedilemedi: " + why;
    } finally { submit.disabled = false; }
  });
  load();
})();
