const STORE_KEY = "inbox-for-you-prototype-v3";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- State ---------- */
const freshState = () => ({
  settings: structuredClone(DEFAULT_SETTINGS),
  read: MESSAGES.filter((m) => !m.unread).map((m) => m.id),
  archived: MESSAGES.filter((m) => m.archived).map((m) => m.id),
  overrides: {}, // message id -> "in" | "out", when the student corrects the filter
});
function load() {
  try { return { ...freshState(), ...JSON.parse(localStorage.getItem(STORE_KEY)) }; }
  catch { return freshState(); }
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* still works, just not remembered */ } }

let state = load();
// Things that shouldn't survive a reload.
const ui = { tab: "foryou", selected: null, adding: null, showOthers: false, showHidden: false, askHide: false };

const isUnread = (m) => !state.read.includes(m.id);
const isArchived = (m) => state.archived.includes(m.id);
const verdict = (m) => Matcher.classify(m, state.settings, TOPICS, state.overrides[m.id]);
const inboxMessages = () => MESSAGES.filter((m) => !isArchived(m));

/* ---------- Icons ---------- */
const PATHS = {
  home: '<circle cx="12" cy="12" r="9.2"/><path d="m15.8 8.2-2 5.6-5.6 2 2-5.6z"/>',
  jobs: '<path d="M4 21V9h7V4h5v17M16 10h4v11M2.5 21h19M7.5 13v0M7.5 17v0M12.5 9v0M12.5 13v0"/>',
  career: '<path d="M2 9.5 12 4l10 5.5L12 15zM6 12v5c3 3 9 3 12 0v-5M22 9.5V16"/>',
  spark: '<path fill="currentColor" d="M12 3c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z"/>',
  inbox: '<path d="M3 10v9.5h18V10l-9-6.5zM3 10.5l9 5 9-5"/>',
  events: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v3M16 3v3"/>',
  people: '<circle cx="9" cy="8" r="3.7"/><path d="M2.5 20c0-8 13-8 13 0zM15.5 4.6a3.7 3.7 0 0 1 0 6.8M18 14c2.500 1 3.500 3 3.500 6h-3"/>',
  employers: '<rect x="5" y="6" width="14" height="15" rx="2"/><path d="M9.500 6V3h5v3M8.500 18c0-4 7-4 7 0"/><circle cx="12" cy="11.500" r="1.800"/>',
  feed: '<rect x="4" y="7" width="16" height="10"/><path d="M4 3h16M4 21h16"/>',
  ladder: '<path d="M8 3 4 21M19 3l-4 18M7.200 7h11M6.200 12h11M5 17h11"/>',
  rocket: '<path d="M9 15c0-6 4-11 11-12-1 7-6 11-12 11zM9 15l-3-3-3 1 4-5h4M9 15l3 3-1 3 5-4v-4M4 17l-1 4 4-1"/>',
  chevron: '<path d="m5 9 7 7 7-7"/>', menu: '<path d="M3 6h18M3 12h18M3 18h18"/>', back: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  building: '<path d="M3 21V10h6v11M9 21V5h6v16M15 21V8h6v13zM5.500 13.500h1M5.500 17h1M11.500 9h1M11.500 13h1M11.500 17h1M17.500 12h1M17.500 16h1"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', archive: '<path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4"/>',
};
const icon = (n, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[n]}</svg>`;

/* ---------- Shared bits ---------- */
const initials = (name) => name.split(" ").map((p) => p[0]).slice(0, 2).join("");
const TINTS = ["#eaeaea", "#e3ddfb", "#dcf3e4", "#fde8d4", "#d9e8fb"];
const avatar = (m) => `<span class="avatar" style="background:${TINTS[m.id % TINTS.length]}" aria-hidden="true">${esc(initials(m.name))}</span>`;
const listWords = (a) => new Intl.ListFormat("en").format(a);
let toastTimer;
function toast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("on"), 3200);
}

/* ---------- Sidebar ---------- */
function renderSidebar() {
  const unread = inboxMessages().filter(isUnread).length;
  const item = (ic, label, extra = "") => `<button class="nav-item" data-act="nav">${icon(ic)}<span>${label}</span>${extra}</button>`;
  $("sidebar").innerHTML = `
    <div class="brand" aria-hidden="true">P</div>
    <nav>
      ${item("home", "Home")}${item("jobs", "Jobs")}${item("career", "Career center")}${item("spark", "Jobs toolkit", '<span class="beta">Beta</span>')}
      <hr>
      <button class="nav-item current" data-act="close-menu" aria-current="page">${icon("inbox")}<span>Inbox</span>${unread ? `<span class="badge" aria-label="${unread} unread">${unread}</span>` : ""}</button>
      ${item("events", "Events")}${item("people", "People")}${item("employers", "Employers")}${item("feed", "Feed")}
      <hr>
      ${item("ladder", "AI Skills Studio")}${item("rocket", "Showcase")}
    </nav>
    <div class="demo-card"><strong>About this demo</strong><p>Every person, employer and message here is invented.</p><button data-act="reset">Reset demo</button></div>`;
}

/* ---------- Tabs ---------- */
function renderTabs() {
  const count = inboxMessages().filter((m) => verdict(m).inForYou && isUnread(m)).length;
  $("tabs").innerHTML = [["all", "All"], ["foryou", "For you"], ["unread", "Unread"], ["archived", "Archived"]]
    .map(([id, label]) => `<button data-act="tab" data-tab="${id}" aria-pressed="${ui.tab === id}">${label}${id === "foryou" && count ? `<span class="tab-count" aria-label="${count} unread">${count}</span>` : ""}</button>`).join("");
}

/* ---------- Topic picker ---------- */
function renderTopics() {
  if (ui.tab !== "foryou") { $("topics").innerHTML = ""; return; }
  const { show, hide, mode } = state.settings;
  const row = (kind, label, list) => `
    <div class="topic-row ${kind}-row">
      <span class="topic-label">${label}</span>
      <div class="chips">
        ${list.map((t) => `<span class="chip ${kind}">${esc(t)}<button data-act="remove-topic" data-kind="${kind}" data-topic="${esc(t)}" aria-label="Remove ${esc(t)}">${icon("x", 12)}</button></span>`).join("")}
        <button class="chip add" data-act="open-add" data-kind="${kind}" aria-expanded="${ui.adding === kind}">${icon("plus", 12)}Add</button>
      </div>
    </div>${ui.adding === kind ? addForm(kind) : ""}`;
  $("topics").innerHTML = `<div class="topics">
    ${row("show", "Show me", show)}
    ${show.length > 1 ? `<div class="topic-row"><span class="topic-label">Match</span><div class="mode" role="group" aria-label="How many topics must match">
      <button data-act="mode" data-mode="any" aria-pressed="${mode === "any"}">Any topic</button><button data-act="mode" data-mode="all" aria-pressed="${mode === "all"}">All topics</button></div></div>` : ""}
    ${row("hide", "Hide", hide)}
    ${hide.length || ui.adding === "hide" ? "" : `<p class="topic-hint">Changed majors? Hide the old one to stop its messages showing up here.</p>`}
  </div>`;
}
function addForm(kind) {
  const used = [...state.settings.show, ...state.settings.hide];
  const options = Object.keys(TOPICS).filter((t) => !used.includes(t))
    .map((t) => [t, inboxMessages().filter((m) => Matcher.mentions(m, t, TOPICS)).length]);
  const majors = options.filter(([t]) => MAJORS.includes(t));
  const rest = options.filter(([t]) => !MAJORS.includes(t));
  const group = (label, list) => list.length ? `<p class="add-group">${label}</p><div class="chips">${list.map(([t, n]) => `<button type="button" class="chip suggest" data-act="add-topic" data-kind="${kind}" data-topic="${esc(t)}">${esc(t)} <span>${n}</span></button>`).join("")}</div>` : "";
  return `<form class="add-form" data-kind="${kind}">
    <div class="add-line"><input id="topicInput" maxlength="40" autocomplete="off" aria-label="Topic or keyword" placeholder="${kind === "hide" ? "Type a major or keyword" : "Type any keyword"}"><button class="btn dark" type="submit">Add</button></div>
    ${kind === "hide" ? group("A past major", majors) + group("Other topics", rest) : group("Topics", options)}
  </form>`;
}

/* ---------- Message list ---------- */
function reason(m, v) {
  const forced = state.overrides[m.id];
  if (forced === "in") return "You moved this here";
  if (forced === "out") return "You moved this out of For you";
  if (v.inForYou) return `Matches ${listWords(v.matched)}`;
  if (v.hiddenBy.length) return `Hidden: mentions ${listWords(v.hiddenBy)}`;
  if (v.matched.length) return `Only matches ${listWords(v.matched)}`;
  return "No topic match";
}
function rowHtml(m, withReason) {
  const v = verdict(m);
  const plain = m.body[0].replaceAll("**", "");
  return `<li><button class="msg ${ui.selected === m.id ? "selected" : ""}" data-act="open" data-id="${m.id}">
    <span class="dot-col">${isUnread(m) ? '<i class="dot"></i><span class="sr">Unread</span>' : ""}</span>${avatar(m)}
    <span class="msg-text"><span class="msg-top"><b>${esc(m.name)}</b>${icon("building", 17)}<time>${m.date}</time></span>
      <span class="line">${esc(m.role)} · ${esc(m.company)}</span>
      <span class="line">Hi ${STUDENT.firstName}, ${esc(plain)}</span>
      ${withReason ? `<span class="reason ${v.inForYou ? "yes" : ""}">${esc(reason(m, v))}</span>` : ""}
    </span></button></li>`;
}
const listHtml = (ms, withReason) => `<ul class="msgs">${ms.map((m) => rowHtml(m, withReason)).join("")}</ul>`;
const empty = (title, text, button = "") => `<div class="empty"><h2>${title}</h2><p>${text}</p>${button}</div>`;

function renderList() {
  const el = $("list");
  if (ui.tab !== "foryou") {
    const ms = { all: inboxMessages(), unread: inboxMessages().filter((m) => isUnread(m) || m.id === ui.selected), archived: MESSAGES.filter(isArchived) }[ui.tab];
    el.innerHTML = ms.length ? listHtml(ms, false)
      : ui.tab === "unread" ? empty("You're all caught up", "New messages will show up here.") : empty("Nothing archived", "Messages you archive will show up here.");
    return;
  }
  const rated = inboxMessages().map((m) => ({ m, v: verdict(m) }));
  const mine = rated.filter((r) => r.v.inForYou);
  const left = rated.filter((r) => !r.v.inForYou);
  const hidden = left.filter((r) => r.v.hiddenBy.length).map((r) => r.m);
  const others = left.filter((r) => !r.v.hiddenBy.length).map((r) => r.m);
  const best = mine.filter((r) => r.v.complete).map((r) => r.m);
  const rest = mine.filter((r) => !r.v.complete).map((r) => r.m);
  const { show } = state.settings;
  const split = show.length > 1 && best.length && rest.length; // headings only help when there are two groups

  let html = "";
  if (!show.length && !mine.length) html = empty("What are you looking for?", "Add a topic and matching messages will collect here.", '<button class="btn dark" data-act="open-add" data-kind="show">Add a topic</button>');
  else if (!mine.length) html = empty("No matches right now", state.settings.mode === "all" ? "No message mentions all of your topics." : "None of your messages mention these topics yet.",
    state.settings.mode === "all" ? '<button class="btn" data-act="mode" data-mode="any">Match any topic instead</button>' : "");
  else html = split ? `<h2 class="group">Matches ${show.length === 2 ? "both" : "all"} topics</h2>${listHtml(best, true)}<h2 class="group">Also matches</h2>${listHtml(rest, true)}` : listHtml([...best, ...rest], true);

  if (others.length) html += `<button class="others" data-act="toggle-others" aria-expanded="${ui.showOthers}"><span>${others.length} other message${others.length === 1 ? "" : "s"}</span>${icon("chevron", 16)}</button>${ui.showOthers ? listHtml(others, true) : ""}`;
  if (hidden.length) html += `<button class="others" data-act="toggle-hidden" aria-expanded="${ui.showHidden}"><span>${hidden.length} hidden message${hidden.length === 1 ? "" : "s"}</span>${icon("chevron", 16)}</button>${ui.showHidden ? listHtml(hidden, true) : ""}`;
  el.innerHTML = html;
}

/* ---------- Conversation ---------- */
// Highlights the words that caused the match, so the filter explains itself.
function rich(text, topics) {
  let spans = topics.flatMap((t) => [...text.matchAll(Matcher.regexFor(Matcher.phrasesFor(t, TOPICS)))].map((h) => [h.index, h.index + h[0].length]));
  spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let out = "", at = 0;
  for (const [s, e] of spans) { if (s < at) continue; out += esc(text.slice(at, s)) + "<mark>" + esc(text.slice(s, e)) + "</mark>"; at = e; }
  return (out + esc(text.slice(at))).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}
function renderDetail() {
  const m = MESSAGES.find((x) => x.id === ui.selected);
  $("app").classList.toggle("reading", !!m);
  if (!m) {
    $("detail").innerHTML = `<div class="blank"><svg width="190" height="130" viewBox="0 0 190 130" fill="none" stroke="#0d2226" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="52" y="14" width="104" height="62" rx="6" fill="#dbfa6f"/><rect x="38" y="32" width="104" height="62" rx="6" fill="#fff"/><rect x="24" y="50" width="104" height="66" rx="6" fill="#9257ee"/><path d="M38 68h50M38 82h76M38 96h34" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>
      <h2>Pick a message</h2><p>Messages that match your topics are in For you.</p></div>`;
    return;
  }
  const v = verdict(m);
  const marks = ui.tab === "foryou" ? [...v.matched, ...v.hiddenBy] : [];
  const hideable = Object.keys(TOPICS).filter((t) => Matcher.mentions(m, t, TOPICS) && !state.settings.show.includes(t) && !state.settings.hide.includes(t));
  $("detail").innerHTML = `
    <div class="detail-head"><button class="icon-btn back-btn" data-act="back" aria-label="Back to messages">${icon("back")}</button>
      <div><h2>${esc(m.name)} ${icon("building", 18)}</h2><p>${esc(m.company)}</p></div>
      <button class="btn small" data-act="archive">${icon("archive", 15)}${isArchived(m) ? "Move to inbox" : "Archive"}</button></div>
    ${isArchived(m) ? "" : `<div class="why"><span>${esc(reason(m, v))}</span><button data-act="override" data-to="${v.inForYou ? "out" : "in"}">${v.inForYou ? "Not a match" : "Move to For you"}</button></div>`}
    <div class="thread"><p class="day">${m.day}</p>
      <div class="bubble">${avatar(m)}<div><p class="from"><b>${esc(m.name.split(" ")[0])}</b> <span>${m.time}</span></p>
        <p>Hi ${STUDENT.firstName},</p>${m.body.map((p) => `<p>${rich(p, marks)}</p>`).join("")}
        <div class="job"><div class="job-top"><span class="job-logo" aria-hidden="true">${esc(m.company[0])}</span><div><b>${esc(m.company)}</b><span>${rich(m.card.kind, marks)}</span></div></div>
          <h3>${rich(m.card.title, marks)}</h3><p>${esc(m.card.meta)}</p></div></div></div>
      ${isArchived(m) ? "" : ui.askHide ? `<div class="ask"><p><b>Hide messages like this from For you?</b></p><div class="chips">
          ${hideable.map((t) => `<button class="chip suggest" data-act="not-interested" data-topic="${esc(t)}">Hide ${esc(t)}</button>`).join("")}
          <button class="chip suggest" data-act="not-interested">Just archive this one</button></div></div>`
        : `<div class="center"><button class="btn" data-act="ask-hide">Not interested</button></div>`}
    </div>`;
}

function render() { renderSidebar(); renderTabs(); renderTopics(); renderList(); renderDetail(); save(); }

/* ---------- Actions ---------- */
const toggleIn = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
function addTopic(kind, raw) {
  const typed = raw.trim().replace(/\s+/g, " ");
  if (!typed) return;
  const same = (a) => a.toLowerCase() === typed.toLowerCase();
  const topic = Object.keys(TOPICS).find(same) || typed; // "sales" becomes the built-in "Sales"
  const other = kind === "show" ? "hide" : "show";
  if (state.settings[kind].some(same)) return toast(`${topic} is already on this list`);
  state.settings[other] = state.settings[other].filter((t) => !same(t)); // a topic can't be on both lists
  state.settings[kind].push(topic);
  ui.adding = null;
  if (kind === "hide") toast(`${topic} messages are now hidden from For you`);
}
function closeMenu() { $("app").classList.remove("menu-open"); $("menuBtn").setAttribute("aria-expanded", "false"); }

const actions = {
  nav: () => { closeMenu(); toast("This prototype only covers the inbox"); },
  "close-menu": closeMenu,
  reset: () => { state = freshState(); Object.assign(ui, { tab: "foryou", selected: null, adding: null, showOthers: false, showHidden: false, askHide: false }); closeMenu(); toast("Demo reset"); },
  tab: (d) => { ui.tab = d.tab; ui.adding = null; },
  "open-add": (d) => { ui.adding = ui.adding === d.kind ? null : d.kind; },
  "add-topic": (d) => addTopic(d.kind, d.topic),
  "remove-topic": (d) => { state.settings[d.kind] = state.settings[d.kind].filter((t) => t !== d.topic); },
  mode: (d) => { state.settings.mode = d.mode; },
  "toggle-others": () => { ui.showOthers = !ui.showOthers; },
  "toggle-hidden": () => { ui.showHidden = !ui.showHidden; },
  open: (d) => { ui.selected = Number(d.id); ui.askHide = false; if (!state.read.includes(ui.selected)) state.read.push(ui.selected); },
  back: () => { ui.selected = null; },
  archive: () => { const was = state.archived.includes(ui.selected); state.archived = toggleIn(state.archived, ui.selected); ui.selected = null; toast(was ? "Moved to inbox" : "Archived"); },
  override: (d) => { state.overrides[ui.selected] = d.to; toast(d.to === "in" ? "Moved to For you" : "Moved to other messages"); },
  "ask-hide": () => { ui.askHide = true; },
  "not-interested": (d) => {
    if (d.topic) addTopic("hide", d.topic);
    state.archived = [...state.archived, ui.selected];
    ui.selected = null; ui.askHide = false;
    toast(d.topic ? `Archived. ${d.topic} messages are now hidden from For you` : "Archived");
  },
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const { act, ...data } = el.dataset;
  const opener = ui.selected;
  actions[act](data);
  render();
  // Rendering replaces the buttons, so put keyboard focus back somewhere sensible.
  if (ui.adding && act === "open-add") return $("topicInput").focus();
  if (act === "open") return $("detail").focus({ preventScroll: true });
  const again = act === "back" ? document.querySelector(`[data-act="open"][data-id="${opener}"]`)
    : [...document.querySelectorAll(`[data-act="${act}"]`)].find((b) => Object.keys(data).every((k) => b.dataset[k] === data[k]));
  (again || document.querySelector('.tabs [aria-pressed="true"]')).focus({ preventScroll: true });
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  addTopic(e.target.dataset.kind, $("topicInput").value);
  render();
  ($("topicInput") || document.querySelector('[data-act="open-add"]')).focus();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  closeMenu();
  if (ui.adding) { const kind = ui.adding; ui.adding = null; render(); document.querySelector(`[data-act="open-add"][data-kind="${kind}"]`).focus(); }
});
$("menuBtn").innerHTML = icon("menu");
$("menuBtn").addEventListener("click", () => $("menuBtn").setAttribute("aria-expanded", $("app").classList.toggle("menu-open")));

render();
