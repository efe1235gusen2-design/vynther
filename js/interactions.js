/* interactions.js — hover, tıklama, kamera yaklaşması, panel sunumları, klavye/mobil dock */
window.Interact = (function () {
  const { C, hits, items, order } = Scene3D, V = THREE.Vector3;
  const tip = document.getElementById("tip"), panel = document.getElementById("panel"), back = document.getElementById("back"), dock = document.getElementById("dock"), pl = document.getElementById("pl"), pt = document.getElementById("pt");
  const home = new V(0, 3.1, 9.2), homeLook = new V(0, .6, -6), camPos = new V(0, 1.8, 17), camLook = homeLook.clone(), cur = homeLook.clone();
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let tx = 0, ty = 0, hover = null, focus = null, ready = false, lastBtn = null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hl(g, on) { if (!g) return; g.traverse(m => { if (m.isMesh && m.material.emissive) { if (m.userData.e === undefined) m.userData.e = m.material.emissive.getHex(); m.material.emissive.setHex(on ? 0x6a4a10 : m.userData.e); } }); }
  function setHover(g) { if (g === hover) return; hl(hover, false); hl(g, true); hover = g; }
  addEventListener("pointermove", e => {
    mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); if (focus || !ready) return; tx = mouse.x; ty = mouse.y;
    if (e.pointerType === "touch") return; ray.setFromCamera(mouse, C); const h = ray.intersectObjects(hits)[0], g = h ? h.object.userData.grp : null; setHover(g);
    document.body.style.cursor = g ? "pointer" : ""; tip.style.opacity = g ? 1 : 0; if (g) { tip.textContent = g.userData.id === "wallnote" ? "Ziyaretçi notlarını oku / bırak" : CONTENT[g.userData.id].label; tip.style.left = e.clientX + "px"; tip.style.top = e.clientY + "px"; }
  });
  function handleSceneClick(e) {
    if (!ready || focus || e.target.closest("button,nav,#panel,#guestbook,#sound-settings")) return;
    const p = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(p, C);
    const h = ray.intersectObjects(hits, false)[0];
    if (!h) return;
    const group = h.object.userData.grp;
    const id = group && group.userData.id;
    if (id === "wallnote") {
      e.preventDefault();
      window.dispatchEvent(new Event("open-wall-notes"));
      return;
    }
    if (id) open(id);
  }
  // Canvas üzerinde dinle; böylece sayfanın başka katmanlarındaki tıklamalar karışmaz.
  const canvas = document.querySelector("#stage canvas");
  canvas.addEventListener("click", handleSceneClick);

  function open(id, btn) {
    if (focus) return; const g = items[id], d = CONTENT[id]; if (d.url) { window.open(d.url, "_blank", "noopener,noreferrer"); return; } focus = g; lastBtn = btn || document.activeElement; setHover(null); tip.style.opacity = 0; document.body.style.cursor = "";
    const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new V()), s = b.getSize(new V()), dist = Math.max(s.x, s.z, s.y * .8) * .9 + 3.2, mob = innerWidth < 700;
    camPos.set(c.x + (mob ? 0 : dist * .1), c.y + dist * .85, c.z + dist * .75); camLook.set(c.x + (mob ? 0 : dist * .42), c.y - (mob ? dist * .3 : 0), c.z);
    pt.textContent = d.title; pl.textContent = "";
    d.items.forEach(i => { const li = document.createElement("li"); if (i.u) { const a = document.createElement("a"); a.href = i.u; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = i.t; li.appendChild(a); } else { const sp = document.createElement("span"); sp.textContent = i.t; li.appendChild(sp); }
      if (i.n) { const sm = document.createElement("small"); sm.textContent = i.n; li.appendChild(sm); } pl.appendChild(li); });
    panel.className = "skin-" + d.skin; panel.hidden = false; back.hidden = false; void panel.offsetWidth; panel.classList.add("on"); back.classList.add("on");
    setTimeout(() => back.focus({ preventScroll: true }), 50);
  }
  function close() { if (!focus) return; focus = null; panel.classList.remove("on"); back.classList.remove("on"); setTimeout(() => { if (!focus) { panel.hidden = true; back.hidden = true; } }, 700); if (lastBtn && lastBtn.focus) lastBtn.focus({ preventScroll: true }); }
  back.addEventListener("click", close); addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  order.forEach(id => { const b = document.createElement("button"); b.type = "button"; b.textContent = CONTENT[id].label; b.title = CONTENT[id].title; b.addEventListener("click", () => open(id, b));
    b.addEventListener("focus", () => { if (!focus) setHover(items[id]); }); b.addEventListener("blur", () => setHover(null)); b.addEventListener("mouseenter", () => { if (!focus) setHover(items[id]); }); b.addEventListener("mouseleave", () => setHover(null)); dock.appendChild(b); });

  function update() {
    if (ready && !focus) { camPos.set(home.x + (reduce ? 0 : tx * 1.1), home.y + (reduce ? 0 : ty * .4), home.z); camLook.copy(homeLook); }
    C.position.lerp(camPos, focus ? .07 : ready ? .04 : .018); cur.lerp(camLook, .07); C.lookAt(cur);
  }
  return { update, setReady() { ready = true; camPos.copy(home); }, close };
})();
