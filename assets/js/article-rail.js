(() => {
  const content = document.querySelector(".post-content");
  const headings = content
    ? [...content.querySelectorAll("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]")]
    : [];

  if (!content || headings.length === 0) return;

  const rail = document.createElement("nav");
  rail.className = "article-rail";
  rail.setAttribute("aria-label", "文章章节导航");

  const list = document.createElement("ol");
  const preview = document.createElement("div");
  const previewTitle = document.createElement("strong");
  const previewExcerpt = document.createElement("p");
  const minimumLevel = Math.min(...headings.map((heading) => Number(heading.tagName.slice(1))));
  let previewAnchor = null;

  preview.className = "article-rail-preview";
  preview.setAttribute("aria-hidden", "true");
  preview.append(previewTitle, previewExcerpt);

  const headingTitle = (heading) =>
    [...heading.childNodes]
      .filter((node) => !(node.nodeType === Node.ELEMENT_NODE && node.classList.contains("anchor")))
      .map((node) => node.textContent)
      .join("")
      .trim();

  const headingExcerpt = (heading) => {
    const parts = [];
    let sibling = heading.nextElementSibling;

    while (sibling && !/^H[1-6]$/.test(sibling.tagName) && parts.join(" ").length < 180) {
      if (!sibling.matches("pre, .highlight")) {
        const text = sibling.textContent.replace(/\s+/g, " ").trim();
        if (text) parts.push(text);
      }
      sibling = sibling.nextElementSibling;
    }

    const excerpt = parts.join(" ");
    if (!excerpt) return "点击跳转到这一章节";
    return excerpt.length > 180 ? `${excerpt.slice(0, 180).trim()}…` : excerpt;
  };

  const positionPreview = (anchor) => {
    const rect = anchor.getBoundingClientRect();
    const label = anchor.querySelector(".article-rail-label");
    const maximumMarkRight = rect.left + 64;
    const labelHeight = label ? label.offsetHeight : 0;
    const top = rect.top + rect.height / 2 + labelHeight / 2 + 12;
    const availableHeight = window.innerHeight - top - 16;

    preview.style.top = `${top}px`;
    preview.style.left = `${maximumMarkRight + 20}px`;
    preview.style.maxHeight = `${Math.max(64, Math.min(280, availableHeight))}px`;
  };

  const showPreview = (anchor, heading) => {
    previewAnchor = anchor;
    previewTitle.textContent = headingTitle(heading);
    previewExcerpt.textContent = headingExcerpt(heading);
    preview.classList.add("is-visible");
    requestAnimationFrame(() => positionPreview(anchor));
  };

  const hidePreview = () => {
    previewAnchor = null;
    preview.classList.remove("is-visible");
  };

  const links = headings.map((heading) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const label = document.createElement("span");
    const level = Number(heading.tagName.slice(1));
    const title = headingTitle(heading);

    link.href = `#${encodeURIComponent(heading.id)}`;
    link.className = "article-rail-mark";
    link.dataset.headingDepth = String(level - minimumLevel);
    link.setAttribute("aria-label", title);
    label.className = "article-rail-label";
    label.textContent = title;
    link.appendChild(label);

    link.addEventListener("mouseenter", () => showPreview(link, heading));
    link.addEventListener("mouseleave", hidePreview);
    link.addEventListener("focus", () => showPreview(link, heading));
    link.addEventListener("blur", hidePreview);

    item.appendChild(link);
    list.appendChild(item);
    return link;
  });

  rail.appendChild(list);
  document.body.append(rail, preview);

  let activeIndex = -1;
  let ticking = false;
  let pointerFrame = 0;
  let pointerPosition = null;

  const idleWidth = (index) => {
    const sectionDistance = Math.abs(index - Math.max(0, activeIndex));
    const headingDepth = Number(links[index].dataset.headingDepth);
    return Math.max(8, 30 - sectionDistance * 5 - headingDepth * 2);
  };

  const resetPointerInfluence = () => {
    pointerPosition = null;
    links.forEach((link, index) => {
      link.classList.remove("is-nearest");
      link.style.setProperty("--rail-width", `${idleWidth(index)}px`);
    });
  };

  const updatePointerInfluence = () => {
    pointerFrame = 0;
    if (!pointerPosition) return;

    const railRect = rail.getBoundingClientRect();
    const horizontalDistance = Math.max(0, pointerPosition.x - railRect.right - 16);
    if (horizontalDistance > 240 || pointerPosition.x < railRect.left - 24) {
      resetPointerInfluence();
      return;
    }

    let nearestIndex = -1;
    let strongestInfluence = 0;

    links.forEach((link, index) => {
      const rect = link.getBoundingClientRect();
      const verticalDistance = Math.abs(pointerPosition.y - (rect.top + rect.height / 2));
      const distance = Math.hypot(horizontalDistance * 0.65, verticalDistance);
      const influence = Math.max(0, 1 - distance / 120);
      const baseWidth = idleWidth(index);
      const width = baseWidth + influence * (64 - baseWidth);

      link.classList.remove("is-nearest");
      link.style.setProperty("--rail-width", `${width.toFixed(1)}px`);

      if (influence > strongestInfluence) {
        strongestInfluence = influence;
        nearestIndex = index;
      }
    });

    if (nearestIndex >= 0 && strongestInfluence >= 0.2) {
      links[nearestIndex].classList.add("is-nearest");
    }
  };

  const requestPointerUpdate = (event) => {
    pointerPosition = { x: event.clientX, y: event.clientY };
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(updatePointerInfluence);
  };

  const updateActiveHeading = () => {
    const activationLine = Math.min(180, window.innerHeight * 0.28);
    let nextIndex = 0;

    headings.forEach((heading, index) => {
      if (heading.getBoundingClientRect().top <= activationLine) nextIndex = index;
    });

    if (nextIndex !== activeIndex) {
      if (links[activeIndex]) {
        links[activeIndex].classList.remove("is-active");
        links[activeIndex].removeAttribute("aria-current");
      }
      links[nextIndex].classList.add("is-active");
      links[nextIndex].setAttribute("aria-current", "location");
      activeIndex = nextIndex;

      if (pointerPosition) {
        updatePointerInfluence();
      } else {
        resetPointerInfluence();
      }
    }

    ticking = false;
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateActiveHeading);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  document.addEventListener("pointermove", requestPointerUpdate, { passive: true });
  document.documentElement.addEventListener("pointerleave", resetPointerInfluence);
  window.addEventListener("blur", resetPointerInfluence);
  window.addEventListener("resize", () => {
    requestUpdate();
    if (pointerPosition) updatePointerInfluence();
    if (previewAnchor) positionPreview(previewAnchor);
  });
  updateActiveHeading();
})();

/* Mobile floating table of contents: a corner button that opens a
   jump panel. CSS shows it only where the desktop rail is hidden. */
(() => {
  const content = document.querySelector(".post-content");
  const headings = content
    ? [...content.querySelectorAll("h2[id], h3[id], h4[id]")]
    : [];
  if (!content || headings.length < 2) return;

  const minimumLevel = Math.min(...headings.map((h) => Number(h.tagName.slice(1))));
  const titleOf = (heading) =>
    [...heading.childNodes]
      .filter((node) => !(node.nodeType === Node.ELEMENT_NODE && node.classList.contains("anchor")))
      .map((node) => node.textContent)
      .join("")
      .trim();

  const button = document.createElement("button");
  button.type = "button";
  button.className = "mobile-toc-button";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "mobile-toc-panel");
  button.setAttribute("aria-label", "打开文章目录");
  const articleTitle = document.querySelector(".post-title")?.textContent.trim() || "";
  const buttonTitle = document.createElement("span");
  buttonTitle.className = "mobile-toc-title";
  buttonTitle.textContent = articleTitle;
  button.innerHTML = '<span class="mobile-toc-icon" aria-hidden="true"></span>';
  const progress = document.createElement("span");
  progress.className = "mobile-toc-progress";
  progress.textContent = "0%";
  button.append(progress, buttonTitle);
  const chevron = document.createElement("span");
  chevron.className = "mobile-toc-chevron";
  chevron.setAttribute("aria-hidden", "true");
  button.appendChild(chevron);

  const panel = document.createElement("nav");
  panel.id = "mobile-toc-panel";
  panel.className = "mobile-toc-panel";
  panel.setAttribute("aria-label", "文章目录");
  panel.hidden = true;

  const list = document.createElement("ol");
  const links = headings.map((heading) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${encodeURIComponent(heading.id)}`;
    link.textContent = titleOf(heading);
    link.style.setProperty("--toc-depth", String(Number(heading.tagName.slice(1)) - minimumLevel));
    link.addEventListener("click", () => setOpen(false));
    item.appendChild(link);
    list.appendChild(item);
    return link;
  });
  panel.appendChild(list);

  const setOpen = (open) => {
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "关闭文章目录" : "打开文章目录");
    markActive();
  };
  button.addEventListener("click", () => setOpen(panel.hidden));
  document.addEventListener("click", (event) => {
    if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) {
      setOpen(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });

  const markActive = () => {
    const line = Math.min(180, window.innerHeight * 0.28);
    let active = -1;
    headings.forEach((heading, index) => {
      if (heading.getBoundingClientRect().top <= line) active = index;
    });
    buttonTitle.textContent = active >= 0 ? titleOf(headings[active]) : articleTitle;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progress.textContent = `${Math.round(ratio * 100)}%`;
    button.classList.toggle("is-visible", tocVisible || !panel.hidden);
    links.forEach((link, index) => {
      link.classList.toggle("is-active", index === active);
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  let ticking = false;
  let tocVisible = false;
  let lastScrollY = window.scrollY;
  window.addEventListener("scroll", () => {
    const delta = window.scrollY - lastScrollY;
    if (window.scrollY <= 240) tocVisible = false;
    else if (delta > 8) tocVisible = false;
    else if (delta < -8) tocVisible = true;
    if (Math.abs(delta) > 8) lastScrollY = window.scrollY;
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { markActive(); ticking = false; });
  }, { passive: true });

  document.body.append(button, panel);
  markActive();
})();
