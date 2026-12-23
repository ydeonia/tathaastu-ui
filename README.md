# Tathaastu UI

The glass cards and springy buttons of the [Tathaastu](https://tathaastuapp.com) website and app, for React, plain CSS and Flutter.

![Buttons, cards and tabs from the library](docs/showcase.jpg)

Open `showcase/index.html` to see and press everything. It is one file and needs no server.

## What is in it

| | React | Plain CSS | Flutter |
|---|---|---|---|
| Button: primary, secondary, outline, text, danger, on a photo | `Button` | `.tu-btn` | `TuButton` |
| Round icon button | `IconButton` | `.tu-ibtn` | |
| Follow, Save or Remind me, with the burst | `FollowButton` | `.tu-follow` | `TuFollowButton` |
| The burst alone, around a button of your own | | | `TuPressBurst` |
| Up to four actions in one row, never stretched | `ActionRow` | `.tu-actions` | `TuActionRow` |
| Glowing page and glass card | `GlassPage`, `GlassCard` | `.tu-page`, `.tu-card` | `TuGlassPage`, `TuGlassCard` |
| A card that is a link | `LinkCard` | `.tu-link` | `TuLinkCard` |
| Numbers, tabs, filter chips | `Stats`, `Tabs`, `Chip` | `.tu-stats`, `.tu-tab`, `.tu-chip` | |
| Switch and checkbox | `Switch`, `Checkbox` | `.tu-ctl` | |

## Use it on the web

```
npm install github:ydeonia/tathaastu-ui
```

```tsx
import { ActionRow, Button, FollowButton, GlassCard, GlassPage } from 'tathaastu-ui';
import 'tathaastu-ui/styles.css';

<GlassPage>
  <GlassCard style={{ padding: 20 }}>
    <ActionRow>
      <FollowButton on={on} onToggle={() => setOn(!on)} />
      <Button variant="secondary">Ask</Button>
    </ActionRow>
  </GlassCard>
</GlassPage>
```

Put the class `dark` on `<html>` for dark mode.

Without React, take `styles.css` from the package's `dist` folder and use the class names in the table.

## Use it in Flutter

In `pubspec.yaml`:

```yaml
dependencies:
  tathaastu_ui:
    git:
      url: https://github.com/ydeonia/tathaastu-ui.git
      path: flutter
```

```dart
import 'package:tathaastu_ui/tathaastu_ui.dart';

TuGlassPage(
  child: TuGlassCard(
    child: TuFollowButton(on: on, onToggle: () => setState(() => on = !on)),
  ),
)
```

Dark mode follows your app's theme.

## Change the colour

`<GlassPage accent="#3b82f6">` or `TuGlassPage(accent: Colors.blue)` recolours everything inside. The text colours are worked out, and
moved until each reaches 4.5:1 against its background.

To change the library itself, edit `tokens/tokens.json` and run `npm run tokens`. It writes the web and the Flutter copy.

## The rules behind it

- A button is as wide as its words. In a row, each stops growing at 220 px.
- One filled button per group. The others are tinted, outlined or plain text.
- A press is felt: the button sinks, then springs back. Only switching something on gets a burst.
- People who ask for less motion get the colour, the tick and the word, and no movement.
- Glass has no blur filter. The glow behind it is already smooth, long lists stay fast, and pop-ups opened from a card are not trapped inside it.

## Work on it

```
npm install
npm test
cd flutter && flutter analyze && flutter test
```

## Licence

MIT: free to use, also in your own products. See [LICENSE](LICENSE). The Tathaastu name and logo are not part of it.
