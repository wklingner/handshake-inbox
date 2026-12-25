# A "For you" tab for the Handshake inbox

**Live demo:** https://wklingner.github.io/inbox-demo.html

Employers can send students a lot of messages, but the inbox only sorts them by All, Unread and Archived. This prototype adds a **For you** tab where a student picks the topics they want and hides the ones they don't.

This is an unofficial prototype and isn't affiliated with Handshake. Every person, employer and message in it is invented.

## What it does

- **Pick topics** to show, from a list or by typing any keyword.
- **Hide topics or a past major.** If you switched from accounting to AI, hiding Accounting drops an "AI audit" internship that would otherwise match.
- **Match any or all topics.** "All" suits interdisciplinary searches, such as AI and healthcare.
- **See why a message matched.** Each one lists its topics, and the matching words are highlighted when you open it.
- **Nothing disappears.** The rest sits under "other messages" or "hidden messages" with the reason it's there, and you can move a message in either direction.
- **"Not interested" can teach the filter** by hiding that topic from For you.

## Try it

1. Open Priya Raman's message to see the highlighted matches.
2. Scroll down. Some unrelated jobs share a tag, like a hospital café barista under Healthcare. Switch **Match** to "All topics" and only the two AI and healthcare roles are left.
3. Switch back to "Any topic". Corinne Adeyemi's audit internship mentions AI, so it shows up. Next to **Hide**, click "Add" and pick Accounting as a past major. It moves to "hidden messages".
4. Open "other messages" and "hidden messages". The same employer, Halden Systems, sent an AI workshop, a sales event and a quantum challenge. Only the AI one is in For you.
5. Add "Quantum" to **Show me**.
6. In **All**, open Marisol Tran's message, choose "Not interested", then "Hide Teaching".

"Reset demo" in the sidebar starts over.

## Run it

Open `index.html` in a browser. There is nothing to install or build. To run the filter tests: `node test.js`.

## One choice in my code

| File | Job |
| --- | --- |
| `data.js` | Made-up messages, and the phrases that belong to each topic |
| `matcher.js` | Decides what goes in For you |
| `app.js` | Draws the page and handles clicks |
| `test.js` | Tests for `matcher.js` |

**The filter rules are separate from the page.** `matcher.js` takes a message and the student's settings and returns a result with its reasons. It knows nothing about the page, so it can be tested alone and could be swapped for a smarter model later.

It uses phrase lists instead of an AI model, so every result can be explained. The cost is that it misses wording that isn't on the list, and a shared word can match an unrelated job, like a hospital café barista under Healthcare. Hide and "All topics" exist for that. A sender could also add popular keywords on purpose to match more students. Finally, it can't tell "sales role" from "no sales experience needed".

Settings are kept in the browser's `localStorage`. There is no server.

## How I worked with AI

I used Claude to write the code, the made-up data and a first draft of this README. The problem and the For you idea came from my own inbox.

**My rules for working with an agent:**

1. **Define clear requirements before starting.** I consider this the most important rule, since an agent can only meet requirements that have been clearly stated.
2. **Verify the agent's actions before evaluating its output.** I review the steps it took first, rather than assuming that a result that looks correct was reached correctly.

**One AI output I kept, and why:** I proposed a For you section in which students filter messages by tags. The AI built it as a tab in the inbox, where each tag stands for a list of related phrases and every match states its reason. I kept this approach for two reasons.

- **A tab with tags rather than a keyword search.** A search has to be repeated, and it only finds the exact words that a student thinks to type. A tag is chosen once and covers several phrasings, so "surgeons" and "clinical" both count as Healthcare.
- **Visible rules rather than a statistical filter.** A sender can often get past a naive Bayes classifier by adding words that the filter associates with wanted messages. Tags do not prevent this, since they also rely on keywords. However, the words that caused a match are highlighted, so the student can see why a message got through and hide its topic.

## Assumptions I made

- Students will spend a few seconds choosing topics if it clears up their inbox.
- Losing a wanted message is worse than showing an unwanted one, so nothing is deleted.
- When a message matches both a shown and a hidden topic, hiding wins.
- The real version could start from the job interests students already set in Handshake.

## How I'd tell if it works

Compare students with and without the tab: do they reply to more employer messages, and leave fewer unread? I'd also watch how often they move messages by hand, because that means the filter got it wrong.

## Credits

Font: Instrument Sans, under the SIL Open Font License (`OFL.txt`).
