(() => {
  const content = document.querySelector(".post-single > .post-content");
  if (!content) return;

  const progress = document.createElement("span");
  progress.className = "reading-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.append(progress);

  let pending = 0;
  const schedule = () => {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      const rect = content.getBoundingClientRect();
      const covered = Math.max(0, Math.min(rect.height, window.innerHeight - rect.top));
      progress.style.setProperty("--reading-progress", String(rect.height ? covered / rect.height : 0));
    });
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(content);
  schedule();

  const meta = document.querySelector(".post-header .post-meta");
  if (!meta || typeof navigator.clipboard?.writeText !== "function") return;
  const en = document.documentElement.lang.toLowerCase().startsWith("en");
  const labels = en
    ? { copy: "Copy article link", done: "Link copied", failed: "Couldn't copy" }
    : { copy: "复制文章链接", done: "已复制", failed: "复制失败" };
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "reading-copy";
  copy.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m10 13 4-4m-6 7-2 2a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m6-2 2-2a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0"/></svg>';
  const feedback = document.createElement("span");
  feedback.setAttribute("aria-live", "polite");
  feedback.textContent = labels.copy;
  copy.append(feedback);
  meta.append(copy);
  let reset;
  copy.addEventListener("click", async () => {
    clearTimeout(reset);
    try {
      const url = new URL(document.querySelector('link[rel="canonical"]')?.href || location.href);
      url.hash = "";
      await navigator.clipboard.writeText(url.href);
      feedback.textContent = labels.done;
      copy.dataset.copied = "true";
    } catch {
      feedback.textContent = labels.failed;
      delete copy.dataset.copied;
    }
    reset = setTimeout(() => {
      feedback.textContent = labels.copy;
      delete copy.dataset.copied;
    }, 1800);
  });
})();
