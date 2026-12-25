// The filter rules, kept free of any page code so they are easy to test.
const Matcher = (() => {
  const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // A known topic uses its phrase list. A topic the student typed is its own phrase.
  const phrasesFor = (topic, topics) => (Object.hasOwn(topics, topic) ? topics[topic] : [topic]);

  // Whole words only, so "ai" doesn't match "email". Longest phrase first.
  const regexFor = (phrases) =>
    new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...phrases].sort((a, b) => b.length - a.length).map(escapeRegex).join("|")})(?![\\p{L}\\p{N}])`, "giu");

  const textOf = (m) => [...m.body, m.card.title, m.card.kind].join("\n");

  const mentions = (m, topic, topics) => regexFor(phrasesFor(topic, topics)).test(textOf(m));

  // Returns { inForYou, matched, hiddenBy, complete }
  //  - a message the student moved by hand always wins
  //  - then a hidden topic beats a wanted one
  //  - then "any"/"all" decides how many wanted topics it needs
  function classify(m, settings, topics, override) {
    const matched = settings.show.filter((t) => mentions(m, t, topics));
    const hiddenBy = settings.hide.filter((t) => mentions(m, t, topics));
    const complete = settings.show.length > 0 && matched.length === settings.show.length;
    const enough = settings.mode === "all" ? complete : matched.length > 0;
    const inForYou = override ? override === "in" : hiddenBy.length === 0 && enough;
    return { inForYou, matched, hiddenBy, complete };
  }

  return { classify, mentions, regexFor, phrasesFor };
})();
if (typeof module !== "undefined") module.exports = Matcher;
