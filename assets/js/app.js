(function () {
  "use strict";

  document.documentElement.classList.add("js");

  const projects = Array.isArray(window.RESUME_PROJECTS) ? window.RESUME_PROJECTS : [];
  const tools = Array.isArray(window.RESUME_AI_PRACTICES) ? window.RESUME_AI_PRACTICES : [];

  const DOMAIN_LABELS = {
    enterprise: "企业服务",
    livelihood: "数字民生",
    party: "党建治理",
    industry: "产业数字化"
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => {
      const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
      return map[character];
    });

  const safeUrl = (value, allowFile = false) => {
    try {
      const url = new URL(value, window.location.href);
      if (url.protocol === "http:" || url.protocol === "https:") return url.href;
      if (allowFile && url.protocol === "file:") return url.href;
      return "#";
    } catch (error) {
      return "#";
    }
  };

  const icon = (name, className = "icon") => {
    const paths = {
      arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
      arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
      copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
      check: '<path d="m5 12 4.5 4.5L19 7"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      external: '<path d="M14 4h6v6M20 4 10 14M10 6H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>',
      down: '<path d="m6 9 6 6 6-6"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.2v.2"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
      fileText: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
      message: '<path d="M21 11.5a8 8 0 0 1-8 8H5l-2 2V11.5a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M8 11h8M8 15h5"/>',
      target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
      kanban: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16M6 8h.01M12 8h.01M18 8h.01"/>',
      refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
      clipboardCheck: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 13l2.2 2.2 4.8-5"/>',
      send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
      shieldCheck: '<path d="M12 3 4 6v6c0 5.2 8 9 8 9s8-3.8 8-9V6l-8-3Z"/><path d="m8.8 12 2.1 2.1 4.4-4.4"/>',
      calendarReport: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14h8M8 17h5"/>',
      droplet: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
      bookOpen: '<path d="M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1Z"/><path d="M12 6v14"/>',
      sprout: '<path d="M12 21v-9"/><path d="M12 13C12 8 8 5 3 5c0 5 4 8 9 8Z"/><path d="M12 11c0-4 3-7 8-7 0 4-3 7-8 7Z"/>'
    };
    return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
  };

  /* -----------------------------------------------------------------------
   * Project cards
   * --------------------------------------------------------------------- */
  const projectCardTemplate = (project) => {
    const domainLabel = DOMAIN_LABELS[project.domain] || "";
    const highlight = project.highlight || {};
    let launchHref = "";
    if (project.launchUrl) {
      launchHref = safeUrl(project.launchUrl);
      if (launchHref === "#") launchHref = "";
    }
    return `
      <article
        class="project-card reveal-card${launchHref ? " project-card--live" : ""}"
        data-domain="${escapeHtml(project.domain)}"
      >
        <button
          class="project-card-main"
          type="button"
          data-project="${escapeHtml(project.id)}"
          aria-haspopup="dialog"
          aria-label="查看项目详情：${escapeHtml(project.name)}"
        >
          <span class="project-card-top">
            <span class="project-no">${escapeHtml(project.no)}</span>
            <span class="project-tags">
              <span class="pill pill--domain">${escapeHtml(domainLabel)}</span>
              <span class="pill pill--outline">${escapeHtml(project.level || "")}</span>
            </span>
          </span>
          <span class="project-card-body">
            <span class="project-title">${escapeHtml(project.name)}</span>
            <span class="project-tagline">${escapeHtml(project.tagline || "")}</span>
          </span>
        </button>
        <div class="project-card-foot">
          <span class="project-highlight">
            <span class="project-highlight-label">${escapeHtml(highlight.label || "")}</span>
            <span class="project-highlight-value">${escapeHtml(highlight.value || "")}</span>
          </span>
          <button
            class="project-arrow"
            type="button"
            data-project="${escapeHtml(project.id)}"
            aria-haspopup="dialog"
            aria-label="打开项目详情：${escapeHtml(project.name)}"
          >${icon("arrowUpRight")}</button>
        </div>
        ${
          launchHref
            ? `<a class="project-live-link" href="${escapeHtml(launchHref)}" target="_blank" rel="noopener noreferrer" aria-label="访问已上线平台：${escapeHtml(project.name)}（新窗口打开）">
                <span class="live-dot" aria-hidden="true"></span>
                <span>访问平台</span>
                ${icon("arrowUpRight", "icon project-live-arrow")}
              </a>`
            : ""
        }
      </article>`;
  };

  const archiveItemTemplate = (project) => {
    const domainLabel = DOMAIN_LABELS[project.domain] || "";
    return `
      <button
        class="archive-item"
        type="button"
        data-project="${escapeHtml(project.id)}"
        data-domain="${escapeHtml(project.domain)}"
        aria-label="查看项目详情：${escapeHtml(project.name)}"
      >
        <span class="archive-no">${escapeHtml(project.archiveNo)}</span>
        <span class="archive-copy">
          <span class="archive-meta">${escapeHtml(domainLabel)}${project.level ? ` · ${escapeHtml(project.level)}` : ""}</span>
          <span class="archive-name">${escapeHtml(project.name)}</span>
          <span class="archive-summary">${escapeHtml(project.archiveSummary || "")}</span>
        </span>
        <span class="archive-arrow" aria-hidden="true">${icon("arrowUpRight")}</span>
      </button>`;
  };

  const projectGrid = $("#project-grid");
  const projectArchive = $("#project-archive");
  const filterButtons = $$(".filter-btn");
  const filterStatus = $("#filter-status");
  let currentFilter = "all";

  if (projectGrid && projectArchive) {
    const featured = projects.filter((project) => project.featured);
    const archive = projects.filter((project) => !project.featured);
    projectGrid.innerHTML = featured.map(projectCardTemplate).join("");
    projectArchive.innerHTML = `
      <summary class="archive-summary-row">
        <span class="archive-heading">
          <span class="archive-icon" aria-hidden="true">+</span>
          <span>
            <strong>更多项目档案</strong>
            <small>行业项目与早期经历，同样值得被看见</small>
          </span>
        </span>
        <span class="archive-toggle">
          <span class="archive-count" data-archive-count>${archive.length} 个</span>
          <span class="archive-toggle-text" data-open-text>展开查看</span>
          ${icon("down", "icon archive-chevron")}
        </span>
      </summary>
      <div class="archive-grid">
        ${archive.map(archiveItemTemplate).join("")}
      </div>`;
  }

  const archiveCount = $("[data-archive-count]");
  const archiveToggleText = $("[data-open-text]");

  const syncArchiveCopy = () => {
    if (!projectArchive) return;
    const open = projectArchive.hasAttribute("open");
    if (archiveToggleText) archiveToggleText.textContent = open ? "收起档案" : "展开查看";
  };

  if (projectArchive) {
    projectArchive.addEventListener("toggle", syncArchiveCopy);
    syncArchiveCopy();
  }

  const applyFilter = (filter) => {
    currentFilter = filter;
    let featuredCount = 0;
    let archiveVisibleCount = 0;

    $$(".project-card", projectGrid).forEach((card) => {
      const show = filter === "all" || card.dataset.domain === filter;
      card.hidden = !show;
      if (show) featuredCount += 1;
    });

    $$(".archive-item", projectArchive).forEach((item) => {
      const show = filter === "all" || item.dataset.domain === filter;
      item.hidden = !show;
      if (show) archiveVisibleCount += 1;
    });

    filterButtons.forEach((button) => {
      const pressed = button.dataset.filter === filter;
      button.classList.toggle("is-active", pressed);
      button.setAttribute("aria-pressed", String(pressed));
    });

    if (archiveCount) archiveCount.textContent = `${archiveVisibleCount} 个`;
    if (projectArchive) {
      projectArchive.hidden = archiveVisibleCount === 0;
      projectArchive.open = filter !== "all";
      syncArchiveCopy();
    }

    if (filterStatus) {
      const label = filter === "all" ? "全部方向" : DOMAIN_LABELS[filter];
      filterStatus.textContent = `已选择${label}：重点展示 ${featuredCount} 个项目，更多档案 ${archiveVisibleCount} 个项目。`;
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter || "all"));
  });

  /* -----------------------------------------------------------------------
   * Project detail dialog
   * --------------------------------------------------------------------- */
  const modal = $("#project-modal");
  const modalDialog = $(".modal-dialog", modal || document);
  const modalContent = $("#modal-content");
  let lastFocusedElement = null;

  const modalTemplate = (project) => {
    const domainLabel = DOMAIN_LABELS[project.domain] || "";
    const highlight = project.highlight || {};
    const duties = Array.isArray(project.duties) ? project.duties : [];
    const publicInfo = project.publicInfo;
    let liveHref = "";
    let liveHost = "";
    if (project.launchUrl) {
      liveHref = safeUrl(project.launchUrl);
      try {
        liveHost = new URL(project.launchUrl).host;
      } catch (error) {
        liveHost = "";
      }
      if (liveHref === "#") liveHref = "";
    }

    return `
      <div class="modal-kicker">
        <span class="pill pill--domain">${escapeHtml(domainLabel)}</span>
        ${project.level ? `<span class="pill pill--outline">${escapeHtml(project.level)}</span>` : ""}
        <span class="modal-index">${escapeHtml(project.no || project.archiveNo || "")} / 17</span>
      </div>
      <h2 id="modal-title">${escapeHtml(project.name)}</h2>
      <p class="modal-summary">${escapeHtml(project.summary || "")}</p>

      ${
        liveHref
          ? `<a class="modal-live-link" href="${escapeHtml(liveHref)}" target="_blank" rel="noopener noreferrer" aria-label="访问已上线平台：${escapeHtml(project.name)}（新窗口打开）">
              <span class="live-dot" aria-hidden="true"></span>
              <span class="modal-live-text">
                <strong>平台已上线 · 立即访问</strong>
                <span class="modal-live-host">${escapeHtml(liveHost)}</span>
              </span>
              ${icon("arrowUpRight", "icon modal-live-arrow")}
            </a>`
          : `<div class="modal-no-entry">
              ${icon("info", "icon modal-no-entry-icon")}
              <span>暂无公开访问入口</span>
            </div>`
      }

      ${
        highlight.value
          ? `<div class="modal-highlight">
              <span class="modal-highlight-label">${escapeHtml(highlight.label || "")}</span>
              <strong>${escapeHtml(highlight.value)}</strong>
            </div>`
          : ""
      }

      ${
        duties.length
          ? `<section class="modal-section">
              <h3><span>01</span>我的职责</h3>
              <ul class="modal-duty-list">
                ${duties.map((duty) => `<li>${escapeHtml(duty)}</li>`).join("")}
              </ul>
            </section>`
          : ""
      }

      ${
        project.outcome
          ? `<section class="modal-section">
              <h3><span>02</span>项目成果</h3>
              <p class="modal-outcome">${escapeHtml(project.outcome)}</p>
            </section>`
          : ""
      }

      ${
        publicInfo
          ? `<section class="modal-public">
              <div class="modal-public-head">
                <span class="modal-public-tag">PUBLIC INFO</span>
                <h3>${escapeHtml(publicInfo.label || "公开信息")}</h3>
              </div>
              <ul class="modal-public-list">
                ${(publicInfo.facts || []).map((fact) => `<li>${escapeHtml(fact)}</li>`).join("")}
              </ul>
              ${
                publicInfo.sources && publicInfo.sources.length
                  ? `<div class="modal-sources">
                      <span>信息来源</span>
                      ${publicInfo.sources
                        .map(
                          (source) =>
                            `<a href="${escapeHtml(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}${icon("external", "icon icon--small")}</a>`
                        )
                        .join("")}
                    </div>`
                  : ""
              }
            </section>`
          : ""
      }

      ${
        project.scopeNote
          ? `<p class="modal-scope-note"><span aria-hidden="true">i</span>${escapeHtml(project.scopeNote)}</p>`
          : ""
      }`;
  };

  const getFocusable = () =>
    modalDialog
      ? $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', modalDialog).filter(
          (element) => element.offsetParent !== null
        )
      : [];

  const openProjectModal = (projectId, trigger) => {
    if (!modal || !modalDialog || !modalContent) return;
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;

    lastFocusedElement = trigger || document.activeElement;
    modalContent.innerHTML = modalTemplate(project);
    modalDialog.setAttribute("aria-labelledby", "modal-title");
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modalContent.scrollTop = 0;
    modalDialog.focus({ preventScroll: true });
  };

  const closeProjectModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus({ preventScroll: true });
    }
  };

  document.addEventListener("click", (event) => {
    if (event.target.closest("a[href]")) return;
    const projectTrigger = event.target.closest("[data-project]");
    if (projectTrigger) {
      openProjectModal(projectTrigger.dataset.project, projectTrigger);
      return;
    }
    const projectCard = event.target.closest(".project-card");
    if (projectCard) {
      const mainTrigger = $(".project-card-main", projectCard);
      if (mainTrigger) openProjectModal(mainTrigger.dataset.project, mainTrigger);
      return;
    }
    if (event.target.closest("[data-modal-close]")) {
      closeProjectModal();
    }
  });

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeProjectModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (modal && !modal.hidden) closeProjectModal();
      closeMobileMenu();
      return;
    }
    if (event.key !== "Tab" || !modal || modal.hidden) return;
    const focusable = getFocusable();
    if (!focusable.length) {
      event.preventDefault();
      modalDialog.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === modalDialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* -----------------------------------------------------------------------
   * Header, mobile navigation and scroll spy
   * --------------------------------------------------------------------- */
  const header = $("#site-header");
  const menuToggle = $(".menu-toggle");
  const primaryNav = $("#primary-nav");
  const navLinks = $$("[data-nav-link]");
  const sectionIds = ["strengths", "experience", "projects", "contact"];

  const closeMobileMenu = () => {
    if (!header || !menuToggle) return;
    header.classList.remove("is-menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开导航菜单");
  };

  if (menuToggle && header) {
    menuToggle.addEventListener("click", () => {
      const open = !header.classList.contains("is-menu-open");
      header.classList.toggle("is-menu-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    });
    $$("a", primaryNav).forEach((link) => link.addEventListener("click", closeMobileMenu));
    document.addEventListener("click", (event) => {
      if (!header.contains(event.target)) closeMobileMenu();
    });
  }

  let scrollTicking = false;
  const updateOnScroll = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", scrollY > 24);

    let activeId = "";
    const probe = scrollY + Math.min(window.innerHeight * 0.36, 360);
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section && section.offsetTop <= probe) activeId = id;
    });
    if (scrollY < 180) activeId = "";
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4) activeId = "contact";

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) closeMobileMenu();
    updateOnScroll();
  });
  updateOnScroll();

  /* -----------------------------------------------------------------------
   * Reveal on scroll
   * --------------------------------------------------------------------- */
  const revealElements = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            // Once the entrance animation has finished, drop the reveal class so
            // hover transitions on cards use their own, snappier timing.
            window.setTimeout(() => entry.target.classList.remove("reveal"), 800);
            instance.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  /* -----------------------------------------------------------------------
   * Copy to clipboard, phone reveal and toast
   * --------------------------------------------------------------------- */
  const toast = $("#toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      // Fall through to the selection-based fallback.
    }

    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    field.style.top = "0";
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    field.remove();
    return copied;
  };

  const emailCopyButtons = $$("[data-copy-email]");
  emailCopyButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const copied = await copyText(button.dataset.copyEmail || "");
      showToast(copied ? "邮箱已复制到剪贴板" : "复制失败，请手动选择邮箱地址");
    });
  });

  const phoneButton = $("#phone-reveal");
  let phoneRevealed = false;
  if (phoneButton) {
    phoneButton.addEventListener("click", async () => {
      const raw = phoneButton.dataset.phone || "";
      const display = $("#phone-display", phoneButton);
      const hint = $("#phone-hint");
      if (!phoneRevealed) {
        const pretty = raw.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1 $2 $3");
        if (display) display.textContent = pretty;
        if (hint) hint.textContent = "再次点击可复制完整号码";
        phoneButton.classList.add("is-revealed");
        phoneButton.setAttribute("aria-expanded", "true");
        phoneButton.setAttribute("aria-label", "复制完整手机号");
        phoneRevealed = true;
        showToast("已显示完整手机号");
      } else {
        const copied = await copyText(raw);
        showToast(copied ? "手机号已复制到剪贴板" : "复制失败，请手动记录手机号");
      }
    });
  }

  /* -----------------------------------------------------------------------
   * AI业务实践 — selected assistant scenarios in a marquee below clients
   * --------------------------------------------------------------------- */
  const heroAiTrack = $("#hero-ai-track");
  const heroAiSection = $(".hero-ai");
  const heroAiToggle = $(".hero-ai-toggle");
  const heroAiStatus = $("[data-hero-ai-label]", heroAiToggle || document);

  const heroToolTemplate = (tool, isDuplicate = false) => {
    const name = tool.name || "AI业务实践";
    const iconName = tool.icon || "sparkles";
    const theme = String(tool.theme || "declare").replace(/[^a-z0-9-]/gi, "");
    // 详情页是同目录静态页面，本地直接打开 index.html 时也要能进入。
    const detailHref = tool.detailUrl ? safeUrl(tool.detailUrl, true) : "";
    const hasDetail = Boolean(detailHref && detailHref !== "#");
    const tag = hasDetail ? "a" : "span";
    const statusLabel = tool.status || "实践案例";
    const linkAttrs = hasDetail ? ` href="${escapeHtml(detailHref)}" aria-label="${escapeHtml(name)}，${escapeHtml(statusLabel)}，查看详情"` : "";
    const duplicateAttrs = isDuplicate ? ` aria-hidden="true"${hasDetail ? ' tabindex="-1"' : ""}` : "";
    const statusText = hasDetail ? `${statusLabel}，查看详情` : "AI业务实践示例";
    const tooltip = hasDetail ? `${name} · ${statusLabel}，查看详情` : `${name} · AI业务实践示例`;
    return `
      <${tag} class="hero-tool${hasDetail ? " hero-tool--linked" : ""}"${linkAttrs}${duplicateAttrs} title="${escapeHtml(tooltip)}">
        <span class="hero-tool-icon hero-tool-icon--${theme}" aria-hidden="true">
          ${icon(iconName, "icon hero-tool-glyph")}
          ${icon("sparkles", "icon hero-tool-spark")}
        </span>
        <span class="hero-tool-name">${escapeHtml(name)}${hasDetail ? '<span class="hero-tool-arrow" aria-hidden="true">↗</span>' : ""}${isDuplicate ? "" : `<span class="sr-only">，${escapeHtml(statusText)}</span>`}</span>
      </${tag}>`;
  };

  const heroToolGroupTemplate = (isClone) =>
    `<div class="hero-ai-group${isClone ? " hero-ai-group--clone" : ""}"${isClone ? ' aria-hidden="true"' : ""}>${tools
      .map((tool) => heroToolTemplate(tool, isClone))
      .join("")}</div>`;

  if (heroAiTrack && tools.length) {
    heroAiTrack.innerHTML = heroToolGroupTemplate(false) + heroToolGroupTemplate(true);
  }

  const setHeroAiPaused = (paused) => {
    if (!heroAiSection || !heroAiToggle) return;
    heroAiSection.classList.toggle("is-paused", paused);
    heroAiToggle.setAttribute("aria-pressed", String(paused));
    heroAiToggle.setAttribute("aria-label", paused ? "继续AI业务实践自动滚动" : "暂停AI业务实践自动滚动");
    if (heroAiStatus) heroAiStatus.textContent = paused ? "继续滚动" : "暂停滚动";
  };

  if (heroAiToggle && heroAiSection) {
    heroAiToggle.addEventListener("click", () => {
      setHeroAiPaused(!heroAiSection.classList.contains("is-paused"));
    });
  }

  /* -----------------------------------------------------------------------
   * Footer year
   * --------------------------------------------------------------------- */
  $$("[data-current-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
