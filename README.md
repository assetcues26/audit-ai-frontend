# Audit AI: frontend

A browser page for the Audit AI service. You add the photos taken when an asset was tagged and the photos taken
later at audit, send them, and read the result.

Plain HTML, CSS and JavaScript. There is no build step, no npm and no framework.

## Open it

Double-click `index.html`, or serve the folder from any static host:

```bash
python -m http.server 5520
# then open http://127.0.0.1:5520/
```

1. Enter the access password. It is the same password as the Additional Asset frontend.
2. Add 1 or 2 tagging photos and 1 to 3 audit photos.
3. Click **Run audit**.

For real results the audit service must be running (see [Settings](#settings)). To look at the page without a
service, switch on [Demo mode](#demo-mode).

## The screens

| Screen | What it shows |
|---|---|
| Upload | Two photo areas: tagging on the left, audit on the right. "Advanced" holds four optional fields: tag number, asset name, asset description and Customer ID. |
| Waiting | One tagging photo and one audit photo side by side, one message line, a running clock and Cancel. |
| Result | The verdict on top, then the Customer ID when one was sent. The photos on the left, with any photo problems under them. The checks on the right. |
| Error | A short title, a plain sentence, **Try again** and **Edit photos**. |

Buttons on the result screen:

- **Audit another asset** clears the photos and the optional fields for a fresh start.
- **Edit photos** goes back to the upload screen with the same photos and fields still there.
- **Copy JSON** copies what the screen shows: the Customer ID, the checks, the photo problems, the verdict and its
  message.

Keyboard: `Ctrl + Enter` (or `⌘ + Enter`) runs the audit. `Esc` closes the settings panel and the photo viewer.

## What is sent

`POST {API base}/api/audit-ai`, as form-data:

| Field | Value |
|---|---|
| `TaggingImages` | one file for each tagging photo, in the order shown |
| `AuditImages` | one file for each audit photo, in the order shown |
| `TagNumber` | only when the tag number under "Advanced" is filled in |
| `AssetName` | only when the asset name is filled in (at most 200 characters). The service then adds the Asset name check. |
| `AssetDescription` | only when the asset description is filled in (at most 600 characters). The service uses it only together with an asset name. |
| `CustomerId` | only when the Customer ID is filled in (at most 100 characters). The service sends it back and changes no check. |

The photos are sent unchanged. Photo numbers on the screen match the service's sentences: "Audit photo 3" is the
third photo in the audit area.

The page checks these before sending, with the same limits as the service:

| Check | What happens |
|---|---|
| File type | JPG, PNG or WebP only. Another file is not added. |
| One photo over 10 MB | It is not added, and a message says so. |
| More than 2 tagging photos or 3 audit photos | The first that fit are added. A message says how many were not, for example "Only 2 tagging photos are allowed. 1 was not added." |
| All photos over 25 MB together | **Run audit** stays off until a photo is removed or replaced. |
| No answer after 150 seconds | The page stops waiting. The service's own limit is 120 seconds. |

## The result

The verdict banner:

| The service says | Banner | Text under it |
|---|---|---|
| `PASS` | green "Audit passed" | a summary line built from the checks that passed, for example "Same asset, same tag number (10001882), tag in the same place, no tampering, no new damage." The brand and the asset name are not mentioned. The tag part reads "tag number matches the registered number (10001882)" when the tag in the tagging photos could not be read and the audit tag was matched with the registered number. The last part reads "only minor new wear" when a new or worsened damage item is listed. (The service sends no message on a pass.) |
| `REVIEW` | amber "Needs review" | the service's message |
| `FAIL` | red "Audit failed" | the service's message |
| a check could not run (`checks_incomplete`) | grey "Audit could not be completed" | the service's message, plus **Try again** |

Each check shows Pass, Fail, Review or "Not checked", its value at tagging and at audit, and the reason. Under a tag
number, "scanned" means it came from the barcode and "read from the photo" means it was read from the printed
digits. When a tag number was sent, the Tag number check also shows it as "Registered". The "Asset name" check
appears only when an asset name was sent, and shows that name as "Registered". The "Screen photo check" row appears
only when the service sends it.

Under Condition, each damage is listed in the service's own words, for example "A dent about the size of a coin on
the lower half of the front door", with how it changed and how severe it is. An answer without such a description
shows the place and the type of the damage.

When a Customer ID was sent, the result shows it in one line above the photos and the checks.

The request id, the step times and the token use are not shown. They are in the service's terminal and debug file.

## Error messages

What the service sends, and what the person sees. Use this table when testing with real data to check that the right
message reaches the screen.

| Case | The service sends | Title on screen | Text on screen | Buttons |
|---|---|---|---|---|
| HTTP 400 | `BAD_REQUEST` and a sentence in `msg` | Check your photos | the service's sentence | Try again, Edit photos |
| HTTP 413 | `PAYLOAD_TOO_LARGE` and a sentence | Photos too large | the service's sentence | Try again, Edit photos |
| HTTP 504 | `AUDIT_TIMEOUT` and a sentence | That took too long | the service's sentence | Try again, Edit photos |
| HTTP 500 | `INTERNAL_ERROR` and a sentence | Something went wrong | the service's sentence | Try again, Edit photos |
| Any other answer that is not a result | anything | Something went wrong | "An unexpected error occurred. Please try again." | Try again, Edit photos |
| The service cannot be reached | nothing | Can't reach the service | "We couldn't connect to the audit service." and a hint to check the settings | Try again, Edit photos, Open settings |
| No answer after 150 seconds | nothing | That took too long | "The audit did not finish in time." | Try again, Edit photos |
| HTTP 200 with `checks_incomplete` | `finalverdict` `FAIL` and a code in `error`, for example `AUDIT_CALL_FAILED: API_FAILURE` | the grey banner on the result screen, not the red one | the service's sentence: "The audit could not be completed. This is a processing issue, not a problem with the uploaded photos." The code is not shown. The checks that did not run say "Not checked". | Try again |

The service's HTTP 400 sentences:

- "None of the audit images could be opened. Upload 1 to 3 readable photos taken at audit time." The tagging
  sentence says "Upload 1 or 2 readable photos taken at tagging time."
- "Too many tagging images: 3 uploaded, the limit is 2." and "Too many audit images: 4 uploaded, the limit is 3."
  The page does not let more photos in, so these should not be seen.
- "No tagging images uploaded. Upload 1 or 2 photos taken at tagging time." and "No audit images uploaded. Upload
  1 to 3 photos taken at audit time." The page does not send without a photo in each area, so these should not be
  seen either.

**Try again** always sends the same photos and fields as a new request. The service keeps nothing from the first
try.

## Settings

The gear icon opens the settings panel.

- **API base URL.** Where the audit service runs. The default is `https://audit-ai-zn3b.onrender.com` (the service
  on Render); for a service on your own machine, enter `http://localhost:8001`. **Save** keeps it in this
  browser, **Test connection** asks the service whether it is up, and **Reset to default** goes back to the default.
- A saved address is used in place of the default. A browser that saved an older address keeps using it until
  **Reset to default** is pressed or another address is saved.
- A link can set the address for one visit: `index.html?api=http://localhost:9000`.
- The pill in the header shows "Service online" or "Service offline". It asks `GET {API base}/api/health`.

The service must allow this page's origin (its `CORS_ALLOW_ORIGINS` setting). The default `*` allows every origin,
including a page opened as a local file.

## Demo mode

Demo mode shows sample results and makes no call to the service. You still add photos.

- Switch it on in the settings panel. The header then shows "Demo mode". The switch gives the "all pass" sample and
  is remembered for this browser tab.
- Other samples come through the link:

| Link | Sample |
|---|---|
| `index.html?mock=pass` (or `mock=1`) | everything passes |
| `index.html?mock=different` | the audit photos show a different asset |
| `index.html?mock=tagoff` | the tag number is one digit off (Review) |
| `index.html?mock=notag` | the tag at audit cannot be read |
| `index.html?mock=tagunread` | the tag at tagging cannot be read: Review. With a tag number filled in under "Advanced", it is a pass, and the banner reads "tag number matches the registered number". |
| `index.html?mock=moved` | the tag has moved |
| `index.html?mock=damage` | new damage, plus one photo problem |
| `index.html?mock=assetname` | the photos do not fit the registered asset name. It uses the asset name filled in under "Advanced", or "Office chair" when there is none. |
| `index.html?mock=incomplete` | the audit could not be completed: no check ran |
| `index.html?mock=error400` | HTTP 400 |
| `index.html?mock=error413` | HTTP 413 |
| `index.html?mock=error504` | HTTP 504 |
| `index.html?mock=network` | the service cannot be reached |
| `index.html?mock=0` | demo mode off |

The samples are in `js/mocks.js`. They use the service's own sentences.

The optional fields work in demo mode too. A tag number is shown as "Registered" on the Tag number check. An asset
name adds the Asset name check: a pass in every sample except `assetname` (a fail) and `incomplete` (not checked).
A Customer ID is shown on the result.

## Access lock

A full-screen password gate before anything else. It compares `SHA-256(password + salt)` with a hash in
`js/config.js`. It stops casual use only: the hash is public in the page's code and can be bypassed.

- The password is the same as the Additional Asset frontend's. Never write it in any file.
- The eye button in the password box shows the typed password, and hides it again. The lock always opens with
  the password hidden.
- The lock icon in the header locks the page again.
- To switch the lock off, set `LOCK_ENABLED: false` in `js/config.js`.
- To change the password, set `LOCK_HASH` to the hex SHA-256 of the new password followed by `LOCK_SALT`:

```bash
node -e "const c=require('crypto'); const salt='aa.frontend.lock.v1'; const pw='YOUR_NEW_PASSWORD'; console.log(c.createHash('sha256').update(pw+salt,'utf8').digest('hex'));"
```

## Saved in the browser

| Key | Where | Purpose |
|---|---|---|
| `audit.apiBase` | localStorage | the saved API base URL |
| `audit.unlocked` | sessionStorage | the lock is open for this tab |
| `audit.demoMode` | sessionStorage | the Demo mode switch is on for this tab |

## Files

```
index.html             the one page: lock, upload, waiting, result, error
assetcues-logo.png     header, lock screen and browser tab

css/
  tokens.css  base.css  layout.css  components.css
  views.css   motion.css  modules.css      copied unchanged from the Additional Asset frontend
  audit.css                                the styles of this page

js/
  util.js  fx.js  toast.js  lock.js        copied unchanged from the Additional Asset frontend
  config.js        settings, words and limits
  mocks.js         demo samples
  errors.js        error messages
  normalize.js     the service's answer, as the result screen needs it
  api.js           the calls to the service
  shell.js         header: status pill, settings panel, Demo switch
  upload.js        the two photo areas and the photo viewer
  form.js          checks before sending
  processing.js    the waiting screen
  result.js        the result and error screens
  views.js         switching between the screens
  main.js          start-up
```

The scripts are plain `<script defer>` files on one global object (`window.AA`), so the page also works when opened
as a local file.

The fonts come from Google Fonts. Without a network the page falls back to the system fonts.
