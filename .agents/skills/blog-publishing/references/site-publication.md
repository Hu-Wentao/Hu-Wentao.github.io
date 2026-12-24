# Site Publication (Mode A details)

Read when drafting, revising, or formally publishing an article to wyatt.hu. Core gates stay in `../SKILL.md`.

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
