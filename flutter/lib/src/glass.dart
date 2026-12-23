import 'package:flutter/material.dart';

import 'theme.dart';
import 'tokens.g.dart';

/// The soft glow the glass sits on. [accent] recolours everything inside.
class TuGlassPage extends StatelessWidget {
  const TuGlassPage({super.key, required this.child, this.accent, this.padding = const EdgeInsets.all(16)});

  final Widget child;
  final Color? accent;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final page = Builder(builder: (context) {
      final c = TuTheme.of(context);
      RadialGradient glow(Alignment at, double strength) => RadialGradient(
            center: at,
            radius: 0.9,
            colors: [c.primary.withValues(alpha: strength), c.primary.withValues(alpha: 0)],
          );
      return DecoratedBox(
        decoration: BoxDecoration(color: c.page),
        child: DecoratedBox(
          decoration: BoxDecoration(gradient: glow(const Alignment(0.9, -0.6), c.glowA)),
          child: DecoratedBox(
            decoration: BoxDecoration(gradient: glow(const Alignment(-0.95, 0.5), c.glowB)),
            child: DefaultTextStyle.merge(style: TextStyle(color: c.text), child: Padding(padding: padding, child: child)),
          ),
        ),
      );
    });
    return accent == null ? page : TuTheme(accent: accent!, child: page);
  }
}

/// A translucent card. No blur filter: the glow behind it is already smooth, and a filter per card makes long lists stutter.
class TuGlassCard extends StatelessWidget {
  const TuGlassCard({super.key, required this.child, this.padding = const EdgeInsets.all(16)});

  final Widget child;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final c = TuTheme.of(context);
    final dark = Theme.of(context).brightness == Brightness.dark;
    final solid = MediaQuery.maybeHighContrastOf(context) ?? false;
    final radius = BorderRadius.circular(TuRadius.card);
    return CustomPaint(
      painter: _Shadow(radius: radius, color: dark ? const Color(0x73000000) : const Color(0x1F0F172A)),
      child: Container(
        padding: padding,
        decoration: BoxDecoration(
          color: solid ? c.surface : c.glassCard,
          borderRadius: radius,
          border: Border.all(color: solid ? c.muted : c.glassEdge),
        ),
        child: child,
      ),
    );
  }
}

/// A shadow only OUTSIDE the card. A normal BoxShadow is drawn under the card too, and would show through the glass as grey.
class _Shadow extends CustomPainter {
  const _Shadow({required this.radius, required this.color});

  final BorderRadius radius;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final card = radius.toRRect(Offset.zero & size);
    canvas.save();
    canvas.clipPath(Path.combine(PathOperation.difference, Path()..addRect((Offset.zero & size).inflate(48)), Path()..addRRect(card)));
    canvas.drawRRect(
      card.deflate(8).shift(const Offset(0, 12)),
      Paint()
        ..color = color
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 16),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_Shadow old) => old.radius != radius || old.color != color;
}

/// A card that is one link: icon tile, title, small text, arrow.
class TuLinkCard extends StatelessWidget {
  const TuLinkCard({super.key, required this.icon, required this.title, required this.onTap, this.detail});

  final IconData icon;
  final String title;
  final String? detail;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = TuTheme.of(context);
    return Semantics(
      button: true,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: TuGlassCard(
          padding: const EdgeInsets.all(12),
          child: Row(children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(color: c.tonal, borderRadius: BorderRadius.circular(TuRadius.tile)),
              child: Icon(icon, size: 22, color: c.onTonal),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(title, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: c.text)),
                if (detail != null) Text(detail!, style: TextStyle(fontSize: 13, color: c.muted)),
              ]),
            ),
            Icon(Icons.chevron_right_rounded, size: 22, color: c.text),
          ]),
        ),
      ),
    );
  }
}
