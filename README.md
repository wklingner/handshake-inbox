# A "For you" tab for the Handshake inbox

**Live demo:** TODO: paste your link

Employers can send students a lot of messages, but the inbox only sorts them by All, Unread and Archived. This prototype adds a **For you** tab where a student picks the topics they want and the ones they don't.

This is an unofficial prototype and isn't affiliated with Handshake. Every person, employer and message in it is invented.

## What it does

- **Pick topics** to show or hide, from a list or by typing any keyword.
- **Match any or all topics.** "All" suits interdisciplinary searches, such as AI and healthcare.
- **See why a message matched.** Each one lists its topics, and the matching words are highlighted when you open it.
- **Nothing disappears.** Everything else sits under "other messages" with the reason it's there, and you can move a message in either direction.
- **"Not interested" can teach the filter** by hiding that topic from For you.

## Try it

1. Open Priya Raman's message to see the highlighted matches.
2. Switch **Match** to "All topics".
3. Open "other messages". The same employer, Halden Systems, sent an AI workshop, a sales event and a quantum challenge. Only the AI one is in For you.
4. Add "Quantum" to **Show me**.
5. In **All**, open Marisol Tran's message, choose "Not interested", then "Hide Teaching".

"Reset demo" in the sidebar starts over.

## Run it

Open `index.html` in a browser. There is nothing to install or build. To run the filter tests: `node test.js`.

## How the code works

| File | Job |
| --- | --- |
| `data.js` | Made-up messages, and the phrases that belong to each topic |
| `matcher.js` | Decides what goes in For you |
| `app.js` | Draws the page and handles clicks |
| `test.js` | Tests for `matcher.js` |

**One choice: the filter rules are separate from the page.** `matcher.js` takes a message and the student's settings and returns a result with its reasons. It knows nothing about the page, so it can be tested alone and could be swapped for a smarter model later.

It uses phrase lists instead of an AI model, so every result can be explained. The cost is that it misses wording that isn't on the list, and it can't tell "sales role" from "no sales experience needed".

Settings are kept in the browser's `localStorage`. There is no server.

## AI tools and how I work with them

I used Claude to write the code, the made-up data and a first draft of this README. The problem and the For you idea came from my own inbox.

**My rules for working with an agent:** TODO: write 2 or 3 you actually follow.

**One AI output I kept, changed or threw out, and why:** TODO: pick a real one after you've used the prototype.

## Assumptions

- Students will spend a few seconds choosing topics if it clears up their inbox.
- Hiding a wanted message is worse than showing an unwanted one, so nothing is deleted or fully hidden.
- When a message matches both a shown and a hidden topic, hiding wins.
- The real version could start from the job interests students already set in Handshake.

## How I'd tell if it works

Compare students with and without the tab: do they reply to more employer messages, and leave fewer unread? I'd also watch how often they move messages by hand, because that means the filter got it wrong.

## Credits

Font: Instrument Sans, under the SIL Open Font License (`fonts/OFL.txt`).
