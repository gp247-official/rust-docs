> 🌐 **Language:** [🇻🇳 Tiếng Việt](./mcp-tools_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./mcp-tools_ja.md)

# MCP tools: what an agent can do

## Introduction
This page lists what an AI agent can do in an S-Cart Rust shop, the permission each task needs, and how to stay safe when you let an agent **change** data. It is for shop owners who have connected an agent as in [Let an AI agent work with your shop](./mcp-quickstart.md).

## At a glance

```mermaid
flowchart LR
    A["You ask"] --> B["The agent previews<br/>nothing has changed"]
    B --> C{"Do you agree?"}
    C -- "yes" --> D["The agent sends the code<br/>the shop changes"]
    C -- "no" --> E["Nothing changes"]
```

- **18 tools**: 13 that look, on from the start; 5 that change, off from the start.
- **Important changes take two steps**: the agent has to show you a preview before it is allowed to act.
- **No tool deletes, changes prices, refunds** or overwrites the stock.

## Tools that look

| Tool | What the agent can answer | Screen you must be able to open |
| --- | --- | --- |
| `store_info` | Shop name, currency, list of statuses | None |
| `search_products`, `get_product` | Price, stock and description of products | Products |
| `list_categories` | The tree of categories | Categories |
| `low_stock_products` | Products that are running low | Products |
| `search_orders`, `get_order` | Orders, their history, the money received | Order |
| `search_customers`, `get_customer` | Customers and how many orders they placed | Customers |
| `sales_summary` | Sales by day, best sellers | Report product |
| `recent_changes` | What has just changed | One with events (Order, Products or Customers) |
| `seo_audit`, `get_seo` | Which pages have a problem with search engines | SEO check |

`recent_changes` needs **Event log for sync (ERP)** to be on in **API manager**.

## Tools that change
The site owner turns on each tool in **MCP Server → MCP settings → Write tools**.

![The Write tools section of the MCP Server settings: five tools, each with a switch of its own](./images/mcp-tools-settings_en.png)

| Tool | What it does | Permission needed | Preview? |
| --- | --- | --- | --- |
| `update_order_status` | Changes the status of an order. Canceling puts the goods back into stock, as on the screen | Change orders | Yes |
| `update_shipping_status` | Changes the delivery status | Change orders | Yes |
| `add_order_note` | Adds an internal note to an order | Change orders | No, it only adds text |
| `adjust_stock` | Receives or issues stock | Change products | Yes |
| `update_seo` | Edits the SEO title and description; hides a page from search engines | Change something on the SEO check screen and on the screen of that content | Yes, when it changes whether the page shows in search engines |

The token must also be **Read + write**. A **Read only** token does not see these tools.

## Preview first, then agree
1. You say: *"Cancel order 1234."*
2. The agent calls the tool for the first time. The shop **changes nothing** and only answers with the old status, the new status, the note that will be saved, whether goods go back into stock, and a code.
3. The agent shows you this and asks. If you agree, it calls again with the code, and only then does the shop change.

The shop issues the code. It works **once**, for **5 minutes**, for that one change and that one token. If somebody else changes the order in the meantime, the code is void and the agent has to preview again.

> ⚠️ **Warning:** the shop makes the agent go through the preview, but **whether it asks you is up to the agent**. Keep your AI application set to ask before it runs a tool, and turn on only the write tools you really use.

## Staying safe
- **One administrator account per person, one token per agent**, so you know who did what and can cut off the right one.
- **Give a token as little as possible**: choose **Read only**, or limit the token to a few tools.
- **Text written by customers can hold commands meant to trick an agent**, for example in the note of an order. S-Cart marks such text as data, but do read the preview before you agree.
- **Look at the Log access screen** now and then: every use of a tool is a line there.

## Conditions & Rules
- **Stock never goes below 0**: an agent that issues more than there is gets refused.
- **Reopening a canceled order needs enough stock**, as on the order screen.
- **The history of an order names the owner of the token** and says "(MCP)", to tell it from a change made by hand.
- **A canonical address must be a full `http` or `https` address.**
- **Customers' contact details are masked** in every answer, unless the site owner allows sending them.

## Q&A
**Q1: Can an agent change prices or delete products?**

→ No. There is no tool for that.

**Q2: Why does the agent say it has no write tools although I turned them on?**

→ The token is **Read only**, or the account can open that screen but not change anything there. Create a new **Read + write** token.

**Q3: What if I agreed by mistake?**

→ Put it right in the admin area, as you would after a wrong click. The order history and the Log access screen tell you what was changed and when.

**Q4: Should warehouse software use MCP to update the stock every night?**

→ No. MCP is for when a person talks with an agent. Software that runs by itself uses the [REST API](../api/api-sync.md).

---

<sub>📅 **Last updated:** 2027-01-01 · ✍️ **Author:** GP247</sub>
