# LessWrong — Manual-Only Optional Channel

Read when the user asks to prepare or publish an article to LessWrong. Manual-only, same level as Hacker News; never enters the Mode B queue.

User decision 2026-12-24: articles may optionally also be published to
LessWrong (lesswrong.com, rationality / AI / decision-making community),
in addition to the blog. This is a manual channel at the same level as
Hacker News: preparation may be automated, publication never is. Each
article needs its own explicit user go-ahead ("发 LessWrong") after the
user has seen the adapted English title, abstract, tags, and disclosures.
A request to translate or prepare is not authorization to publish.

### Which articles fit

- Primary fit: `思考` (Thinking) articles on rationality, AI, decision
  making, incentives, economics of automation — e.g. the monopoly /
  AI-driven-development piece. The argument must generalize beyond the
  author's own products and say something the LessWrong corpus has not
  already covered; search LessWrong for the topic first and state what
  is new relative to existing discussion.
- Possible fit: `随笔` (Essays) with a genuine reasoning/decision core.
- Be very careful with `产品` (Products): product introductions,
  tutorials, skill announcements, and launch posts read as self-promotion
  and do not belong. A product article only qualifies if rewritten around
  a generalizable idea, with promotional material removed and the
  author's interest in the product disclosed in the post.
- Never post SEO bait, link-only posts pointing at wyatt.hu, or the same
  article repeatedly. One article, one LessWrong post.

### LLM-use policy — the hard constraint

LessWrong's LLM policy (revised 2026-03-14,
https://www.lesswrong.com/posts/nQWavk9mnwcv6ScMR/new-lesswr and
https://www.lesswrong.com/posts/KXujJjnmP85u8eM6B/policy-for-llm-writing-on-lesswrong)
is stricter than most platforms and gates this whole channel:

- First-time users: near-zero LLM policy. Do not submit AI-written or
  AI-translated prose as a first post; moderators review every first
  post/comment before it goes live and reject submissions that look
  AI-written.
- "LLM output" includes text written entirely by an LLM, human text
  substantially revised by an LLM, and LLM text edited by a human. It
  must sit inside labelled LLM content blocks naming the model. Human
  text lightly edited by an LLM, or containing facts/arguments researched
  with LLM help, is not LLM output.
- Consequence for this blog: a machine translation of a Chinese article
  is LLM output, not a loophole. The English version must be genuinely
  re-authored/rewritten by the user (agent may research, outline,
  critique, and lightly edit), or the LLM-produced parts must be placed
  in labelled LLM content blocks with disclosure. Never disguise
  AI translation as human writing, and never submit undisclosed
  AI-generated comments in the ensuing discussion.
- Before any submission, re-read the current policy; it changes.

### English adaptation, not literal translation

- Rewrite for the audience: state the main claim up front, explain
  rather than persuade, name cruxes and what would change the author's
  mind, steelman the strongest counterargument, add concrete predictions
  or numbers where the original has them.
- Explain China/enterprise context a LessWrong reader cannot be assumed
  to know; define or drop local jargon; keep citations to the original
  sources (Arrow, Autor, etc.) and add links.
- Title: a plain, accurate claim. No clickbait, no site name, no
  exclamation marks.
- Tags: 3–5 existing LessWrong concept tags only (e.g. AI, Economics,
  Rationality); do not invent tags for a first post.
- Crosspost disclosure in the first lines: originally published at
  wyatt.hu (link the canonical Chinese original, and the English blog
  version if one exists), plus any product/financial interest.
- Frontpage vs personal blogpost is the moderators' call; new posts
  start as personal blogposts and may be promoted. Do not demand or
  campaign for Frontpage status.

### New-account reality

- No LessWrong account is on record for the user as of 2026-12-24. The
  user registers it themselves; never register an account in their name.
  Suggest a username consistent with their other identities and a bio
  linking wyatt.hu.
- First post and first comment are moderator-reviewed before going
  live; standards for newcomers writing about AI are explicitly high.
  Consider commenting / joining a monthly Open Thread before a first
  long post, and keep the first post shorter than the flagship article.
- Rate limits (as of 2025-01): under 5 karma, at most 2 posts/week and
  3 comments/day; negative karma tightens this further. Karma is
  weighted by voter karma; 50+ karma unlocks moderating comments on
  one's own personal posts.
- Community etiquette: engage substantively with criticism, update on
  good counterarguments, do not solicit votes, do not cross-post the
  same text to EA Forum/Alignment Forum without checking their rules
  (Alignment Forum is vetted-members-only; LW↔EA Forum auto-crosspost
  needs 100+ karma on both).

### API and automation boundary

Verified 2026-12-24:

- LessWrong (ForumMagnum) exposes a GraphQL API at
  `POST https://www.lesswrong.com/graphql`. Public reads (posts, search,
  dedupe checks) need no auth — use it to check whether the article or
  topic is already posted before preparing anything.
- Write mutations (createPost/updatePost) require a logged-in session.
  There is no official third-party API key / OAuth flow for posting;
  community tooling reuses the browser `loginToken` cookie. Never
  extract, copy, store, or ask the user to paste that token/cookie.
- The 2026 editor supports agent collaboration on drafts: if the user
  shares a draft's edit link, an agent may read/edit that draft over
  HTTP, including adding LLM content blocks. That is the sanctioned
  automation path for draft preparation — the user creates/shares the
  draft, the agent edits, the user reviews.
- Otherwise prepare the adapted Markdown locally and enter it through
  ego-browser on the user's MBP (read the ego-browser skill first;
  never control the user's Chrome). Login, CAPTCHA, or 2FA stops the
  flow and hands off to the user; never bypass.
- Final Publish click: only after the per-article explicit user
  confirmation above, in the logged-in ego-browser session or by the
  user themselves. Then verify the public post URL shows the exact
  title and crosspost disclosure; a draft or editor page is not
  publication.

### Record the result

After verifying the public LessWrong post, record only metadata in the
English counterpart's front matter (same exception as Hacker News;
Mode B queue state is untouched):

```yaml
publish:
  autoSyndication: false
  lessWrong:
    title: "<submitted title>"
    url: "https://www.lesswrong.com/posts/<id>/<slug>"
    submittedAt: "<ISO-8601 timestamp>"
```

If no English counterpart exists, record the same block in the source
post instead. Preserve body, `date`, and `draft: false`. Commit only
that file (`chore: record LessWrong publication for <slug>`), push
`main`, and report the LessWrong URL. If the post is rejected in
moderator review, report the stated reason verbatim; do not resubmit a
reworded version without discussing it with the user first.
