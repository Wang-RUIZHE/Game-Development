# A Little Luck — from Ruizhe

A minimal, English-only New Year game for friends.

## Flow

1. Open the page straight into a small star-tapping game.
2. Tap the glowing star to start. Catch as many sparks as you like in 12 seconds.
3. When time runs out, choose one of three face-down fortune cards.
4. Reveal a short wish and one random gift from Ruizhe.

There are no forms, task lists, applications, or monetary amounts. The score does not change the prize pool. All 18 gifts remain reachable, and the gift is chosen only when a fortune card is selected.

## Run locally

Open `index.html` directly, or serve this folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Clipboard copying works best on localhost or HTTPS. There are no dependencies, builds, external images, fonts, audio, or network calls.

## Controls and accessibility

- Touch or click the star. The entire circle is a hit target.
- Keyboard: Tab to the active star and press Enter or Space. Focus follows the active star during keyboard play.
- The game pauses when the page loses focus or becomes hidden.
- The countdown uses elapsed time, independently of frame rate.
- Small screens and reduced-motion preferences are supported.
- Wishes and gifts can be copied, with a manual text fallback when clipboard access is unavailable.

## Customize

Everything is in `index.html`:

- `GIFTS`: all English gift names, descriptions, and fortunes.
- `DURATION`: game duration in seconds.
- `nextSpot()`: chooses a different star position.
- `pickGift()`: chooses a random gift independently of the score and chosen card.
- `<style>`: layout, typography, and colours.

The folder path remains unchanged so existing repository links continue to work.

## Preview limitations

This is a replayable UI preview. There are no accounts, payments, real redemption, claim records, or per-friend limits. Refreshing returns to the game. Publishing the source in GitHub does not automatically enable GitHub Pages or create a WeChat Mini Program.

## Validation

Checked JavaScript syntax, English-only source and UI, absence of monetary text and external resources, reachability of all 18 gifts, and all possible next-star positions. Browser-tested starting the game, scoring, countdown completion, post-game card selection, gift reveal, copying, and replay.
