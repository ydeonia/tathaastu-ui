import 'package:flutter/material.dart';

import 'tokens.g.dart';

/// Colour maths: every pair of text and background reaches 4.5:1 (WCAG AA).
abstract final class TuContrast {
  static const double aa = 4.5;

  /// WCAG contrast of two opaque colours, 1 to 21.
  static double of(Color a, Color b) {
    final x = a.computeLuminance(), y = b.computeLuminance();
    return ((x > y ? x : y) + 0.05) / ((x > y ? y : x) + 0.05);
  }

  /// The nearest shade of [colour] that is readable on [on]: mixed with black or white in 2.5% steps, only as far as needed.
  static Color readable(Color colour, Color on, [double target = aa]) {
    final end = of(Colors.white, on) > of(Colors.black, on) ? Colors.white : Colors.black;
    for (var i = 0; i < 40; i++) {
      final out = Color.lerp(colour, end, i * 0.025)!;
      if (of(out, on) >= target) return out;
    }
    return end;
  }
}

/// Recolours everything below it. [accent] may be any colour: readable text is worked out for it. [ink] fixes the text on filled
/// buttons; the accent is then deepened or lightened until that text reads.
class TuTheme extends InheritedWidget {
  const TuTheme({super.key, required this.accent, this.ink, required super.child});

  final Color accent;
  final Color? ink;

  static const Color _darkInk = Color(0xFF1A1A1A);

  /// The colours in force at [context]: light or dark from the app's theme, and the nearest accent.
  static TuColors of(BuildContext context) {
    final dark = Theme.of(context).brightness == Brightness.dark;
    final base = dark ? TuColors.dark : TuColors.light;
    final theme = context.dependOnInheritedWidgetOfExactType<TuTheme>();
    return theme == null ? base : forAccent(theme.accent, dark: dark, ink: theme.ink);
  }

  static TuColors forAccent(Color accent, {required bool dark, Color? ink}) {
    final base = dark ? TuColors.dark : TuColors.light;
    ink ??= TuContrast.of(accent, _darkInk) >= TuContrast.of(accent, Colors.white) ? _darkInk : Colors.white;
    final tonal = Color.lerp(base.surface, accent, dark ? 0.24 : 0.14)!;
    final onTonal = TuContrast.readable(accent, tonal);
    return base.withAccentColors(
      primary: TuContrast.readable(accent, ink),
      onPrimary: ink,
      tonal: tonal,
      onTonal: onTonal,
      link: TuContrast.readable(onTonal, base.surface),
    );
  }

  @override
  bool updateShouldNotify(TuTheme oldWidget) => oldWidget.accent != accent || oldWidget.ink != ink;
}
