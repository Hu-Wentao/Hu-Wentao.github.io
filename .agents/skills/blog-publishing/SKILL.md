---
name: blog-publishing
description: Draft, publish, and syndicate Hugo articles in this blog repository (wyatt.hu). Two modes with hard boundaries — Mode A (site): draft/revise/publish an article under content/posts/, verify GitHub Pages deployment and live URL. Mode B (syndication): discover newly published articles, enroll them in the external-platform queue (publishing/schedule.json), execute due Wechatsync distribution; Mode B never publishes to the site and never changes front matter. Use for 博客写稿/发布/上线, product-introduction articles, 分发队列/同步到外部平台. Hacker News and LessWrong stay manual-only (HN via ../publish-hacker-news/SKILL.md, LessWrong via references/lesswrong.md), each only after explicit per-article user authorization; neither ever enters the automated queue.
---

# Blog Publishing

Merged 2026-12-24 from `publish-blog-article` + `manage-blog-publishing`
(user decision). Pick the mode first; the boundaries differ and must not
blur:

- **Mode A — Site publication**: drafting, revising, formally publishing
  to wyatt.hu.
- **Mode B — External syndication queue**: discovering already-published
  articles and distributing to external platforms. Mode B NEVER
  publishes to the site, never runs `pnpm publish:article`, and never
  changes article front matter. Hacker News and LessWrong are optional
  manual-only channels alongside Mode B (user decision 2026-12-24 for
  LessWrong): never queued, never scheduled, each article needs its own
  explicit user go-ahead.

Taxonomy/frontmatter conventions apply to both modes.

## Hard gates (both modes)

- An unqualified “正式发布文章” means website publication only. Do not
  post to Juejin, X, or any external platform without explicit
  authorization naming that platform. Hacker News and LessWrong are
  manual-only (HN via `../publish-hacker-news/SKILL.md`, LessWrong via
  `references/lesswrong.md`) after explicit per-article user
  authorization; never route either through Wechatsync or the queue.
  LessWrong additionally has a strict LLM-use policy — read
  `references/lesswrong.md` before preparing anything for it.
- Never launch Playwright, Chromium, the in-app browser, or a separate
  browser profile for syndication. External syndication runs through
  Wechatsync MCP and the user's main Chrome only; if main-Chrome
  control is unavailable, stop and ask the user to reconnect it — do
  not fall back to an isolated browser. Never copy cookies or point
  automation at the Chrome profile directory. Login/CAPTCHA/account
  confirmation: leave the main-Chrome tab open and hand off to the user.
- A Wechatsync draft, editor page, generic HTTP success, local
  `draft: false`, build, or commit is never “published”. Report a
  platform/site as published only after its final public URL serves
  the article (exact title on the canonical URL for the site).
- Node via `.nvmrc`, pnpm only — never npm or yarn.
- Taxonomy: no `categories` field. Exactly one nature tag per post
  (`思考`/`产品`/`随笔`; English `Thinking`/`Products`/`Essays`), other
  tags mark topic, published posts must have tags, and a product
  article must be listed under that product's `articles` in
  `data/featured_projects.yaml`. Gate before publishing (must pass):

  ```bash
  python3 .agents/skills/blog-publishing/scripts/check_taxonomy.py .
  ```

## Mode A — Site Publication

Treat publication as complete only after the article is pushed, the matching
GitHub Pages deployment succeeds, and the canonical URL serves the article.
A local `draft: false`, build, or commit alone is not a completed publication.

1. Resolve the post under `content/posts/`, read frontmatter. Product
   introductions: first level-two section exactly `## 快速开始`, with
   copy-paste-working commands (detail in references).
2. Preflight: `git status --short` on `main`, fetch `origin/main`,
   inspect ahead commits (pushing current `main` history is authorized
   as part of formal publication; report pre-existing ahead SHAs).
   Never include unrelated paths; follow the repo `-c`/`-i` rule.
3. Clean worktree: `pnpm publish:article <post-path>` (dry-run first
   when clean). Never pass external targets to the publisher CLI.
   With unrelated changes under `-i`, reproduce only the site portion
   manually (detail in references); never stash/discard/commit the
   user's unrelated changes to satisfy the CLI.
4. Verify deployment: GitHub Actions run for the exact HEAD SHA,
   build+deploy success, canonical URL contains the article title,
   `main` no longer ahead. Report commit SHA, pushed ahead SHAs,
   workflow URL, canonical URL, aliases, leftover changes. Any stage
   failing = report failed/incomplete with the exact stage reached.
5. Only then, for platforms the user explicitly named, syndicate via
   main Chrome (references/main-chrome-syndication.md).

## Mode B — External Syndication Queue

Use `publishing/schedule.json` as the durable external-syndication plan and state record. Keep self-hosted blog publication entirely outside this automation.

1. Enroll only `draft: false` articles, tracked and unchanged in Git,
   canonical URL public with the exact title, `date` strictly later
   than `discovery.enabledAfter`, and not
   `publish.autoSyndication: false`. Never move the cutoff backward.
2. Resolve current Wechatsync targets fresh every run
   (`list_platforms` with `forceRefresh: true`; authenticated +
   `article`/`draft` capabilities, `x` special-cased, exclude
   `zip-download`/`hacker-news`/`lesswrong`). If the list cannot be obtained,
   stop without changing queue state.
3. `pnpm publish:queue validate` → `discover` once → verify → `enqueue`
   → validate, commit only `publishing/schedule.json`, push — before
   inspecting due work. Then `due` exactly once with the refreshed
   platform IDs; report every `attention` item.
4. Per due action: `start` (+commit schedule), publish via Wechatsync
   + main Chrome, verify exact public URL, `complete` (+commit, push).
   On failure check for an existing public post first, else `block`
   (+commit, push) and stop later actions for that article. X is
   summary-link only — never the full body, never `sync_article`.
5. Never edit external release states manually in normal operation;
   the queue CLI rejects `site`.

## References

- `references/site-publication.md` — read when drafting/revising/
  publishing to wyatt.hu: scope resolution, product-introduction
  structure, taxonomy detail, preflight, clean-worktree publish,
  `-i` fallback, deployment verification.
- `references/main-chrome-syndication.md` — read when the user named
  an external platform (Mode A syndication), or the queue publishes
  an external target / X summary link.
- `references/syndication-queue.md` — read for Mode B: hard
  boundaries, target resolution, discover/enroll, due inspection,
  scheduled workflow, external publish, blocked recovery, state
  commands.
- `references/lesswrong.md` — read when the user asks to prepare or
  publish to LessWrong: fit criteria, LLM-use policy, English
  adaptation, new-account limits, GraphQL/draft-edit automation
  boundary, ego-browser flow, result recording.
