# Misogynist Chess

[Play now](https://himanshuchawla0807-gif.github.io/misogynist-chess/)

A satire of a king who takes the queen’s moves and leaves her with all the responsibility. The board starts in its usual arrangement. The king slides in eight directions and can be captured. The queen moves one square, can castle with a rook, and is the checkmate target. A pawn can promote to another king.

Play against three bot levels, pass a device between friends, or send a private invite. Both tabs need to stay open. Direct WebRTC connections may reveal network information to the other player and may fail behind restrictive networks.

## Local development

Use Node 24 and npm. Run `npm ci`, `npm test`, `npm run build`, and serve `docs` with a local HTTP server. Pages serves the built files on main. The rules adapter mirrors files horizontally and maps the royal queen to the internal chess.js king. The worker search uses chess.js 1.4 internals. Run all tests when updating it.

## Data and rankings

No sign-in. A generated alias, sound preference, unfinished local game and up to 50 completed games are saved to browser local storage. Clearing site data removes them locally. Invite play uses PeerJS Cloud for signaling. Bot games use [HTMLGameKit](https://scores.htmlgamekit.dev/) for session timing, the random guest alias and public win scores. Its anti-abuse system records network metadata including IP address and browser. Public results are independent of local history.

One entry per bot win. Start with 1000, 2000 or 3000 based on difficulty, subtract the number of full turns (up to 999). Undo makes the game unranked. The scheduled workflow uses a board-specific Actions secret to review held guest scores against alias, timing count and score bounds. Timing and client rules are casual safeguards. There is no server-side game replay. Scheduling and score visibility depend on external services. Forks should configure their own scoreboard before submitting results.

Source includes the custom piece set and generated king illustration. Dependency and font notices are in [credits](docs/credits.txt).
