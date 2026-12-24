# Main-Chrome Syndication

Read when the user explicitly named an external platform for one-off syndication (Mode A step), or when the Mode B queue publishes an external target / X summary link.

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

## Publish X Summary Link

1. Never send the full article body to X and never call Wechatsync `sync_article` for X.
2. Build one standard X post, not an X Article. Use front matter `publish.x.text` when present; otherwise compose a concise summary from the article title and summary.
3. Append the exact `releases.site.url` canonical blog URL. Preserve the URL verbatim and keep the complete post within the limit shown by X's composer.
4. Publish through the user's main Chrome X composer and verify the resulting public post URL before calling `complete`.
