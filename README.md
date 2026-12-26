# Drip Drop Choco

Catch falling chocolate pieces with tilt or touch and practice colors and shapes.

[Play Drip Drop Choco](https://amdelaney95-ux.github.io/Drip-Drop-Choco/) · [Game Shelf](https://amdelaney95-ux.github.io/Game-Shelf/)

Open online first to save the game, fonts and recordings for offline play. On later launches the game checks for an update and uses its saved copy when offline. Saves are local to this browser or app.

This repository contains the web release. GitHub Pages deploys the root of main. See NOTICE.txt for bundled libraries and fonts.

## Offline updates

Open the game online, allow it to finish loading, then close and reopen it. If the update was interrupted, leave the game open online for a minute or two before reopening. The browser can delay a retry. Keep the existing browser data so your saved jars stay available.

For each offline release, change the `?v=` value in the service worker registration in `index.html` and the matching cache suffix in `sw.js` together, even for a manifest-only change. Keep the scope and launch URL at `./`. A new script URL lets a short visit pick up the update even when the browser defers checking the old script. The worker checks the game and its installation identity before replacing the previous cache.

To check an upgrade, earn a jar in the old release, then serve the new release at the same address. Open it online and check that the active worker uses the new URL and the manifest resolves to the game's own folder. Close the tab, disconnect, then reopen the game and start another round with the saved jar. Use a disposable profile and leave the existing worker and storage in place throughout.
