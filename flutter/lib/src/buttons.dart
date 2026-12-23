import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'theme.dart';
import 'tokens.g.dart';

/// [photo] is for a button on top of a picture or video.
enum TuButtonVariant { primary, secondary, outline, text, danger, photo }

enum TuSize { s, m, l }

const Curve _springy = Cubic(0.34, 1.56, 0.64, 1);

bool _lessMotion(BuildContext context) => MediaQuery.maybeDisableAnimationsOf(context) ?? false;

/// As wide as its words. It sinks under the finger and springs back. A null [onPressed] shows it as not available.
class TuButton extends StatefulWidget {
  const TuButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = TuButtonVariant.primary,
    this.size = TuSize.m,
    this.icon,
    this.loading = false,
    this.stacked = false,
    this.selected,
  });

  final String label;
  final VoidCallback? onPressed;
  final TuButtonVariant variant;
  final TuSize size;
  final IconData? icon;

  /// Shows a spinner and ignores presses.
  final bool loading;

  /// The icon above the word, for narrow buttons that share a row.
  final bool stacked;

  /// For a button that stays on: what a screen reader says about its state.
  final bool? selected;

  @override
  State<TuButton> createState() => _TuButtonState();
}

class _TuButtonState extends State<TuButton> {
  bool _down = false;

  @override
  Widget build(BuildContext context) {
    final c = TuTheme.of(context);
    final enabled = widget.onPressed != null && !widget.loading;
    final (height, font, pad) = switch (widget.size) {
      TuSize.s => (TuButtonSize.s, TuButtonSize.fontS, 14.0),
      TuSize.m => (TuButtonSize.m, TuButtonSize.fontM, 20.0),
      TuSize.l => (TuButtonSize.l, TuButtonSize.fontL, 26.0),
    };
    var (Color fill, Color ink, Color? edge) = switch (widget.variant) {
      TuButtonVariant.primary => (c.primary, c.onPrimary, null),
      TuButtonVariant.secondary => (c.tonal, c.onTonal, null),
      TuButtonVariant.outline => (Colors.transparent, c.link, c.link),
      TuButtonVariant.text => (Colors.transparent, c.link, null),
      TuButtonVariant.danger => (c.danger, c.onDanger, null),
      TuButtonVariant.photo => (const Color(0x8C000000), Colors.white, Colors.white),
    };
    if (widget.onPressed == null) {
      (fill, ink, edge) = (widget.variant == TuButtonVariant.text ? Colors.transparent : c.disabledBg, c.disabledText, null);
    }
    final Widget? lead = widget.loading
        ? SizedBox.square(dimension: 16, child: CircularProgressIndicator(strokeWidth: 2.5, color: ink))
        : widget.icon == null
            ? null
            : Icon(widget.icon, size: 20, color: ink);
    final word = Text(widget.label,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: TextStyle(fontSize: widget.stacked ? 13 : font, fontWeight: FontWeight.w600, height: 1.2, color: ink));
    void press(bool v) {
      if (enabled && _down != v) setState(() => _down = v);
    }

    return Semantics(
      button: true,
      enabled: enabled,
      toggled: widget.selected,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) => press(true),
        onTapUp: (_) => press(false),
        onTapCancel: () => press(false),
        onTap: enabled ? widget.onPressed : null,
        child: AnimatedScale(
          scale: _down && !_lessMotion(context) ? TuMotion.pressScale : 1,
          duration: _down ? const Duration(milliseconds: 80) : TuMotion.base,
          curve: _down ? Curves.easeOut : _springy,
          child: Container(
            constraints: BoxConstraints(minHeight: height, minWidth: 64),
            padding: widget.stacked ? const EdgeInsets.symmetric(horizontal: 4, vertical: 8) : EdgeInsets.symmetric(horizontal: pad),
            decoration: BoxDecoration(
              color: fill,
              borderRadius: BorderRadius.circular(widget.size == TuSize.s ? TuRadius.buttonSmall : TuRadius.button),
              border: edge == null ? null : Border.all(color: edge, width: 1.5),
            ),
            child: Center(
              widthFactor: 1,
              heightFactor: 1,
              child: widget.stacked
                  ? Column(mainAxisSize: MainAxisSize.min, children: [if (lead != null) ...[lead, const SizedBox(height: 4)], word])
                  : Row(mainAxisSize: MainAxisSize.min, children: [if (lead != null) ...[lead, const SizedBox(width: 8)], Flexible(child: word)]),
            ),
          ),
        ),
      ),
    );
  }
}

/// A button that stays on: it springs back with a tick, a ripple, a burst and a light buzz. Switching off is quiet, and so are a
/// button that loads already on and people who asked for less motion.
class TuFollowButton extends StatelessWidget {
  const TuFollowButton({
    super.key,
    required this.on,
    required this.onToggle,
    this.offLabel = 'Follow',
    this.onLabel = 'Following',
    this.icon = Icons.add_rounded,
    this.variant = TuButtonVariant.primary,
    this.onVariant = TuButtonVariant.secondary,
    this.size = TuSize.m,
    this.busy = false,
  });

  final bool on;
  final VoidCallback onToggle;
  final String offLabel;
  final String onLabel;

  /// The icon and the look while off.
  final IconData? icon;
  final TuButtonVariant variant;

  /// The look while on, once the party is over.
  final TuButtonVariant onVariant;
  final TuSize size;

  /// Still saving the last press: ignores new ones and looks the same, so the burst is not cut short.
  final bool busy;

  @override
  Widget build(BuildContext context) {
    return TuPressBurst(
      on: on,
      onPressed: onToggle,
      builder: (context, press, fresh) => TuButton(
        label: on ? onLabel : offLabel,
        icon: on ? Icons.check_rounded : icon,
        variant: on ? (fresh ? TuButtonVariant.primary : onVariant) : variant,
        size: size,
        selected: on,
        onPressed: () {
          if (busy) return;
          HapticFeedback.lightImpact();
          press!();
        },
      ),
    );
  }
}

/// The party of [TuFollowButton] around a button of your own: when [on] turns true after a press, the button springs back with
/// a ripple and a burst. The layout never moves.
class TuPressBurst extends StatefulWidget {
  const TuPressBurst({
    super.key,
    required this.on,
    required this.onPressed,
    required this.builder,
    this.color,
    this.radius = TuRadius.button,
  });

  final bool on;
  final VoidCallback? onPressed;

  /// Draws the button. Give it `press` (null when [onPressed] is null) as its press handler; `fresh` is true for the first half
  /// of the party, when a filled look reads best.
  final Widget Function(BuildContext context, VoidCallback? press, bool fresh) builder;

  /// The ripple and the dots; the theme's accent by default.
  final Color? color;

  /// The corner radius of your button.
  final double radius;

  @override
  State<TuPressBurst> createState() => _TuPressBurstState();
}

class _TuPressBurstState extends State<TuPressBurst> with SingleTickerProviderStateMixin {
  late final AnimationController _party = AnimationController(vsync: this, duration: TuMotion.burst);
  bool _pressed = false;

  void _press() {
    _pressed = !widget.on;
    widget.onPressed!();
  }

  @override
  void didUpdateWidget(TuPressBurst old) {
    super.didUpdateWidget(old);
    if (widget.on == old.on) return;
    if (widget.on && _pressed && !_lessMotion(context)) {
      _party.forward(from: 0);
    } else {
      _party.reset();
    }
    _pressed = false;
  }

  @override
  void dispose() {
    _party.dispose();
    super.dispose();
  }

  static final Animatable<double> _pop = TweenSequence([
    TweenSequenceItem(tween: Tween(begin: TuMotion.pressScale, end: TuMotion.popScale), weight: 31),
    TweenSequenceItem(tween: Tween(begin: TuMotion.popScale, end: 1.0), weight: 38),
    TweenSequenceItem(tween: ConstantTween(1.0), weight: 31),
  ]);

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _party,
      builder: (context, _) {
        final running = _party.isAnimating;
        return CustomPaint(
          foregroundPainter: running ? _Burst(_party.value, widget.color ?? TuTheme.of(context).primary, widget.radius) : null,
          child: Transform.scale(
            scale: running ? _pop.evaluate(_party) : 1,
            child: widget.builder(context, widget.onPressed == null ? null : _press, running && _party.value < 0.5),
          ),
        );
      },
    );
  }
}

/// A ripple, and 14 dots that leave the button's own edge.
class _Burst extends CustomPainter {
  const _Burst(this.t, this.color, this.radius);

  final double t;
  final Color color;
  final double radius;

  @override
  void paint(Canvas canvas, Size size) {
    final out = Curves.easeOutCubic.transform(t);
    final box = Offset.zero & size;
    canvas.drawRRect(
      RRect.fromRectAndRadius(box.inflate(14 * out), Radius.circular(radius + 14 * out)),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = color.withValues(alpha: 0.8 * (1 - out)),
    );
    final dot = Paint()..color = color.withValues(alpha: t < 0.6 ? 1 : (1 - t) / 0.4);
    for (var i = 0; i < 14; i++) {
      final a = i / 14 * 2 * math.pi + 0.26;
      final way = Offset(math.cos(a), math.sin(a));
      final start = box.center + Offset(way.dx * size.width / 2, way.dy * size.height / 2);
      canvas.drawCircle(start + way * ((i.isOdd ? 16 : 26) * out), (i.isOdd ? 2.5 : 4) * (1 - out / 2), dot);
    }
  }

  @override
  bool shouldRepaint(_Burst old) => old.t != t || old.color != color || old.radius != radius;
}

/// Up to four actions in one row, equal and never stretched. On a narrow screen the first gets its own line and the others,
/// if they are [TuButton]s, put the icon on top.
class TuActionRow extends StatelessWidget {
  const TuActionRow({super.key, required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, box) {
      Widget line(List<Widget> items, double gap, double max) => Row(children: [
            for (final (i, w) in items.indexed) ...[
              if (i > 0) SizedBox(width: gap),
              Flexible(child: ConstrainedBox(constraints: BoxConstraints(maxWidth: max), child: SizedBox(width: double.infinity, child: w))),
            ],
          ]);
      if (box.maxWidth >= 560 || children.length < 3) return line(children, 12, TuButtonSize.maxInRow);
      return Column(children: [
        SizedBox(width: double.infinity, child: children.first),
        const SizedBox(height: 8),
        line([for (final w in children.skip(1)) w is TuButton ? _stack(w) : w], 8, double.infinity),
      ]);
    });
  }

  static TuButton _stack(TuButton b) => TuButton(
        key: b.key,
        label: b.label,
        onPressed: b.onPressed,
        variant: b.variant,
        size: b.size,
        icon: b.icon,
        loading: b.loading,
        selected: b.selected,
        stacked: true,
      );
}
