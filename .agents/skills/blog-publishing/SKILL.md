---
name: blog-publishing
description: Draft, publish, and syndicate Hugo articles in this blog repository (wyatt.hu). Two modes with hard boundaries — Mode A (site): draft/revise/publish an article under content/posts/, verify GitHub Pages deployment and live URL. Mode B (syndication): discover newly published articles, enroll them in the external-platform queue (publishing/schedule.json), execute due Wechatsync distribution; Mode B never publishes to the site and never changes front matter. Use for 博客写稿/发布/上线, product-introduction articles, 分发队列/同步到外部平台. Hacker News stays manual-only via ../publish-hacker-news/SKILL.md after explicit user authorization.
---

# Blog Publishing

Merged 2026-12-24 from `publish-blog-article` + `manage-blog-publishing`
(user decision). Pick the mode first; the boundaries differ and must not
blur:

- **Mode A — Site publication**: drafting, revising, formally publishing
  to wyatt.hu. Sections: Resolve Scope through the end of Mode A.
- **Mode B — External syndication queue**: discovering already-published
  articles and distributing to external platforms. Mode B NEVER
  publishes to the site, never runs `pnpm publish:article`, and never
  changes article front matter.

Taxonomy/frontmatter conventions below apply to both modes.


## Mode A — Site Publication

Treat publication as complete only after the article is pushed, the matching
GitHub Pages deployment succeeds, and the canonical URL serves the article.
A local `draft: false`, build, or commit alone is not a completed publication.

## Resolve Scope

1. Resolve the requested file under `content/posts/` and read its frontmatter.
2. Treat an unqualified request such as “正式发布文章” as website publication
   only. Do not post to Juejin or X without explicit authorization.
   For translation and Hacker News submission, use
   `../publish-hacker-news/SKILL.md`; never route Hacker News through
   Wechatsync or the scheduled queue.
3. Use `scripts/publisher/` only for website publication. Orchestrate explicitly
   authorized external syndication with Wechatsync MCP and the user's main
   Chrome browser.
4. Use Node through the version in `.nvmrc` and use pnpm, never npm or yarn.
5. Never launch Playwright, Chromium, the in-app browser, or a separate browser
   profile for syndication. If main-Chrome control is unavailable, stop and ask
   the user to reconnect it; do not fall back to an isolated browser.

## Draft Product Introduction Articles

Apply this structure while creating the initial outline and body of an article
that introduces a product. Do not defer it to publication preflight or treat it
as a cleanup step.

1. Make the first level-two section exactly `## 快速开始`. Introductory
   paragraphs may appear before it, but no other section may precede it.
2. Draft this section before the remaining sections as the concise shortest
   path to using the product.
3. Prefer one fenced `bash` or `sh` block with only the comments needed to
   explain a prerequisite or effect.
4. Include only commands that work when copied and pasted as written. Do not
   use pseudocode, ellipses, unresolved placeholders, or fragments that the
   reader must assemble. Put required setup in the block or in one adjacent
   sentence, and verify the commands before adding them to the draft.
5. If the product has no command-line interface, provide the shortest equally
   immediate usable interaction under the same heading.

## Taxonomy: Nature Tag, Topic Tags, Product Links

User decision 2026-12-24 (revised same day): no categories. Nature is a
tag, enforced by gate script instead of a separate taxonomy.

- **Exactly one nature tag per post**: `思考` (personal thinking),
  `产品` (product/skill introduction), `随笔` (essays). English posts
  use `Thinking` / `Products` / `Essays`. Never add a `categories`
  field; never invent a new nature tag — ask the user instead.
- **Other tags mark topic** (AI, MCP, 分配, 按量付费...). Published
  posts must have tags.
- **Product link**: a product article must also be listed under that
  product's `articles` in `data/featured_projects.yaml` (one product,
  many articles; the template resolves titles via `site.GetPage`).
- Old `/categories/*` URLs redirect to the matching `/tags/*` page via
  aliases in `content/tags/<term>/_index.md`; keep them.

Gate before publishing (must pass, fix frontmatter until it does):

```bash
python3 .agents/skills/blog-publishing/scripts/check_taxonomy.py .
```

## Run Preflight

Before changing or publishing anything:

1. Run `git status --short` and confirm the current branch is `main`.
2. Fetch `origin/main`, then inspect `git log --oneline origin/main..HEAD`.
   This project authorizes pushing the current `main` history as part of a
   formal publication. Do not pause to ask about pre-existing ahead commits;
   include them in the push and report their SHAs in the handoff.
3. If unrelated working-tree changes exist, follow the repository's `-c` / `-i`
   rule. Never include unrelated paths in the publication commit.
4. Confirm the post has a title, YAML frontmatter, and a stable canonical URL.
5. Run a site-only dry run when the worktree is clean:

```bash
pnpm publish:article <post-path> --dry-run
```

The publisher requires a clean worktree. If `-i` leaves unrelated changes in
place, skip this command and use the scoped fallback below; do not stash,
discard, or commit the user's unrelated changes merely to satisfy the CLI.

## Publish with a Clean Worktree

For website-only publication, run:

```bash
pnpm publish:article <post-path>
```

This command is the authoritative happy path. It validates content, sets
`draft: false` and the current timestamp, runs the Hugo production build,
commits the article, pushes `main`, and waits for the canonical URL.

Never pass external targets to the publisher CLI. Complete website publication
and live verification first, then follow **Syndicate with Main Chrome** for
each platform the user explicitly authorized.

## Publish with `-i`

When unrelated working-tree changes remain and the user selected `-i`, reproduce
only the site portion of the publisher transaction:

1. Change only the target post's `date` to the current local timestamp and
   `draft` to `false` while preserving all other frontmatter and body bytes.
2. Run `hugo --gc --minify`.
3. Confirm the post appears in `hugo list published` with `draft=false` and the
   expected permalink.
4. Stage only the target post and inspect `git diff --cached --check` plus
   `git diff --cached --name-status`.
5. Commit only that post with `chore: publish <slug>`.
6. Push `main` to `origin`. Do not call the operation complete before this
   succeeds.

After the site is live, external syndication may proceed independently of
unrelated working-tree changes because it does not use the publisher CLI or
modify repository files.

## Syndicate with Main Chrome

Run this section only for platforms the user explicitly named.

1. Read the post frontmatter and body. Use `publish.juejin.category`,
   `publish.juejin.tags`, `publish.cover`, and `publish.x.text` when present;
   otherwise use the article tags and summary as fallbacks. Before calling
   `sync_article`, upload local images with Wechatsync MCP `upload_image_file`
   and replace their references with the returned URLs.
2. Use Wechatsync MCP `list_platforms` or `check_auth` to verify that the target
   platform is authenticated in the user's main Chrome extension. Do not infer
   readiness from a separate browser.
3. For Juejin, call Wechatsync MCP `sync_article` to create the draft. Then use
   the Chrome control skill against the user's main Chrome to locate that exact
   draft by title, set its category, tags, and optional cover, and publish it.
   Verify the resulting article URL.
4. For X, build a post from `publish.x.text` when present; otherwise use the
   article title and summary, then append the exact canonical blog URL, staying
   within the limit shown by X's composer. Publish one standard X post, not an
   X Article. Never send the full article body to X and never call Wechatsync
   `sync_article` for X. Use the Chrome control skill against the user's main
   Chrome to submit the post and verify its resulting URL.
5. Treat a Wechatsync draft as incomplete. Report a platform as published only
   after the platform exposes the final public URL.

If a platform requires login, CAPTCHA, or account confirmation, leave the main
Chrome tab open for handoff and ask the user to complete that step. Never copy
cookies or point automation at the Chrome profile directory.

## Verify Deployment

After either path:

1. Record `HEAD` and locate the GitHub Actions run for that exact SHA and the
   Hugo Pages workflow.
2. Wait until both build and deploy jobs complete successfully. Prefer
   `gh run watch <run-id> --exit-status` when GitHub CLI is available.
3. Fetch the canonical URL and confirm it contains the article title. A generic
   HTTP success or an older deployment is insufficient.
4. Confirm `main` is no longer ahead of `origin/main`.
5. Report the publication commit SHA, every pre-existing ahead SHA that was
   pushed, workflow URL, canonical article URL, breaking changes, compatibility
   aliases, and any unrelated working-tree changes left intact.

If push, deployment, or live verification fails, report publication as failed or
incomplete with the exact completed stage. Never describe a local commit as
“正式发布”.

## Mode B — External Syndication Queue

Use `publishing/schedule.json` as the durable external-syndication plan and state record. Keep self-hosted blog publication entirely outside this automation.

## Enforce Hard Boundaries

- Enroll only an article whose front matter explicitly has `draft: false`.
- Never publish to `site`, run `pnpm publish:article`, or change article front matter from this workflow.
- Auto-enroll only an article whose front matter `date` is strictly later than `discovery.enabledAfter`.
- Never discover or enqueue an article whose front matter sets `publish.autoSyndication: false`.
- Treat `hacker-news` as manual-only. Never include it in `platformGroups`, `pipeline`, `--platforms`, or queue release records; use `../publish-hacker-news/SKILL.md` only after explicit user authorization.
- Require the article to be tracked and unchanged in Git, then require its canonical URL to be public and contain the exact article title before enrollment.
- Treat a queued platform as authorization for that article and external platform only.

The queue validator enforces draft state, canonical URL equality, a verified manual site record, and the absence of `site` from the automated pipeline.

## Resolve Current Wechatsync Targets

Before inspecting due work or starting a release:

1. Call Wechatsync `list_platforms` with `forceRefresh: true`.
2. For platforms other than `x`, keep only entries where `isAuthenticated` is `true` and `capabilities` contains both `article` and `draft`.
3. Keep `x` when its refreshed entry is authenticated. X uses the summary-link workflow below, not Wechatsync full-article draft synchronization.
4. Exclude local/non-publishing targets such as `zip-download` and manual-only targets such as `hacker-news`, even if they report authenticated.
5. Use the returned platform IDs exactly as reported. Never infer targets from Wechatsync documentation, an old run, `platformGroups`, or a handwritten supported-platform list.
6. If refresh succeeds but no target is eligible, pass an explicit empty set as `--platforms=`; report attention and leave queued work for a later run.
7. If the extension is disconnected or the refreshed list cannot be obtained, stop without changing queue state.

The eligible target set may change on every run. `platformGroups` is only an optional policy map for article-level class exclusions; it is not evidence that a platform is connected.

## Discover and Enroll New Articles

1. Run `pnpm publish:queue validate`, then run `pnpm publish:queue discover` exactly once.
2. Treat only the returned candidates as this run's discovery set. Never scan drafts manually or change `discovery.enabledAfter` during a scheduled run.
3. For each candidate, require `git ls-files --error-unmatch <path>` to succeed and `git status --short -- <path>` to be empty.
4. Fetch the exact canonical URL and verify that the public page contains the exact article title. A generic HTTP success is insufficient. If verification fails, leave it unqueued so a later run can retry.
5. Run `pnpm publish:queue enqueue --article <path> --title <exact-title> --url <exact-canonical-url>` for each verified candidate, in the order returned by `discover`.
6. The command appends positions in increments of 100 and records the front matter `date` as the manual site publication time:

```json
{
  "status": "published",
  "attempts": 1,
  "publicationMethod": "manual",
  "publishedAt": "<actual-manual-publication-time>",
  "verifiedAt": "<verification-time>",
  "url": "<canonical-url>"
}
```

7. If any article was enrolled, validate again, commit only `publishing/schedule.json` with `chore: enqueue newly published blog posts`, and push `main` before inspecting due work.
8. Use `exclude.groups` for a configured policy group and `exclude.platforms` for an individual Wechatsync platform ID. Preserve release records when reordering or changing exclusions.

Never enqueue an article dated at or before the activation cutoff. Do not move the cutoff backward to import historical posts.
An English Hacker News translation with `publish.autoSyndication: false` is intentionally absent from discovery and must stay outside this schedule.

## Inspect Due Work

Run:

```bash
pnpm publish:queue validate
pnpm publish:queue due --platforms <refreshed-platform-ids>
```

`due` is read-only. Report every `attention` item. Treat returned actions as one run's immutable work list and process those actions only. The queue starts external distribution for at most one previously unstarted article per run while also advancing due stages for articles already in progress.

## Run the Scheduled Workflow

1. Require the local `main` checkout; external publication needs the user's main Chrome login state.
2. Require `publishing/schedule.json` to be unchanged. Allow unrelated working-tree changes under the repository's `-i` rule, but never stage them.
3. Discover, verify, enqueue, commit, and push newly published articles using the workflow above.
4. Resolve the current Wechatsync targets using the required refresh procedure above.
5. Run `pnpm publish:queue due --platforms <comma-separated-refreshed-ids>` exactly once after enrollment. This allows a newly enrolled article whose interval has elapsed to publish in the same run.
6. Report `attention` items. If no actions are due, stop.
7. For each returned external action, run `start --platforms <same-refreshed-platform-ids>`, stage only `publishing/schedule.json`, and commit `chore: start <platform> publication for <slug>`.
8. Publish through Wechatsync and the user's main Chrome as described below.
9. After verifying the exact public URL, run `complete`, commit only the schedule with `chore: record <platform> publication for <slug>`, then push `main`.
10. On failure, first check whether a public post already exists. If it does not, run `block`, commit only the schedule with `chore: block <platform> publication for <slug>`, push `main`, and stop later actions for that article.

Never mark a draft, editor page, generic HTTP success, or unverified post as published.

## Publish an External Target

1. Read the main-Chrome syndication constraints in `../publish-blog-article/SKILL.md`.
2. If the target is `x`, follow **Publish X Summary Link** below and do not run the full-article draft workflow.
3. For every other target, use Wechatsync with the main Chrome extension to create the full-article draft. Upload local images first when required.
4. Use the user's main Chrome session to complete metadata and final publication. Never use a separate browser profile or isolated browser.
5. Verify the exact final public URL before calling `complete`.
6. If authentication, CAPTCHA, account confirmation, or an undefined platform workflow blocks final publication, record `blocked`. A Wechatsync draft is not completion.

## Publish X Summary Link

1. Never send the full article body to X and never call Wechatsync `sync_article` for X.
2. Build one standard X post, not an X Article. Use front matter `publish.x.text` when present; otherwise compose a concise summary from the article title and summary.
3. Append the exact `releases.site.url` canonical blog URL. Preserve the URL verbatim and keep the complete post within the limit shown by X's composer.
4. Publish through the user's main Chrome X composer and verify the resulting public post URL before calling `complete`.

## Recover a Blocked Release

1. Inspect `lastError` and the external platform before retrying.
2. If the public post already exists, verify it, run `start`, then `complete`; do not republish.
3. Otherwise resolve the blocker, run `start` to increment `attempts`, and follow the normal external workflow.

## State Commands

Use these commands only for external platforms; the CLI rejects `site`:

```bash
pnpm publish:queue discover
pnpm publish:queue enqueue --article <path> --title <exact-title> --url <canonical-url>
pnpm publish:queue start --article <path> --platform <external-platform> --platforms <refreshed-platform-ids>
pnpm publish:queue complete --article <path> --platform <external-platform> --url <public-url>
pnpm publish:queue block --article <path> --platform <external-platform> --error <message>
```

Do not edit external release states manually during normal operation.
