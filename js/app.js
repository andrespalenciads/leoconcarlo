/* =========================================================
   Leo con Carlo — app de lectura y escritura (sin librerías)
   Rutas:
     #/                inicio
     #/leer            biblioteca (cuentos, historias, párrafos)
     #/leer/ID         sesión: escuchar → leer en voz alta → resumen → palabras → escribir
     #/palabras        tarjetas Filadelfia      #/palabras/ID  sesión de un grupo
     #/letras          letras y sílabas         #/letras/N     una letra
     #/escribir        trazar en la app         #/cuaderno     escribir en el cuaderno (dictado/copia con pausas)
     #/frases          frases sin fin           #/estrellas    #/papas
   ========================================================= */
(() => {
  "use strict";

  /* ---------- Utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  let app = $("#app");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let routeId = 0; // cada cambio de pantalla invalida los temporizadores de la anterior
  const later = (fn, ms) => { const id = routeId; return setTimeout(() => { if (id === routeId) fn(); }, ms); };
  const WORD_RE = /[A-Za-zÁÉÍÓÚáéíóúÜüÑñ]+/g;
  const CAT = { cuento: ["📚", "Cuento", "#E53935"], historia: ["🌎", "Historia", "#1E88E5"], parrafo: ["📝", "Párrafo", "#43A047"] };
  const LVL_COL = ["", "#43A047", "#1E88E5", "#8E24AA", "#FB8C00", "#E53935"];

  /* ---------- Estado (se guarda en este dispositivo; las grabaciones NO) ---------- */
  const KEY = "leo-carlo-v1";
  const defaults = { name: "Maríapaz", stars: 0, font: "normal", rate: 0.85, reads: {}, summaries: 0, wordSessions: {}, traces: 0, dictations: 0, genLevel: 2 };
  let state;
  try { state = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { state = Object.assign({}, defaults); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ } };

  function addStars(n) {
    state.stars += n; save();
    $("#starCount").textContent = state.stars;
    const p = $(".stars-pill"); p.classList.remove("bump"); void p.offsetWidth; p.classList.add("bump");
  }
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  function confetti(list = ["⭐", "📚", "💖", "✏️", "🎉"]) {
    const box = $("#confetti");
    for (let i = 0; i < 24; i++) { const s = document.createElement("span"); s.textContent = pick(list); s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * .5 + "s"; box.appendChild(s); setTimeout(() => s.remove(), 2600); }
  }

  /* ---------- Tipo de letra (normal / cursiva) ---------- */
  function applyFont() {
    document.body.classList.toggle("f-cursiva", state.font === "cursiva");
    document.body.classList.toggle("f-normal", state.font !== "cursiva");
    $("#fontToggle").innerHTML = state.font === "cursiva"
      ? `<span class="demo" style="font-family:var(--cursive);font-weight:300">a</span>Cursiva`
      : `<span class="demo" style="font-family:var(--print)">a</span>Normal`;
  }
  $("#fontToggle").onclick = () => { state.font = state.font === "cursiva" ? "normal" : "cursiva"; save(); applyFont(); toast(state.font === "cursiva" ? "Letra cursiva ✍️" : "Letra normal 🔤"); if (location.hash.startsWith("#/escribir")) route(); };

  /* ---------- Carlo (personaje animado, ilustración propia) ---------- */
  function carloSVG(opts = {}) {
    const wave = opts.wave !== false;
    return `<svg class="carlo" viewBox="0 0 200 250" aria-hidden="true">
      <ellipse class="halo" cx="100" cy="20" rx="44" ry="9" fill="none" stroke="#FFD54F" stroke-width="6"/>
      <rect x="64" y="208" width="30" height="34" rx="8" fill="#3F6FB5"/><rect x="106" y="208" width="30" height="34" rx="8" fill="#3F6FB5"/>
      <rect x="58" y="236" width="40" height="12" rx="6" fill="#ECEFF1"/><rect x="102" y="236" width="40" height="12" rx="6" fill="#ECEFF1"/>
      <path d="M56 150 q44 -18 88 0 v62 h-88z" fill="#D32F2F"/>
      <path d="M86 133 l14 18 14 -18 z" fill="#F7C9A3"/>
      <path d="M84 132 l16 20 -12 6 -10 -20z M116 132 l-16 20 12 6 10 -20z" fill="#B71C1C"/>
      <circle cx="100" cy="166" r="2.6" fill="#fff"/><circle cx="100" cy="176" r="2.6" fill="#fff"/>
      <rect x="40" y="152" width="20" height="50" rx="10" fill="#D32F2F" transform="rotate(12 50 152)"/>
      <circle cx="44" cy="204" r="10" fill="#F7C9A3"/>
      ${wave
        ? `<g class="arm-wave"><rect x="140" y="104" width="20" height="54" rx="10" fill="#D32F2F" transform="rotate(-28 150 156)"/><circle cx="170" cy="104" r="11" fill="#F7C9A3"/></g>`
        : `<rect x="140" y="152" width="20" height="50" rx="10" fill="#D32F2F" transform="rotate(-12 150 152)"/><circle cx="156" cy="204" r="10" fill="#F7C9A3"/>`}
      <rect x="90" y="118" width="20" height="20" rx="6" fill="#F7C9A3"/>
      <circle cx="54" cy="82" r="11" fill="#F7C9A3"/><circle cx="146" cy="82" r="11" fill="#F7C9A3"/>
      <ellipse cx="100" cy="78" rx="46" ry="50" fill="#F7C9A3"/>
      <path d="M54 72 C50 30 82 22 102 26 C130 24 152 40 146 74 C140 58 128 50 116 54 C108 44 92 46 84 54 C72 50 60 58 54 72Z" fill="#4E2E16"/>
      <path d="M70 66 q10 -6 18 -2 M112 64 q10 -4 18 2" stroke="#4E2E16" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse class="eye" cx="80" cy="82" rx="7" ry="9" fill="#3E2416"/><ellipse class="eye" cx="120" cy="82" rx="7" ry="9" fill="#3E2416"/>
      <circle cx="82.5" cy="79" r="2.4" fill="#fff"/><circle cx="122.5" cy="79" r="2.4" fill="#fff"/>
      <ellipse cx="68" cy="100" rx="8" ry="5" fill="#F48FB1" opacity=".6"/><ellipse cx="132" cy="100" rx="8" ry="5" fill="#F48FB1" opacity=".6"/>
      <path d="M96 92 q4 4 8 0" stroke="#D9A07A" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path class="mouth" d="M84 104 q16 14 32 0 q-16 6 -32 0z" fill="#B23A3A"/>
    </svg>`;
  }
  const carloSay = (text, sub = "") => `<div class="carlo-say"><div class="cw">${carloSVG({ wave: false })}</div><div class="bubble">${text}${sub ? `<small>${sub}</small>` : ""}</div></div>`;

  /* ---------- Voz de Carlo (español) ---------- */
  let voice = null;
  function pickVoice() {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const es = vs.filter(v => /^es[-_]/i.test(v.lang) || v.lang === "es");
    const pref = ["es-CO", "es-US", "es-MX", "es-419", "es-ES"];
    const male = es.find(v => /jorge|diego|pablo|raul|juan|carlos|alvaro|enrique|male|hombre/i.test(v.name));
    voice = male || pref.map(p => es.find(v => v.lang.replace("_", "-") === p)).find(Boolean) || es[0] || null;
  }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text, opts = {}) {
    return new Promise(resolve => {
      if (!("speechSynthesis" in window)) return resolve();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/[«»]/g, ""));
      u.lang = (voice && voice.lang) || "es-CO"; if (voice) u.voice = voice;
      u.rate = opts.rate || state.rate; u.pitch = 1.15;
      const bots = document.querySelectorAll(".carlo"); bots.forEach(b => b.classList.add("talking"));
      let done = false;
      const end = () => { if (done) return; done = true; bots.forEach(b => b.classList.remove("talking")); resolve(); };
      u.onend = end; u.onerror = end; setTimeout(end, 1500 + String(text).length * 95);
      speechSynthesis.speak(u);
    });
  }
  const stopSpeak = () => { if (window.speechSynthesis) speechSynthesis.cancel(); document.querySelectorAll(".carlo.talking").forEach(b => b.classList.remove("talking")); };

  /* ---------- Sonidos ---------- */
  let actx;
  function tone(freqs, dur = .12, type = "triangle") {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f; const t = actx.currentTime + i * dur;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + .02); });
    } catch (e) { /* sin audio */ }
  }
  const sfxOk = () => tone([660, 880, 1175], .1), sfxNo = () => tone([300, 220], .15, "sawtooth"), sfxWin = () => tone([523, 659, 784, 1047, 1319], .12);

  /* ---------- Grabadora: graba, escucha y comparte. NO guarda nada. ---------- */
  const canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const Mic = {
    stream: null, mr: null, raf: 0, urls: [],
    mime() { for (const m of ["audio/mp4", "audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/webm"]) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m; return ""; },
    async start(onLevel) {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const m = this.mime(); this.mr = m ? new MediaRecorder(this.stream, { mimeType: m }) : new MediaRecorder(this.stream);
      this.chunks = []; this.mr.ondataavailable = e => { if (e.data && e.data.size) this.chunks.push(e.data); };
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        const an = actx.createAnalyser(); an.fftSize = 512; actx.createMediaStreamSource(this.stream).connect(an);
        const buf = new Uint8Array(an.fftSize);
        const loop = () => { an.getByteTimeDomainData(buf); let mx = 0; for (const v of buf) mx = Math.max(mx, Math.abs(v - 128)); if (onLevel) onLevel(Math.min(1, mx / 64)); this.raf = requestAnimationFrame(loop); };
        loop();
      } catch (e) { /* sin medidor */ }
      this.mr.start(250);
    },
    stop() {
      return new Promise(resolve => {
        cancelAnimationFrame(this.raf);
        if (!this.mr || this.mr.state === "inactive") return resolve(null);
        this.mr.onstop = () => {
          const type = (this.mr.mimeType || "audio/webm").split(";")[0];
          const blob = new Blob(this.chunks, { type });
          this.release(); resolve(blob);
        };
        this.mr.stop();
      });
    },
    release() { cancelAnimationFrame(this.raf); if (this.stream) this.stream.getTracks().forEach(t => t.stop()); this.stream = null; },
    url(blob) { const u = URL.createObjectURL(blob); this.urls.push(u); return u; },
    forgetAll() { this.release(); this.urls.forEach(u => URL.revokeObjectURL(u)); this.urls = []; },
  };
  const extFor = type => type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";

  async function shareAudio(blob, base, text) {
    const file = new File([blob], `${base}.${extFor(blob.type)}`, { type: blob.type });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: base, text }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    // Plan B: descarga el audio y abre WhatsApp con el mensaje (se adjunta el audio a mano)
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener"), 600);
    toast("Se descargó el audio 🎧 Adjúntalo en WhatsApp");
  }

  /* Componente de grabación reutilizable */
  function mountRecorder(el, { title, hint = "", base, shareText, onDone }) {
    if (!canRecord) { el.innerHTML = `<div class="recorder"><h3>${title}</h3><p class="sub">Este navegador no permite grabar. Abre la app publicada (https) en Chrome o Safari.</p></div>`; return; }
    let blob = null, t0 = 0, timer = 0;
    const idle = () => {
      el.innerHTML = `<div class="recorder"><h3>${title}</h3>${hint ? `<p class="sub">${hint}</p>` : ""}
        <button class="btn rec-big" data-a="rec">🎤 Grabar</button>
        <p class="privacy">🔒 Tu voz no se guarda: solo la escuchas o la compartes.</p></div>`;
    };
    const recording = () => {
      el.innerHTML = `<div class="recorder"><h3>🔴 Grabando…</h3>
        <button class="btn rec-big recording" data-a="stop">⏹️ Terminar</button>
        <div class="rec-time">0:00</div><div class="meter"><i></i></div></div>`;
    };
    const ready = () => {
      const url = Mic.url(blob);
      el.innerHTML = `<div class="recorder"><h3>🎧 ¡Escúchate!</h3>
        <audio controls src="${url}"></audio>
        <div class="btn-row center">
          <button class="btn btn-green" data-a="play">▶️ Escuchar</button>
          <button class="btn btn-wa" data-a="share">📲 WhatsApp</button>
          <button class="btn btn-soft" data-a="again">🔁 Otra vez</button>
          <button class="btn btn-soft btn-small" data-a="del">🗑️ Borrar</button>
        </div><p class="privacy">🔒 Esta grabación desaparece al salir de esta pantalla.</p></div>`;
    };
    idle();
    el.onclick = async e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      const a = b.dataset.a;
      if (a === "rec" || a === "again") {
        stopSpeak();
        try {
          await Mic.start(l => { const m = el.querySelector(".meter i"); if (m) m.style.width = Math.round(l * 100) + "%"; });
          recording(); tone([880], .08); t0 = Date.now();
          timer = setInterval(() => {
            const s = Math.floor((Date.now() - t0) / 1000); const tm = el.querySelector(".rec-time"); if (tm) tm.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
            if (s >= 300) el.querySelector('[data-a="stop"]').click(); // máximo 5 minutos
          }, 250);
        } catch (err) { toast("Permite el micrófono 🎙️ (la app debe estar publicada con https)"); }
      }
      if (a === "stop") { clearInterval(timer); blob = await Mic.stop(); if (blob && blob.size) { ready(); if (onDone) onDone(); } else idle(); }
      if (a === "play") { const au = el.querySelector("audio"); au.currentTime = 0; au.play(); }
      if (a === "share") shareAudio(blob, base, shareText);
      if (a === "del") { blob = null; idle(); }
    };
  }

  /* ---------- Sílabas (reglas del español) ---------- */
  const VOW = "aeiouáéíóúü", STRONG = "aeoáéíóú";
  const INSEP = ["pl", "pr", "bl", "br", "cl", "cr", "dr", "fl", "fr", "gl", "gr", "tr", "kr", "kl"];
  function syllabify(word) {
    const w = word.toLowerCase(); const toks = [];
    for (let i = 0; i < w.length; i++) {
      const c = w[i], n = w[i + 1] || "";
      if ((c === "c" && n === "h") || (c === "l" && n === "l") || (c === "r" && n === "r")) { toks.push({ t: c + n, v: false }); i++; continue; }
      if ((c === "q" || c === "g") && n === "u" && "eiéí".includes(w[i + 2] || "_")) { toks.push({ t: c + n, v: false }); i++; continue; }
      if (c === "y") { toks.push({ t: c, v: i === w.length - 1 && i > 0 }); continue; }
      toks.push({ t: c, v: VOW.includes(c) });
    }
    const units = [];
    for (const tk of toks) {
      const last = units[units.length - 1];
      if (tk.v && last && last.v) { const a = last.t[last.t.length - 1]; if (!(STRONG.includes(a) && STRONG.includes(tk.t))) { last.t += tk.t; continue; } }
      units.push(Object.assign({}, tk));
    }
    const vi = units.map((u, i) => u.v ? i : -1).filter(i => i >= 0);
    if (vi.length <= 1) return [word];
    const parts = []; let start = 0;
    for (let k = 0; k < vi.length - 1; k++) {
      const a = vi[k], b = vi[k + 1]; const cons = units.slice(a + 1, b).map(u => u.t); const n = cons.length; let cut;
      if (n === 0) cut = b; else if (n === 1) cut = a + 1;
      else if (n === 2) cut = INSEP.includes(cons[0] + cons[1]) ? a + 1 : a + 2;
      else if (n === 3) cut = INSEP.includes(cons[1] + cons[2]) ? a + 2 : a + 3;
      else cut = a + 3;
      parts.push(units.slice(start, cut).map(u => u.t).join("")); start = cut;
    }
    parts.push(units.slice(start).map(u => u.t).join(""));
    let pos = 0; return parts.map(p => { const s = word.slice(pos, pos + p.length); pos += p.length; return s; });
  }

  /* ---------- Texto en pantalla: párrafos → frases → palabras tocables ---------- */
  const splitSentences = p => p.match(/[^.!?]+[.!?]+[»”]?|[^.!?]+$/g) || [p];
  function textHTML(text) {
    let si = 0;
    return text.split("\n").map(par => `<p>${splitSentences(par).map(s => `<span class="s" data-s="${si++}">${s.trim().replace(WORD_RE, m => `<span class="w">${m}</span>`)} </span>`).join("")}</p>`).join("");
  }
  const allSentences = text => text.split("\n").flatMap(splitSentences).map(s => s.trim()).filter(Boolean);
  function keyWords(item, n = 6) {
    const base = (item.w || []).slice();
    const auto = [...new Set((item.text.match(WORD_RE) || []).filter(x => x.length >= 4).map(x => x.toLowerCase()))].filter(x => !base.map(b => b.toLowerCase()).includes(x));
    return [...base, ...shuffle(auto)].slice(0, n);
  }

  /* =========================================================
     VISTAS
     ========================================================= */
  function viewHome() {
    const reads = Object.values(state.reads).reduce((a, b) => a + b, 0);
    app.innerHTML = `
      <section class="hello"><div class="cw">${carloSVG()}</div>
        <div><h1>¡Hola, ${esc(state.name)}!</h1><p>¿Qué quieres practicar hoy? Llevas ${reads} lecturas 📚</p></div></section>
      <div class="grid big">
        ${menu("#/leer", "📖", "Leer", "Cuentos, historias y párrafos", "#E53935")}
        ${menu("#/frases", "💬", "Frases", "¡Frases sin fin!", "#FB8C00")}
        ${menu("#/palabras", "🃏", "Palabras", "Tarjetas Filadelfia", "#8E24AA")}
        ${menu("#/letras", "🔤", "Letras y sílabas", "ma me mi mo mu", "#1E88E5")}
        ${menu("#/escribir", "✍️", "Escribir aquí", "Traza con tu dedo", "#00897B")}
        ${menu("#/cuaderno", "📓", "Mi cuaderno", "Dictado y copia con pausas", "#6D4C41")}
      </div>
      <div class="btn-row" style="justify-content:space-between;margin-top:20px">
        <button class="btn btn-soft btn-small" id="randomRead">🎲 Lectura sorpresa</button>
        <a class="btn btn-soft btn-small" href="#/papas">👨‍👩‍👧 Para papás</a></div>`;
    $("#randomRead").onclick = () => { location.hash = "#/leer/" + pick(TEXTS).id; };
  }
  const menu = (h, e, t, s, c) => `<a class="tile colored menu-tile" style="background:${c}" href="${h}"><div class="emo">${e}</div><div class="t">${t}</div><div class="s">${s}</div></a>`;

  /* ---------- Biblioteca ---------- */
  function viewLibrary() {
    const f = viewLibrary.f || { cat: "", lvl: 0 };
    const list = TEXTS.filter(t => (!f.cat || t.cat === f.cat) && (!f.lvl || t.lvl === f.lvl));
    app.innerHTML = `
      ${carloSay("¿Qué vamos a leer?", "Elige una lectura. Primero la lees en voz alta y luego me cuentas qué entendiste.")}
      <div class="chips" id="cats">
        <button class="chip ${!f.cat ? "on" : ""}" data-c="">Todo (${TEXTS.length})</button>
        ${Object.entries(CAT).map(([k, v]) => `<button class="chip ${f.cat === k ? "on" : ""}" data-c="${k}">${v[0]} ${v[1]}s (${TEXTS.filter(t => t.cat === k).length})</button>`).join("")}
      </div>
      <div class="chips" id="lvls">
        <button class="chip ${!f.lvl ? "on" : ""}" data-l="0">Todos los niveles</button>
        ${[1, 2, 3, 4, 5].map(l => `<button class="chip ${f.lvl === l ? "on" : ""}" data-l="${l}">Nivel ${l}</button>`).join("")}
      </div>
      <div class="grid big">${list.map(t => `
        <a class="tile text-tile" href="#/leer/${t.id}">
          <span class="lvl" style="background:${LVL_COL[t.lvl]}">N${t.lvl}</span>
          ${state.reads[t.id] ? `<span class="badge">✅ ${state.reads[t.id]}</span>` : ""}
          <div class="emo" style="margin-top:14px">${t.e}</div><div class="t">${esc(t.t)}</div><div class="s">${CAT[t.cat][0]} ${CAT[t.cat][1]}</div>
        </a>`).join("")}</div>
      <p class="sub" style="margin-top:14px">Nivel 1: vocales, m, p, s, l · Nivel 2: + t, n, d · Nivel 3: + r, c, b, f · Nivel 4: + g, j, v, ñ, ll, ch, h, y, z, q · Nivel 5: todo.</p>`;
    app.querySelectorAll("#cats .chip").forEach(c => c.onclick = () => { viewLibrary.f = Object.assign({}, f, { cat: c.dataset.c }); viewLibrary(); });
    app.querySelectorAll("#lvls .chip").forEach(c => c.onclick = () => { viewLibrary.f = Object.assign({}, f, { lvl: +c.dataset.l }); viewLibrary(); });
  }

  /* ---------- Sesión de lectura (metodología) ---------- */
  const STEPS = [["👂", "Escucha"], ["🎤", "Leo en voz alta"], ["🧠", "Mi resumen"], ["🔤", "Palabras"], ["✍️", "Escribo"]];
  function viewRead(id, stepArg) {
    const item = TEXTS.find(t => t.id === id); if (!item) return viewLibrary();
    let step = Math.max(0, Math.min(4, (+stepArg || 2) - 1));
    const done = new Set();
    const render = () => {
      Mic.forgetAll(); stopSpeak();
      app.innerHTML = `<div class="steps">${STEPS.map((s, i) => `<button class="step ${i === step ? "on" : done.has(i) ? "done" : ""}" data-st="${i}">${s[0]} ${i + 1}. ${s[1]}</button>`).join("")}</div><div id="stage"></div>`;
      app.querySelectorAll(".step").forEach(b => b.onclick = () => { step = +b.dataset.st; render(); });
      const stage = $("#stage");
      [stepListen, stepRead, stepSummary, stepWords, stepWrite][step](stage, item, () => { done.add(step); if (step < 4) { step++; render(); window.scrollTo(0, 0); } });
    };
    render();
  }
  const paperHTML = item => `<div class="paper"><h2>${item.e} <span class="txt">${esc(item.t)}</span></h2><div class="reading txt" id="reading">${textHTML(item.text)}</div></div>`;
  function wireWordTaps(root) {
    root.addEventListener("click", e => { const w = e.target.closest(".w"); if (!w) return; w.classList.add("hl"); speak(w.textContent).then(() => w.classList.remove("hl")); });
  }
  async function readAloud(root, onEach) {
    const spans = [...root.querySelectorAll(".s")];
    for (const s of spans) {
      if (!root.isConnected || readAloud.stop) break;
      spans.forEach(x => x.classList.remove("now")); s.classList.add("now"); s.scrollIntoView({ block: "center", behavior: "smooth" });
      if (onEach) onEach(s);
      await speak(s.textContent);
      await sleep(250);
    }
    spans.forEach(x => x.classList.remove("now"));
  }

  function stepListen(stage, item, next) {
    stage.innerHTML = `${carloSay("Primero escúchame leer 👂", "Sigue la lectura con tu dedito. Toca una palabra para escucharla.")}
      ${paperHTML(item)}
      <div class="btn-row center"><button class="btn btn-red" id="play">▶️ Carlo lee</button><button class="btn btn-soft" id="stop">⏹️ Parar</button><button class="btn btn-green" id="next">Ahora leo yo ➡️</button></div>`;
    const r = $("#reading"); wireWordTaps(r);
    $("#play").onclick = () => { readAloud.stop = false; readAloud(r); };
    $("#stop").onclick = () => { readAloud.stop = true; stopSpeak(); };
    $("#next").onclick = () => { readAloud.stop = true; next(); };
  }

  function stepRead(stage, item, next) {
    stage.innerHTML = `${carloSay(`¡Tu turno, ${esc(state.name)}! 🎤`, "Toca Grabar y lee en voz alta. Si no sabes una palabra, tócala y te ayudo.")}
      ${paperHTML(item)}
      <div class="btn-row center"><button class="btn btn-soft btn-small" id="guide">👆 Resaltar frase por frase</button></div>
      <div id="rec"></div>
      <div class="btn-row center"><button class="btn btn-green" id="next">Ya leí ➡️ Mi resumen</button></div>`;
    const r = $("#reading"); wireWordTaps(r);
    let gi = -1; const spans = [...r.querySelectorAll(".s")];
    $("#guide").onclick = () => { gi = (gi + 1) % spans.length; spans.forEach(x => x.classList.remove("now")); spans[gi].classList.add("now"); spans[gi].scrollIntoView({ block: "center", behavior: "smooth" }); $("#guide").textContent = "👆 Siguiente frase"; };
    mountRecorder($("#rec"), {
      title: "🎤 Me grabo leyendo", base: `${state.name}-lee-${item.id}`,
      shareText: `📖 ${state.name} leyó «${item.t}» en voz alta 🎤`,
      onDone: () => { state.reads[item.id] = (state.reads[item.id] || 0) + 1; save(); addStars(5); sfxWin(); confetti(); speak(pick(CHEERS)); },
    });
    $("#next").onclick = next;
  }

  function stepSummary(stage, item, next) {
    const qs = [...(item.q || []), ...QBASE].filter((v, i, a) => a.indexOf(v) === i).slice(0, 5);
    stage.innerHTML = `${carloSay("Cuéntame qué entendiste 🧠", "Puedes ayudarte con estas preguntas. Toca una para escucharla.")}
      <ul class="questions">${qs.map(q => `<li>${esc(q)}</li>`).join("")}</ul>
      <div id="rec"></div>
      <details class="panel"><summary><b>👀 Ver la lectura otra vez</b></summary><div class="reading txt" style="--lh:52px;font-size:26px">${textHTML(item.text)}</div></details>
      <div class="btn-row center"><button class="btn btn-green" id="next">Seguir ➡️ Palabras</button></div>`;
    app.querySelectorAll(".questions li").forEach(li => li.onclick = () => speak(li.textContent));
    setTimeout(() => speak(`Cuéntame qué entendiste de ${item.t}. ${qs[0]}`), 400);
    mountRecorder($("#rec"), {
      title: "🧠 Grabo mi resumen", hint: "Di quiénes aparecen, qué pasó y cómo terminó.", base: `${state.name}-resumen-${item.id}`,
      shareText: `🧠 Resumen de ${state.name} sobre «${item.t}»`,
      onDone: () => { state.summaries++; save(); addStars(3); sfxWin(); speak("¡Qué buen resumen!"); },
    });
    $("#next").onclick = next;
  }

  function stepWords(stage, item, next) { wordPractice(stage, keyWords(item, 6), { title: item.t, onEnd: next }); }

  function stepWrite(stage, item, next) {
    const words = keyWords(item, 4);
    stage.innerHTML = `${carloSay("¡Ahora a escribir! ✍️", "Puedes trazar palabras aquí o escribir en tu cuaderno con mi dictado.")}
      <div class="grid big">
        <a class="tile colored menu-tile" style="background:#00897B" href="#/escribir/palabras/${encodeURIComponent(words.join(","))}"><div class="emo">✍️</div><div class="t">Trazar palabras</div><div class="s">${esc(words.join(", "))}</div></a>
        <a class="tile colored menu-tile" style="background:#6D4C41" href="#/cuaderno/texto/${item.id}"><div class="emo">📓</div><div class="t">Mi cuaderno</div><div class="s">Dictado o copia de esta lectura</div></a>
      </div>
      <div class="btn-row center"><button class="btn btn-red" id="fin">🏁 Terminar lectura</button></div>`;
    $("#fin").onclick = () => { sfxWin(); confetti(); addStars(2); speak(`¡Terminaste! ${pick(CHEERS)}`); next(); later(() => { location.hash = "#/leer"; }, 2500); };
  }

  /* ---------- Práctica de palabras (Filadelfia: tarjeta → sílabas → armar) ---------- */
  function wordPractice(stage, words, { title = "", onEnd } = {}) {
    let i = 0;
    const show = () => {
      if (i >= words.length) return flashThenGame(stage, words, onEnd);
      const w = words[i]; const syl = syllabify(w);
      stage.innerHTML = `${carloSay(`Palabra ${i + 1} de ${words.length}`, "Toca la palabra y cada sílaba para escucharla")}
        <div class="word-card"><div class="word-big txt" id="wb">${esc(w)}</div>
          <div class="sylls">${syl.map(s => `<button class="syl txt">${esc(s)}</button>`).join("")}</div>
          <p class="sub">${syl.length} sílaba${syl.length > 1 ? "s" : ""}: ${syl.join(" - ")}</p></div>
        <div class="btn-row center"><button class="btn btn-soft" id="say">🔊 Escuchar</button><button class="btn btn-green" id="nx">Siguiente ➡️</button></div>`;
      const sayW = async () => { for (const s of syl) { await speak(s, { rate: .7 }); await sleep(120); } await speak(w); };
      $("#wb").onclick = () => speak(w); $("#say").onclick = sayW; setTimeout(sayW, 300);
      stage.querySelectorAll(".syl").forEach(b => b.onclick = () => speak(b.textContent, { rate: .7 }));
      $("#nx").onclick = () => { i++; show(); };
    };
    show();
  }
  async function flashThenGame(stage, words, onEnd) {
    stage.innerHTML = `${carloSay("¡Tarjetas rápidas! ⚡", "Mira y escucha cada palabra")}<div class="flash txt" id="fl"></div>`;
    for (const w of shuffle(words)) { const f = $("#fl"); if (!f) return; f.textContent = w; await speak(w); await sleep(500); }
    buildGame(stage, words.filter(w => syllabify(w).length > 1).slice(0, 4), onEnd);
  }
  function buildGame(stage, words, onEnd) {
    let i = 0;
    const next = () => {
      if (i >= words.length) { sfxWin(); confetti(); addStars(2); stage.innerHTML = `<div class="word-card"><div style="font-size:90px">🏆</div><h2>${pick(CHEERS)}</h2></div><div class="btn-row center"><button class="btn btn-green" id="end">Continuar ➡️</button></div>`; $("#end").onclick = () => onEnd && onEnd(); speak(pick(CHEERS)); return; }
      const w = words[i]; const syl = syllabify(w); let pos = 0;
      const tiles = shuffle(syl.map((s, k) => ({ s, k })));
      stage.innerHTML = `${carloSay("Arma la palabra 🧩", "Toca las sílabas en orden")}
        <div class="slots">${syl.map(() => `<div class="slot txt"></div>`).join("")}</div>
        <div class="tiles">${tiles.map((t, k) => `<button class="ltile txt" data-k="${k}">${esc(t.s)}</button>`).join("")}</div>
        <div class="feedback" id="fb"></div><div class="btn-row center"><button class="btn btn-soft btn-small" id="hear">🔊 Escuchar</button></div>`;
      $("#hear").onclick = () => speak(w); setTimeout(() => speak(w), 300);
      const slots = stage.querySelectorAll(".slot");
      stage.querySelectorAll(".ltile").forEach(b => b.onclick = () => {
        const t = tiles[+b.dataset.k];
        if (t.s === syl[pos]) {
          slots[pos].textContent = t.s; slots[pos].classList.add("filled"); b.classList.add("used"); pos++; speak(t.s, { rate: .75 });
          if (pos === syl.length) { sfxOk(); addStars(1); $("#fb").className = "feedback ok"; $("#fb").textContent = `¡${w}! ${pick(CHEERS)}`; setTimeout(() => speak(w), 500); i++; later(next, 2000); }
        } else { b.classList.add("bad"); sfxNo(); setTimeout(() => b.classList.remove("bad"), 450); }
      });
    };
    if (!words.length) return onEnd && onEnd();
    next();
  }

  /* ---------- Frases sin fin ---------- */
  function newPhrase(lvl) {
    // mezcla frases escritas a mano con frases generadas del nivel
    if (Math.random() < .5) return pick(FRASES[lvl]);
    const g = GEN[lvl]; return `${pick(g.s)} ${pick(g.p)}`;
  }
  function viewPhrases() {
    let lvl = state.genLevel, phrase = newPhrase(lvl), count = 0;
    const render = () => {
      app.innerHTML = `${carloSay("¡Frases sin fin! 💬", "Léela en voz alta. Luego toca «Otra frase».")}
        <div class="chips">${[1, 2, 3, 4, 5].map(l => `<button class="chip ${l === lvl ? "on" : ""}" data-l="${l}">Nivel ${l}</button>`).join("")}</div>
        <div class="paper"><div class="phrase-big reading txt" id="ph">${textHTML(phrase)}</div></div>
        <div class="btn-row center">
          <button class="btn btn-soft" id="hear">🔊 Carlo la lee</button>
          <button class="btn btn-yellow" id="sy">🔤 Sílabas</button>
          <button class="btn btn-red" id="nx">➡️ Otra frase</button>
          <a class="btn btn-soft" href="#/cuaderno/frase/${encodeURIComponent(phrase)}">📓 Al cuaderno</a></div>
        <div id="rec"></div><p class="sub" style="text-align:center">Frases leídas hoy: ${count}</p>`;
      wireWordTaps($("#ph"));
      app.querySelectorAll(".chip").forEach(c => c.onclick = () => { lvl = +c.dataset.l; state.genLevel = lvl; save(); phrase = newPhrase(lvl); render(); });
      $("#hear").onclick = () => speak(phrase);
      $("#sy").onclick = () => { $("#ph").innerHTML = (phrase.match(/\S+/g) || []).map(tok => tok.replace(WORD_RE, m => syllabify(m).join("-"))).join(" "); };
      $("#nx").onclick = () => { count++; addStars(1); phrase = newPhrase(lvl); render(); };
      mountRecorder($("#rec"), { title: "🎤 Me grabo leyendo la frase", base: `${state.name}-frase`, shareText: `💬 ${state.name} leyó: «${phrase}»` });
    };
    render();
  }

  /* ---------- Palabras Filadelfia ---------- */
  function viewWordSets() {
    app.innerHTML = `${carloSay("Tarjetas de palabras 🃏", "Método Filadelfia: mira la palabra completa, escúchala y repítela. ¡3 veces al día!")}
      <div class="grid">${WORDSETS.map(s => `<a class="tile" href="#/palabras/${s.id}">${state.wordSessions[s.id] ? `<span class="badge">✅ ${state.wordSessions[s.id]}</span>` : ""}<div class="emo">${s.e}</div><div class="t">${s.t}</div><div class="s">${s.w.length} palabras</div></a>`).join("")}</div>`;
  }
  function viewWordSet(id) {
    const set = WORDSETS.find(s => s.id === id); if (!set) return viewWordSets();
    const groups = [set.w.slice(0, 5), set.w.slice(5, 10)];
    app.innerHTML = `${carloSay(`${set.e} ${set.t}`, "Elige qué hacer")}
      <div class="grid big">
        <button class="tile colored menu-tile" style="background:#8E24AA" data-g="0"><div class="emo">⚡</div><div class="t">Tarjetas 1</div><div class="s txt">${groups[0].map(x => x[0]).join(", ")}</div></button>
        <button class="tile colored menu-tile" style="background:#5E35B1" data-g="1"><div class="emo">⚡</div><div class="t">Tarjetas 2</div><div class="s txt">${groups[1].map(x => x[0]).join(", ")}</div></button>
        <button class="tile colored menu-tile" style="background:#E53935" id="find"><div class="emo">🔎</div><div class="t">¿Dónde dice…?</div><div class="s">Encuentra la palabra</div></button>
        <button class="tile colored menu-tile" style="background:#1E88E5" id="pic"><div class="emo">🖼️</div><div class="t">Palabra y dibujo</div><div class="s">Lee y elige el dibujo</div></button>
        <button class="tile colored menu-tile" style="background:#43A047" id="syl"><div class="emo">🧩</div><div class="t">Sílabas</div><div class="s">Separa y arma</div></button>
        <a class="tile colored menu-tile" style="background:#00897B" href="#/escribir/palabras/${encodeURIComponent(set.w.map(x => x[0]).join(","))}"><div class="emo">✍️</div><div class="t">Escribir</div><div class="s">Trázalas</div></a>
      </div>`;
    app.querySelectorAll("[data-g]").forEach(b => b.onclick = () => flashSession(set, groups[+b.dataset.g]));
    $("#find").onclick = () => choiceGame(set, "find");
    $("#pic").onclick = () => choiceGame(set, "pic");
    $("#syl").onclick = () => { const st = document.createElement("div"); app.innerHTML = ""; app.appendChild(st); wordPractice(st, shuffle(set.w.map(x => x[0])).slice(0, 5), { onEnd: () => viewWordSet(id) }); };
  }
  async function flashSession(set, group) {
    const order = shuffle(group);
    app.innerHTML = `<div class="progress"><i id="pg"></i></div><div class="flash txt" id="fl"></div><div class="btn-row center"><button class="btn btn-soft" id="stopF">⏹️ Parar</button></div>`;
    let stop = false; $("#stopF").onclick = () => { stop = true; viewWordSet(set.id); };
    for (let k = 0; k < order.length; k++) {
      if (stop || !$("#fl")) return;
      $("#fl").textContent = order[k][0]; $("#pg").style.width = ((k + 1) / order.length * 100) + "%";
      await speak(order[k][0]); await sleep(900);
    }
    if (stop || !$("#fl")) return;
    state.wordSessions[set.id] = (state.wordSessions[set.id] || 0) + 1; save(); addStars(2); sfxWin(); confetti();
    app.innerHTML = `${carloSay("¡Muy bien! ⭐", "Ahora repítelas tú en voz alta")}
      <div class="grid">${order.map(x => `<button class="tile" data-w="${esc(x[0])}"><div class="emo">${x[1]}</div><div class="t txt">${esc(x[0])}</div></button>`).join("")}</div>
      <div class="btn-row center"><button class="btn btn-red" id="again">🔁 Otra vez</button><button class="btn btn-soft" id="back">⬅️ Volver</button></div>`;
    app.querySelectorAll("[data-w]").forEach(b => b.onclick = () => speak(b.dataset.w));
    $("#again").onclick = () => flashSession(set, group); $("#back").onclick = () => viewWordSet(set.id);
  }
  function choiceGame(set, mode) {
    const words = shuffle(set.w); let i = 0, stars = 0; const N = Math.min(8, words.length);
    const next = () => {
      if (i >= N) { addStars(2); sfxWin(); confetti(); app.innerHTML = `<div class="word-card"><div style="font-size:90px">🏆</div><h2>${pick(CHEERS)}</h2><p class="sub">Acertaste ${stars} de ${N}</p></div><div class="btn-row center"><button class="btn btn-red" id="again">🔁 Otra vez</button><button class="btn btn-soft" id="back">⬅️ Volver</button></div>`; $("#again").onclick = () => choiceGame(set, mode); $("#back").onclick = () => viewWordSet(set.id); return; }
      const target = words[i]; const opts = shuffle([target, ...shuffle(set.w.filter(x => x !== target)).slice(0, 2)]); let tries = 0;
      app.innerHTML = `<div class="progress"><i style="width:${i / N * 100}%"></i></div>
        ${mode === "find" ? carloSay(`¿Dónde dice «${esc(target[0])}»?`, "Escucha y toca la palabra") : `<div class="word-card"><div class="word-big txt">${esc(target[0])}</div><p class="sub">Lee la palabra y toca el dibujo</p></div>`}
        <div class="options" style="margin-top:14px">${opts.map((o, k) => `<button class="opt ${mode === "pic" ? "emo" : "txt"}" data-k="${k}">${mode === "pic" ? o[1] : esc(o[0])}</button>`).join("")}</div><div class="feedback" id="fb"></div>
        <div class="btn-row center"><button class="btn btn-soft btn-small" id="hear">🔊 Escuchar</button></div>`;
      $("#hear").onclick = () => speak(target[0]); if (mode === "find") setTimeout(() => speak(`¿Dónde dice ${target[0]}?`), 300);
      app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
        const o = opts[+b.dataset.k];
        if (o === target) { b.classList.add("good"); sfxOk(); if (!tries) { stars++; addStars(1); } $("#fb").className = "feedback ok"; $("#fb").textContent = pick(CHEERS); speak(target[0]); app.querySelectorAll(".opt").forEach(x => x.disabled = true); i++; later(next, 1400); }
        else { tries++; b.classList.add("bad"); sfxNo(); setTimeout(() => b.classList.remove("bad"), 450); $("#fb").className = "feedback no"; $("#fb").textContent = "¡Intenta otra vez!"; }
      });
    };
    next();
  }

  /* ---------- Letras y sílabas ---------- */
  const VOWELS = ["a", "e", "i", "o", "u"];
  function syllFamily(l) {
    const special = {
      c: ["ca", "que", "qui", "co", "cu"], g: ["ga", "gue", "gui", "go", "gu"], q: ["que", "qui"], h: ["ha", "he", "hi", "ho", "hu"], k: ["ka", "ke", "ki", "ko", "ku"],
      "bl br": ["bla", "ble", "bli", "blo", "blu", "bra", "bre", "bri", "bro", "bru"], "pl pr": ["pla", "ple", "pli", "plo", "plu", "pra", "pre", "pri", "pro", "pru"],
      "cl cr": ["cla", "cle", "cli", "clo", "clu", "cra", "cre", "cri", "cro", "cru"], "fl fr": ["fla", "fle", "fli", "flo", "flu", "fra", "fre", "fri", "fro", "fru"],
      "gl gr": ["gla", "gle", "gli", "glo", "glu", "gra", "gre", "gri", "gro", "gru"], "tr dr": ["tra", "tre", "tri", "tro", "tru", "dra", "dre", "dri", "dro", "dru"],
    };
    if (VOWELS.includes(l)) return ["a", "e", "i", "o", "u"];
    if (special[l]) return special[l];
    return VOWELS.map(v => l + v);
  }
  function viewLetters() {
    app.innerHTML = `${carloSay("Letras y sílabas 🔤", "Toca una letra para ver cómo se escribe en letra normal y en cursiva")}
      <div class="grid">${LETTERS.map((L, i) => `<a class="tile" href="#/letras/${i}"><div class="emo" style="font-size:30px">${L.e}</div>
        <div class="t" style="font-family:var(--print);font-size:34px">${L.l}</div><div class="s" style="font-family:var(--cursive);font-size:22px;font-weight:300;line-height:1.6">${L.l}</div></a>`).join("")}</div>`;
  }
  function viewLetter(n) {
    const L = LETTERS[+n]; if (!L) return viewLetters();
    const main = L.l.split(" ")[0]; const up = main[0].toUpperCase() + main.slice(1);
    const fam = syllFamily(L.l);
    const inverse = L.l.length === 1 && !VOWELS.includes(L.l) && !"hqkñ".includes(L.l) ? VOWELS.map(v => v + L.l) : [];
    app.innerHTML = `
      <div class="letter-hero">
        <div><div class="lp">${esc(up)} ${esc(main)}</div><div class="lab">Letra normal</div></div>
        <div><div class="lc">${esc(up)} ${esc(main)}</div><div class="lab">Letra cursiva</div></div>
        <button class="btn btn-soft" id="sayL">🔊</button>
      </div>
      <h2 class="section-title">🧩 Sílabas</h2>
      <div class="syl-table">${fam.map(s => `<button class="txt">${s}</button>`).join("")}</div>
      ${inverse.length ? `<p class="sub" style="margin-top:10px">Sílabas inversas</p><div class="syl-table">${inverse.map(s => `<button class="txt">${s}</button>`).join("")}</div>` : ""}
      <h2 class="section-title">📝 Palabras</h2>
      <div class="grid">${L.w.map(w => `<button class="tile" data-w="${esc(w)}"><div class="t txt" style="font-size:30px">${esc(w)}</div><div class="s">${syllabify(w).join(" - ")}</div></button>`).join("")}</div>
      <div class="btn-row center" style="margin-top:16px">
        <a class="btn" style="background:#00897B" href="#/escribir/letra/${encodeURIComponent(up + main + " " + main + main + main)}">✍️ Trazar la letra</a>
        <a class="btn" style="background:#00897B" href="#/escribir/palabras/${encodeURIComponent(L.w.join(","))}">✍️ Trazar palabras</a>
        <a class="btn" style="background:#6D4C41" href="#/cuaderno/silabas/${+n}">📓 Dictado de sílabas</a>
        ${+n < LETTERS.length - 1 ? `<a class="btn btn-red" href="#/letras/${+n + 1}">Siguiente letra ➡️</a>` : ""}</div>`;
    $("#sayL").onclick = () => speak(`La ${main}. ${L.w[0]}`);
    app.querySelectorAll(".syl-table button").forEach(b => b.onclick = () => speak(b.textContent, { rate: .7 }));
    app.querySelectorAll("[data-w]").forEach(b => b.onclick = async () => { const w = b.dataset.w; for (const s of syllabify(w)) { await speak(s, { rate: .7 }); } speak(w); });
  }

  /* ---------- Escribir en la app: trazar con el dedo ---------- */
  function viewWrite(kind, payload) {
    if (!kind) {
      const sets = [
        ["letra", "🔤", "Vocales", "Aa Ee Ii Oo Uu", "Aa Ee Ii Oo Uu"], ["letra", "🅼", "Letras m p s l", "m p s l", "mm pp ss ll"],
        ["silabas", "🧩", "Sílabas", "ma me mi mo mu", "ma,me,mi,mo,mu,pa,pe,pi,po,pu,sa,se,si,so,su,la,le,li,lo,lu"],
        ["palabras", "📝", "Palabras", "mamá, papá, sol…", "mamá,papá,sol,oso,mesa,luna,casa,perro,gato,flor"],
        ["palabras", "👨‍👩‍👧", "Mi familia", "mamá, papá, abuela…", "mamá,papá,abuela,abuelo,bebé,hermana,familia"],
        ["frase", "💬", "Frases", "Mi mamá me ama.", FRASES[1].concat(FRASES[2]).slice(0, 12).join("|")],
        ["palabras", "📛", "Mi nombre", state.name, `${state.name},${state.name.toLowerCase()}`],
      ];
      app.innerHTML = `${carloSay("¡A escribir con el dedo! ✍️", `Traza encima de las letras grises. Ahora estás en letra ${state.font}: cámbiala arriba.`)}
        <div class="grid big">${sets.map(s => `<a class="tile" href="#/escribir/${s[0]}/${encodeURIComponent(s[4])}"><div class="emo">${s[1]}</div><div class="t">${s[2]}</div><div class="s txt" style="font-size:18px">${esc(s[3])}</div></a>`).join("")}</div>`;
      return;
    }
    const raw = decodeURIComponent(payload || "");
    const items = kind === "frase" ? raw.split("|") : kind === "letra" ? raw.split(" ") : raw.split(",");
    let i = 0;
    const render = () => {
      if (i >= items.length) { sfxWin(); confetti(); app.innerHTML = `<div class="word-card"><div style="font-size:90px">🏆</div><h2>¡Terminaste de escribir!</h2></div><div class="btn-row center"><button class="btn btn-red" id="again">🔁 Otra vez</button><a class="btn btn-soft" href="#/escribir">Más para escribir</a></div>`; $("#again").onclick = () => { i = 0; render(); }; return; }
      const text = items[i].trim();
      app.innerHTML = `<div class="progress"><i style="width:${i / items.length * 100}%"></i></div>
        ${carloSay(`Escribe: <span class="txt" style="color:var(--red)">${esc(text)}</span>`, "1) Mira cómo se escribe 👀  2) Traza encima con tu dedo")}
        <div class="trace-wrap" id="tw"></div>
        <div class="btn-row center">
          <button class="btn btn-yellow" id="show">👀 Mira cómo</button>
          <button class="btn btn-soft" id="clear">🧽 Borrar</button>
          <button class="btn btn-soft" id="guide">👻 Sin guía</button>
          <div class="colors" id="cols">${["#1E3A8A", "#E53935", "#2E7D32", "#8E24AA"].map((c, k) => `<button style="background:${c}" class="${k ? "" : "on"}" data-c="${c}"></button>`).join("")}</div>
          <button class="btn btn-green" id="ok">✅ ¡Listo!</button></div>
        <div class="stars3" id="st"></div>`;
      const tr = Tracer($("#tw"), text);
      $("#show").onclick = () => { tr.demo(); speak(text); };
      $("#clear").onclick = () => { tr.clear(); $("#st").textContent = ""; };
      $("#guide").onclick = e => { const on = tr.toggleGuide(); e.target.textContent = on ? "👻 Sin guía" : "👁️ Con guía"; };
      app.querySelectorAll("#cols button").forEach(b => b.onclick = () => { app.querySelectorAll("#cols button").forEach(x => x.classList.remove("on")); b.classList.add("on"); tr.color(b.dataset.c); });
      $("#ok").onclick = () => {
        const sc = tr.score(); const n = sc >= .72 ? 3 : sc >= .5 ? 2 : sc >= .3 ? 1 : 0;
        $("#st").textContent = n ? "⭐".repeat(n) + "☆".repeat(3 - n) : "Intenta trazar encima de las letras grises 💪";
        if (n) { sfxOk(); addStars(n); state.traces++; save(); speak(n === 3 ? "¡Perfecto!" : pick(CHEERS)); later(() => { i++; render(); }, 1600); } else sfxNo();
      };
      setTimeout(() => speak(text), 300);
    };
    render();
  }

  /* Tracer: renglones + modelo gris + trazo con el dedo + evaluación */
  function Tracer(wrap, text) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = wrap.clientWidth - 20, H = Math.max(220, Math.min(320, Math.round(W * .36)));
    const mk = () => { const c = document.createElement("canvas"); c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px"; return c; };
    const base = mk(), ink = mk(); ink.className = "layer";
    wrap.style.height = H + 20 + "px"; wrap.append(base, ink);
    const bx = base.getContext("2d"), ix = ink.getContext("2d");
    bx.scale(dpr, dpr); ix.scale(dpr, dpr);
    const cursive = state.font === "cursiva";
    const family = cursive ? '"Playwrite CO"' : '"Andika"';
    const weight = cursive ? 300 : 400;
    let strokes = [], cur = null, color = "#1E3A8A", guide = true, size = 100, baseY = H * .66, xh = 0, textX = 0;
    const fontStr = s => `${weight} ${s}px ${family}, ${cursive ? "cursive" : "sans-serif"}`;
    function layout() {
      size = H * (cursive ? .38 : .5);
      bx.font = fontStr(size);
      let w = bx.measureText(text).width;
      if (w > W * .9) { size *= (W * .9) / w; bx.font = fontStr(size); w = bx.measureText(text).width; }
      textX = (W - w) / 2; xh = size * .48; baseY = H * (cursive ? .62 : .68);
    }
    function lines() {
      bx.clearRect(0, 0, W, H);
      bx.fillStyle = "#FFFDF6"; bx.fillRect(0, 0, W, H);
      bx.strokeStyle = "#9EC5F2"; bx.lineWidth = 2;
      bx.beginPath(); bx.moveTo(0, baseY); bx.lineTo(W, baseY); bx.stroke();
      bx.beginPath(); bx.moveTo(0, baseY - xh); bx.lineTo(W, baseY - xh); bx.stroke();
      bx.setLineDash([8, 8]); bx.strokeStyle = "#CFE0F5";
      bx.beginPath(); bx.moveTo(0, baseY - xh * 2.1); bx.lineTo(W, baseY - xh * 2.1); bx.stroke();
      bx.beginPath(); bx.moveTo(0, baseY + xh); bx.lineTo(W, baseY + xh); bx.stroke();
      bx.setLineDash([]);
    }
    function drawModel(col = "#D9D2E9") { bx.font = fontStr(size); bx.fillStyle = col; bx.textBaseline = "alphabetic"; bx.fillText(text, textX, baseY); }
    function paint() { lines(); if (guide) drawModel(); }
    function redrawInk() {
      ix.clearRect(0, 0, W, H); ix.lineCap = "round"; ix.lineJoin = "round";
      for (const s of strokes) { ix.strokeStyle = s.c; ix.lineWidth = s.w; ix.beginPath(); s.p.forEach((p, k) => k ? ix.lineTo(p[0], p[1]) : ix.moveTo(p[0], p[1])); if (s.p.length === 1) ix.lineTo(s.p[0][0] + .1, s.p[0][1]); ix.stroke(); }
    }
    const penW = () => Math.max(7, size * (cursive ? .07 : .09));
    const pos = e => { const r = ink.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    ink.addEventListener("pointerdown", e => { e.preventDefault(); ink.setPointerCapture(e.pointerId); cur = { c: color, w: penW(), p: [pos(e)] }; strokes.push(cur); redrawInk(); });
    ink.addEventListener("pointermove", e => { if (!cur) return; cur.p.push(pos(e)); redrawInk(); });
    const up = () => { cur = null; };
    ink.addEventListener("pointerup", up); ink.addEventListener("pointercancel", up);
    const ready = (document.fonts && document.fonts.load) ? document.fonts.load(fontStr(80), text).catch(() => {}) : Promise.resolve();
    layout(); paint();
    ready.then(() => { layout(); paint(); });
    // Mide qué tanto del modelo cubrió y qué tanto del trazo cayó cerca del modelo
    function score() {
      if (!strokes.length) return 0;
      const sw = 3; const cw = Math.ceil(W / sw), ch = Math.ceil(H / sw);
      const off = (fn) => { const c = document.createElement("canvas"); c.width = cw; c.height = ch; const x = c.getContext("2d"); x.scale(1 / sw, 1 / sw); fn(x); return x.getImageData(0, 0, cw, ch).data; };
      const model = off(x => { x.font = fontStr(size); x.fillStyle = "#000"; x.fillText(text, textX, baseY); });
      const modelFat = off(x => { x.font = fontStr(size); x.fillStyle = "#000"; x.strokeStyle = "#000"; x.lineWidth = penW() * 1.6; x.lineJoin = "round"; x.strokeText(text, textX, baseY); x.fillText(text, textX, baseY); });
      const drawn = off(x => { x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#000"; for (const s of strokes) { x.lineWidth = s.w * 2.4; x.beginPath(); s.p.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); } });
      const thin = off(x => { x.lineCap = "round"; x.strokeStyle = "#000"; for (const s of strokes) { x.lineWidth = s.w; x.beginPath(); s.p.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); } });
      let m = 0, mc = 0, d = 0, dc = 0;
      for (let k = 3; k < model.length; k += 4) {
        if (model[k] > 60) { m++; if (drawn[k] > 60) mc++; }
        if (thin[k] > 60) { d++; if (modelFat[k] > 60) dc++; }
      }
      const coverage = m ? mc / m : 0, accuracy = d ? dc / d : 0;
      return Math.min(coverage, accuracy * 1.05);
    }
    async function demo() {
      const t0 = performance.now(), dur = 2600;
      return new Promise(res => {
        const step = now => {
          const k = Math.min(1, (now - t0) / dur);
          paint(); bx.save(); bx.beginPath(); bx.rect(0, 0, textX + (W - textX * 2) * k, H); bx.clip(); drawModel("#E53935"); bx.restore();
          if (k < 1) requestAnimationFrame(step); else setTimeout(() => { paint(); res(); }, 700);
        };
        requestAnimationFrame(step);
      });
    }
    return {
      clear() { strokes = []; redrawInk(); }, color(c) { color = c; }, score, demo,
      toggleGuide() { guide = !guide; paint(); return guide; },
    };
  }

  /* ---------- Escribir en el cuaderno (dictado / copia con pausas) ---------- */
  function cuadernoSource(kind, payload) {
    if (kind === "texto") { const t = TEXTS.find(x => x.id === payload); if (t) return { title: t.t, text: t.text.replace(/\n/g, " ") }; }
    if (kind === "frase") return { title: "Frase", text: decodeURIComponent(payload) };
    if (kind === "silabas") { const L = LETTERS[+payload]; if (L) return { title: `Sílabas de la ${L.l}`, text: syllFamily(L.l).join(" "), chunk: "palabra" }; }
    return null;
  }
  function viewCuaderno(kind, payload) {
    let src = kind ? cuadernoSource(kind, payload) : null;
    const cfg = Object.assign({ mode: "dictado", chunk: "grupo", speed: "medio", auto: true }, state.cuaderno || {});
    if (src && src.chunk) cfg.chunk = src.chunk;
    const sources = [
      ["Palabras sueltas", () => ({ title: "Palabras", text: shuffle(WORDSETS.flatMap(s => s.w.map(x => x[0]))).slice(0, 8).join(" "), chunk: "palabra" })],
      ["Frase nivel 1–2", () => ({ title: "Frase", text: pick(FRASES[pick([1, 2])]) })],
      ["Frase nivel 3–5", () => ({ title: "Frase", text: pick(FRASES[pick([3, 4, 5])]) })],
      ["3 frases", () => ({ title: "Frases", text: shuffle(FRASES[state.genLevel]).slice(0, 3).join(" ") })],
      ["Párrafo corto", () => { const t = pick(TEXTS.filter(x => x.cat === "parrafo")); return { title: t.t, text: t.text.replace(/\n/g, " ") }; }],
      ["Sílabas", () => { const n = 5 + Math.floor(Math.random() * 10); const L = LETTERS[n]; return { title: `Sílabas de la ${L.l}`, text: syllFamily(L.l).join(" "), chunk: "palabra" }; }],
    ];
    const seg = (key, opts) => `<div class="seg" data-key="${key}">${opts.map(([v, l]) => `<button class="${cfg[key] === v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>`;
    const render = () => {
      app.innerHTML = `${carloSay("Escribe en tu cuaderno 📓", "Yo te dicto o te muestro el texto por partes y espero a que termines.")}
        <div class="setting"><h3>1. ¿Qué vas a escribir?</h3>
          ${src ? `<p class="txt" style="font-size:24px;line-height:1.6">${esc(src.text)}</p>` : `<p class="sub">Elige una opción 👇</p>`}
          <div class="seg">${sources.map((s, k) => `<button data-src="${k}">${s[0]}</button>`).join("")}</div></div>
        <div class="setting"><h3>2. ¿Cómo?</h3>${seg("mode", [["dictado", "🙉 Dictado (no veo el texto)"], ["copia", "👀 Copia (veo el texto)"]])}</div>
        <div class="setting"><h3>3. ¿De a cuánto?</h3>${seg("chunk", [["palabra", "Palabra por palabra"], ["grupo", "De a 3 palabras"], ["frase", "Frase completa"]])}</div>
        <div class="setting"><h3>4. Tiempo para escribir</h3>${seg("speed", [["lento", "🐢 Lento"], ["medio", "🙂 Normal"], ["rapido", "🐇 Rápido"]])}
          <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:700"><input type="checkbox" id="auto" ${cfg.auto ? "checked" : ""} style="width:24px;height:24px"> Avanzar solo (si no, espero a que toques «Ya lo escribí»)</label></div>
        <div class="btn-row center"><button class="btn btn-red" id="go" ${src ? "" : "disabled"}>▶️ ¡Empezar!</button></div>`;
      app.querySelectorAll("[data-src]").forEach(b => b.onclick = () => { src = sources[+b.dataset.src][1](); if (src.chunk) cfg.chunk = src.chunk; render(); });
      app.querySelectorAll(".seg[data-key]").forEach(g => g.querySelectorAll("button").forEach(b => b.onclick = () => { cfg[g.dataset.key] = b.dataset.v; render(); }));
      $("#auto").onchange = e => { cfg.auto = e.target.checked; };
      $("#go").onclick = () => { state.cuaderno = cfg; save(); runDictation(src, cfg); };
    };
    render();
  }
  function chunksOf(text, mode) {
    if (mode === "frase") return allSentences(text);
    const words = text.match(/\S+/g) || [];
    if (mode === "palabra") return words;
    const out = []; for (let i = 0; i < words.length; i += 3) out.push(words.slice(i, i + 3).join(" ")); return out;
  }
  function runDictation(src, cfg) {
    const parts = chunksOf(src.text, cfg.chunk);
    const perLetter = { lento: 1.8, medio: 1.3, rapido: .9 }[cfg.speed];
    let i = 0, paused = false, remain = 0, total = 0, tick = 0;
    const R = 56, C = 2 * Math.PI * R;
    const render = () => {
      clearInterval(tick);
      if (i >= parts.length) return review();
      const part = parts[i]; const letters = part.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü]/g, "").length;
      total = remain = Math.max(4, Math.round(3 + letters * perLetter));
      app.innerHTML = `<div class="dict">
        <div class="progress"><i style="width:${i / parts.length * 100}%"></i></div>
        ${carloSay(cfg.mode === "dictado" ? "Escucha y escribe 🙉" : "Copia en tu cuaderno 👀", `Parte ${i + 1} de ${parts.length}`)}
        <div class="dict-chunk txt ${cfg.mode === "dictado" ? "hidden-text" : ""}" id="dc">${esc(part)}</div>
        ${cfg.auto ? `<div class="ring"><svg viewBox="0 0 130 130"><circle cx="65" cy="65" r="${R}" stroke="#F1E6E6" stroke-width="12" fill="none"/><circle id="arc" cx="65" cy="65" r="${R}" stroke="#E53935" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><div class="num" id="num">${remain}</div></div>` : ""}
        <div class="btn-row center">
          <button class="btn btn-soft" id="rep">🔁 Repetir</button>
          ${cfg.auto ? `<button class="btn btn-yellow" id="pause">⏸️ Pausa</button>` : ""}
          ${cfg.mode === "dictado" ? `<button class="btn btn-soft" id="peek">👀 Ver</button>` : ""}
          <button class="btn btn-green" id="next">✅ Ya lo escribí</button></div></div>`;
      const say = () => speak(part, { rate: Math.max(.6, state.rate - .15) });
      say();
      $("#rep").onclick = say;
      $("#next").onclick = () => { i++; render(); };
      const pk = $("#peek"); if (pk) pk.onclick = () => $("#dc").classList.toggle("hidden-text");
      if (cfg.auto) {
        paused = false;
        $("#pause").onclick = e => { paused = !paused; e.target.textContent = paused ? "▶️ Seguir" : "⏸️ Pausa"; if (paused) stopSpeak(); };
        tick = setInterval(() => {
          if (paused || !$("#num")) return;
          remain--; $("#num").textContent = Math.max(0, remain); $("#arc").style.strokeDashoffset = C * (1 - remain / total);
          if (remain === Math.floor(total / 2) && cfg.mode === "dictado") say();
          if (remain <= 0) { clearInterval(tick); tone([700], .08); i++; later(render, 400); }
        }, 1000);
      }
    };
    const review = () => {
      state.dictations++; save(); addStars(4); sfxWin(); confetti(["📓", "✏️", "⭐"]);
      app.innerHTML = `${carloSay("¡Terminaste! Ahora revisa tu cuaderno 🔍", "Compara letra por letra. Si algo quedó distinto, corrígelo con cariño.")}
        <div class="paper"><div class="review txt">${esc(src.text)}</div></div>
        <div class="btn-row center"><button class="btn btn-soft" id="hear">🔊 Escuchar todo</button><button class="btn btn-red" id="again">🔁 Otra vez</button><a class="btn btn-soft" href="#/cuaderno">📓 Otro texto</a></div>`;
      $("#hear").onclick = () => speak(src.text);
      $("#again").onclick = () => { i = 0; render(); };
      speak(pick(CHEERS));
    };
    render();
    // detener el temporizador si sale de la pantalla
    const stopper = () => { clearInterval(tick); window.removeEventListener("hashchange", stopper); };
    window.addEventListener("hashchange", stopper);
  }

  /* ---------- Estrellas y papás ---------- */
  function viewStars() {
    const reads = Object.values(state.reads).reduce((a, b) => a + b, 0);
    app.innerHTML = `${carloSay(`¡${state.stars} estrellas! ⭐`, pick(CHEERS))}
      <div class="big-stats">
        <div class="stat"><b>${reads}</b>lecturas grabadas</div><div class="stat"><b>${Object.keys(state.reads).length}</b>textos distintos</div>
        <div class="stat"><b>${state.summaries}</b>resúmenes</div><div class="stat"><b>${Object.values(state.wordSessions).reduce((a, b) => a + b, 0)}</b>sesiones de tarjetas</div>
        <div class="stat"><b>${state.traces}</b>trazos</div><div class="stat"><b>${state.dictations}</b>dictados en cuaderno</div>
      </div>
      <p class="sub" style="margin-top:14px;text-align:center">De ${TEXTS.length} lecturas ya leíste ${Object.keys(state.reads).length}. ¡A seguir practicando!</p>`;
  }
  function viewParents() {
    if (!sessionStorage.getItem("leo-gate")) {
      const a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6);
      app.innerHTML = `<div class="gate"><h2>Solo para papás 👨‍👩‍👧</h2><div class="q">${a} × ${b} = ?</div><input id="gi" type="number" inputmode="numeric"><div class="btn-row center"><button class="btn" id="gb">Entrar</button></div></div>`;
      const go = () => { if (+$("#gi").value === a * b) { sessionStorage.setItem("leo-gate", "1"); viewParents(); } else { sfxNo(); $("#gi").value = ""; } };
      $("#gb").onclick = go; $("#gi").onkeydown = e => { if (e.key === "Enter") go(); }; return;
    }
    const gen = Object.values(GEN).reduce((a, g) => a + g.s.length * g.p.length, 0);
    app.innerHTML = `<h1 class="section-title">👨‍👩‍👧 Para papás</h1>
      <div class="panel"><h3>📚 Cómo usarla (rutina sugerida, 20–30 min)</h3><ol>
        <li><b>Tarjetas Filadelfia</b> (2–3 min): 5 palabras, rápido, varias veces al día. Cambia el orden cada vez.</li>
        <li><b>Leer</b>: Carlo lee primero (paso 1), luego ella lee en voz alta y se graba (paso 2).</li>
        <li><b>Resumen</b>: graba lo que entendió con ayuda de las preguntas (paso 3).</li>
        <li><b>Palabras</b>: sílabas y armar palabras de la lectura (paso 4).</li>
        <li><b>Escritura</b>: trazar en la app o dictado/copia en el cuaderno (paso 5).</li></ol>
        <p class="sub">Las grabaciones no se guardan: se pueden escuchar o enviar por WhatsApp y desaparecen al salir.</p></div>
      <div class="panel"><h3>⚙️ Ajustes</h3>
        <p><b>Nombre</b></p><input id="nm" value="${esc(state.name)}" maxlength="20">
        <p style="margin-top:10px"><b>Velocidad de la voz de Carlo</b></p>
        <div class="seg" id="rate">${[[.7, "🐢 Lenta"], [.85, "🙂 Normal"], [1, "🐇 Rápida"]].map(([v, l]) => `<button class="${state.rate === v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>
        <div class="btn-row"><button class="btn btn-small" id="sv">Guardar</button><button class="btn btn-small btn-soft" id="test">🔊 Probar voz</button></div></div>
      <div class="panel"><h3>📦 Contenido</h3>${TEXTS.length} lecturas (cuentos, historias, párrafos) · ${Object.values(FRASES).flat().length} frases escritas · ${gen} frases generadas · ${WORDSETS.length} grupos de tarjetas · ${LETTERS.length} letras y combinaciones.
        <p class="sub">Para agregar más: edita <code>js/content.js</code>.</p></div>
      <div class="panel"><h3>📲 WhatsApp</h3>En Android (Chrome) el botón abre directamente la lista para compartir el audio. Si el navegador no lo permite, el audio se descarga y se abre WhatsApp para adjuntarlo.</div>
      <div class="panel"><h3>♻️ Reiniciar</h3><button class="btn btn-small btn-red" id="rs">Reiniciar progreso</button></div>`;
    let rate = state.rate;
    app.querySelectorAll("#rate button").forEach(b => b.onclick = () => { rate = +b.dataset.v; app.querySelectorAll("#rate button").forEach(x => x.classList.toggle("on", x === b)); });
    $("#sv").onclick = () => { const v = $("#nm").value.trim(); if (v) state.name = v; state.rate = rate; save(); toast("Guardado ✅"); };
    $("#test").onclick = () => speak(`Hola ${state.name}, soy Carlo. Vamos a leer.`, { rate });
    $("#rs").onclick = () => { if (confirm("¿Borrar el progreso de este dispositivo?")) { state = Object.assign({}, defaults, { name: state.name, font: state.font }); save(); $("#starCount").textContent = 0; viewParents(); } };
  }

  /* =========================================================
     ROUTER
     ========================================================= */
  function route() {
    routeId++;
    Mic.forgetAll(); stopSpeak(); readAloud.stop = true;
    const fresh = app.cloneNode(false); app.replaceWith(fresh); app = fresh;
    const [r, a, b] = (location.hash.replace(/^#\/?/, "") || "").split("/");
    $("#backBtn").hidden = !r;
    switch (r) {
      case "": case undefined: viewHome(); break;
      case "leer": a ? viewRead(a, b) : viewLibrary(); break;
      case "frases": viewPhrases(); break;
      case "palabras": a ? viewWordSet(a) : viewWordSets(); break;
      case "letras": a !== undefined && a !== "" ? viewLetter(a) : viewLetters(); break;
      case "escribir": viewWrite(a, b); break;
      case "cuaderno": viewCuaderno(a, b); break;
      case "estrellas": viewStars(); break;
      case "papas": viewParents(); break;
      default: viewHome();
    }
    window.scrollTo(0, 0);
  }
  $("#backBtn").onclick = () => (history.length > 1 ? history.back() : (location.hash = "#/"));
  window.addEventListener("hashchange", route);

  /* ---------- Arranque + bienvenida ---------- */
  if (location.protocol === "file:") $("#fileBanner").hidden = false;
  $("#starCount").textContent = state.stars;
  $("#brandCarlo").innerHTML = carloSVG({ wave: false });
  $("#splashCarlo").innerHTML = carloSVG();
  $("#splashName").textContent = state.name;
  applyFont();
  route();
  $("#splashBtn").onclick = () => {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { /* sin audio */ }
    sfxWin();
    speak(`¡Hola, ${state.name}! Soy Carlo. Hoy vamos a leer y escribir juntos. ¡Vamos!`);
    $("#splash").classList.add("hide"); setTimeout(() => { $("#splash").hidden = true; }, 600);
  };
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
