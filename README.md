# Peppermint Getaway (AppADay 229)

A Christmas maze chase. Steer Fidget, a mischievous workshop elf, through 24 mazes from December 1 to Christmas Eve, grabbing every peppermint before four pajama-clad kids catch him. Five difficulties run from Easy to Insane, with score boards for your group and the whole world.

Part of [AppADay](https://augustineiacopelli.github.io/appaday/).

## Play

Swipe anywhere, or use the arrows or WASD. P or Escape pauses. An on-screen arrow pad can be turned on in Settings. Warm milk makes the kids sleepy so you can send them to bed for points. Your score carries from night to night: the season score adds your best on each of the 24 nights, for one difficulty. Harder settings earn more (Easy x1, Medium x2, Hard x3, Expert x4, Insane x5). Lives left over go to the next night, with one more for every 10,000 points times the setting. Running out gives a fresh set for the next try. Start over at 0 points (main menu) begins a new run from December 1 or the night reached, keeping best scores and the boards.

## Score boards

A group board (family, class or venue, joined by a six-character code or QR) and a global board. Players appear only by a name picked from two lists. The nickname you type stays on your device. Nothing is sent until you choose.

The boards run from a small Google Apps Script that is separate from every other AppADay backend. It checks that scores are possible, but someone technical could still post a believable fake, so the boards run on honesty.

## Notes

Single `index.html`, no build step needed to host it, no image files. Progress is kept in IndexedDB. The game plays offline once the page is open; reloading needs a connection. Fonts come from Google Fonts. The QR scanner loads jsQR from jsDelivr only on browsers without a built-in one.

`node test.js` checks the engine inside the page.
