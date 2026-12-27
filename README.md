# ORIX & Co. — marketing site

A static site built with plain HTML, CSS and vanilla JS. There is no build step and every link and asset uses a relative path. The only outside service is Supabase, used by the Account page for sign-in (see "Accounts" below); until you connect it, nothing loads from external servers.

```
index.html          Home
products.html       Products
institute.html      Institute of Adore
account.html        Create account / sign in / dashboard (applications and courses)
404.html            Not-found page (picked up automatically by Netlify, Vercel and GitHub Pages)
style.css           All styles. Colours, fonts and spacing are CSS variables in :root
script.js           CONFIG (all copy) at the top, site behaviour below
assets/logo.svg     The ORIX logo mark (vector, traced from the supplied logo)
assets/institute/   Adore Institute of Technology logo (transparent WebP, 1600 and 640 px wide)
assets/products/    Product screenshots (Elements)
assets/partners/    Partner logos for the marquee (full colour on transparent; dark mode turns them white)
assets/vendor/      supabase.js, the Supabase browser library (v2.119.0, MIT), loaded only by account.html
supabase/schema.sql Database tables and privacy rules. Run once in Supabase
supabase/email-confirm-signup.html  Welcome email shown to new sign-ups (paste into Supabase)
assets/fonts/       Self-hosted Tinos (Times New Roman–compatible fallback, Apache 2.0)
favicon.svg, apple-touch-icon.png, og-image.png, robots.txt
screenshots/        Full-page screenshots of each page at 1440 / 768 / 390px
```

## Editing content

All copy lives in the `CONFIG` object at the top of `script.js`.

| What | Where in `CONFIG` |
| --- | --- |
| Company name | `COMPANY_NAME` (currently "ORIX & Co.", which includes the full stop; used everywhere through the `{name}` token) |
| Institute name | `INSTITUTE_NAME` (used as the logo's alt text and in titles via `{institute}`) |
| Tagline | `TAGLINE` |
| Contact email | `EMAIL` |
| Placement wording | `PLACEMENT_CLAIM`, `PLACEMENT_NOTE` |
| Page titles and descriptions | `meta.home`, `meta.products`, `meta.institute` |
| About section (`build` and `teach`, the two halves of the logo), product showcase, partners strip | `home.about` (`statement`, `body`, `pillars`, `stats`), `home.showcase`, `home.partners` |
| Products | `products.items` (name, description, tags, status, href, visual or image, downloads) |
| Download cards | `products.platforms` (Windows / Linux / macOS labels, notes, file names) and each product's `downloads` links |
| Programs and steps | `institute.programs.items`, `institute.steps.items` |

- Inside any string, `{name}`, `{tagline}`, `{placement}`, `{email}` and `{year}` are replaced automatically.
- In a "statement", wrap one word in `*asterisks*` to make it the red italic accent.
- An `&` in the company name is always rendered as the red italic ampersand in the hero and footer.
- `home.partners` drives the "Participated under" strip: 12 logos, dealt across `layers` rows (2 by default), with alternate rows scrolling the other way. To add one, put a full-colour PNG on a transparent background in `assets/partners/` and add `{ name, logo, width, height }` to `items`. Plain text names also work. If you leave the list empty, the strip is hidden.
- `home.showcase` holds the labels for the home page's product showcase. The names come from `products.items`; `fx` sets the small move each name makes. Each links to its product on `products.html`.
- `PLACEMENT_CLAIM` defaults to "Dedicated placement support". Do not change it to a guarantee without legal advice.

### Renaming the company: one extra step

The HTML holds the default copy as a fallback for visitors without JS and for search engines. `script.js` overwrites it on load. Social-media crawlers (WhatsApp, LinkedIn, X) do not run JavaScript, though, so after renaming you also need to:

1. Find and replace `ORIX &amp; CO` in the `<head>` of the four `.html` files.
2. Regenerate `og-image.png` (1200×630), the social preview image.

### Colours, type and logo

- Edit the `:root` variables in `style.css`. `--red` (#CC111A) and `--red-deep` (#A30C14) are sampled from the logo.
- Type: `"Times New Roman", Tinos, Times, serif`. Macs and Windows PCs use their built-in Times New Roman. Other devices get the self-hosted Tinos files in `assets/fonts/`.
- The logo appears inline in the header, the home hero, the footer and the 404 page, and is also drawn as a faint outline behind each page's hero. `assets/logo.svg` is the standalone file. The favicon and `apple-touch-icon.png` use the same mark.

### Product screenshots and downloads

- Give a product an `image: { src, srcSmall, alt, width, height }` to show a real screenshot (as Elements does). Otherwise it shows its abstract `visual`.
- Every product with a `downloads` object gets three cards: Windows, Linux and macOS. Replace the `"#"` links with real installer URLs.

### Swapping in real product visuals

Each product row has an abstract panel drawn from the logo's geometry (`visual: "chevron" | "line" | "stem"` in CONFIG). To use a real image instead, replace the panel's content with `<img src="..." alt="..." loading="lazy" width="..." height="...">` inside the renderer in `script.js` (look for `renderers.products`), or select a different variant per product with `visual`.

### Enquiry form

This is the short form on the Institute page, separate from accounts. It saves to the `enquiries`
table in Supabase. Anyone can send one; only the admin can read them, on the Account page under
"Enquiries".

## Product downloads

- **Elements** is sold for ₹799 (see "Selling Elements" below).
- **Netherite** and **Phantom** are marked `soon: true`, so their cards show "Coming soon" and a notify-me email link.

Links, file names and notes live under `products.items` in `script.js` (`downloads`, `platforms`, `get`, `needs`).

## Selling Elements (UPI, approved by hand)

1. A signed-in customer clicks **Buy** (Products page or Account page), accepts that sales are final,
   and sees a UPI QR code with the price and an order code filled in. The QR is only shown in this
   payment window.
2. They pay, then type the 12-digit UPI reference (UTR) from their receipt. Their account shows
   "Payment received … access will be given soon".
3. You sign in on the Account page. A **Payments to check** panel lists each payment with the
   buyer's name, email, phone, amount, UTR and order code. Check your bank app, then **Approve**
   (or **Reject**).
4. Once approved, the customer's account shows **Download**. The file comes from a private storage
   bucket through a link that expires after two minutes, so only approved buyers can get it.

Setup (once Supabase is connected):

- Run `supabase/schema.sql` (sections 7 and 8 add products, orders and the private `products` bucket).
- The Elements zip is in Storage → `products` → `elements/elements.zip`. To ship a new version, replace that file (keep `run.sh` executable).
- Sign up on the site with ronitraheja01@gmail.com and confirm the email: that account becomes
  admin automatically (`grant_owner_admin` in `schema.sql`; it only fires for a confirmed email).
- The price lives in the `products` table (that is what is charged) and in `products.items[].buy.price`
  in `script.js` (what is shown). Change both together.
- UPI ID and payee name: `CONFIG.PAYMENTS` in `script.js`.

You can also see every order in Supabase → Table Editor → `orders_overview`.

## Accounts

The home page has three buttons: **Apply for training**, **Apply for an internship** and **Work on our products**. Each opens `account.html`, where a visitor creates an account (name, phone, email, password) and their application is saved with it. They can sign in again at any time to see their applications, their status, and any courses you have given them access to.

Until you connect Supabase, the Account page shows "Accounts are coming" and saves nothing.

### Switch it on (about 10 minutes, free)

1. Create a project at supabase.com. Choose a region near your visitors.
2. Open **SQL Editor → New query**, paste the whole of `supabase/schema.sql`, and press **Run**.
3. Open **Project Settings → API**. Copy the **Project URL** and the **anon public** key into `BACKEND` at the top of `script.js`:
   ```js
   BACKEND: {
     SUPABASE_URL: "https://abcdefgh.supabase.co",
     SUPABASE_ANON_KEY: "eyJ...",
   },
   ```
   The anon key is meant to be public. Never put the `service_role` key in this file.
4. Open **Authentication → URL Configuration**. Set **Site URL** to your live address and add `https://yourdomain.com/account.html` to **Redirect URLs** (add `http://localhost:8000/account.html` too while testing).
5. Open **Authentication → Emails → Templates → Confirm signup**. Paste the contents of `supabase/email-confirm-signup.html` (everything below the comment at the top) into the message body and set the subject to "Welcome to ORIX & Co. Confirm your account". Each new person then gets a welcome email listing the email and phone number they signed up with, plus how to reset a forgotten password.
6. Before launch, set up your own email sender under **Authentication → Emails → SMTP Settings**. The built-in sender only allows a few emails an hour, which is fine for testing but not for real sign-ups.

### Where you see people

- **Table Editor → applications_overview**: every application with the person's name, email, phone, what they applied for, status and date.
- **Table Editor → profiles**: everyone who has an account, with name, email and phone. Use **Export → CSV** at the top of the table to download the list for Excel or Google Sheets.
- **Authentication → Users**: the same people, with last sign-in time, and buttons to send a password reset or delete a user.

To update someone's application, edit `status` in the `applications` table: `received`, `reviewing`, `accepted` or `declined`. They see the change on their dashboard.

### Passwords

The welcome email does not contain the password, and Supabase gives email templates no way to include it. Passwords are stored hashed by Supabase. Nobody can read them, including you, and that is deliberate: people reuse passwords, so a readable list would put your users and your company at risk. Someone who forgets theirs uses **Forgot password?** on the Account page, or you send a reset from **Authentication → Users**.

### Giving someone a course

1. Add the course once in the `courses` table: `title`, `description`, and `content_url` (the link the **Open course** button goes to).
2. When someone has paid, add a row to `enrollments` with their `user_id` (copy it from **Authentication → Users**) and the `course_id`.

Only enrolled people can see a course or its link in their dashboard; the database enforces this, not just the page. Two limits to know about:

- Payment is not built yet. Enrolling is a manual step for now. A payment provider (Razorpay, Stripe) can later add the `enrollments` row automatically.
- The site protects the *link*, not what is behind it. If `content_url` points to a public page or an unlisted video, anyone who is sent the link can open it. For lessons that must stay private, host them somewhere that checks the login as well (for example Supabase Storage with a private bucket).

### Already ran an older `schema.sql`?

Run the current file again in the SQL Editor. It adds the phone column and keeps all existing data.

### Changing the wording

All Account page text is in `account` in `CONFIG`; the home section is `home.join`. If you rename a track `key` (`training`, `internship`, `projects`), change it in `supabase/schema.sql` too.

## Free courses, the guided track, quizzes and certificates

**Resources page (`resources.html`, "Resources" in the menu).** For now it only says
"Coming soon" (`CONFIG.freeCourses.soon`). Set `soon: false` to bring back what
follows, and update the page's description. When open, every lecture plays here, free, with no account: pick a week and it plays from the full-course YouTube
video (youtube-nocookie). Links like `resources.html#python-w3` open on week 3. The
page is built from `CONFIG.institute.courses`; its headings and the extra playlists
are in `CONFIG.freeCourses`. It is the only page allowed to frame video, and the
only page that talks about anything being free. Old `free-courses.html` links
redirect here.

**Generative AI courses (Resources page).** Each video of CodeWithHarry's
"Generative AI Series" playlist is its own course card that plays in place
(`CONFIG.freeCourses.ai.items`; `video` is the part after `v=`). Links like
`resources.html#langchain-basics` scroll to one.

**Course page (`python-course.html`, short link `/python`).** Each course has its
own page to share and promote: poster, Harvard logo, features, ₹1,499 and **Buy
now**, a syllabus, and a share button. Everything happens on this one page:
**Buy now** opens the checkout in the page itself, right under the price, not as a
pop-up (no-refund terms, then the UPI QR, then the UTR). Weekly quizzes also open
in the page, under the weeks. The page then shows "Payment received", and once you approve the order
the same page unlocks the ten weeks, progress, the weekly quizzes and the
certificate claim. A signed-out visitor is sent to sign in and comes straight
back to the QR (`python-course.html#buy`). The payment window is shared with the
account page (`payWindow()` in `script.js`); a page that uses it needs the
`data-pay` markup (a `<dialog>` on the account page, a `<section>` on a course page) and `assets/vendor/qrcode.js`. The link preview uses `assets/og/python-course.png`. On the institute page
the course is a short card whose **Buy now** opens this page. For a new course,
copy `python-course.html`, change `data-course-id`, the title and description, and
add a `/name` line to `_redirects` and `vercel.json`.

**What is on sale.** Only **Internship Training: Python** (`python-course.html`,
product `python-track`, ₹1,499). MCP, Frontend in AI and Backend in AI are **Coming
soon** (`soon: true` in `CONFIG.institute.courses.items`): small cards and a syllabus
page, with no price and no Buy, on the site or in the database.

**Opening a training.** In `script.js`, replace `soon: true` with an `access` block
like Python's, with its price and the product id (`mcp-track`, `ai-frontend-track` or
`ai-backend-track`). Copy the `data-pay` section, the `qrcode.js` script tag and the
page text from `python-course.html` into its page. In Supabase, set `on_sale` to true
for that product (and change `supabase/schema.sql` to match). These three are built on
*AI Engineering from Scratch* by Rohit Ghumare (MIT License, notice in
`assets/licenses/`): eight written lessons each, opened on
aiengineeringfromscratch.com. Keep the credit line on each course.

**Study space.** Once an order is approved, `python-course.html` shows the student
their study space instead of the sales page (`studio()` in `script.js`, words in
`CONFIG.institute.learn`): the path of weeks, the next step, a quiz with one question
at a time, notes (kept in the student's own browser) and the certificate. While an
order waits for approval the page checks every 20 seconds and opens by itself. The
goals, cheat sheets and warm-ups are in `assets/learn/python.js`. They are our own,
not CS50's. After changing one, run `node tools/study-check.js`: it runs every sample
with Python and compares what it prints.

Students with the track:

1. press **Start the lecture** on a week (the database notes the time);
2. after at least half that lecture's length, press **Yes, I've finished**;
3. take that week's 5-question quiz (4 right to pass, 30 s between attempts);
4. once all 10 weeks are passed, enter their name and get a certificate at
   `certificate.html?id=…`, which anyone can open to check it is real.
   The page, the study space preview and the sample on the sales pages all use one
   design (`awardPaper()` in script.js); printing gives one A4 landscape page with a QR code.

All of this is decided in the database (`supabase/schema.sql`, section 9): without
an approved `python-track` order the RPCs answer `no_access`. Quiz answers never
reach the browser. To change a question, edit the `learn_questions` row in the
Table Editor (`answer` is the 0-based option).

**Who finished (for internships):** in the SQL Editor run

```sql
select * from certificates_overview;
```

Rules to keep: the lectures must stay free on the Free courses page (the CS50
licence is non-commercial), the payment covers only Adore's guided track, keep the
credit line, and the certificate is Adore's own, never a Harvard or CS50
certificate.

**"Find courses from" bar:** edit `CONFIG.institute.sources`. Logos go in
`assets/sources/` (`harvard-clear.png`, `stanford-clear.png`, `anthropic-clear.png`, on a
transparent background, up to 160 px tall); if a file is missing, the name is shown. The
small print under the bar (`sources.note`) must stay.

## Legal checklist (run before every publish)

```bash
node tools/legal-check.js
```

It fails if any of these rules break. They exist for real legal reasons; this is
a safety net, not legal advice.

| Rule | Why |
| --- | --- |
| The lectures are never sold or locked. The study space's lecture button opens Harvard's own public YouTube video at the right minute; the payment is described as covering the guided track. Videos may be framed only on `resources.html`, which has no price, sign-in or payment. | CS50 is licensed CC BY-NC-SA 4.0 (non-commercial). Charging ends the licence. YouTube's terms also forbid charging for access to embedded videos. |
| The ₹1,499 guided track sells only your own services (plan, tracking, quizzes, certificate, internship), never access to the lectures; its note says so. | Same licence. |
| The Resources link stays in every page's menu. | Ready for when the page opens. |
| Only the Resources page mentions free courses or lectures. | Your business choice; the check enforces it. |
| No "100%", "guaranteed" or "assured" placement/internship/job claims. | Consumer Protection Act 2019 and the CCPA guidelines on coaching advertisements (2024). |
| No struck-out "was" price unless it is real: set `regularPrice` and `offerEnds`, and actually charge the regular price after that date. | False reference prices are misleading ads and a dark pattern (CCPA Dark Patterns Guidelines 2023). |
| Harvard, Stanford and Anthropic logos only in the "Find courses from" bar and the one course source credit, with the small print under the bar. Never on our badge or certificate. | Trademarks: their logos may identify the source, not suggest a partnership. |
| Certificates are Adore's own and say they are not Harvard/CS50 credentials. | Passing off. |
| Only list real partners and outcomes you can show. | Misleading advertising. |
| No-refund terms are agreed (checkbox) before the QR is shown. | Consumer protection: terms must be clear before payment. |
| Site prices match `supabase/schema.sql`. | The amount charged must be the amount shown. |
| No secret keys in site files. | Security. |

## Run locally

Any static server will do:

From the project folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

Or, with Node:

```bash
npx serve .
```

## Deploy

The host runs `bash tools/build.sh`, which copies only the public files into `dist/`, and
publishes `dist/`. Never publish the whole folder: `supabase/` holds the quiz answers.

**Cloudflare (recommended: free, allows business sites).** Workers & Pages → Create → import this
repository. Build command `bash tools/build.sh`, deploy command `npx wrangler deploy`
(`wrangler.jsonc` has the rest). Live address: https://orix-co.orixandco.workers.dev
Every push then updates the site.

**Netlify / Vercel:** import the repository; `netlify.toml` and `vercel.json` set the build. Vercel's
free plan is for non-commercial sites only. GitHub Pages does not allow online shops.

`SITE_URL` in `tools/build.sh` makes the link-preview picture and sitemap work. When you get your own
domain, change it there and set the same address in Supabase → Authentication → URL Configuration.

## Security

Already in the site:

- **Content Security Policy** on every page: scripts, styles, fonts and images load only from this
  site (plus Supabase for accounts), so injected code cannot run or send data elsewhere.
- **No inline scripts or event handlers.** Everything shown from data is set as text; links built
  from data may only use `http(s)`, `mailto`, `tel` or `upi`. External links open with
  `noopener noreferrer`.
- **Database rules** (`supabase/schema.sql`): row-level security on every table. People only see
  their own data; prices come from the database; only admins can approve payments; product files sit
  in a private bucket and are handed out through 2-minute links to approved buyers only.
- **Server headers** in `_headers` (Netlify, Cloudflare Pages) and `vercel.json` (Vercel):
  CSP with `frame-ancestors 'none'` (no clickjacking), HSTS, `nosniff`, a strict referrer policy and
  a locked-down Permissions-Policy. `tools/build.sh` keeps `supabase/`, `screenshots/` and this README off
  the live site. On another host, copy the same headers into its config.
- `/.well-known/security.txt` tells researchers where to report problems.

To do in the Supabase dashboard when you set it up:

1. Authentication → Sign In / Providers → Email: keep **Confirm email** on.
2. Authentication → URL Configuration: set **Site URL** to your real domain and list only your own
   domain under **Redirect URLs**.
3. Authentication → Policies (or Password security): minimum length 8 or more, and turn on
   **leaked password protection** if your plan offers it.
4. Authentication → Rate Limits: keep the defaults (they slow down password guessing and sign-up spam).
   If bots start signing up, turn on **CAPTCHA** (Cloudflare Turnstile) and add its domain to the CSP.
5. Never put the `service_role` key, database password or an access token in `script.js`.
6. Delete personal access tokens you no longer need (Account → Access Tokens).

### Sign-up and password emails

Supabase's built-in email only reaches your own Supabase team members, so students need custom SMTP
(Authentication → Emails → SMTP Settings). The designs in `supabase/emails/` go into Authentication →
Emails → Templates: `confirm.html` for "Confirm signup", `reset.html` for "Reset password". Then raise
the emails-per-hour limit under Authentication → Rate Limits.

Their pictures (`supabase/emails/images/`) are served from the public `brand` storage bucket, so they
work in every inbox whatever the site's address is. Replace them there to change the emails.

## Accessibility and motion

- Semantic landmarks, a skip link, visible red focus outlines, labelled form fields with live error messages, and `aria-current` on the current nav link.
- The mobile menu closes on Escape and makes the page behind it inert.
- `prefers-reduced-motion` turns off the reveal animations, the parallax and the marquee scrolling (the partners are shown as a static centred list instead).

### Mascot peeks

Any element with `data-peek` gets the mascot peeping over its top edge: it rises,
looks around, blinks and ducks back in (`data-peek="right"` puts it on the right).
The list `PEEK_SPOTS` in script.js adds them to cards on every page (pillars,
product rows, facts, steps, the syllabus, the contact block in every footer, and
more); course, product and Resources cards, the forms and the certificate have
their own. Each one keeps its own rhythm, they pause while off screen, and with
reduced motion they simply sit there.

## Dark mode

The switch sits in the top right corner of every page (`initTheme()` in script.js). The visitor's choice is saved in their browser; everyone starts in light mode. `theme.js` applies the saved choice before the page paints. The dark colours are at the end of `style.css` ("Dark mode"): the page colours flip, while blocks that are always dark (footer, "Join us") or always paper (certificate, pass) keep their own.
