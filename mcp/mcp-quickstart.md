> 🌐 **Language:** [🇻🇳 Tiếng Việt](./mcp-quickstart_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./mcp-quickstart_ja.md)

# Let an AI agent work with your shop (MCP)

## Introduction
This page shows how to connect an AI agent (Claude, Cursor, VS Code…) to S-Cart Rust and ask in plain words: "how many new orders came in today?", "which products are running low?". It is for shop owners and administrators; no programming is needed. The connection uses **MCP**, a common standard by which AI agents use the tools of other software.

## At a glance

```mermaid
flowchart LR
    A["1. Turn MCP on<br/>(site owner)"] --> B["2. Create a token"]
    B --> C["3. Connect the agent"]
    C --> D["4. Ask something"]
```

- **MCP is off from the start.** Until it is turned on, nobody can connect.
- **An agent may do exactly what the person who created its token may do**, and no more. If a member of staff cannot see customers, neither can their agent.
- **At first an agent can only look.** The tools that change data are off; the site owner turns on the ones they want.
- **Customers' e-mail addresses, phone numbers and addresses are masked** before they go to the agent.

## Stage 1: Turn MCP on (site owner, once)
1. In the admin area, open **MCP Server** and choose **MCP settings**.
2. Switch on **Turn on the MCP endpoint** and save.
3. For members of staff to use it, their role needs the permission **MCP server — use (own tokens)**.

> ⚠️ **Warning:** the site must run on `https`. Without it the token travels unencrypted, and others can read it.

## Stage 2: Create a token
A token is a key for one agent, in place of your password.

1. Open **MCP Server**. In **Create a token**, enter a name you will recognize, for example `Laptop – Claude Code`.
2. Choose **Read only**.
3. Leave the number of days as it is, or make it shorter. Choose **Create token**.
4. **Copy the token at once**: it is shown only once. Keep it in a password manager.

![The Create a token form with the name, the access level, the days it is valid and the list of tools](./images/mcp-quickstart-token_en.png)

Use one token for each computer and each agent. If you lose a computer, revoke just that token.

## Stage 3: Connect the agent
The **MCP Server** screen has a section **Connect your agent** with the address of your site and the configuration for each agent; just choose **Copy**. The address looks like `https://<domain>/api/core/mcp`.

![The Connect your agent section: the endpoint URL, tabs for Claude Code, Cursor and VS Code, and the Check connection button](./images/mcp-quickstart-connect_en.png)

### Claude Code
1. Open a terminal and put the token in an environment variable:

   ```bash
   export GP247_MCP_TOKEN="<token>"
   ```

   In Windows PowerShell:

   ```powershell
   $env:GP247_MCP_TOKEN = "<token>"
   ```

2. In the same window, run this (in PowerShell, write `$env:GP247_MCP_TOKEN` instead of `$GP247_MCP_TOKEN`):

   ```bash
   claude mcp add --transport http gp247 https://<domain>/api/core/mcp --header "Authorization: Bearer $GP247_MCP_TOKEN"
   ```

3. Run `claude mcp list`. A line `gp247` marked as connected means it works.

### Cursor
Put the token in the environment variable as above, open Cursor from that window, then add this to the file `mcp.json`:

```json
{
  "mcpServers": {
    "gp247": {
      "url": "https://<domain>/api/core/mcp",
      "headers": { "Authorization": "Bearer ${env:GP247_MCP_TOKEN}" }
    }
  }
}
```

### VS Code
Copy the configuration for VS Code from the **MCP Server** screen into the file `.vscode/mcp.json`. VS Code asks for the token the first time it connects and keeps it for you.

### Claude Desktop, claude.ai
Add a custom connector with the address of your site. If your account has **Request headers**, add the header `Authorization` with the value `Bearer <token>`.

## Stage 4: Check and ask something
1. On the **MCP Server** screen, choose **Check connection**. Your browser calls the address the way an agent does and tells you whether the token gets there.
2. Ask the agent: *"Use gp247 and tell me the 5 newest orders and their status."*

See what an agent can do in [MCP tools](./mcp-tools.md).

## Conditions & Rules
- **Tokens expire**, after 30 days by default, so a forgotten token does not keep a door open forever.
- **Changing your password ends all your MCP tokens.** Create a new one and paste it into the agent.
- **Changed permissions count at once** for agents already connected.
- **Each token may call up to 60 times a minute**; you can change this in the settings.
- **Every use of a tool by an agent is recorded** on the **Log access** screen: who, which token, what was asked and how it ended.

## Q&A
**Q1: Is my shop's data sent to the AI company?**

→ Yes, whatever the agent asks for. The answers of S-Cart go to the agent, and from there to its AI provider. That is why customers' contact details are masked; turn on **Send customer contact details to agents** only when you are sure you may.

**Q2: The agent reports `401`.**

→ The token is wrong, expired or revoked, or you have just changed your password. If the token is right, choose **Check connection**: a server in front of the site may be dropping the `Authorization` header.

**Q3: The agent reports `404`.**

→ MCP is off, or the switch **REST API (all groups)** on the **API manager** screen is off.

**Q4: The agent does not see the tool I need.**

→ The tool is off on this site, the token is limited to other tools, or the account cannot open the matching admin screen.

**Q5: How do I cut an agent off right now?**

→ In the list of tokens, choose **Revoke**. It takes effect at once.

**Q6: How do I remove MCP from the server altogether?**

→ Whoever runs the server sets the environment variable `GP247_MCP_ROUTES=false` and restarts.

---

<sub>📅 **Last updated:** 2027-01-01 · ✍️ **Author:** GP247</sub>
