/* Ortak ziyaretçi defteri — Supabase REST API */
(function () {
  const cfg = window.GUESTBOOK_CONFIG || {};
  const toggle = document.getElementById("guestbook-toggle");
  const body = document.getElementById("guestbook-body");
  const form = document.getElementById("guestbook-form");
  const nameInput = document.getElementById("guest-name");
  const messageInput = document.getElementById("guest-message");
  const submit = document.getElementById("guest-submit");
  const status = document.getElementById("guestbook-status");
  const notes = document.getElementById("guestbook-notes");
  const configured = cfg.url && cfg.anonKey &&
    !String(cfg.url).includes("SUPABASE_") && !String(cfg.anonKey).includes("SUPABASE_");

  toggle.addEventListener("click", () => {
    const open = body.hidden;
    body.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  });

  function headers(extra) {
    // Supabase publishable keys are sent in apikey. They are not JWT bearer tokens.
    return Object.assign({
      apikey: cfg.anonKey,
      "Content-Type": "application/json"
    }, extra || {});
  }

  function render(rows) {
    notes.replaceChildren();
    if (!rows || !rows.length) {
      const empty = document.createElement("p");
      empty.className = "gb-intro";
      empty.textContent = "Defter henüz boş. İlk notu sen bırak!";
      notes.appendChild(empty);
      return;
    }
    rows.forEach(row => {
      const article = document.createElement("article");
      article.className = "gb-note";
      const who = document.createElement("strong");
      who.textContent = row.name;
      const msg = document.createElement("p");
      msg.textContent = row.message;
      const time = document.createElement("time");
      const date = new Date(row.created_at);
      time.dateTime = row.created_at;
      time.textContent = Number.isNaN(date.getTime()) ? "" : date.toLocaleString("tr-TR");
      article.append(who, msg, time);
      notes.appendChild(article);
    });
  }

  async function load() {
    if (!configured) {
      status.textContent = "Ortak defteri açmak için Supabase bağlantısı henüz ayarlanmamış.";
      return;
    }
    try {
      const res = await fetch(cfg.url.replace(/\/$/, "") +
        "/rest/v1/guestbook_notes?select=id,name,message,created_at&order=created_at.desc&limit=30",
        { headers: headers() });
      if (!res.ok) throw new Error("load");
      render(await res.json());
      status.textContent = "Son ziyaretçi notları";
    } catch (_) {
      status.textContent = "Defter şu anda yüklenemedi. Bağlantıyı daha sonra tekrar dene.";
    }
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!configured) {
      status.textContent = "Notları herkesle paylaşmak için önce ortak defter sunucusu bağlanmalı.";
      return;
    }
    const name = nameInput.value.trim().slice(0, 30);
    const message = messageInput.value.trim().slice(0, 240);
    if (!name || !message) {
      status.textContent = "İsim ve not alanlarını doldur.";
      return;
    }
    submit.disabled = true;
    status.textContent = "Notun bırakılıyor…";
    try {
      const res = await fetch(cfg.url.replace(/\/$/, "") + "/rest/v1/guestbook_notes",
        { method: "POST", headers: headers({ Prefer: "return=minimal" }),
          body: JSON.stringify({ name, message }) });
      if (!res.ok) throw new Error("insert");
      messageInput.value = "";
      status.textContent = "Notun ortak deftere eklendi. Teşekkürler!";
      await load();
    } catch (_) {
      status.textContent = "Not kaydedilemedi. Biraz sonra tekrar dene.";
    } finally {
      submit.disabled = false;
    }
  });

  load();
})();
