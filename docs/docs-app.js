import { DOC_CATEGORIES } from "./docs-data.js";

// Flatten articles with category context and searchable text
const ALL_ARTICLES = [];
for (const cat of DOC_CATEGORIES) {
  for (const art of cat.articles) {
    const plainParts = [art.title, art.summary, art.keywords || ""];
    for (const sec of art.sections) {
      plainParts.push(sec.heading);
      for (const b of sec.blocks) {
        if (b.text) plainParts.push(b.text);
        if (b.title) plainParts.push(b.title);
        if (b.code) plainParts.push(b.code);
        if (b.items) plainParts.push(b.items.join(" "));
        if (b.rows) plainParts.push(b.rows.flat().join(" "));
      }
    }
    ALL_ARTICLES.push({
      ...art,
      categoryId: cat.id,
      categoryTitle: cat.title,
      searchText: plainParts.join(" ").toLowerCase(),
      rawPlain: plainParts.join(" ")
    });
  }
}

const ARTICLE_BY_ID = new Map(ALL_ARTICLES.map((a) => [a.id, a]));

const ICONS = {
  layers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  rocket: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
  shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  server: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><line x1="6" y1="7" x2="6.01" y2="7"/><line x1="6" y1="17" x2="6.01" y2="17"/></svg>',
  plug: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>',
  code: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  lifebuoy: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/><line x1="14.83" y1="14.83" x2="19.07" y2="19.07"/><line x1="14.83" y1="9.17" x2="19.07" y2="4.93"/><line x1="4.93" y1="19.07" x2="9.17" y2="14.83"/></svg>'
};

const hubView = document.getElementById("hub-view");
const readerView = document.getElementById("reader-view");
const hubCategoriesEl = document.getElementById("hub-categories");
const hubSearchInput = document.getElementById("hub-search-input");
const hubInlineResults = document.getElementById("hub-inline-results");
const hubInlineCount = document.getElementById("hub-inline-count");
const hubInlineList = document.getElementById("hub-inline-list");
const hubInlineClear = document.getElementById("hub-inline-clear");

const sidebarEl = document.getElementById("docs-sidebar");
const mobileDrawer = document.getElementById("mobile-drawer");
const mobileDrawerBody = document.getElementById("mobile-drawer-body");
const mobileDrawerClose = document.getElementById("mobile-drawer-close");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");

const breadcrumbsEl = document.getElementById("article-breadcrumbs");
const titleEl = document.getElementById("article-title");
const summaryEl = document.getElementById("article-summary");
const metaEl = document.getElementById("article-meta");
const bodyEl = document.getElementById("article-body");
const tocEl = document.getElementById("article-toc");
const pagerEl = document.getElementById("article-pager");
const copyMdBtn = document.getElementById("copy-md-btn");
const printPdfBtn = document.getElementById("print-pdf-btn");

const searchModal = document.getElementById("search-modal");
const openSearchBtn = document.getElementById("open-search-btn");
const modalSearchInput = document.getElementById("modal-search-input");
const modalSearchResults = document.getElementById("modal-search-results");

let currentArticle = null;
let selectedSearchIndex = 0;

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatInline(text) {
  // Highlight CLI flags, paths, and env vars cleanly with <code> where appropriate
  return esc(text).replace(
    /(`[^`]+`)/g,
    (m) => `<code>${m.slice(1, -1)}</code>`
  );
}

function articleToMarkdown(art) {
  const lines = [
    `# ${art.title}`,
    "",
    `> ${art.summary}`,
    "",
    `*Category: ${art.categoryTitle} · ${art.readTime} · Updated ${art.updated}*`,
    ""
  ];
  for (const sec of art.sections) {
    lines.push(`## ${sec.heading}`, "");
    for (const b of sec.blocks) {
      if (b.type === "p") {
        lines.push(b.text, "");
      } else if (b.type === "list") {
        for (const item of b.items) lines.push(`- ${item}`);
        lines.push("");
      } else if (b.type === "code") {
        lines.push(`\`\`\`${b.lang || ""}`, b.code, "```", "");
      } else if (b.type === "callout") {
        lines.push(`> **${b.title}:** ${b.text}`, "");
      } else if (b.type === "table") {
        lines.push(`| ${b.headers.join(" | ")} |`);
        lines.push(`| ${b.headers.map(() => "---").join(" | ")} |`);
        for (const row of b.rows) lines.push(`| ${row.join(" | ")} |`);
        lines.push("");
      }
    }
  }
  return lines.join("\n");
}

function renderHubCategories() {
  hubCategoriesEl.innerHTML = DOC_CATEGORIES.map((cat) => {
    const links = cat.articles
      .map(
        (a) =>
          `<li><a class="cat-card__link" href="#${esc(a.id)}"><span>${esc(a.title)}</span><span class="cat-card__arrow">→</span></a></li>`
      )
      .join("");
    return `
      <div class="cat-card">
        <div class="cat-card__top">
          <span class="cat-card__icon" aria-hidden="true">${ICONS[cat.icon] || ICONS.layers}</span>
          <span class="cat-card__count">${cat.articles.length} guide${cat.articles.length === 1 ? "" : "s"}</span>
        </div>
        <h2 class="cat-card__title">${esc(cat.title)}</h2>
        <p class="cat-card__desc">${esc(cat.description)}</p>
        <ul class="cat-card__list">${links}</ul>
      </div>
    `;
  }).join("");
}

function renderSidebarInto(container, activeId) {
  if (!container) return;
  const groupsHtml = DOC_CATEGORIES.map((cat) => {
    const items = cat.articles
      .map(
        (a) =>
          `<li><a class="sidebar-link${a.id === activeId ? " is-active" : ""}" href="#${esc(a.id)}">${esc(a.title)}</a></li>`
      )
      .join("");
    return `
      <div class="sidebar-group" data-group="${esc(cat.id)}">
        <button class="sidebar-group__btn" type="button" aria-expanded="true">
          <span>${esc(cat.title)}</span>
          <span aria-hidden="true">▾</span>
        </button>
        <ul class="sidebar-group__list">${items}</ul>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <a class="sidebar-home" href="#home">← Knowledge Centre Home</a>
    ${groupsHtml}
  `;

  container.querySelectorAll(".sidebar-group__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const grp = btn.closest(".sidebar-group");
      const collapsed = grp.classList.toggle("is-collapsed");
      btn.setAttribute("aria-expanded", String(!collapsed));
    });
  });

  container.querySelectorAll(".sidebar-link, .sidebar-home").forEach((link) => {
    link.addEventListener("click", () => closeMobileSidebar());
  });
}

function renderSidebar(activeId) {
  renderSidebarInto(sidebarEl, activeId);
  renderSidebarInto(mobileDrawerBody, activeId);
}

function renderBlock(b) {
  if (b.type === "p") {
    return `<p>${formatInline(b.text)}</p>`;
  }
  if (b.type === "list") {
    return `<ul>${b.items.map((it) => `<li>${formatInline(it)}</li>`).join("")}</ul>`;
  }
  if (b.type === "callout") {
    const kind = b.kind || "info";
    return `
      <div class="callout callout--${esc(kind)}">
        <div class="callout__title">${esc(b.title || "Note")}</div>
        <p>${formatInline(b.text)}</p>
      </div>
    `;
  }
  if (b.type === "code") {
    const encoded = esc(b.code);
    return `
      <div class="code-block">
        <div class="code-block__head">
          <span>${esc((b.lang || "code").toUpperCase())}</span>
          <button class="code-copy-btn" type="button" data-copy>Copy</button>
        </div>
        <pre><code>${encoded}</code></pre>
      </div>
    `;
  }
  if (b.type === "table") {
    const head = b.headers.map((h) => `<th>${esc(h)}</th>`).join("");
    const rows = b.rows
      .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join("")}</tr>`)
      .join("");
    return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  return "";
}

function renderArticle(art) {
  currentArticle = art;
  hubView.hidden = true;
  readerView.hidden = false;
  document.title = `${art.title} — Gantry Knowledge Centre`;

  renderSidebar(art.id);

  breadcrumbsEl.innerHTML = `
    <a href="#home">Knowledge Centre</a>
    <span>/</span>
    <span>${esc(art.categoryTitle)}</span>
    <span>/</span>
    <strong>${esc(art.title)}</strong>
  `;
  titleEl.textContent = art.title;
  summaryEl.textContent = art.summary;
  metaEl.innerHTML = `
    <span>${esc(art.categoryTitle)}</span>
    <span>·</span>
    <span>${esc(art.readTime)}</span>
    <span>·</span>
    <span>Updated ${esc(art.updated)}</span>
  `;

  const tocItems = [];
  const bodyHtml = art.sections
    .map((sec) => {
      const sid = slugify(sec.heading);
      tocItems.push({ id: sid, label: sec.heading });
      const blocksHtml = sec.blocks.map(renderBlock).join("");
      return `<h2 id="${esc(sid)}">${esc(sec.heading)}</h2>${blocksHtml}`;
    })
    .join("");
  bodyEl.innerHTML = bodyHtml;

  // Bind copy buttons inside code blocks
  bodyEl.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.closest(".code-block")?.querySelector("code")?.textContent || "";
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = "Copied ✓";
        setTimeout(() => (btn.textContent = "Copy"), 1800);
      } catch {
        btn.textContent = "Copy failed";
      }
    });
  });

  // Render right TOC
  tocEl.innerHTML = tocItems
    .map((t, idx) => `<li><a class="toc-link${idx === 0 ? " is-active" : ""}" href="#${esc(art.id)}/${esc(t.id)}" data-sec="${esc(t.id)}">${esc(t.label)}</a></li>`)
    .join("");

  tocEl.querySelectorAll(".toc-link").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.getElementById(a.dataset.sec);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      tocEl.querySelectorAll(".toc-link").forEach((el) => el.classList.remove("is-active"));
      a.classList.add("is-active");
    });
  });

  // Render Prev / Next pager
  const idx = ALL_ARTICLES.findIndex((a) => a.id === art.id);
  const prev = idx > 0 ? ALL_ARTICLES[idx - 1] : null;
  const next = idx >= 0 && idx < ALL_ARTICLES.length - 1 ? ALL_ARTICLES[idx + 1] : null;
  pagerEl.innerHTML = `
    ${prev ? `<a class="pager-card" href="#${esc(prev.id)}"><span class="pager-card__dir">← Previous</span><span class="pager-card__title">${esc(prev.title)}</span></a>` : "<div></div>"}
    ${next ? `<a class="pager-card pager-card--next" href="#${esc(next.id)}"><span class="pager-card__dir">Next →</span><span class="pager-card__title">${esc(next.title)}</span></a>` : "<div></div>"}
  `;

  window.scrollTo({ top: 0, behavior: "instant" });
}

function showHub() {
  currentArticle = null;
  readerView.hidden = true;
  hubView.hidden = false;
  renderSidebar(null);
  document.title = "Gantry Documentation & Knowledge Centre — Yuma IT";
  window.scrollTo({ top: 0, behavior: "instant" });
}

function searchDocs(query) {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_ARTICLES.slice(0, 8).map((a) => ({ article: a, snippet: a.summary }));
  const terms = q.split(/\s+/).filter(Boolean);
  const scored = [];
  for (const art of ALL_ARTICLES) {
    let score = 0;
    const titleLow = art.title.toLowerCase();
    const keyLow = (art.keywords || "").toLowerCase();
    for (const t of terms) {
      if (titleLow.includes(t)) score += 10;
      if (keyLow.includes(t)) score += 6;
      if (art.searchText.includes(t)) score += 2;
    }
    if (score > 0) {
      // Build contextual snippet around first hit
      const firstHit = art.rawPlain.toLowerCase().indexOf(terms[0]);
      let snippet = art.summary;
      if (firstHit > 40) {
        const start = Math.max(0, firstHit - 55);
        const end = Math.min(art.rawPlain.length, firstHit + 125);
        snippet = (start > 0 ? "…" : "") + art.rawPlain.slice(start, end).trim() + (end < art.rawPlain.length ? "…" : "");
      }
      scored.push({ article: art, score, snippet });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 12);
}

function highlightText(text, query) {
  const q = query.trim();
  if (!q) return esc(text);
  const safeTerms = q
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!safeTerms.length) return esc(text);
  const re = new RegExp(`(${safeTerms.join("|")})`, "gi");
  return esc(text).replace(re, "<mark>$1</mark>");
}

function renderSearchItems(container, results, query, isModal) {
  if (!results.length) {
    container.innerHTML = `<div class="search-empty">No guides matched "${esc(query)}". Try searching for <strong>backup</strong>, <strong>icap</strong>, <strong>password</strong>, <strong>seccomp</strong>, or <strong>api</strong>.</div>`;
    return;
  }
  container.innerHTML = results
    .map(
      (r, idx) => `
      <a class="search-item${isModal && idx === selectedSearchIndex ? " is-selected" : ""}" href="#${esc(r.article.id)}" data-idx="${idx}">
        <div class="search-item__top">
          <span class="search-item__title">${highlightText(r.article.title, query)}</span>
          <span class="search-item__cat">${esc(r.article.categoryTitle)}</span>
        </div>
        <div class="search-item__snippet">${highlightText(r.snippet, query)}</div>
      </a>
    `
    )
    .join("");

  container.querySelectorAll(".search-item").forEach((el) => {
    el.addEventListener("click", () => {
      if (isModal) closeSearchModal();
    });
  });
}

function openSearchModal() {
  searchModal.hidden = false;
  modalSearchInput.value = "";
  selectedSearchIndex = 0;
  renderSearchItems(modalSearchResults, searchDocs(""), "", true);
  requestAnimationFrame(() => modalSearchInput.focus());
}

function closeSearchModal() {
  searchModal.hidden = true;
}

function openMobileSidebar() {
  renderSidebarInto(mobileDrawerBody, currentArticle ? currentArticle.id : null);
  mobileDrawer.hidden = false;
  sidebarBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  mobileMenuBtn.setAttribute("aria-expanded", "true");
}

function closeMobileSidebar() {
  mobileDrawer.hidden = true;
  sidebarBackdrop.hidden = true;
  document.body.style.overflow = "";
  mobileMenuBtn.setAttribute("aria-expanded", "false");
}

function routeFromHash() {
  const raw = window.location.hash.replace(/^#/, "").trim();
  if (!raw || raw === "home") {
    showHub();
    return;
  }
  const [articleId, sectionSlug] = raw.split("/");
  const art = ARTICLE_BY_ID.get(articleId);
  if (!art) {
    showHub();
    return;
  }
  renderArticle(art);
  if (sectionSlug) {
    const target = document.getElementById(sectionSlug);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }
}

// Event Wiring
renderHubCategories();
routeFromHash();
window.addEventListener("hashchange", routeFromHash);

document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => {
    window.location.hash = `#${btn.dataset.go}`;
  });
});

hubSearchInput.addEventListener("input", () => {
  const q = hubSearchInput.value.trim();
  if (!q) {
    hubInlineResults.hidden = true;
    return;
  }
  const res = searchDocs(q);
  hubInlineCount.textContent = `${res.length} matching guide${res.length === 1 ? "" : "s"} for "${q}"`;
  renderSearchItems(hubInlineList, res, q, false);
  hubInlineResults.hidden = false;
});

hubInlineClear.addEventListener("click", () => {
  hubSearchInput.value = "";
  hubInlineResults.hidden = true;
  hubSearchInput.focus();
});

openSearchBtn.addEventListener("click", openSearchModal);
searchModal.addEventListener("click", (e) => {
  if (e.target === searchModal) closeSearchModal();
});

modalSearchInput.addEventListener("input", () => {
  selectedSearchIndex = 0;
  renderSearchItems(modalSearchResults, searchDocs(modalSearchInput.value), modalSearchInput.value, true);
});

modalSearchInput.addEventListener("keydown", (e) => {
  const items = modalSearchResults.querySelectorAll(".search-item");
  if (!items.length) return;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    selectedSearchIndex = (selectedSearchIndex + 1) % items.length;
    items.forEach((el, i) => el.classList.toggle("is-selected", i === selectedSearchIndex));
    items[selectedSearchIndex].scrollIntoView({ block: "nearest" });
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    selectedSearchIndex = (selectedSearchIndex - 1 + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle("is-selected", i === selectedSearchIndex));
    items[selectedSearchIndex].scrollIntoView({ block: "nearest" });
  } else if (e.key === "Enter") {
    e.preventDefault();
    items[selectedSearchIndex]?.click();
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (searchModal.hidden) openSearchModal();
    else closeSearchModal();
  } else if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
    e.preventDefault();
    openSearchModal();
  } else if (e.key === "Escape") {
    if (!searchModal.hidden) closeSearchModal();
    if (!mobileDrawer.hidden) closeMobileSidebar();
  }
});

mobileMenuBtn.addEventListener("click", () => {
  if (!mobileDrawer.hidden) closeMobileSidebar();
  else openMobileSidebar();
});
mobileDrawerClose?.addEventListener("click", closeMobileSidebar);
sidebarBackdrop.addEventListener("click", closeMobileSidebar);

copyMdBtn.addEventListener("click", async () => {
  if (!currentArticle) return;
  try {
    await navigator.clipboard.writeText(articleToMarkdown(currentArticle));
    copyMdBtn.textContent = "Copied Markdown ✓";
    setTimeout(() => (copyMdBtn.textContent = "Copy as Markdown"), 2000);
  } catch {
    copyMdBtn.textContent = "Copy failed";
  }
});

printPdfBtn.addEventListener("click", () => window.print());
