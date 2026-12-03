(() => {
  "use strict";

  /* ───────────── i18n ───────────── */
  const SECTORS = window.SECTORS;
  const I = window.I18N;
  const LANGS = I.langs.map((l) => l.code);
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  function pickLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(fromUrl)) return fromUrl;
    const saved = store.get("lang");
    if (LANGS.includes(saved)) return saved;
    const nav = (navigator.languages || [navigator.language || "en"]).map((x) => x.slice(0, 2).toLowerCase()).find((c) => LANGS.includes(c));
    return nav || "en";
  }
  let lang = pickLang();

  const tr = (k, v = {}) => String(I.ui[lang]?.[k] ?? I.ui.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => (v[x] ?? ""));
  const tInd = (v) => I.industry[lang]?.[v] || v;
  const tModel = (v) => I.model[lang]?.[v] || v;
  const tSector = (k) => I.sector[lang]?.[k]?.[0] || SECTORS[k]?.label || k;
  const tHint = (k) => (k === "all" ? tr("pill.allHint") : I.sector[lang]?.[k]?.[1] || SECTORS[k]?.hint || "");
  // "Wax Seals & Stationery" → "wax seals & stationery", but keep acronyms like "HR"/"RR. HH."
  const lowerWords = (s) => s.replace(/(^|\s)(\p{Lu})(\p{Ll})/gu, (m, sp, a, b) => sp + a.toLowerCase() + b);

  /* ───────────── Data prep ───────────── */
  const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const allLangs = (fn) => LANGS.map((l) => fn(l)).join(" ");

  const seen = new Set();
  const SITES = window.SITES.filter((s) => !seen.has(s.domain) && seen.add(s.domain)).map((s, i) => ({
    ...s,
    id: i + 1,
    slug: slugify(s.domain),
    tld: "." + s.domain.split(".").pop(),
    url: "https://" + s.domain,
    // searchable in every language
    search: [
      s.name, s.domain, s.city, s.industry, s.model, SECTORS[s.sector]?.label,
      allLangs((l) => [I.industry[l]?.[s.industry], I.model[l]?.[s.model], I.sector[l]?.[s.sector]?.[0]].join(" ")),
    ].join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""),
  }));

  function describe(s) {
    if (s.description && lang === "en") return s.description;
    const ind = lowerWords(tInd(s.industry));
    if (s.model === "E-commerce") return tr("desc.shop", { name: s.name, ind });
    if (s.model === "Organization") return tr("desc.org", { name: s.name });
    return tr("desc.svc", { name: s.name, ind, city: s.city ? tr("desc.in", { city: s.city }) : "" });
  }

  /* ───────────── Screenshot sources (local → remote → placeholder) ───────────── */
  const shots = {
    thumb: (s) => [`screenshots/thumb/${s.slug}.jpg`, `https://image.thum.io/get/width/720/crop/1400/noanimate/${s.url}`],
    desktop: (s) => [`screenshots/desktop/${s.slug}.jpg`, `https://image.thum.io/get/width/1440/fullpage/noanimate/${s.url}`],
    mobile: (s) => [`screenshots/mobile/${s.slug}.jpg`, `https://image.thum.io/get/iphoneX/noanimate/${s.url}`],
  };

  function placeholderHTML(s) {
    const initials = s.name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");
    return `<div class="placeholder"><div><b>${initials}</b><span>${esc(s.domain)}</span></div></div>`;
  }

  function loadImg(container, sources, s, { onTall, alt, eager } = {}) {
    container.classList.add("skeleton");
    const img = new Image();
    img.alt = alt || `${s.name} — screenshot`;
    img.decoding = "async";
    img.loading = eager ? "eager" : "lazy";
    let i = 0;
    img.onload = () => {
      container.classList.remove("skeleton");
      img.classList.add("loaded");
      if (onTall && img.naturalHeight / img.naturalWidth > 0.9) img.classList.add("tall");
    };
    img.onerror = () => {
      i++;
      if (i < sources.length) img.src = sources[i];
      else { container.classList.remove("skeleton"); img.remove(); container.insertAdjacentHTML("beforeend", placeholderHTML(s)); }
    };
    img.src = sources[0];
    container.appendChild(img);
  }

  /* ───────────── State ───────────── */
  const FACETS = [
    { key: "industry", label: "facet.industry", get: (s) => s.industry, show: tInd, searchable: true },
    { key: "model", label: "facet.model", get: (s) => s.model, show: tModel, wrap: true },
    { key: "city", label: "facet.city", get: (s) => s.city, show: (v) => v, wrap: true },
    { key: "tld", label: "facet.tld", get: (s) => s.tld, show: (v) => v, wrap: true },
  ];
  const showValue = (key, v) => (FACETS.find((f) => f.key === key)?.show || ((x) => x))(v);
  const state = { q: "", sector: "all", sort: "featured", view: "grid", industry: new Set(), model: new Set(), city: new Set(), tld: new Set() };

  function readURL() {
    const p = new URLSearchParams(location.search);
    state.q = p.get("q") || "";
    state.sector = SECTORS[p.get("sector")] ? p.get("sector") : "all";
    state.sort = p.get("sort") || "featured";
    state.view = p.get("view") === "list" ? "list" : "grid";
    FACETS.forEach((f) => (state[f.key] = new Set((p.get(f.key) || "").split("|").filter(Boolean))));
    return p.get("site");
  }
  function writeURL(site) {
    const p = new URLSearchParams();
    if (lang !== "en") p.set("lang", lang);
    if (state.q) p.set("q", state.q);
    if (state.sector !== "all") p.set("sector", state.sector);
    FACETS.forEach((f) => state[f.key].size && p.set(f.key, [...state[f.key]].join("|")));
    if (state.sort !== "featured") p.set("sort", state.sort);
    if (state.view !== "grid") p.set("view", state.view);
    if (site) p.set("site", site);
    const qs = p.toString();
    history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
  }

  /* ───────────── Filtering ───────────── */
  const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function matches(s, except) {
    if (state.q) {
      const tokens = fold(state.q).split(/\s+/).filter(Boolean);
      if (!tokens.every((tok) => s.search.includes(tok))) return false;
    }
    if (except !== "sector" && state.sector !== "all" && s.sector !== state.sector) return false;
    for (const f of FACETS) {
      if (f.key === except) continue;
      const set = state[f.key];
      if (set.size && !set.has(f.get(s))) return false;
    }
    return true;
  }

  function sorted(list) {
    const cmp = (a, b) => a.localeCompare(b, lang);
    switch (state.sort) {
      case "az": return list.sort((a, b) => cmp(a.name, b.name));
      case "za": return list.sort((a, b) => cmp(b.name, a.name));
      case "industry": return list.sort((a, b) => cmp(tInd(a.industry), tInd(b.industry)) || cmp(a.name, b.name));
      default: return list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.id - b.id);
    }
  }

  let current = [];

  /* ───────────── DOM refs ───────────── */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const grid = $("#grid"), qInput = $("#q"), sortSel = $("#sort");
  const CHECK = `<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>`;
  const X = `<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
  const num = (n) => String(n).padStart(2, "0");

  /* ───────────── Static text + language switcher ───────────── */
  function applyStatic() {
    const meta = I.langs.find((l) => l.code === lang);
    document.documentElement.lang = meta.html;
    document.title = tr("meta.title");
    $$("[data-i18n]").forEach((el) => (el.innerHTML = tr(el.dataset.i18n)));
    $$("[data-i18n-attr]").forEach((el) =>
      el.dataset.i18nAttr.split(";").forEach((pair) => { const [attr, key] = pair.split(":"); el.setAttribute(attr, tr(key)); }));
    $("#langSwitch").innerHTML = I.langs.map((l) =>
      `<button data-lang="${l.code}" lang="${l.html}" aria-pressed="${l.code === lang}" title="${l.name}" aria-label="${l.name}">${l.short}</button>`).join("");
  }

  function setLang(code) {
    if (!LANGS.includes(code) || code === lang) return;
    lang = code;
    store.set("lang", code);
    applyStatic();
    renderStats();
    render();
    carousel?.refresh();
    if (!modal.hidden && openSlug) openModal(openSlug, { push: false, keepImages: true });
  }
  $("#langSwitch").addEventListener("click", (e) => { const b = e.target.closest("[data-lang]"); if (b) setLang(b.dataset.lang); });

  /* ───────────── Render ───────────── */
  function renderStats() {
    const industries = new Set(SITES.map((s) => s.industry)).size;
    $("#stats").innerHTML = [
      [SITES.length, tr("stats.sites")],
      [Object.keys(SECTORS).length, tr("stats.sectors")],
      [industries, tr("stats.industries")],
    ].map(([n, l]) => `<div><dd>${n}</dd><dt>${l}</dt></div>`).join("");
    $("#yearRange").textContent = tr("hero.projects", { n: SITES.length });
    $("#year").textContent = new Date().getFullYear();
  }

  function renderPills() {
    const base = SITES.filter((s) => matches(s, "sector"));
    const items = [["all", tr("pill.all"), base.length], ...Object.keys(SECTORS).map((k) => [k, tSector(k), base.filter((s) => s.sector === k).length])];
    $("#sectorPills").innerHTML = items.map(([k, l, n]) =>
      `<button class="pill" role="tab" data-sector="${k}" aria-selected="${state.sector === k}" title="${esc(tHint(k))}">${esc(l)} <small>${n}</small></button>`).join("");
    const hint = $("#sectorHint");
    hint.textContent = state.sector === "all" ? "" : tHint(state.sector);
    hint.hidden = state.sector === "all";
  }

  function renderFacets() {
    const host = $("#facets");
    const filterText = {};
    $$(".facet__filter", host).forEach((i) => (filterText[i.dataset.facet] = i.value));
    host.innerHTML = FACETS.map((f) => {
      const base = SITES.filter((s) => matches(s, f.key));
      const all = [...new Set(SITES.map(f.get).filter(Boolean))].sort((a, b) => f.show(a).localeCompare(f.show(b), lang));
      if (!all.length) return "";
      const opts = all.map((v) => {
        const n = base.filter((s) => f.get(s) === v).length;
        const checked = state[f.key].has(v);
        const label = f.show(v);
        return `<label class="opt${n === 0 && !checked ? " is-zero" : ""}" data-val="${esc(fold(label + " " + v))}">
          <input type="checkbox" data-facet="${f.key}" value="${esc(v)}" ${checked ? "checked" : ""} />
          <span class="opt__box">${CHECK}</span><span class="opt__label">${esc(label)}</span><span class="opt__count">${n}</span></label>`;
      }).join("");
      return `<section class="facet">
        <div class="facet__head"><h3>${tr(f.label)}</h3>${state[f.key].size ? `<button data-reset="${f.key}">${tr("reset")}</button>` : ""}</div>
        ${f.searchable ? `<input class="facet__filter" data-facet="${f.key}" type="search" placeholder="${esc(tr("facet.find"))}" value="${esc(filterText[f.key] || "")}" />` : ""}
        <div class="opts${f.wrap ? " opts--wrap" : ""}" data-opts="${f.key}">${opts}</div></section>`;
    }).join("");
    $$(".facet__filter", host).forEach(applyFacetFilter);
  }

  function applyFacetFilter(input) {
    const q = fold(input.value.trim());
    $$(`[data-opts="${input.dataset.facet}"] .opt`).forEach((o) => (o.hidden = q && !o.dataset.val.includes(q)));
  }

  function renderChips() {
    const chips = [];
    if (state.q) chips.push(["q", "", `“${state.q}”`]);
    if (state.sector !== "all") chips.push(["sector", "", tSector(state.sector)]);
    FACETS.forEach((f) => state[f.key].forEach((v) => chips.push([f.key, v, f.show(v)])));
    $("#activeChips").innerHTML = chips.map(([k, v, l]) =>
      `<button class="chip" data-chip="${k}" data-val="${esc(v)}" aria-label="${esc(tr("chip.remove", { l }))}">${esc(l)} ${X}</button>`).join("") +
      (chips.length > 1 ? `<button class="chip chip--clear" data-clear>${tr("clearAll")}</button>` : "");
    const n = FACETS.reduce((a, f) => a + state[f.key].size, 0);
    const badge = $("#filterCount");
    badge.hidden = !n; badge.textContent = n;
  }

  function cardHTML(s, idx) {
    return `<li class="card" style="animation-delay:${Math.min(idx, 12) * 45}ms">
      <button class="card__btn" data-open="${s.slug}" aria-label="${esc(tr("card.aria", { name: s.name }))}">
        <div class="shot">
          <div class="shot__bar"><i></i><i></i><i></i><span>${esc(s.domain)}</span></div>
          <div class="shot__frame" data-shot="${s.slug}"></div>
          <span class="shot__view">${tr("card.view")} <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
        </div>
        <div class="card__body">
          <div><span class="card__num">${tr("no")} ${num(s.id)}</span><h3 class="card__title">${esc(s.name)}</h3><span class="card__domain">${esc(s.domain)}</span></div>
          <div class="card__tags"><span class="tag tag--gold">${esc(tInd(s.industry))}</span><span class="tag">${esc(s.city || tModel(s.model))}</span></div>
        </div>
      </button></li>`;
  }

  function render() {
    current = sorted(SITES.filter((s) => matches(s)));
    grid.classList.toggle("is-list", state.view === "list");
    grid.innerHTML = current.map(cardHTML).join("");
    $$("[data-shot]", grid).forEach((el) => {
      const s = SITES.find((x) => x.slug === el.dataset.shot);
      loadImg(el, shots.thumb(s), s, { onTall: true });
    });
    $("#empty").hidden = current.length > 0;
    $("#resultCount").innerHTML = tr("count", { n: current.length, total: SITES.length });
    $("#showResults").textContent = current.length === 1 ? tr("showResult") : tr("showResults", { n: current.length });
    $$(".viewtoggle button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === state.view));
    sortSel.value = state.sort;
    if (qInput.value !== state.q) qInput.value = state.q;
    renderPills();
    renderFacets();
    renderChips();
    writeURL(openSlug);
  }

  function scrollToWork() {
    const top = $("#work").getBoundingClientRect().top + scrollY;
    if (scrollY > top) scrollTo({ top, behavior: "smooth" });
  }

  /* ───────────── Events: filters ───────────── */
  let qTimer;
  qInput.addEventListener("input", () => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { state.q = qInput.value.trim(); render(); }, 140);
  });
  sortSel.addEventListener("change", () => { state.sort = sortSel.value; render(); });
  $(".viewtoggle").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-view]");
    if (b) { state.view = b.dataset.view; render(); }
  });
  $("#sectorPills").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sector]");
    if (!b) return;
    state.sector = b.dataset.sector; render(); scrollToWork();
    $(`[data-sector="${state.sector}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  });
  $("#facets").addEventListener("change", (e) => {
    const cb = e.target.closest("input[type=checkbox][data-facet]");
    if (!cb) return;
    const set = state[cb.dataset.facet];
    cb.checked ? set.add(cb.value) : set.delete(cb.value);
    render();
  });
  $("#facets").addEventListener("input", (e) => e.target.classList.contains("facet__filter") && applyFacetFilter(e.target));
  $("#facets").addEventListener("click", (e) => {
    const r = e.target.closest("[data-reset]");
    if (r) { state[r.dataset.reset].clear(); render(); }
  });
  $("#activeChips").addEventListener("click", (e) => {
    const c = e.target.closest("[data-chip]");
    if (!c) return;
    const k = c.dataset.chip;
    if (k === "q") state.q = "";
    else if (k === "sector") state.sector = "all";
    else state[k].delete(c.dataset.val);
    render();
  });
  function clearAll() {
    state.q = ""; state.sector = "all"; FACETS.forEach((f) => state[f.key].clear());
    $$(".facet__filter").forEach((i) => (i.value = ""));
    render();
  }
  document.addEventListener("click", (e) => e.target.closest("[data-clear]") && clearAll());

  /* ───────────── Drawer ───────────── */
  const drawer = $("#drawer");
  let lastFocus;
  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.hidden = false; document.body.classList.add("lock");
    setTimeout(() => $(".drawer__panel button, .drawer__panel input", drawer)?.focus(), 50);
  }
  function closeDrawer() {
    drawer.hidden = true; document.body.classList.remove("lock");
    lastFocus?.focus(); scrollToWork();
  }
  $("#openFilters").addEventListener("click", openDrawer);
  drawer.addEventListener("click", (e) => e.target.closest("[data-close-drawer]") && closeDrawer());

  /* ───────────── Modal ───────────── */
  const modal = $("#modal");
  let openSlug = null;

  function openModal(slug, { push = true, keepImages = false } = {}) {
    const s = SITES.find((x) => x.slug === slug);
    if (!s) return;
    if (modal.hidden) lastFocus = document.activeElement;
    openSlug = slug;
    const list = current.some((x) => x.slug === slug) ? current : SITES;
    const i = list.findIndex((x) => x.slug === slug);
    const prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];

    $("#mIndex").textContent = tr("m.index", { id: num(s.id), i: i + 1, n: list.length });
    $("#mTitle").textContent = s.name;
    const d = $("#mDomain"); d.textContent = s.domain; d.href = s.url;
    $("#mVisit").href = s.url;
    $("#mUrlBar").textContent = s.domain;
    $("#mDesc").textContent = describe(s);
    const meta = [
      [tr("m.sector"), tSector(s.sector), "sector", s.sector],
      [tr("m.industry"), tInd(s.industry), "industry", s.industry],
      [tr("m.model"), tModel(s.model), "model", s.model],
      [tr("m.city"), s.city || "—", s.city ? "city" : null, s.city],
    ];
    $("#mMeta").innerHTML = meta.map(([k, v, fk, fv]) =>
      `<div><dt>${k}</dt><dd>${fk ? `<button data-jump="${fk}" data-val="${esc(fv)}" title="${esc(tr("m.seeAll", { v }))}">${esc(v)}</button>` : esc(v)}</dd></div>`).join("");
    $("#mPrevName").textContent = prev.name; $("#mPrev").dataset.go = prev.slug;
    $("#mNextName").textContent = next.name; $("#mNext").dataset.go = next.slug;

    if (!keepImages) {
      const dv = $("#mDesktop"), mv = $("#mMobile");
      dv.innerHTML = ""; mv.innerHTML = ""; dv.scrollTop = 0; mv.scrollTop = 0;
      const mf = document.createElement("div"); mf.className = "mobile-fallback"; mv.appendChild(mf);
      const df = document.createElement("div"); df.className = "mobile-fallback"; dv.appendChild(df);
      loadImg(df, shots.desktop(s), s, { alt: `${s.name} — desktop`, eager: true });
      loadImg(mf, shots.mobile(s), s, { alt: `${s.name} — mobile`, eager: true });
      $(".modal__info").scrollTop = 0;
      // preload neighbours
      [prev, next].forEach((n) => { const im = new Image(); im.src = shots.desktop(n)[0]; });
    }

    if (modal.hidden) {
      modal.hidden = false; document.body.classList.add("lock");
      setTimeout(() => $(".modal__close").focus(), 30);
    }
    writeURL(push ? slug : openSlug);
  }

  function closeModal() {
    modal.hidden = true; document.body.classList.remove("lock");
    openSlug = null; writeURL();
    lastFocus?.focus();
  }

  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (b) openModal(b.dataset.open);
  });
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-modal]")) return closeModal();
    const go = e.target.closest("[data-go]");
    if (go) return openModal(go.dataset.go);
    const dev = e.target.closest("[data-device]");
    if (dev && dev.tagName === "BUTTON") {
      $("#stage").dataset.device = dev.dataset.device;
      $$(".device-toggle button").forEach((b) => b.setAttribute("aria-pressed", b === dev));
      return;
    }
    const j = e.target.closest("[data-jump]");
    if (j) {
      clearAll();
      if (j.dataset.jump === "sector") state.sector = j.dataset.val;
      else state[j.dataset.jump].add(j.dataset.val);
      closeModal(); render(); scrollToWork();
    }
  });
  $("#mShare").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}?${lang !== "en" ? `lang=${lang}&` : ""}site=${openSlug}`;
    try { await navigator.clipboard.writeText(url); toast(tr("copied")); }
    catch { prompt(tr("copyPrompt"), url); }
  });

  // Swipe between projects on touch devices
  let tx = null, ty = null;
  $(".modal__info").addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  $(".modal__info").addEventListener("touchend", (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? $("#mNext") : $("#mPrev")).click();
    tx = null;
  });

  /* ───────────── Hero carousel (featured projects) ───────────── */
  let carousel = null;
  function initCarousel() {
    const feat = SITES.filter((s) => s.featured);
    const root = $("#carousel"), deck = $("#carTrack"), dots = $("#carDots"), cap = $("#carCaption");
    if (!feat.length) { root.remove(); return null; }
    const DUR = 6500, len = feat.length;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.style.setProperty("--dur", DUR + "ms");
    if (reduced) root.classList.add("no-auto");

    deck.innerHTML = feat.map((s, i) => `
      <figure class="slide" data-i="${i}" role="group" aria-roledescription="slide">
        <div class="shot__bar"><i></i><i></i><i></i><span>${esc(s.domain)}</span></div>
        <div class="shot__frame" data-car="${i}"></div>
      </figure>`).join("");
    dots.innerHTML = feat.map((s, i) => `<button data-dot="${i}"></button>`).join("");
    $$("[data-car]", deck).forEach((el) => { const s = feat[+el.dataset.car]; loadImg(el, shots.thumb(s), s, { onTall: true, eager: true }); });

    const slides = $$(".slide", deck), dotEls = $$("button", dots);
    let idx = 0, timer = null, hover = false, offscreen = false;

    function labels() {
      slides.forEach((el, i) => el.setAttribute("aria-label", tr("car.slide", { i: i + 1, n: len, name: feat[i].name })));
      dotEls.forEach((d, i) => d.setAttribute("aria-label", tr("car.show", { name: feat[i].name })));
      const s = feat[idx];
      cap.innerHTML = `<span class="card__num">${tr("car.featured")} · ${num(idx + 1)} / ${num(len)}</span>
        <h3>${esc(s.name)}</h3><p>${esc(tInd(s.industry))} &nbsp;·&nbsp; <a href="?site=${s.slug}" data-car-open="${s.slug}">${tr("car.view")}</a></p>`;
    }

    function go(n) {
      const prev = idx;
      idx = (n + len) % len;
      slides.forEach((el, i) => {
        const rel = (i - idx + len) % len;
        el.className = "slide" + (rel === 0 ? " is-active" : rel === 1 ? " is-next" : rel === 2 ? " is-next2" : "") + (i === prev && i !== idx ? " is-leaving" : "");
        el.setAttribute("aria-hidden", rel !== 0);
      });
      setTimeout(() => slides[prev] !== slides[idx] && slides[prev].classList.remove("is-leaving"), 900);
      dotEls.forEach((d, i) => {
        d.classList.remove("is-active", "is-done");
        if (i < idx) d.classList.add("is-done");
        d.setAttribute("aria-current", i === idx);
      });
      void dotEls[idx].offsetWidth; // restart progress animation
      dotEls[idx].classList.add("is-active");
      labels();
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      const paused = hover || offscreen || document.hidden || !modal.hidden;
      root.classList.toggle("is-paused", paused);
      if (!paused && !reduced) timer = setTimeout(() => go(idx + 1), DUR);
    }

    $("#carPrev").addEventListener("click", () => go(idx - 1));
    $("#carNext").addEventListener("click", () => go(idx + 1));
    dots.addEventListener("click", (e) => { const d = e.target.closest("[data-dot]"); if (d) go(+d.dataset.dot); });
    deck.addEventListener("click", (e) => { const sl = e.target.closest(".slide.is-active"); if (sl) openModal(feat[+sl.dataset.i].slug); });
    cap.addEventListener("click", (e) => { const a = e.target.closest("[data-car-open]"); if (a) { e.preventDefault(); openModal(a.dataset.carOpen); } });
    root.addEventListener("keydown", (e) => {
      if (e.target !== root) return;
      if (e.key === "ArrowRight") go(idx + 1);
      else if (e.key === "ArrowLeft") go(idx - 1);
      else if (e.key === "Enter") openModal(feat[idx].slug);
    });
    root.addEventListener("mouseenter", () => { hover = true; schedule(); });
    root.addEventListener("mouseleave", () => { hover = false; schedule(); });
    root.addEventListener("focusin", () => { hover = true; schedule(); });
    root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) { hover = false; schedule(); } });
    document.addEventListener("visibilitychange", schedule);
    new IntersectionObserver(([en]) => { offscreen = !en.isIntersecting; schedule(); }).observe(root);
    new MutationObserver(schedule).observe(modal, { attributes: true, attributeFilter: ["hidden"] });

    let sx = null, sy = null;
    deck.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener("touchend", (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });

    go(0);
    return { refresh: labels };
  }

  /* ───────────── Keyboard ───────────── */
  document.addEventListener("keydown", (e) => {
    if (!modal.hidden) {
      if (e.key === "Escape") closeModal();
      else if (e.key === "ArrowRight") $("#mNext").click();
      else if (e.key === "ArrowLeft") $("#mPrev").click();
      else if (e.key === "Tab") trap(e, modal);
      return;
    }
    if (!drawer.hidden) {
      if (e.key === "Escape") closeDrawer();
      else if (e.key === "Tab") trap(e, drawer);
      return;
    }
    if (e.key === "/" && document.activeElement !== qInput && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); qInput.focus(); scrollToWork();
    }
  });
  function trap(e, root) {
    const f = $$("a[href], button:not([disabled]), input, select", root).filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ───────────── Header behaviour ───────────── */
  const bar = $("#topbar"), fbar = $("#filterbar");
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    bar.classList.toggle("is-solid", y > 20);
    const hide = y > lastY && y > 400;
    bar.classList.toggle("is-hidden", hide);
    fbar.classList.toggle("under-bar", !hide);
    lastY = y;
  }, { passive: true });

  /* ───────────── Toast ───────────── */
  let tTimer;
  function toast(msg) {
    const el = $("#toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(tTimer); tTimer = setTimeout(() => el.classList.remove("show"), 1800);
  }

  /* ───────────── Init ───────────── */
  const initialSite = readURL();
  applyStatic();
  renderStats();
  render();
  carousel = initCarousel();
  fbar.classList.add("under-bar");
  if (initialSite) openModal(initialSite);
})();
