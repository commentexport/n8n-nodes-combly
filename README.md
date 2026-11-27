# Combly for n8n

Comment export in your n8n workflows: export YouTube, TikTok and Instagram comments to CSV, search comments by keyword, author, date, questions or links, and pick fair giveaway winners with the [Combly](https://commentexport.app) REST API. This community node sends ordinary HTTP resource requests and returns JSON responses. It does not connect to an MCP server or use JSON-RPC.

## Installation

Install `n8n-nodes-combly` from **Settings → Community nodes** in your n8n instance. You can also install the npm package in a self-hosted n8n installation.

## Authentication

Create the **Combly OAuth2 API** credential, select **Connect my account**, sign in to Combly, and approve the connection. Credentials use dynamic registration, OAuth authorization code flow, PKCE, expiring access tokens, and refresh tokens. The API resource is `https://commentexport.app/v1`; REST tokens are separate from MCP tokens. Disconnect at any time from `https://commentexport.app/oauth/n8n/connections`.

A free Combly account includes 5 post loads and 2 giveaway draws, no card needed. Paid plans include more loads and draws each month: see [pricing](https://commentexport.app/pricing).

## Resources and operations

Choose a **Resource**, then an **Operation**. Only operations and input fields for that resource are shown. Resources: Account, Comment, Giveaway.

| Operation           | HTTP request              | What it does                                                                                                 |
| ------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Account → Get       | `GET /v1/account`         | Your plan, limits and how much of them is used.                                                              |
| Comment → Load      | `POST /v1/comments/load`  | Reads a post's comments (up to 500 top comments) and returns totals, the most liked and the top 20 comments. |
| Comment → Search    | `GET /v1/comments`        | Finds comments by keyword, author, date range, questions or links, sorted by top, likes, newest or replies.  |
| Comment → Export    | `GET /v1/comments/export` | A loaded post's comments, optionally filtered, as CSV text (author, comment, likes, replies, date, links).   |
| Giveaway → Draw     | `POST /v1/giveaways`      | Picks random winners and backups under your rules and publishes a public winner page with a proof code.      |
| Giveaway → Get Many | `GET /v1/giveaways`       | Your past draws, newest first, with their winner pages.                                                      |
| Giveaway → Get      | `GET /v1/giveaways/:id`   | One draw: the rules used, entries, winners, backups and the proof code.                                      |

Loading a post that is not cached uses one of your plan's post loads; cached posts (kept 12 hours) are free. A draw uses one of your plan's giveaway draws and its result is final and public, so set the rules before the workflow runs.

## Example

Draw a giveaway winner from an Instagram post, then read the saved draw.

1. **Giveaway → Draw** with **Post URL** `https://www.instagram.com/p/SampleGiveaway1/` and, under **Additional Fields**, **Winners** `1`, **Backups** `1` and **Hashtag** `#giveaway`. The output (trimmed):

   ```json
   {
   	"id": "k3f9x2qa",
   	"video": { "platform": "instagram", "id": "SampleGiveaway1", "title": "Spring giveaway" },
   	"total": 412,
   	"entrants": 187,
   	"winners": [
   		{ "author": "@maya.makes", "text": "#giveaway @noor @theo fingers crossed!", "likes": 12 }
   	],
   	"backups": [{ "author": "@theo_k", "text": "#giveaway @lina @ivy count me in", "likes": 9 }],
   	"proof": "5a1c0de5a1c0de5a1c0de5a1c0de0001",
   	"winner_page": "https://commentexport.app/w/k3f9x2qa"
   }
   ```

2. **Giveaway → Get** with **Draw ID** `{{ $json.id }}` (here `k3f9x2qa`, the id from step 1). The output (trimmed):

   ```json
   {
   	"id": "k3f9x2qa",
   	"rules": { "winners": 1, "backups": 1, "hashtag": "#giveaway", "uniqueUsers": true },
   	"comments_read": 412,
   	"entrants": 187,
   	"winners": [{ "author": "@maya.makes", "text": "#giveaway @noor @theo fingers crossed!" }],
   	"proof": "5a1c0de5a1c0de5a1c0de5a1c0de0001",
   	"drawn_at": "2026-11-27T15:04:12.000Z",
   	"winner_page": "https://commentexport.app/w/k3f9x2qa"
   }
   ```

   Send `winner_page` to Slack or email to announce the result.

The package also ships [`examples/questions-from-comments.json`](examples/questions-from-comments.json): it loads a YouTube video's comments and returns the most liked viewer questions. To use it, open a new workflow in n8n, choose **Import from File** in the workflow menu (or paste the JSON onto the canvas), then select your Combly credential on both Combly nodes.

## Workflow behavior

Each input item produces one linked output item with the original response. Plan limits (loads or draws used, more winners than the plan allows) fail the item with the HTTP status; enable **Continue On Fail** to keep going. HTTP errors omit credentials and raw request headers. Requests use the fixed product API origin, encode resource identifiers, and do not follow redirects.

A typical workflow: **Comment → Load** a post, **Comment → Search** for questions, and write them to a sheet or a support inbox; or **Comment → Export** to save the CSV to cloud storage.

## Development and support

Run `npm ci --ignore-scripts`, `npm test`, and `npm run review` to build and validate the package with the n8n node CLI and community package scanner. Source and release automation: [commentexport/n8n-nodes-combly](https://github.com/commentexport/n8n-nodes-combly). Report node issues in [GitHub Issues](https://github.com/commentexport/n8n-nodes-combly/issues).

Product: [Combly](https://commentexport.app) · [API docs](https://commentexport.app/developers) · [Privacy](https://commentexport.app/privacy)

MIT license.
