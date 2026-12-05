# HackQuest Practice

A self-contained practice CTF: 10 challenges with an in-browser flag-submission site and
scoring. Flags are randomized and checked client-side (SHA-256), so you solve them for real.

**Play it:** see the GitHub Pages link in the repo's About section, or
`https://gnyaneshwar76.github.io/hackquest-practice/`.

Challenges: Identity Leak, Click Bait, Blank Signature, Secret Kickoff, Murphy's Echoes,
Ink Doesn't Lie, The Forgotten Agent, Cipher Spice, Built Different, Spin Your Luck.

The two web challenges (Blank Signature, Spin Your Luck) run fully in the browser.
`challenge_files/` for each challenge live under `docs/files/`.

> Note: because this is a static site, flag *validation* happens in the browser. The 8
> file-based flags are stored only as SHA-256 hashes; the 2 web-challenge flags are lightly
> obfuscated in the page. Don't read the source if you want the real challenge.
