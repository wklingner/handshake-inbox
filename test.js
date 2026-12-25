// Run with: node test.js
const assert = require("node:assert");
const M = require("./matcher.js");
const topics = { AI: ["ai", "machine learning"], Health: ["surgery"], Sales: ["sales"] };
const msg = (text) => ({ body: [text], card: { title: "", kind: "" } });
const run = (text, settings = {}, override) => M.classify(msg(text), { show: ["AI", "Health"], hide: ["Sales"], mode: "any", ...settings }, topics, override);

assert(run("An AI role").inForYou, "matches one topic");
assert(!run("Send an email again").inForYou, "'ai' inside 'email' is not a match");
assert(!run("Sell AI in our sales team").inForYou, "hidden topics beat wanted ones");
assert(!run("An AI role", { mode: "all" }).inForYou, "'all' needs every topic");
assert(run("Machine learning for surgery", { mode: "all" }).complete, "both topics match");
assert(run("sales", {}, "in").inForYou, "a manual move wins over a hidden topic");
assert(!run("An AI role", {}, "out").inForYou, "a manual move out wins too");
assert(run("We write C++ daily", { show: ["C++"] }).inForYou, "typed keywords may hold symbols");
assert(!run("Anything", { show: [] }).inForYou, "no topics means no matches");
assert.deepEqual(run("Sell AI in our sales team").hiddenBy, ["Sales"], "says which topic hid it");
assert(run("Sell AI in our sales team", { hide: [] }).inForYou, "removing the hidden topic brings it back");
console.log("All matcher tests passed");
