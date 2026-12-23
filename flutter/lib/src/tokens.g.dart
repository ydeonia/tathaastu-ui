// Made from tokens/tokens.json by scripts/build-tokens.mjs. Do not edit.
import 'package:flutter/painting.dart';

/// Every colour of one theme.
class TuColors {
  const TuColors({
    required this.primary,
    required this.onPrimary,
    required this.tonal,
    required this.onTonal,
    required this.link,
    required this.danger,
    required this.onDanger,
    required this.text,
    required this.muted,
    required this.line,
    required this.offTrack,
    required this.offEdge,
    required this.disabledBg,
    required this.disabledText,
    required this.surface,
    required this.page,
    required this.glassCard,
    required this.glassEdge,
    required this.glassHair,
    required this.glassCell,
    required this.glowA,
    required this.glowB,
  });

  final Color primary;
  final Color onPrimary;
  final Color tonal;
  final Color onTonal;
  final Color link;
  final Color danger;
  final Color onDanger;
  final Color text;
  final Color muted;
  final Color line;
  final Color offTrack;
  final Color offEdge;
  final Color disabledBg;
  final Color disabledText;
  final Color surface;
  final Color page;
  final Color glassCard;
  final Color glassEdge;
  final Color glassHair;
  final Color glassCell;

  /// Strength of the two glows behind the glass, 0 to 1.
  final double glowA;
  final double glowB;

  static const TuColors light = TuColors(
    primary: Color(0xFFF97316),
    onPrimary: Color(0xFF2A1100),
    tonal: Color(0xFFFFEDD5),
    onTonal: Color(0xFF7C2D12),
    link: Color(0xFFC2410C),
    danger: Color(0xFFB91C1C),
    onDanger: Color(0xFFFFFFFF),
    text: Color(0xFF1F2937),
    muted: Color(0xFF4B5563),
    line: Color(0xFFE5E7EB),
    offTrack: Color(0xFFE5E7EB),
    offEdge: Color(0xFF8B93A1),
    disabledBg: Color(0xFFEEF0F3),
    disabledText: Color(0xFF8A919E),
    surface: Color(0xFFFFFFFF),
    page: Color(0xFFFBFAFA),
    glassCard: Color(0xADFFFFFF),
    glassEdge: Color(0xF2FFFFFF),
    glassHair: Color(0x1A0F172A),
    glassCell: Color(0x8CFFFFFF),
    glowA: 0.22,
    glowB: 0.15,
  );

  static const TuColors dark = TuColors(
    primary: Color(0xFFFB923C),
    onPrimary: Color(0xFF2A1100),
    tonal: Color(0xFF4A2411),
    onTonal: Color(0xFFFED7AA),
    link: Color(0xFFFDBA74),
    danger: Color(0xFFF87171),
    onDanger: Color(0xFF2A0A0A),
    text: Color(0xFFF3F4F6),
    muted: Color(0xFFB6BDC9),
    line: Color(0xFF374151),
    offTrack: Color(0xFF2B3340),
    offEdge: Color(0xFF98A2B3),
    disabledBg: Color(0xFF2A3240),
    disabledText: Color(0xFF7B8596),
    surface: Color(0xFF1F2937),
    page: Color(0xFF121521),
    glassCard: Color(0x9E2C3148),
    glassEdge: Color(0x1FFFFFFF),
    glassHair: Color(0x1AFFFFFF),
    glassCell: Color(0x0DFFFFFF),
    glowA: 0.24,
    glowB: 0.15,
  );

  /// The colours a person can pick from.
  static const Map<String, Color> accents = {
    'saffron': Color(0xFFF97316),
    'blue': Color(0xFF3B82F6),
    'green': Color(0xFF22C55E),
    'purple': Color(0xFF8B5CF6),
  };

  /// The same theme with the five accent colours replaced.
  TuColors withAccentColors({
    required Color primary,
    required Color onPrimary,
    required Color tonal,
    required Color onTonal,
    required Color link,
  }) {
    return TuColors(
      primary: primary,
      onPrimary: onPrimary,
      tonal: tonal,
      onTonal: onTonal,
      link: link,
      danger: danger,
      onDanger: onDanger,
      text: text,
      muted: muted,
      line: line,
      offTrack: offTrack,
      offEdge: offEdge,
      disabledBg: disabledBg,
      disabledText: disabledText,
      surface: surface,
      page: page,
      glassCard: glassCard,
      glassEdge: glassEdge,
      glassHair: glassHair,
      glassCell: glassCell,
      glowA: glowA,
      glowB: glowB,
    );
  }
}

/// Corner sizes.
abstract final class TuRadius {
  static const double button = 14;
  static const double buttonSmall = 12;
  static const double tile = 13;
  static const double cell = 14;
  static const double card = 20;
  static const double page = 24;
}

/// Durations and press sizes.
abstract final class TuMotion {
  static const Duration press = Duration(milliseconds: 100);
  static const Duration fast = Duration(milliseconds: 150);
  static const Duration base = Duration(milliseconds: 250);
  static const Duration spring = Duration(milliseconds: 300);
  static const Duration pop = Duration(milliseconds: 450);
  static const Duration burst = Duration(milliseconds: 650);
  static const double pressScale = 0.95;
  static const double popScale = 1.06;
}

/// Button heights, text sizes, and the widest a button gets in a row.
abstract final class TuButtonSize {
  static const double s = 44;
  static const double m = 48;
  static const double l = 52;
  static const double fontS = 13.5;
  static const double fontM = 15;
  static const double fontL = 16;
  static const double maxInRow = 220;
}
