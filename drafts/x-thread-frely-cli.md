# X thread: 用 frely-cli 把网页版 ChatGPT 变成"网页 Codex"

源素材：`content/posts/use-frley-mcp.md`（发布后 URL：https://wyattcoder.top/posts/use-frley-mcp/）
语言：英文（X 开发者受众为主）；发布前逐条核对 280 字符上限。
图片映射来自博客仓库 `content/posts/use-frely-mcp/` 目录（发布前需补传到 X 可访问的图床或直接上传原图）。

---

**1/**
ChatGPT in your browser now runs full GPT-6-Astra.

But it still can't touch your files or run your code.

I fixed that with an open-source MCP tool — web ChatGPT became "web Codex" for me. 🧵

**2/**
Meet frely-cli (FrelyMCP):

An open-source CLI that turns the computer you choose into a remote MCP server.

Browser agents (ChatGPT, Codex) connect over OAuth and work inside the workspace you approve — files, shell, background processes.

**3/**
Why:

- Everyday tasks don't burn paid quota
- Heavy coding goes through GPT Work — no rate limits
- Your code and files never leave your machine

**4/**
Step 1 — install & get your MCP URL:

```
npm install --global --ignore-scripts frely-cli@latest
frely login
```

Browser opens → sign in → Approve. Then:

```
frely mcp url
```

Copy the URL.

📎 图：install-and-login.png, approve.png, get-frely-mcp-url.png

**5/**
Step 2 — enable Developer Mode in ChatGPT:

Avatar → Settings → Security and login → Developer Mode.

(Exact placement may shift between releases.)

📎 图：go-chatgpt-settings.png, enable-developer-mode.png

**6/**
Step 3 — add the custom plugin:

Plugins → "+" (visible with Developer Mode on)

Paste the `frely mcp url`, choose OAuth → Create → "Sign in with..." → back.

Pick FrelyMCP in a new conversation.

📎 图：add-custom-plugin.png, create-custom-plugin.png, sign-in-with-plugin.png, connection-ready.png

**7/**
Now ask: "list the top-level folders of my project"

Web ChatGPT answers from your real disk — and can edit files or run commands inside the workspace you approved.

📎 图：preview.png

**8/**
The safety boundaries:

- File tools are locked to the approved workspace (symlink escapes rejected, 1 MiB file cap)
- Approval lasts 90 days (up to 180), revocable anytime
- The MCP URL carries no secret; the OAuth token binds to that exact URL

**9/**
Troubleshooting:

```
frely doctor --mcp
```

Authorization expired?

```
frely mcp renew
```

New approval in the browser, done.

**10/**
frely-cli is Apache-2.0: device MCP, hosted Agent invocation, and local model sharing (point it at Ollama).

Full walkthrough (中文):
https://wyattcoder.top/posts/use-frley-mcp/

Repo: https://github.com/FrelyHQ/frely-cli

---

## 发布清单

- [ ] 逐条字符数 ≤280（X 计数规则：URL 计 23，CJK 双字符计 1）
- [ ] 图床处理：9 张 PixPin 截图需公开可访问（或发布时手动上传到对应条）
- [ ] 发布时机：按决策等支付上线后
- [ ] 发布后回链：可在博客文末加一条 X 链接（可选）
