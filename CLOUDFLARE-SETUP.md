# Putting the Docket Master site live — click-by-click

Brad: this is everything you need to click, in order. No terminal anywhere.
Three parts, about 10 minutes total:

1. Create a Cloudflare Pages project connected to this GitHub repo
2. Attach the two custom domains (docktmastr.fallonlaw.ai and docktmastr.com)
3. Add a redirect so plain fallonlaw.ai sends visitors to fallonbusinesslaw.com

---

## BEFORE YOU START — one warning that matters

**Do NOT touch the MX records for `docktmastr.fallonlaw.ai`.**

That hostname is your live CM/ECF court noticing address
(brad@docktmastr.fallonlaw.ai). Its email delivery runs on MX records in
Cloudflare DNS. Nothing in the steps below asks you to change MX records —
Cloudflare Pages only adds a **CNAME** record for the website, which is
completely separate from mail and totally safe. If at any point a screen
offers to delete, replace, or "fix" an **MX** record — click Cancel and stop.
Adding the website CNAME: fine. Touching MX: never.

---

## Part 1 — Create the Cloudflare Pages project

1. Go to **https://dash.cloudflare.com** and log in.
2. In the left sidebar, click **Workers & Pages**.
   (On some accounts it says **Compute (Workers)** — same place.)
3. Click the blue **Create** button (top right).
4. Click the **Pages** tab (not Workers).
5. Click **Import an existing Git repository** → **Get started** (or
   **Connect to Git**, depending on how the screen labels it).
6. Choose **GitHub**. A GitHub authorization window pops up:
   - Sign in to GitHub if asked.
   - When it asks which account/organization to install Cloudflare Pages on,
     pick **GatorTales**.
   - You can choose "All repositories" or "Only select repositories" —
     if you pick "Only select," select **docktmastr-site**.
   - Click **Install & Authorize**.
7. Back in Cloudflare, you'll see a list of repositories. Click
   **docktmastr-site**, then **Begin setup**.
8. On the "Set up builds and deployments" screen:
   - **Project name:** `docktmastr-site` (leave as suggested)
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** leave EMPTY
   - **Build output directory:** leave as `/` (or empty — the site is one
     plain HTML file at the top of the repo; there is no build step)
9. Click **Save and Deploy**.
10. Wait ~30 seconds. You'll get a success screen with a URL like
    `https://docktmastr-site.pages.dev`. **Click it and confirm the Docket
    Master page loads.** If it does, Part 1 is done.

From now on, any change pushed to the repo goes live automatically.

---

## Part 2 — Attach the custom domains

You'll do this twice: once for docktmastr.fallonlaw.ai, once for
docktmastr.com. Both domains are already on Cloudflare DNS, so this is
nearly automatic.

### 2a. docktmastr.fallonlaw.ai

1. In **Workers & Pages**, click your new **docktmastr-site** project.
2. Click the **Custom domains** tab.
3. Click **Set up a custom domain**.
4. Type exactly: `docktmastr.fallonlaw.ai` and click **Continue**.
5. Cloudflare will show you what it's about to do. It should say it will
   add a **CNAME** record pointing docktmastr.fallonlaw.ai to
   docktmastr-site.pages.dev. **That's correct — a CNAME for the website
   only. It does not mention MX, and your court noticing email is
   unaffected.** Click **Activate domain**.
6. Status will show "Verifying" then "Active" — usually under a minute,
   occasionally a few minutes.

> Reminder: if this screen ever says it needs to remove or change an **MX**
> record — it shouldn't, and if it does, click Cancel and tell Claude.
> A CNAME is expected; MX changes are not.

### 2b. docktmastr.com

1. Same **Custom domains** tab → **Set up a custom domain**.
2. Type exactly: `docktmastr.com` and click **Continue**.
3. It will offer to add the DNS record (for a root domain it may show a
   CNAME "flattened" record — that's normal). Click **Activate domain**.
4. Optional but nice: repeat once more for `www.docktmastr.com` so the
   www version works too.

### 2c. Check your work

Open each of these in a browser — all should show the Docket Master page:

- https://docktmastr-site.pages.dev
- https://docktmastr.fallonlaw.ai
- https://docktmastr.com

And send yourself a quick test email to **brad@docktmastr.fallonlaw.ai**
from your phone to confirm court-notice mail still arrives. (It will — but
verify with evidence, as always.)

---

## Part 3 — Redirect fallonlaw.ai → fallonbusinesslaw.com

Right now nothing serves a website at plain `fallonlaw.ai`. This rule sends
any web visitor there over to the main firm site. Email on fallonlaw.ai is
MX-based and completely unaffected by a redirect rule.

1. From the Cloudflare dashboard home, click the **fallonlaw.ai** zone
   (the domain itself in your account's domain list — not Workers & Pages).
2. In the left sidebar, click **Rules**.
3. Click **Overview** (or **Redirect Rules** if you see it directly), then
   **Create rule** → choose **Redirect Rule**.
4. Fill it in:
   - **Rule name:** `fallonlaw.ai to main site`
   - **If incoming requests match:** choose **Wildcard pattern**
     - **Request URL:** `https://fallonlaw.ai/*`
       (if there's a separate hostname field, use hostname
       `fallonlaw.ai` — the point is: the bare domain only, so it does
       NOT catch docktmastr.fallonlaw.ai)
   - **Then... URL redirect:**
     - **Type:** Static
     - **URL:** `https://fallonbusinesslaw.com`
     - **Status code:** `302`
     - Leave "Preserve query string" unchecked (doesn't matter much)
5. Click **Deploy**.
6. One more thing so the redirect has something to answer it: in the
   **fallonlaw.ai** zone go to **DNS** → **Records**. If there is no A or
   AAAA or CNAME record for the bare name `fallonlaw.ai`, click
   **Add record**:
   - **Type:** `AAAA`
   - **Name:** `@`
   - **IPv6 address:** `100::`
   - **Proxy status:** Proxied (orange cloud ON)
   - Click **Save**.
   (`100::` is a standard "black hole" address — it exists only so
   Cloudflare's proxy can catch the request and apply your redirect.
   This adds a record for the BARE domain only; it does not touch any
   MX record, and it does not touch docktmastr.fallonlaw.ai.)
7. Test: open **https://fallonlaw.ai** in a browser — it should land on
   fallonbusinesslaw.com. Then open **https://docktmastr.fallonlaw.ai**
   again and confirm it still shows the Docket Master page (the redirect
   must not have caught it — if it did, the rule's pattern is too broad;
   it should match the bare hostname only).

---

## If anything looks wrong

Stop and tell Claude what screen you're on and what it says. Nothing in
this setup is destructive except MX changes — which nothing here asks
for — so the worst case for everything else is a page that doesn't load
yet.
