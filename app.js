// HackQuest Practice - static build (client-side flag check)
const DATA = {"challenges": [], "hashes": {"identity_leak": "ad48ef9492e3a3328add44ebf2acdc9bd28b8762f432059bd349e024f4648140", "click_bait": "e45043c520bcc8ec1cb8b3f8b46dbed6363faea9890bac8f2231cac42bb5679c", "blank_signature": "ee7aa7eca2d80ac4d6012774ef5542901c8870c52f1d99c5504e81595fd34991", "secret_kickoff": "2232c036e94fb35d455b4878aff71c099ae98d36d4fa8c9cd20597de8f5e6935", "murphys_echoes": "185247a3fa5fd637b07bd216ce1c52bf9c7c9b8d7a5b76b9a369a58bfce01573", "ink_doesnt_lie": "428b70e3d560b293eda5705f762c499bea81fa07d62eb1178506adb6c6c6e942", "forgotten_agent": "de8fbfccee089bdabcdb82bf6869076634ef23d1e9fb5e6c84a0b689147ef5d8", "cipher_spice": "a9ec9db21b45181cee9ab2cb4bb137c56b3522b35e316a6a897556977a73af3a", "built_different": "b8a56e5d28d10580f6518932355fde63f56644aa2f0f85f4900908b81b16662a", "spin_your_luck": "8459e6b6ca3bb447b5b6613088dfb4eda1dc18fc7a363d7dcf34776a34b5a6b4"}, "phrase_hashes": {"secret_kickoff": "f7176ffb015dcdf853b78d2234e03d53a5f8e263c9cc8ffb8ed9bda4cf805573"}, "web_flags": {"blank_signature": "EgtrayE7PG0+aTtsbmxsaWg+a2M+azlibW0+bW47OGxrbjg7Yyc=", "spin_your_luck": "EgtrayE5Ym48O29qbmhsbT48P2g7bmk7OGI8Yjg4PztqOGM7byc="}};
const CHALLENGES = [{"id": "identity_leak", "title": "Identity Leak", "points": 100, "cat": "Forensics", "files": ["cert.pem", "key.pem"], "desc": "We recovered a TLS certificate and its key from a dev box. The team swears there is nothing sensitive in it. Prove them wrong.", "hint": "A summary decoder only shows common fields. Dump the FULL text (openssl x509 -in cert.pem -noout -text) and read every extension."}, {"id": "click_bait", "title": "Click Bait", "points": 100, "cat": "Reversing", "files": ["verify_stager.ps1", "theme.css", "NOTE.txt"], "desc": "A fake 'Verify you are human' (ClickFix) page copied a PowerShell 'stager' to the clipboard. The prop is inert - decode the bundled blob.", "hint": "The XOR key is in two halves. One is in the .ps1; the other is hidden in a CSS comment - read it with your eyes, a scraper would skip it."}, {"id": "blank_signature", "title": "Blank Signature", "points": 100, "cat": "Web", "play": "bs.html", "desc": "A cyberpunk login page keeps its auth in a JWT cookie. Get to the admin area.", "hint": "If the server trusts the token's own 'alg', set alg to 'none' and leave the signature empty."}, {"id": "secret_kickoff", "title": "Secret Kickoff", "points": 100, "cat": "Crypto", "files": ["kickoff.mbox"], "reveal": true, "desc": "An email carries normalised decimals and a cryptic '+C'. Decode to a phrase, submit the phrase to reveal the flag.", "hint": "Scale each decimal to 1-26 (x26, round), map to A-Z (0 = space). '+C' is a Caesar shift of 3."}, {"id": "murphys_echoes", "title": "Murphy's Echoes", "points": 300, "cat": "Network", "files": ["capture.pcap"], "desc": "A capture full of DNS noise and ICMP keepalives. One byte of a secret hides in a handful of packets.", "hint": "Read the IP fragment-offset field on packets with the MF flag set - it holds an ASCII byte. Order by IP ID, not capture time."}, {"id": "ink_doesnt_lie", "title": "Ink Doesn't Lie", "points": 400, "cat": "Crypto", "files": ["cache_dump.json"], "desc": "A cache dump of XOR-'sealed' session blobs. The key hint is truncated. 5 entries are svc-vault accounts with a secret.", "hint": "Each blob is a JWT, so plaintext starts with eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9. XOR that against a blob to recover the repeating key. 4 secrets are fake HQ!!, one real HQ11."}, {"id": "forgotten_agent", "title": "The Forgotten Agent", "points": 500, "cat": "Forensics", "files": ["forgotten_agent_evidence/"], "folder": true, "desc": "A folder of logs. Build the flag: HQ11{initial_pid:agent_id:trust_boundary:secret_value}.", "hint": "process_events: unsigned PowerShell spawned from chrome.exe (pid). threat_model: the agent with no manifest. agent_run_history: the Tor-IP run's trust_boundary. vault_audit.log: the returned secret."}, {"id": "cipher_spice", "title": "Cipher Spice", "points": 200, "cat": "Reversing", "files": ["cipherspice"], "desc": "A 64-bit ELF flag-checker (not stripped). The flag is baked in. chmod +x it before running.", "hint": "objdump -d -M intel. It XORs each byte with a key then rotate-lefts, comparing to TARGET_BYTES in .rodata. Reverse: rotate-right then XOR."}, {"id": "built_different", "title": "Built Different", "points": 200, "cat": "Stego", "files": ["robot.jpg"], "desc": "A JPEG of a security robot. Nothing in metadata/steghide/LSB, but a decoder warns of 'extraneous bytes before marker 0xd9'.", "hint": "Those bytes are real scan data - SOF0 under-reports the height. Patch the height (bytes after FF C0) bigger and re-render to see hidden rows."}, {"id": "spin_your_luck", "title": "Spin Your Luck", "points": 100, "cat": "Web", "play": "sl.html", "desc": "A rigged prize wheel - the jackpot almost never hits. Make it land on the jackpot and claim it.", "hint": "Dev tools: window.WHEEL_CONFIG and window.WHEEL_SEGMENTS are exposed. Enable jackpot, zero near-miss, weight only the jackpot, then spin."}];

const REVEAL_FLAGS = {"secret_kickoff": "EgtrayE4OWg/PG1ub2k7OTs/OGM5aWpoOTltOW5vbjtta208Pyc="};
const BY_ID = Object.fromEntries(CHALLENGES.map(c => [c.id, c]));
const TOTAL = CHALLENGES.reduce((a,c)=>a+c.points,0);

function solvedSet(){ try { return new Set(JSON.parse(localStorage.getItem("hq_solved")||"[]")); } catch(e){ return new Set(); } }
function markSolved(id){ const s=solvedSet(); s.add(id); localStorage.setItem("hq_solved", JSON.stringify([...s])); }
function score(){ let t=0; for(const id of solvedSet()) if(BY_ID[id]) t+=BY_ID[id].points; return t; }

async function sha256hex(str){
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
function deobf(b64, k=0x5a){
  const raw = atob(b64);
  let out=""; for(let i=0;i<raw.length;i++) out+=String.fromCharCode(raw.charCodeAt(i)^k);
  return out;
}

function esc(s){ return (s||"").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

const CAT_COLOR = {forensics:"var(--forensics)",reversing:"var(--reversing)",web:"var(--web)",crypto:"var(--crypto)",network:"var(--network)",stego:"var(--stego)"};
function catColor(cat){ return CAT_COLOR[(cat||"").toLowerCase()] || "var(--acc)"; }
function diffDots(points){
  const lvl = points>=500?4 : points>=300?3 : points>=200?2 : 1;   // 100→1 … 500→4
  let d=""; for(let i=1;i<=4;i++) d+=`<i class="${i<=lvl?'on':''}"></i>`;
  return `<span class="diff" title="difficulty ${lvl}/4">${d}</span>`;
}

function renderHome(){
  const s=solvedSet();
  const pct = TOTAL ? Math.round(score()/TOTAL*100) : 0;
  let cards = CHALLENGES.map(c=>{
    const done=s.has(c.id);
    return `
    <a class="card${done?' solved':''}" href="#/c/${c.id}" style="--cc:${catColor(c.cat)}">
      ${done?'<span class="check">&#10003;</span>':''}
      <div class="cat">${esc(c.cat)}</div>
      <h3>${esc(c.title)}</h3>
      <div class="row">
        <span class="pts">${c.points}<small>PTS</small>${diffDots(c.points)}</span>
        ${done?'<span class="tag solved">SOLVED</span>':'<span class="tag open">open</span>'}
      </div>
    </a>`;}).join("");
  return `<header>
      <h1>&#9889; HackQuest Practice</h1>
      <div class="score">Score <b>${score()}</b> / ${TOTAL}<span class="sep">|</span>Solved ${s.size}/${CHALLENGES.length}<span class="sep">|</span><span class="reset" onclick="if(confirm('Reset progress?')){localStorage.removeItem(&quot;hq_solved&quot;);route();}">reset</span></div>
    </header>
    <div class="progress"><span style="width:${pct}%"></span></div>
    <p class="lede">Local practice replica. Download each challenge's files, solve it, and submit the <code>HQ11{...}</code> flag. Flags are randomized and checked by SHA-256 in your browser &mdash; nothing leaves your device.</p>
    <div class="grid">${cards}</div>`;
}

function fileLinks(c){
  if(c.folder) return `<div class="files"><a href="files/forgotten_agent_evidence/threat_model.md">&#128193; forgotten_agent_evidence/ &rarr; open files</a></div>
    <p class="small">Files: threat_model.md, process_events.jsonl, agent_run_history.jsonl, tool_call_records.jsonl, vault_audit.log, browser_history.jsonl (in files/forgotten_agent_evidence/)</p>`;
  if(!c.files) return "";
  return `<div class="files">${c.files.map(f=>`<a href="files/${f}" download>&#128196; ${esc(f)}</a>`).join("")}</div>`;
}

function renderChallenge(id){
  const c=BY_ID[id]; if(!c) return "<p>Not found. <a href='#/'>home</a></p>";
  const isSolved = solvedSet().has(id);
  let revealBox = "";
  if(c.reveal){
    const rev = sessionStorage.getItem("reveal_"+id);
    revealBox = `<div class="box"><h3>Step 1 — submit the decoded phrase</h3>
      ${rev ? `<div class="flagbox">Flag: ${esc(rev)}</div><p class="small">Now paste it into the flag box below.</p>`
            : `<form onsubmit="return doReveal(event,'${id}')"><input type="text" id="phrase" placeholder="DECODED PHRASE" autocomplete="off"><button>Reveal flag</button></form>`}
      <div id="revmsg"></div></div>`;
  }
  return `<header><h1>${esc(c.title)}</h1>
      <div class="score">${c.points} pts${diffDots(c.points)}<span class="sep">|</span>Score <b>${score()}</b>/${TOTAL}</div></header>
    <div class="crumbs" style="--cc:${catColor(c.cat)}"><a class="back" href="#/">&larr; all challenges</a> <span class="catpill">${esc(c.cat)}</span>${isSolved?'<span class="tag solved">SOLVED</span>':''}</div>
    <div class="box">
      <p class="desc">${esc(c.desc)}</p>
      ${c.play?`<p><a class="btn" href="${c.play}" target="_blank">Open the challenge &rarr;</a></p>`:""}
      ${fileLinks(c)}
      <details style="margin-top:14px"><summary>Need a hint?</summary><p class="hint">${esc(c.hint)}</p></details>
    </div>
    ${revealBox}
    <div class="box"><h3>Submit flag</h3>
      ${isSolved?'<div class="msg ok">Already solved &#10003;</div>'
        :`<form onsubmit="return doSubmit(event,'${id}')"><input type="text" id="flag" placeholder="HQ11{...}" autocomplete="off"><button>Submit</button></form>`}
      <div id="submsg"></div></div>`;
}

async function doSubmit(e,id){
  e.preventDefault();
  const v=document.getElementById("flag").value.trim();
  const h=await sha256hex(v);
  const box=document.getElementById("submsg");
  if(h===DATA.hashes[id]){ markSolved(id); box.innerHTML='<div class="msg ok">Correct! Flag accepted. +'+BY_ID[id].points+' pts</div>'; setTimeout(route,700); }
  else box.innerHTML='<div class="msg err">Not the right flag. Keep digging.</div>';
  return false;
}
async function doReveal(e,id){
  e.preventDefault();
  const v=document.getElementById("phrase").value.trim().toUpperCase();
  const h=await sha256hex(v);
  const box=document.getElementById("revmsg");
  if(h===DATA.phrase_hashes[id]){
    sessionStorage.setItem("reveal_"+id, deobf(REVEAL_FLAGS[id]));
    route();
  } else box.innerHTML='<div class="msg err">That phrase isn\'t right yet.</div>';
  return false;
}

function route(){
  const app=document.getElementById("app");
  const m=location.hash.match(/^#\/c\/(.+)$/);
  app.innerHTML = m ? renderChallenge(m[1]) : renderHome();
  window.scrollTo(0,0);
}
window.addEventListener("hashchange", route);
window.addEventListener("DOMContentLoaded", route);
