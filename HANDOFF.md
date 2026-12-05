# HackQuest Practice — Project Handoff

Context dump so a fresh Claude Code session can pick this up without re-deriving anything.
This file is committed to a **public** repo, so it deliberately contains **no answer flags and
no personal data**. The plaintext answer key and the original contest material live in a
separate private file the owner keeps locally.

## What this project is

A self-contained practice CTF: 10 challenges with an in-browser flag-submission site and
scoring. Built as a replica of challenges the owner saw in a live CTF, with **freshly
randomized flags** so they can be solved blind for learning. Runs fully client-side.

- **Live site:** https://gnyaneshwar76.github.io/hackquest-practice/
- **Repo:** gnyaneshwar76/hackquest-practice (GitHub Pages)

## Architecture (all static, no backend)

Served from the **repo root** (not `/docs`) with a `.nojekyll` file so GitHub Pages serves
files raw instead of running Jekyll.

| File | Role |
|------|------|
| `index.html` | SPA shell. Loads `app.js`, renders into `#app`. |
| `app.js` | Everything: challenge catalogue, SHA-256 flag checking, hash-routing, localStorage scoring. |
| `style.css` | Cyberpunk-ish dark theme. |
| `bs.html` / `bs-private.html` | Blank Signature web challenge (standalone pages). |
| `sl.html` | Spin Your Luck web challenge (standalone page). |
| `files/` | All downloadable challenge artifacts (ELF, JPEG, pcap, certs, logs, etc.). |
| `.nojekyll` | Disables Jekyll so `app.js`/`files/` are served (critical — see Gotchas). |

Note: `app.js` ALSO contains an SPA version of the two web challenges as hash routes
(`#/bs`, `#/bs-private`, `#/sl`); the standalone `bs.html`/`sl.html` are the originals. Either
works. Keep them in sync if you edit challenge logic.

### How flag checking works
- `DATA.hashes[id]` holds **SHA-256 of each flag** (not the flag). Submit → `sha256hex(input)`
  compared to the stored hash. Nothing reversible is shipped for the 8 file challenges.
- The 2 web-challenge flags (`blank_signature`, `spin_your_luck`) must be *displayed* on
  success, so they ship **lightly obfuscated** (base64 of XOR-0x5a) in `DATA.web_flags`,
  revealed only after the exploit (alg:none admin token / jackpot).
- `secret_kickoff` is phrase-gated: submit the decoded phrase (checked against
  `DATA.phrase_hashes`) → reveals its flag (obfuscated in `REVEAL_FLAGS`) → then submit flag.
- Score/solved state is in `localStorage` key `hq_solved`.

## The 10 challenges (technique only — same as the in-app hints)

1. **Identity Leak** (100, Forensics) — flag base64'd in an X.509 Netscape Comment extension. `openssl x509 -text`.
2. **Click Bait** (100, Reversing) — split XOR key (half in `.ps1`, half in a CSS comment), decode bundled blob. The `.ps1` is an inert prop.
3. **Blank Signature** (100, Web) — JWT `alg:none` auth bypass; forge admin token, visit private.
4. **Secret Kickoff** (100, Crypto) — decimals ×26→A–Z (0=space), Caesar +3 → phrase.
5. **Murphy's Echoes** (300, Network) — covert byte per packet in IP fragment-offset (MF set); order by IP ID.
6. **Ink Doesn't Lie** (400, Crypto) — known-plaintext repeating-key XOR on sealed JWTs; 5 svc-vault secrets, 4 fake `HQ!!`, 1 real `HQ11`.
7. **The Forgotten Agent** (500, Forensics) — multi-log reconstruction → `HQ11{pid:agent:boundary:secret}`.
8. **Cipher Spice** (200, Reversing) — ELF flag-checker; cipher is `rotate_left(byte XOR key, n)` vs `.rodata` TARGET_BYTES. Reverse = ror then XOR.
9. **Built Different** (200, Stego) — JPEG SOF0 height under-reports; patch height up to reveal hidden rows.
10. **Spin Your Luck** (100, Web) — client-side rigged wheel; tamper `window.WHEEL_CONFIG`/`WHEEL_SEGMENTS`.

## How challenge artifacts were generated

The generator scripts + the randomized `flags.json` answer key live in the owner's cloud
workspace (`/home/claude/practice/`), **not in this repo**. They produce the `files/` artifacts
and the hashes baked into `app.js`. If you need to regenerate or add challenges:
- Pick/parameterize new random flags, write the artifact into `files/`, and update
  `DATA.hashes` (SHA-256), plus `DATA.web_flags`/`DATA.phrase_hashes`/`REVEAL_FLAGS` for the
  web/phrase ones. Then commit + push to `main`.
- Verify each is actually solvable before shipping (reverse the binary, patch the JPEG, parse
  the pcap, run the alg:none / jackpot flows).

## Deploy / redeploy

- Push to `main` → Pages rebuilds (~1 min). That's the whole deploy.
- Pages source is **branch `main`, folder `/` (root)**.

## Gotchas (already hit and fixed)

- **Blank page = Jekyll + wrong folder.** Pages first served the repo root via Jekyll (rendered
  the README), so `app.js`/`style.css`/`files/` 404'd. Fix was: move the site from `/docs` to
  repo **root** + add **`.nojekyll`**. Don't reintroduce a `/docs` split unless you also switch
  the Pages source.
- **Browser cache.** After a deploy, hard-refresh (Ctrl/Cmd+Shift+R) or the old version sticks.
- **Static-host limitation.** Flag validation is client-side; a determined source-reader can
  pull hashes (8 challenges) or the obfuscated web flags (2). Fine for personal practice, not a
  public scoreboard.
- The Pages **enable** API is blocked through the Claude session proxy — enabling Pages is a
  manual one-time step in repo Settings → Pages.
