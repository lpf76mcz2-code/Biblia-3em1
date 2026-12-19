
const loadJ = (k, fb) => {
  try {
    const v = JSON.parse(localStorage.getItem("u6_" + k) || "null");
    return v !== null ? v : fb;
  } catch (e) {
    return fb;
  }
};
const saveS = (k, v) => {
  localStorage.setItem("u6_" + k, typeof v === "string" ? v : JSON.stringify(v));
};

const state = {
  lang: localStorage.getItem("u6_lang") || "bi",
  ptTrans: "blivre",
  enTrans: "kjv",
  fontSize: parseInt(localStorage.getItem("u6_font") || "16", 10) || 16,
  dark: localStorage.getItem("u6_dark") === "1",
  paper: localStorage.getItem("u6_paper") || "parchment",
  syncAdultBible: localStorage.getItem("u6_sync_ab") !== "0",
  slide: 0,
  adultMonth: 0,
  doneAdult: loadJ("d_ad", {}),
  doneYouth: loadJ("d_yt", {}),
  doneKids: loadJ("d_kd", {}),
  kidsStars: parseInt(localStorage.getItem("u6_k_stars") || "0", 10) || 0,
  hl: loadJ("hl", {}),
  notes: loadJ("notes", {}),
  hlAdult: loadJ("hl_ad", {}),
  notesAdult: loadJ("notes_ad", {}),
  wordHl: loadJ("whl", {}),
  savedDict: loadJ("dict", []),
  studyCats: loadJ("study_cats", {}),
  customCats: loadJ("custom_cats", []),
  stickies: loadJ("stickies", []),
  stickyTrash: loadJ("sticky_trash", []),
  stickyColor: "sticky-yellow",
  stickyFilter: "all",
  editingStickyId: null,
  trashOpen: false,
  studyFilter: "all",
  activeCat: "all",
  dictFilter: "all",
  score: parseInt(localStorage.getItem("u6_score") || "0", 10) || 0,
  record: parseInt(localStorage.getItem("u6_rec") || "0", 10) || 0,
  cache: loadJ("cache", {}),
  opts: loadJ("mb_opts", { nums: true, continuous: false, hl: true, notes: true, comments: true, en: true }),
  selectedVerseKey: "",
  selectedVerseText: "",
  activeContext: "bible",
  selectedWord: "",
  selectedWordKey: "",
  selectedWordLang: "pt",
  currentTheme: null
};

const KJV_COMMENTS = {
  GEN: "KJV: Principio da criacao, queda e promessa de redencao nas aliancas patriarcais.",
  EXO: "KJV: Libertacao do Egito, Pascoa e entrega da Lei no Sinai.",
  LEV: "KJV: Santidade do povo e sacrificios que apontam para o perdao.",
  NUM: "KJV: Peregrinacao no deserto, disciplina e fidelidade de Deus.",
  DEU: "KJV: Renovacao da alianca antes da entrada na terra prometida.",
  JOS: "KJV: Conquista e divisao da terra sob a promessa feita aos pais.",
  JDG: "KJV: Ciclos de afastamento, clamor e livramento por juizes.",
  RUT: "KJV: Lealdade familiar e resgate que prepara a linhagem de Davi.",
  "1SA": "KJV: Transicao dos juizes para a monarquia com Saul e Davi.",
  "2SA": "KJV: Reinado de Davi e alianca eterna sobre sua casa.",
  "1KI": "KJV: Sabedoria de Salomao, construcao do templo e divisao do reino.",
  "2KI": "KJV: Ministerio profetico em Israel e Juda ate o exilio.",
  JOB: "KJV: Integridade diante do sofrimento e soberania do Criador.",
  PSA: "KJV: Oracoes, lamentos e louvores que expressam confianca em Deus.",
  PRO: "KJV: Temor do Senhor como principio da sabedoria pratica.",
  ISA: "KJV: Juizo sobre as nacoes e promessas messianicas do Servo.",
  DAN: "KJV: Fidelidade no exilio e visoes do reino eterno.",
  JON: "KJV: Misericordia divina alcancando ate povos estrangeiros.",
  MAT: "KJV: Jesus apresentado como o Rei prometido nas Escrituras.",
  MRK: "KJV: Narrativa direta do ministerio, milagres e cruz do Servo.",
  LUK: "KJV: Relato ordenado destacando compaixao, oracao e salvacao.",
  JHN: "KJV: Sinais e discursos que revelam o Verbo feito carne.",
  ACT: "KJV: Acao do Espirito Santo na expansao da igreja primitiva.",
  ROM: "KJV: Justificacao pela fe e vida guiada pelo Espirito.",
  REV: "KJV: Vitoria final de Cristo, novos ceus e nova terra."
};

function kjvCommentFor(bookId, ch) {
  const base = KJV_COMMENTS[bookId] || "KJV: Leia observando o contexto historico cronologico e o sentido literal.";
  return base + " (Cap. " + ch + ")";
}

function mk(tag, props, children) {
  const el = document.createElement(tag);
  if (props) {
    Object.keys(props).forEach(k => {
      if (k === "cls") el.className = props[k];
      else if (k === "txt") el.textContent = props[k];
      else if (k === "style") el.style.cssText = props[k];
      else if (k.startsWith("on") && typeof props[k] === "function") el.addEventListener(k.slice(2), props[k]);
      else el.setAttribute(k, props[k]);
    });
  }
  if (Array.isArray(children)) {
    children.forEach(c => { if (c) el.appendChild(c); });
  }
  return el;
}

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.style.display = "block";
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.style.display = "none"; }, 2200);
}

function getStore(ctx) {
  if (ctx === "adult" && !state.syncAdultBible) {
    return {
      hl: state.hlAdult,
      notes: state.notesAdult,
      saveHl: () => saveS("hl_ad", state.hlAdult),
      saveNotes: () => saveS("notes_ad", state.notesAdult)
    };
  }
  return {
    hl: state.hl,
    notes: state.notes,
    saveHl: () => saveS("hl", state.hl),
    saveNotes: () => saveS("notes", state.notes)
  };
}

function shareVia(p, txt) {
  if (!txt) return;
  const enc = encodeURIComponent(String(txt).trim());
  if (p === "wa") window.location.href = "whatsapp:" + "//send?text=" + enc;
  else if (p === "tg") window.location.href = "tg:" + "//msg?text=" + enc;
  else if (p === "sms") window.location.href = "sms:?body=" + enc;
}

function copyPixText(elId) {
  const el = document.getElementById(elId);
  const val = el ? el.textContent.trim() : "";
  if (!val) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(val).then(
      () => showToast(state.lang === "en" ? "Copied!" : "Copiado!"),
      () => prompt("Copie:", val)
    );
  } else {
    prompt("Copie:", val);
  }
}

let speechQueue = [];
let speechIdx = 0;
let speechPaused = false;

function stopSpeech() {
  speechQueue = [];
  speechIdx = 0;
  speechPaused = false;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

function speakNext() {
  if (!window.speechSynthesis || speechPaused || speechIdx >= speechQueue.length) return;
  const item = speechQueue[speechIdx];
  const u = new SpeechSynthesisUtterance(item.text);
  u.lang = item.lang === "en" ? "en-US" : "pt-BR";
  u.onend = () => {
    if (!speechPaused) {
      speechIdx++;
      speakNext();
    }
  };
  window.speechSynthesis.speak(u);
}

function startSpeechFromText(txt, lang) {
  stopSpeech();
  const parts = String(txt || "").split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
  speechQueue = parts.map(p => ({ text: p, lang: lang || (state.lang === "en" ? "en" : "pt") }));
  speechIdx = 0;
  speechPaused = false;
  speakNext();
}

function togglePauseAudio() {
  if (!window.speechSynthesis || !speechQueue.length) return;
  if (!speechPaused) {
    speechPaused = true;
    window.speechSynthesis.cancel();
    showToast(state.lang === "en" ? "Paused" : "Pausado");
  } else {
    speechPaused = false;
    speakNext();
  }
}

function playBibleAudio() {
  const el = document.getElementById("bible-reader");
  if (el) startSpeechFromText(el.innerText);
}

function playModalAudio() {
  const el = document.getElementById("modal-body");
  if (el) startSpeechFromText(el.innerText);
}

async function fetchChapterData(bookId, ch, trans) {
  const key = bookId + "_" + ch + "_" + trans;
  if (state.cache[key] && state.cache[key].length) return state.cache[key];
  const b = BOOKS.find(x => x.id === bookId) || { en: bookId };
  const ref = encodeURIComponent(b.en + " " + ch);
  const proto = "https:" + "//";
  const url = proto + "bible-api" + ".com/" + ref + "?translation=" + encodeURIComponent(trans);
  const res = await fetch(url);
  if (!res.ok) throw new Error("fetch");
  const data = await res.json();
  const list = (data.verses || []).map(v => ({ verse: v.verse, text: (v.text || "").trim() }));
  if (list.length) {
    state.cache[key] = list;
    saveS("cache", state.cache);
  }
  return list;
}

const PAPERS = [
  { id: "default", pt: "Padrao", en: "Default", bi: "Padrao / Default" },
  { id: "parchment", pt: "Pergaminho", en: "Parchment", bi: "Pergaminho / Parchment" },
  { id: "sepia", pt: "Sepia", en: "Sepia", bi: "Sepia" },
  { id: "mint", pt: "Menta", en: "Mint", bi: "Menta / Mint" },
  { id: "lavender", pt: "Lavanda", en: "Lavender", bi: "Lavanda / Lavender" },
  { id: "amber-dark", pt: "Noite Quente", en: "Warm Night", bi: "Noite Quente / Warm Night" }
];

function applyPaper(id) {
  state.paper = id || "parchment";
  saveS("paper", state.paper);
  document.body.setAttribute("data-paper", state.paper);
  document.querySelectorAll(".paper-chip").forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-paper") === state.paper);
  });
}

function renderPaperBars() {
  ["paper-bar-main", "paper-bar-modal"].forEach(barId => {
    const bar = document.getElementById(barId);
    if (!bar) return;
    bar.innerHTML = "";
    PAPERS.forEach(p => {
      const b = mk("button", {
        type: "button",
        cls: "paper-chip" + (state.paper === p.id ? " active" : ""),
        txt: p[state.lang] || p.pt,
        onclick: () => applyPaper(p.id)
      });
      b.setAttribute("data-paper", p.id);
      bar.appendChild(b);
    });
  });
}

function applyDisplayOpts() {
  const o = state.opts || {};
  document.body.classList.toggle("opt-hide-nums", o.nums === false);
  document.body.classList.toggle("opt-continuous", !!o.continuous);
  document.body.classList.toggle("opt-hide-hl", o.hl === false);
  document.body.classList.toggle("opt-hide-notes", o.notes === false);
  document.body.classList.toggle("opt-hide-comments", o.comments === false);
  document.body.classList.toggle("opt-hide-en", o.en === false);
  [
    ["opt-nums", o.nums !== false],
    ["opt-cont", !!o.continuous],
    ["opt-hl", o.hl !== false],
    ["opt-notes", o.notes !== false],
    ["opt-comm", o.comments !== false],
    ["opt-en", o.en !== false]
  ].forEach(par => {
    const el = document.getElementById(par[0]);
    if (el) el.checked = par[1];
  });
}

function saveDisplayOpts() {
  state.opts = {
    nums: !!document.getElementById("opt-nums").checked,
    continuous: !!document.getElementById("opt-cont").checked,
    hl: !!document.getElementById("opt-hl").checked,
    notes: !!document.getElementById("opt-notes").checked,
    comments: !!document.getElementById("opt-comm").checked,
    en: !!document.getElementById("opt-en").checked
  };
  saveS("mb_opts", state.opts);
  applyDisplayOpts();
}

function togglePanel(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = el.style.display === "block" ? "none" : "block";
}

function goTab(idx) {
  state.slide = Math.max(0, Math.min(8, idx));
  document.querySelectorAll(".tab-page").forEach((p, i) => p.classList.toggle("active", i === state.slide));
  document.querySelectorAll(".tab-btn").forEach((b, i) => b.classList.toggle("active", i === state.slide));
  if (typeof hideFloatBar === "function") hideFloatBar();
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (state.slide === 5) { renderStudiesTab(); updateOfflineStatus(); }
  if (state.slide === 6) renderSavedDict();
  if (state.slide === 8) renderStickies();
}

function openAboutDonation() {
  closeMainModal();
  goTab(5);
  setTimeout(() => {
    const c = document.getElementById("about-donation-card");
    if (c) c.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 80);
}

function setLangMode(mode) {
  state.lang = mode;
  saveS("lang", mode);
  ["pt", "en", "bi"].forEach(m => {
    const b = document.getElementById("lang-" + m);
    if (b) b.classList.toggle("active", m === mode);
  });
  renderPaperBars();
  renderAdult();
  renderYouth();
  renderKids();
  loadBibleChapter();
  if (state.currentTheme) selectTheme(state.currentTheme);
  if (activeModalFn && document.getElementById("main-modal").style.display === "flex") activeModalFn();
}

function changeFont(delta) {
  state.fontSize = Math.max(12, Math.min(26, state.fontSize + delta));
  saveS("font", String(state.fontSize));
  document.documentElement.style.setProperty("--font-size", state.fontSize + "px");
}

function toggleTheme() {
  state.dark = !state.dark;
  saveS("dark", state.dark ? "1" : "0");
  document.body.classList.toggle("dark", state.dark);
}

function toggleSyncAdult(checked) {
  state.syncAdultBible = !!checked;
  saveS("sync_ab", state.syncAdultBible ? "1" : "0");
  if (activeModalFn && document.getElementById("main-modal").style.display === "flex") activeModalFn();
  loadBibleChapter();
}

function buildInteractiveVerse(vKey, vNum, tPt, tEn, ctx) {
  const st = getStore(ctx);
  const hl = st.hl[vKey] || "";
  const wrap = mk("div", { cls: ("verse-item " + hl).trim(), id: "v-" + vNum });
  wrap.appendChild(mk("span", { cls: "verse-num", txt: String(vNum) }));

  function addWords(parent, text, lang) {
    String(text || "").split(/(\s+)/).forEach((tok, idx) => {
      if (!tok.trim()) {
        parent.appendChild(document.createTextNode(tok));
        return;
      }
      const wKey = vKey + "_" + lang + "_" + idx;
      const wCls = state.wordHl[wKey] || "";
      const sp = mk("span", { cls: ("v-word " + wCls).trim(), txt: tok });
      sp.setAttribute("data-wkey", wKey);
      sp.setAttribute("data-wlang", lang);
      parent.appendChild(sp);
    });
  }

  if (state.lang !== "en" && tPt) addWords(wrap, tPt, "pt");
  if (state.lang === "en" && tEn) addWords(wrap, tEn, "en");
  if (state.lang === "bi" && tEn) {
    const enSpan = mk("span", { cls: "verse-en" });
    addWords(enSpan, tEn, "en");
    wrap.appendChild(enSpan);
  }
  if (st.notes[vKey]) {
    wrap.appendChild(mk("span", { cls: "note-badge", txt: "Nota: " + st.notes[vKey] }));
  }
  wrap.setAttribute("data-vkey", vKey);
  wrap.setAttribute("data-ctx", ctx);
  return wrap;
}

let activeModalFn = null;
let currentModalRef = null;
let jumpHistory = null;

function closeMainModal() {
  stopSpeech();
  document.getElementById("main-modal").style.display = "none";
}

function renderAdult() {
  const mBox = document.getElementById("adult-months");
  const list = document.getElementById("adult-list");
  if (!mBox || !list) return;
  mBox.innerHTML = "";
  for (let m = 0; m <= 12; m++) {
    mBox.appendChild(mk("button", {
      type: "button",
      cls: "chip" + (state.adultMonth === m ? " active" : ""),
      txt: m === 0 ? "Todos" : "M" + m,
      onclick: () => { state.adultMonth = m; renderAdult(); }
    }));
  }
  list.innerHTML = "";
  PLAN_365.filter(d => state.adultMonth === 0 || (d.dia > (state.adultMonth - 1) * 30 && d.dia <= (state.adultMonth === 12 ? 366 : state.adultMonth * 30))).forEach(d => {
    const ok = !!state.doneAdult[d.dia];
    const label = state.lang === "en" ? d.refEn : d.refPt;
    list.appendChild(mk("div", {
      cls: "item-card" + (ok ? " done" : ""),
      onclick: () => openAdultModal(d)
    }, [
      mk("div", {}, [mk("strong", { txt: "Dia " + d.dia }), mk("br"), mk("small", { txt: label })]),
      mk("div", {
        cls: "check-btn",
        txt: ok ? "OK" : "",
        onclick: ev => {
          ev.stopPropagation();
          state.doneAdult[d.dia] = !state.doneAdult[d.dia];
          saveS("d_ad", state.doneAdult);
          renderAdult();
        }
      })
    ]));
  });
}

async function openAdultModal(d) {
  currentModalRef = { type: "adult", data: d };
  activeModalFn = () => openAdultModal(d);
  document.getElementById("modal-tag").textContent = "Dia " + d.dia + " • Cronologico KJV";
  document.getElementById("modal-title").textContent = state.lang === "en" ? d.refEn : d.refPt;
  const body = document.getElementById("modal-body");
  body.innerHTML = "...";
  document.getElementById("main-modal").style.display = "flex";
  const frag = document.createDocumentFragment();
  for (const chObj of d.chapters) {
    const b = BOOKS.find(x => x.id === chObj.bookId) || { pt: chObj.bookId, en: chObj.bookId };
    frag.appendChild(mk("h4", { style: "margin:8px 0 2px 0;", txt: (state.lang === "en" ? b.en : b.pt) + " " + chObj.ch }));
    frag.appendChild(mk("div", { cls: "kjv-comment", txt: kjvCommentFor(chObj.bookId, chObj.ch) }));
    try {
      const ptV = state.lang !== "en" ? await fetchChapterData(chObj.bookId, chObj.ch, state.ptTrans) : [];
      const enV = state.lang !== "pt" ? await fetchChapterData(chObj.bookId, chObj.ch, state.enTrans) : [];
      const maxLen = Math.max(ptV.length, enV.length);
      for (let i = 0; i < maxLen; i++) {
        const vNum = (ptV[i] || enV[i]).verse;
        frag.appendChild(buildInteractiveVerse(chObj.bookId + "_" + chObj.ch + "_" + vNum, vNum, ptV[i] ? ptV[i].text : "", enV[i] ? enV[i].text : "", "adult"));
      }
    } catch (e) {
      frag.appendChild(mk("p", { txt: "Conecte para baixar este capitulo uma vez." }));
    }
  }
  body.innerHTML = "";
  body.appendChild(frag);
  const foot = document.getElementById("modal-footer");
  foot.innerHTML = "";
  foot.appendChild(mk("button", {
    type: "button",
    cls: "btn success full",
    txt: state.doneAdult[d.dia] ? "Concluido" : "Concluir Dia",
    onclick: () => { state.doneAdult[d.dia] = true; saveS("d_ad", state.doneAdult); renderAdult(); closeMainModal(); }
  }));
}

function renderYouth() {
  const list = document.getElementById("youth-list");
  if (!list) return;
  list.innerHTML = "";
  YOUTH_CHAPTERS.forEach(c => {
    const ok = !!state.doneYouth[c.id];
    list.appendChild(mk("div", {
      cls: "item-card" + (ok ? " done" : ""),
      onclick: () => openYouthModal(c)
    }, [
      mk("div", {}, [mk("strong", { txt: c.id + ". " + (state.lang === "en" ? c.tEn : c.tPt) }), mk("br"), mk("small", { txt: c.ref })]),
      mk("div", { cls: "check-btn", txt: ok ? "OK" : "" })
    ]));
  });
}

function openYouthModal(c) {
  currentModalRef = { type: "youth", data: c };
  activeModalFn = () => openYouthModal(c);
  document.getElementById("modal-tag").textContent = "Jovem Cronologico • " + c.ref;
  document.getElementById("modal-title").textContent = state.lang === "en" ? c.tEn : c.tPt;
  const body = document.getElementById("modal-body");
  body.innerHTML = "";
  body.appendChild(mk("div", { cls: "kjv-comment", txt: kjvCommentFor(c.bookId, c.ch) }));
  const ptArr = c.pt || [];
  const enArr = c.en || [];
  const maxP = Math.max(ptArr.length, enArr.length);
  for (let i = 0; i < maxP; i++) {
    body.appendChild(buildInteractiveVerse("YOUTH_" + c.id + "_P" + (i + 1), "P" + (i + 1), ptArr[i] || "", enArr[i] || "", "bible"));
  }
  const foot = document.getElementById("modal-footer");
  foot.innerHTML = "";
  foot.appendChild(mk("button", {
    type: "button",
    cls: "btn success full",
    txt: "Concluir Capitulo Jovem",
    onclick: () => { state.doneYouth[c.id] = true; saveS("d_yt", state.doneYouth); renderYouth(); closeMainModal(); }
  }));
  document.getElementById("main-modal").style.display = "flex";
}

function renderKids() {
  const stEl = document.getElementById("kids-stars");
  const grid = document.getElementById("kids-stickers");
  const list = document.getElementById("kids-list");
  if (!stEl || !grid || !list) return;
  stEl.textContent = "Estrelas: " + state.kidsStars;
  grid.innerHTML = "";
  list.innerHTML = "";
  KIDS_STORIES.forEach(s => {
    const ok = !!state.doneKids[s.id];
    grid.appendChild(mk("div", { cls: "sticker-box" + (ok ? " ok" : ""), txt: "#" + s.id }));
    list.appendChild(mk("div", {
      cls: "item-card" + (ok ? " done" : ""),
      onclick: () => openKidsModal(s)
    }, [
      mk("strong", { txt: s.id + ". " + (state.lang === "en" ? s.tEn : s.tPt) }),
      mk("div", { cls: "check-btn", txt: ok ? "OK" : "" })
    ]));
  });
}

function openKidsModal(s) {
  currentModalRef = { type: "kids", data: s };
  activeModalFn = () => openKidsModal(s);
  document.getElementById("modal-tag").textContent = "Kids Cronologico #" + s.id;
  document.getElementById("modal-title").textContent = state.lang === "en" ? s.tEn : s.tPt;
  const body = document.getElementById("modal-body");
  body.innerHTML = "";
  const ptArr = s.pt || [];
  const enArr = s.en || [];
  const maxP = Math.max(ptArr.length, enArr.length);
  for (let i = 0; i < maxP; i++) {
    body.appendChild(buildInteractiveVerse("KIDS_" + s.id + "_P" + (i + 1), "P" + (i + 1), ptArr[i] || "", enArr[i] || "", "bible"));
  }
  const foot = document.getElementById("modal-footer");
  foot.innerHTML = "";
  foot.appendChild(mk("button", {
    type: "button",
    cls: "btn success full",
    txt: "Ganhar Figurinha",
    onclick: () => {
      if (!state.doneKids[s.id]) {
        state.doneKids[s.id] = true;
        state.kidsStars += 10;
        saveS("d_kd", state.doneKids);
        saveS("k_stars", String(state.kidsStars));
      }
      renderKids();
      closeMainModal();
    }
  }));
  document.getElementById("main-modal").style.display = "flex";
}

const DEFAULT_CATS = [
  { name: "Sentido da vida", color: "#86EFAC" },
  { name: "Batismo", color: "#93C5FD" },
  { name: "Oracao", color: "#FDE047" },
  { name: "Familia", color: "#F9A8D4" },
  { name: "Promessas", color: "#FDBA74" }
];

function fillBookSelects() {
  ["sel-book", "sp-book"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = "";
    BOOKS.forEach(b => el.appendChild(mk("option", { value: b.id, txt: b.pt + " / " + b.en })));
  });
  if (document.getElementById("sel-book")) document.getElementById("sel-book").value = "GEN";
  if (document.getElementById("sp-book")) document.getElementById("sp-book").value = "PSA";
  onBookChange(true);
  onSplitBookChange(true);
}

function onBookChange(skipLoad) {
  const sb = document.getElementById("sel-book");
  const sc = document.getElementById("sel-chapter");
  const b = BOOKS.find(x => x.id === sb.value) || BOOKS[0];
  sc.innerHTML = "";
  for (let i = 1; i <= b.c; i++) sc.appendChild(mk("option", { value: String(i), txt: "Cap. " + i }));
  if (!skipLoad) loadBibleChapter();
}

async function loadBibleChapter() {
  const sb = document.getElementById("sel-book");
  const sc = document.getElementById("sel-chapter");
  const sv = document.getElementById("sel-verse");
  const reader = document.getElementById("bible-reader");
  const cBox = document.getElementById("chapter-comment-box");
  if (!sb || !sc || !reader) return;
  const bId = sb.value || "GEN";
  const ch = parseInt(sc.value || "1", 10) || 1;
  if (cBox) cBox.textContent = kjvCommentFor(bId, ch);
  reader.innerHTML = "...";
  try {
    const ptV = state.lang !== "en" ? await fetchChapterData(bId, ch, state.ptTrans) : [];
    const enV = state.lang !== "pt" ? await fetchChapterData(bId, ch, state.enTrans) : [];
    const maxLen = Math.max(ptV.length, enV.length);
    reader.innerHTML = "";
    if (sv) sv.innerHTML = "";
    for (let i = 0; i < maxLen; i++) {
      const vNum = (ptV[i] || enV[i]).verse;
      if (sv) sv.appendChild(mk("option", { value: String(vNum), txt: "v." + vNum }));
      reader.appendChild(buildInteractiveVerse(bId + "_" + ch + "_" + vNum, vNum, ptV[i] ? ptV[i].text : "", enV[i] ? enV[i].text : "", "bible"));
    }
  } catch (e) {
    reader.textContent = "Conecte uma vez para baixar e salvar este capitulo offline.";
  }
}

function scrollToVerse() {
  const sv = document.getElementById("sel-verse");
  const el = sv ? document.getElementById("v-" + sv.value) : null;
  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
}

function openRandomChapter() {
  const b = BOOKS[Math.floor(Math.random() * BOOKS.length)];
  const ch = 1 + Math.floor(Math.random() * b.c);
  document.getElementById("sel-book").value = b.id;
  onBookChange(true);
  document.getElementById("sel-chapter").value = String(ch);
  loadBibleChapter();
  showToast((state.lang === "en" ? b.en : b.pt) + " " + ch);
}

function onSplitBookChange(skipLoad) {
  const sb = document.getElementById("sp-book");
  const sc = document.getElementById("sp-ch");
  const b = BOOKS.find(x => x.id === sb.value) || BOOKS[0];
  sc.innerHTML = "";
  for (let i = 1; i <= b.c; i++) sc.appendChild(mk("option", { value: String(i), txt: "Cap. " + i }));
  if (sb.value === "PSA" && b.c >= 23) sc.value = "23";
  if (!skipLoad) loadSplitChapter();
}

async function loadSplitChapter() {
  const sb = document.getElementById("sp-book");
  const sc = document.getElementById("sp-ch");
  const box = document.getElementById("split-reader");
  if (!sb || !sc || !box) return;
  box.textContent = "...";
  try {
    const tr = state.lang === "en" ? state.enTrans : state.ptTrans;
    const vs = await fetchChapterData(sb.value, sc.value, tr);
    box.innerHTML = "";
    vs.forEach(v => box.appendChild(mk("div", { txt: v.verse + " " + v.text })));
  } catch (e) {
    box.textContent = "Capitulo indisponivel offline.";
  }
}

function toggleSplitView() {
  const box = document.getElementById("split-box");
  if (!box) return;
  const open = box.style.display === "block";
  box.style.display = open ? "none" : "block";
  if (!open) loadSplitChapter();
}

function renderThemeChips() {
  const box = document.getElementById("theme-chips");
  if (!box) return;
  const q = (document.getElementById("theme-search").value || "").toLowerCase().trim();
  box.innerHTML = "";
  THEMES.filter(t => !q || (t.pt + " " + t.en).toLowerCase().includes(q)).forEach(t => {
    box.appendChild(mk("button", {
      type: "button",
      cls: "chip",
      txt: state.lang === "en" ? t.en : t.pt,
      onclick: () => selectTheme(t)
    }));
  });
}

async function selectTheme(theme) {
  state.currentTheme = theme;
  const box = document.getElementById("theme-verses");
  box.innerHTML = "...";
  const frag = document.createDocumentFragment();
  for (const r of theme.refs) {
    const b = BOOKS.find(x => x.id === r.b) || { pt: r.b, en: r.b };
    const vKey = r.b + "_" + r.c + "_" + r.v;
    try {
      const ptV = state.lang !== "en" ? await fetchChapterData(r.b, r.c, state.ptTrans) : [];
      const enV = state.lang !== "pt" ? await fetchChapterData(r.b, r.c, state.enTrans) : [];
      const tPt = (ptV.find(x => x.verse === r.v) || {}).text || "";
      const tEn = (enV.find(x => x.verse === r.v) || {}).text || "";
      const refT = (state.lang === "en" ? b.en : b.pt) + " " + r.c + ":" + r.v;
      frag.appendChild(mk("div", { cls: "card" }, [
        mk("strong", { style: "color:var(--accent);", txt: refT }),
        buildInteractiveVerse(vKey, r.v, tPt, tEn, "bible")
      ]));
    } catch (e) {}
  }
  box.innerHTML = "";
  box.appendChild(frag);
}

function formatKeyTitle(k) {
  if (k.startsWith("YOUTH_")) {
    const s = k.split("_");
    const y = YOUTH_CHAPTERS.find(x => String(x.id) === s[1]);
    return "Jovem: " + (y ? (state.lang === "en" ? y.tEn : y.tPt) : s[1]) + " (" + s[2] + ")";
  }
  if (k.startsWith("KIDS_")) {
    const s = k.split("_");
    const kd = KIDS_STORIES.find(x => String(x.id) === s[1]);
    return "Kids: " + (kd ? (state.lang === "en" ? kd.tEn : kd.tPt) : s[1]) + " (" + s[2] + ")";
  }
  const s = k.split("_");
  const b = BOOKS.find(x => x.id === s[0]);
  return (b ? (state.lang === "en" ? b.en : b.pt) : s[0]) + " " + s[1] + ":" + s[2];
}

function setStudyFilter(f, btn) {
  state.studyFilter = f;
  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
  }
  renderStudiesTab();
}

function getAllCats() {
  return DEFAULT_CATS.concat(Array.isArray(state.customCats) ? state.customCats : []);
}

function chooseCategoryForKey(k) {
  if (!k) return;
  const cats = getAllCats();
  const menu = cats.map((c, i) => (i + 1) + ". " + c.name).join("\n");
  const ans = prompt("Numero ou novo nome da etiqueta (vazio remove):\n" + menu, state.studyCats[k] || "");
  if (ans === null) return;
  const tr = ans.trim();
  if (!tr) {
    delete state.studyCats[k];
  } else {
    const n = parseInt(tr, 10);
    if (String(n) === tr && n >= 1 && n <= cats.length) {
      state.studyCats[k] = cats[n - 1].name;
    } else {
      if (!cats.some(c => c.name.toLowerCase() === tr.toLowerCase())) {
        state.customCats.push({ name: tr, color: "#DDD6FE" });
        saveS("custom_cats", state.customCats);
      }
      state.studyCats[k] = tr;
    }
  }
  saveS("study_cats", state.studyCats);
  renderStudiesTab();
}

function renderStudiesTab() {
  const catBar = document.getElementById("cat-filter-bar");
  const box = document.getElementById("all-notes-box");
  if (!box) return;
  if (catBar) {
    catBar.innerHTML = "";
    catBar.appendChild(mk("button", {
      type: "button",
      cls: "chip" + (state.activeCat === "all" ? " active" : ""),
      txt: "Todas etiquetas",
      onclick: () => { state.activeCat = "all"; renderStudiesTab(); }
    }));
    getAllCats().forEach(c => {
      catBar.appendChild(mk("button", {
        type: "button",
        cls: "chip" + (state.activeCat === c.name ? " active" : ""),
        style: "background:" + c.color + ";color:#0F172A;",
        txt: c.name,
        onclick: () => { state.activeCat = c.name; renderStudiesTab(); }
      }));
    });
  }
  const allHl = Object.assign({}, state.hl, !state.syncAdultBible ? state.hlAdult : {});
  const allNt = Object.assign({}, state.notes, !state.syncAdultBible ? state.notesAdult : {});
  const q = (document.getElementById("study-search").value || "").toLowerCase().trim();
  const keys = Array.from(new Set(Object.keys(allHl).concat(Object.keys(allNt)))).filter(k => {
    if (state.studyFilter === "notes" && !allNt[k]) return false;
    if (state.studyFilter.startsWith("hl-") && allHl[k] !== state.studyFilter) return false;
    if (state.activeCat !== "all" && state.studyCats[k] !== state.activeCat) return false;
    if (!q) return true;
    return formatKeyTitle(k).toLowerCase().includes(q) || (allNt[k] || "").toLowerCase().includes(q);
  });
  box.innerHTML = "";
  keys.forEach(k => {
    const title = formatKeyTitle(k);
    const nt = allNt[k] || "";
    const cat = state.studyCats[k] || "Sem etiqueta";
    const share = title + (nt ? " - " + nt : "");
    box.appendChild(mk("div", { cls: ("card " + (allHl[k] || "")).trim() }, [
      mk("div", { style: "display:flex;justify-content:space-between;gap:6px;" }, [
        mk("strong", { txt: title }),
        mk("button", { type: "button", cls: "icon-btn", txt: cat, onclick: () => chooseCategoryForKey(k) })
      ]),
      nt ? mk("p", { style: "margin:4px 0;", txt: nt }) : null,
      mk("div", { cls: "share-row" }, [
        mk("button", { type: "button", cls: "icon-btn", txt: "Biblia", onclick: () => jumpByKey(k, "bible") }),
        mk("button", { type: "button", cls: "icon-btn", txt: "Adulto", onclick: () => jumpByKey(k, "adult") }),
        mk("button", { type: "button", cls: "icon-btn", txt: "Jovem", onclick: () => jumpByKey(k, "youth") }),
        mk("button", { type: "button", cls: "icon-btn", txt: "Kids", onclick: () => jumpByKey(k, "kids") }),
        mk("button", { type: "button", cls: "share-btn", style: "background:#16A34A;", txt: "WA", onclick: () => shareVia("wa", share) }),
        mk("button", { type: "button", cls: "share-btn", style: "background:#0284C7;", txt: "TG", onclick: () => shareVia("tg", share) }),
        mk("button", { type: "button", cls: "share-btn", style: "background:#475569;", txt: "SMS", onclick: () => shareVia("sms", share) })
      ])
    ]));
  });
}

function refreshViews() {
  loadBibleChapter();
  if (state.currentTheme) selectTheme(state.currentTheme);
  if (activeModalFn && document.getElementById("main-modal").style.display === "flex") activeModalFn();
  if (state.slide === 5) renderStudiesTab();
}

function applyHighlight(cls) {
  const k = state.selectedVerseKey;
  if (!k) return;
  const st = getStore(state.activeContext);
  if (cls) st.hl[k] = cls;
  else delete st.hl[k];
  st.saveHl();
  refreshViews();
}

function applyWordHighlight(cls) {
  const wk = state.selectedWordKey;
  if (!wk) return;
  if (cls) state.wordHl[wk] = cls;
  else delete state.wordHl[wk];
  saveS("whl", state.wordHl);
  refreshViews();
}

function addVerseNote() {
  const k = state.selectedVerseKey;
  if (!k) return;
  const st = getStore(state.activeContext);
  const ans = prompt("Nota de estudo (vazio apaga):", st.notes[k] || "");
  if (ans === null) return;
  if (ans.trim()) st.notes[k] = ans.trim();
  else delete st.notes[k];
  st.saveNotes();
  refreshViews();
}

function jumpByKey(k, target) {
  if (!k) return;
  jumpHistory = {
    slide: state.slide,
    modalType: document.getElementById("main-modal").style.display === "flex" && currentModalRef ? currentModalRef.type : null,
    modalData: document.getElementById("main-modal").style.display === "flex" && currentModalRef ? currentModalRef.data : null
  };
  document.getElementById("back-jump-btn").style.display = "block";
  closeMainModal();
  let bId = "GEN", ch = 1, v = 1;
  if (k.startsWith("YOUTH_")) {
    const y = YOUTH_CHAPTERS.find(x => String(x.id) === k.split("_")[1]);
    if (y) { bId = y.bookId; ch = y.ch; }
  } else if (k.startsWith("KIDS_")) {
    const kMap = { 1: ["GEN", 1], 2: ["GEN", 6], 3: ["GEN", 15], 4: ["GEN", 37], 5: ["EXO", 14], 6: ["JOS", 6], 7: ["1SA", 17], 8: ["EST", 4], 9: ["DAN", 6], 10: ["JON", 1], 11: ["LUK", 2], 12: ["MAT", 28] };
    const hit = kMap[parseInt(k.split("_")[1], 10)] || ["GEN", 1];
    bId = hit[0]; ch = hit[1];
  } else {
    const p = k.split("_");
    bId = p[0] || "GEN"; ch = parseInt(p[1] || "1", 10) || 1; v = parseInt(p[2] || "1", 10) || 1;
  }
  if (target === "bible") {
    goTab(3);
    document.getElementById("sel-book").value = bId;
    onBookChange(true);
    document.getElementById("sel-chapter").value = String(ch);
    loadBibleChapter().then(() => {
      document.getElementById("sel-verse").value = String(v);
      scrollToVerse();
    });
  } else if (target === "adult") {
    const d = PLAN_365.find(x => x.chapters.some(c => c.bookId === bId && c.ch === ch)) || PLAN_365.find(x => x.chapters.some(c => c.bookId === bId)) || PLAN_365[0];
    goTab(0);
    openAdultModal(d);
  } else if (target === "youth") {
    const y = YOUTH_CHAPTERS.find(x => x.bookId === bId) || YOUTH_CHAPTERS[0];
    goTab(1);
    openYouthModal(y);
  } else if (target === "kids") {
    goTab(2);
    openKidsModal(KIDS_STORIES[0]);
  }
}

function returnFromJump() {
  if (!jumpHistory) return;
  const p = jumpHistory;
  jumpHistory = null;
  document.getElementById("back-jump-btn").style.display = "none";
  closeMainModal();
  goTab(p.slide);
  if (p.modalType === "adult") openAdultModal(p.modalData);
  else if (p.modalType === "youth") openYouthModal(p.modalData);
  else if (p.modalType === "kids") openKidsModal(p.modalData);
}

function setDictFilter(f, btn) {
  state.dictFilter = f;
  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
  }
  renderSavedDict();
}

function renderSavedDict() {
  const box = document.getElementById("dict-list");
  if (!box) return;
  box.innerHTML = "";
  const items = state.savedDict.filter(x => state.dictFilter === "all" || x.lang === state.dictFilter);
  if (!items.length) {
    box.appendChild(mk("p", { style: "color:var(--muted);", txt: "Toque em qualquer palavra durante a leitura para consultar e salvar." }));
    return;
  }
  items.forEach(item => {
    box.appendChild(mk("div", { cls: "item-card" }, [
      mk("div", {}, [mk("strong", { txt: item.word + " (" + item.lang.toUpperCase() + ")" }), mk("br"), mk("small", { txt: item.meaning })]),
      mk("button", {
        type: "button",
        cls: "icon-btn",
        txt: "X",
        onclick: () => {
          state.savedDict = state.savedDict.filter(x => !(x.word === item.word && x.lang === item.lang));
          saveS("dict", state.savedDict);
          renderSavedDict();
        }
      })
    ]));
  });
}

async function lookupWord() {
  const w = (state.selectedWord || "").trim();
  const lang = state.selectedWordLang || "pt";
  if (!w) return;
  let meaning = "";
  const enc = encodeURIComponent(w.toLowerCase());
  const proto = "https:" + "//";
  try {
    if (lang === "en") {
      const r = await fetch(proto + "api.dictionaryapi" + ".dev/api/v2/entries/en/" + enc);
      if (r.ok) {
        const j = await r.json();
        const defs = (((j[0] || {}).meanings || [])[0] || {}).definitions || [];
        meaning = (defs[0] || {}).definition || "";
      }
    } else {
      const r = await fetch(proto + "api.dicionario-aberto" + ".net/word/" + enc);
      if (r.ok) {
        const j = await r.json();
        if (j && j[0] && j[0].xml) {
          const doc = new DOMParser().parseFromString(j[0].xml, "text/xml");
          meaning = Array.from(doc.querySelectorAll("def")).map(n => (n.textContent || "").trim()).filter(Boolean).join(" | ").slice(0, 340);
        }
      }
    }
  } catch (e) {}
  const ans = prompt(w.toUpperCase() + " (" + lang.toUpperCase() + ") — confirme ou digite o significado:", meaning);
  if (ans && ans.trim()) {
    state.savedDict = state.savedDict.filter(x => !(x.word.toLowerCase() === w.toLowerCase() && x.lang === lang));
    state.savedDict.unshift({ word: w, lang: lang, meaning: ans.trim() });
    saveS("dict", state.savedDict);
    renderSavedDict();
    showToast("Salvo no Dicionario!");
  }
  hideFloatBar();
}

function updateOfflineStatus() {
  const el = document.getElementById("offline-status");
  if (el) el.textContent = (navigator.onLine ? "Conectado" : "Modo offline") + " • " + Object.keys(state.cache).length + " capitulo(s) em cache";
}

function exportBackup() {
  const data = Object.assign({}, state, { cache: undefined });
  const blob = new Blob([JSON.stringify({ app: "Biblia_3em1_KJV", data: data }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "backup_biblia_kjv_" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function importBackup(ev) {
  const f = ev.target.files && ev.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = (JSON.parse(String(r.result || "{}")).data) || {};
      Object.assign(state, d);
      saveS("paper", state.paper);
      saveS("hl", state.hl);
      saveS("notes", state.notes);
      saveS("hl_ad", state.hlAdult);
      saveS("notes_ad", state.notesAdult);
      saveS("whl", state.wordHl);
      saveS("dict", state.savedDict);
      saveS("study_cats", state.studyCats);
      saveS("custom_cats", state.customCats);
      saveS("stickies", state.stickies);
      saveS("sticky_trash", state.stickyTrash);
      saveS("d_ad", state.doneAdult);
      saveS("d_yt", state.doneYouth);
      saveS("d_kd", state.doneKids);
      applyPaper(state.paper);
      refreshViews();
      renderStickies();
      renderSavedDict();
      showToast("Backup restaurado!");
    } catch (e) {
      alert("Arquivo invalido.");
    }
    ev.target.value = "";
  };
  r.readAsText(f);
}

async function downloadOfflinePack() {
  const btn = document.getElementById("btn-dl-offline");
  const targets = new Map();
  THEMES.forEach(t => t.refs.forEach(r => targets.set(r.b + "_" + r.c, { b: r.b, c: r.c })));
  YOUTH_CHAPTERS.forEach(y => targets.set(y.bookId + "_" + y.ch, { b: y.bookId, c: y.ch }));
  const list = Array.from(targets.values());
  let done = 0;
  for (const it of list) {
    try {
      await fetchChapterData(it.b, it.c, state.ptTrans);
      await fetchChapterData(it.b, it.c, state.enTrans);
    } catch (e) {}
    done++;
    if (btn) btn.textContent = "Salvando " + done + "/" + list.length + "...";
  }
  if (btn) btn.textContent = "Baixar Temas e Jovem para Offline";
  updateOfflineStatus();
  showToast("Pacote offline salvo!");
}

const fBar = document.getElementById("float-bar");
function hideFloatBar() {
  if (fBar) fBar.style.display = "none";
  document.querySelectorAll(".verse-item.selected").forEach(x => x.classList.remove("selected"));
  document.querySelectorAll(".v-word.word-selected").forEach(x => x.classList.remove("word-selected"));
}

function showVerseBar() {
  fBar.innerHTML = "";
  const r1 = mk("div", { cls: "fb-row" });
  const cores = [["hl-yellow", "#FDE047"], ["hl-green", "#6EE7B7"], ["hl-blue", "#93C5FD"], ["hl-pink", "#F9A8D4"]];
  cores.forEach(c => {
    r1.appendChild(mk("button", { type: "button", cls: "color-dot", style: "background:" + c[1], onclick: () => { applyHighlight(c[0]); hideFloatBar(); } }));
  });
  r1.appendChild(mk("button", { type: "button", cls: "icon-btn", txt: "Limpar", onclick: () => { applyHighlight(""); hideFloatBar(); } }));
  r1.appendChild(mk("button", { type: "button", cls: "icon-btn", txt: "Estudo", onclick: () => { addVerseNote(); hideFloatBar(); } }));
  r1.appendChild(mk("button", { type: "button", cls: "icon-btn", txt: "Notinha", onclick: sendSelectionToSticky }));
  r1.appendChild(mk("button", { type: "button", cls: "icon-btn", txt: "Etiqueta", onclick: () => { chooseCategoryForKey(state.selectedVerseKey); hideFloatBar(); } }));
  r1.appendChild(mk("button", { type: "button", cls: "share-btn", style: "background:#16A34A;", txt: "WA", onclick: () => shareVia("wa", state.selectedVerseText) }));
  r1.appendChild(mk("button", { type: "button", cls: "share-btn", style: "background:#0284C7;", txt: "TG", onclick: () => shareVia("tg", state.selectedVerseText) }));
  r1.appendChild(mk("button", { type: "button", cls: "share-btn", style: "background:#475569;", txt: "SMS", onclick: () => shareVia("sms", state.selectedVerseText) }));
  r1.appendChild(mk("button", { type: "button", cls: "icon-btn", txt: "X", onclick: hideFloatBar }));
  const r2 = mk("div", { cls: "fb-row" });
  [["Biblia", "bible"], ["Adulto", "adult"], ["Jovem", "youth"], ["Kids", "kids"]].forEach(p => {
    r2.appendChild(mk("button", { type: "button", cls: "icon-btn", txt: p[0], onclick: () => { jumpByKey(state.selectedVerseKey, p[1]); hideFloatBar(); } }));
  });
  fBar.appendChild(r1);
  fBar.appendChild(r2);
  fBar.style.display = "flex";
}

function showWordBar() {
  fBar.innerHTML = "";
  const r = mk("div", { cls: "fb-row" }, [mk("strong", { style: "color:var(--accent);font-size:13px;", txt: state.selectedWord })]);
  const cores = [["hl-yellow", "#FDE047"], ["hl-green", "#6EE7B7"], ["hl-blue", "#93C5FD"], ["hl-pink", "#F9A8D4"]];
  cores.forEach(c => {
    r.appendChild(mk("button", { type: "button", cls: "color-dot", style: "background:" + c[1], onclick: () => { applyWordHighlight(c[0]); hideFloatBar(); } }));
  });
  r.appendChild(mk("button", { type: "button", cls: "icon-btn", txt: "Limpar", onclick: () => { applyWordHighlight(""); hideFloatBar(); } }));
  r.appendChild(mk("button", { type: "button", cls: "share-btn", style: "background:#4F46E5;", txt: "Dicionario", onclick: lookupWord }));
  r.appendChild(mk("button", { type: "button", cls: "icon-btn", txt: "X", onclick: hideFloatBar }));
  fBar.appendChild(r);
  fBar.style.display = "flex";
}

document.addEventListener("click", e => {
  const t = e.target;
  if (!t || !t.closest || t.closest("#float-bar")) return;
  const num = t.closest(".verse-num");
  if (num) {
    const item = num.closest(".verse-item");
    state.selectedVerseKey = item.getAttribute("data-vkey") || "";
    state.activeContext = item.getAttribute("data-ctx") || "bible";
    state.selectedVerseText = (item.innerText || "").trim();
    document.querySelectorAll(".verse-item.selected").forEach(x => x.classList.remove("selected"));
    item.classList.add("selected");
    showVerseBar();
    return;
  }
  const word = t.closest(".v-word");
  if (word) {
    state.selectedWord = (word.textContent || "").replace(/[.,;:!?()"'—]/g, "").trim();
    state.selectedWordKey = word.getAttribute("data-wkey") || "";
    state.selectedWordLang = word.getAttribute("data-wlang") || "pt";
    document.querySelectorAll(".v-word.word-selected").forEach(x => x.classList.remove("word-selected"));
    word.classList.add("word-selected");
    showWordBar();
    return;
  }
  hideFloatBar();
});

document.body.classList.toggle("dark", state.dark);
document.documentElement.style.setProperty("--font-size", state.fontSize + "px");
document.getElementById("chk-sync-ab").checked = state.syncAdultBible;
applyPaper(state.paper);
renderPaperBars();
applyDisplayOpts();
fillBookSelects();
renderStickyControls();
setLangMode(state.lang);
renderThemeChips();
renderStudiesTab();
renderSavedDict();
renderStickies();
startGame("quiz");
updateOfflineStatus();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
