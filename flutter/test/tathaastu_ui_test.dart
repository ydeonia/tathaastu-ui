import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:tathaastu_ui/tathaastu_ui.dart';

Widget app(Widget child, {Brightness brightness = Brightness.light, bool lessMotion = false}) => MaterialApp(
      theme: ThemeData(brightness: brightness),
      home: Builder(
        builder: (context) => MediaQuery(
          data: MediaQuery.of(context).copyWith(disableAnimations: lessMotion),
          child: Scaffold(body: TuGlassPage(child: Align(alignment: Alignment.topLeft, child: child))),
        ),
      ),
    );

class _Follow extends StatefulWidget {
  const _Follow({super.key, this.on = false, this.refuse = false});
  final bool on;
  final bool refuse;
  @override
  State<_Follow> createState() => _FollowState();
}

class _FollowState extends State<_Follow> {
  late bool on = widget.on;
  @override
  Widget build(BuildContext context) => TuFollowButton(
      on: on,
      onToggle: () {
        if (!widget.refuse) setState(() => on = !on);
      });
}

bool party(WidgetTester t) => t
    .widgetList<CustomPaint>(find.descendant(of: find.byType(TuFollowButton), matching: find.byType(CustomPaint)))
    .any((p) => p.foregroundPainter != null);

void main() {
  test('any accent gives readable text in both themes', () {
    for (var r = 0; r <= 255; r += 51) {
      for (var g = 0; g <= 255; g += 51) {
        for (var b = 0; b <= 255; b += 51) {
          for (final dark in [false, true]) {
            final c = TuTheme.forAccent(Color.fromARGB(255, r, g, b), dark: dark);
            for (final (bg, ink) in [(c.primary, c.onPrimary), (c.tonal, c.onTonal), (c.surface, c.link)]) {
              expect(TuContrast.of(bg, ink), greaterThanOrEqualTo(4.5), reason: '$r $g $b dark=$dark');
            }
          }
        }
      }
    }
  });

  testWidgets('a button is as wide as its words, and 48 high', (t) async {
    await t.pumpWidget(app(TuButton(label: 'Follow', onPressed: () {})));
    final size = t.getSize(find.byType(TuButton));
    expect(size.height, 48);
    expect(size.width, lessThan(220));
  });

  testWidgets('a loading button ignores presses', (t) async {
    var n = 0;
    await t.pumpWidget(app(TuButton(label: 'Save', loading: true, onPressed: () => n++)));
    await t.tap(find.byType(TuButton));
    expect(n, 0);
  });

  testWidgets('following celebrates, then settles; unfollowing is quiet', (t) async {
    await t.pumpWidget(app(const _Follow()));
    expect(party(t), isFalse);
    await t.tap(find.text('Follow'));
    await t.pump();
    await t.pump(const Duration(milliseconds: 100));
    expect(find.text('Following'), findsOneWidget);
    expect(party(t), isTrue);
    await t.pumpAndSettle();
    expect(party(t), isFalse);
    await t.tap(find.text('Following'));
    await t.pump();
    await t.pump(const Duration(milliseconds: 100));
    expect(find.text('Follow'), findsOneWidget);
    expect(party(t), isFalse);
  });

  testWidgets('no party for a button that loads on, a refused press, or less motion', (t) async {
    await t.pumpWidget(app(const _Follow(on: true)));
    await t.pump(const Duration(milliseconds: 100));
    expect(party(t), isFalse);
    await t.pumpWidget(app(const _Follow(key: ValueKey('refused'), refuse: true)));
    await t.tap(find.text('Follow'));
    await t.pump(const Duration(milliseconds: 100));
    expect(party(t), isFalse);
    await t.pumpWidget(app(const _Follow(key: ValueKey('calm')), lessMotion: true));
    await t.tap(find.text('Follow'));
    await t.pump();
    await t.pump(const Duration(milliseconds: 100));
    expect(find.text('Following'), findsOneWidget);
    expect(party(t), isFalse);
  });

  for (final width in [360.0, 1000.0]) {
    testWidgets('the action row fits $width and never stretches', (t) async {
      t.view.physicalSize = Size(width, 800);
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      await t.pumpWidget(app(TuActionRow(children: [
        const _Follow(),
        for (final (w, i) in [('Ask', Icons.chat_bubble_outline), ('Directions', Icons.place_outlined), ('Share', Icons.ios_share)])
          TuButton(label: w, icon: i, variant: TuButtonVariant.secondary, onPressed: () {}),
      ])));
      final sizes = [for (final e in find.byType(TuButton).evaluate()) e.size!];
      expect(sizes.length, 4);
      expect(sizes[1].width, sizes[3].width);
      if (width > 560) {
        expect(sizes[0].width, sizes[1].width);
        expect(sizes[0].width, lessThanOrEqualTo(220));
      } else {
        expect(sizes[0].width, 360 - 32);
      }
    });
  }

  test('a fixed ink moves the accent until that ink reads', () {
    for (final dark in [false, true]) {
      for (final accent in const [Color(0xFFFF6B35), Color(0xFFFACC15), Color(0xFF3B82F6)]) {
        final c = TuTheme.forAccent(accent, dark: dark, ink: Colors.white);
        expect(c.onPrimary, Colors.white);
        expect(TuContrast.of(c.primary, Colors.white), greaterThanOrEqualTo(4.5));
      }
    }
  });

  testWidgets('Following can be an outline, next to tinted buttons', (t) async {
    await t.pumpWidget(app(TuFollowButton(on: true, onVariant: TuButtonVariant.outline, onToggle: () {})));
    expect(t.widget<TuButton>(find.byType(TuButton)).variant, TuButtonVariant.outline);
  });

  testWidgets('a button of your own gets the party, only after a press that worked', (t) async {
    var on = false;
    final fresh = <bool>[];
    late StateSetter set;
    await t.pumpWidget(app(StatefulBuilder(builder: (context, setState) {
      set = setState;
      return TuPressBurst(
        on: on,
        radius: 12,
        onPressed: () => setState(() => on = !on),
        builder: (context, press, f) {
          fresh.add(f);
          return TextButton(onPressed: press, child: Text(on ? 'On' : 'Off'));
        },
      );
    })));
    set(() => on = true); // Loaded, not pressed: quiet.
    await t.pump();
    await t.pump(const Duration(milliseconds: 60));
    expect(fresh, isNot(contains(true)));
    await t.tap(find.text('On')); // Off again: quiet too.
    await t.pump();
    await t.pump(const Duration(milliseconds: 60));
    expect(fresh, isNot(contains(true)));
    await t.tap(find.text('Off'));
    await t.pump();
    await t.pump(const Duration(milliseconds: 60));
    expect(fresh.last, isTrue);
    await t.pumpAndSettle();
    expect(fresh.last, isFalse);
    expect(find.text('On'), findsOneWidget);
  });

  testWidgets('a busy Follow ignores presses', (t) async {
    var presses = 0;
    await t.pumpWidget(app(TuFollowButton(on: true, busy: true, onToggle: () => presses++)));
    await t.tap(find.text('Following'));
    await t.pump();
    expect(presses, 0);
  });

  testWidgets('dark mode and an accent change the colours', (t) async {
    late TuColors dark, blue;
    await t.pumpWidget(app(Builder(builder: (c) {
      dark = TuTheme.of(c);
      return TuTheme(accent: Colors.blue, child: Builder(builder: (c) {
        blue = TuTheme.of(c);
        return const SizedBox();
      }));
    }), brightness: Brightness.dark));
    expect(dark.primary, TuColors.dark.primary);
    expect(blue.primary, isNot(dark.primary));
    expect(blue.page, dark.page);
  });
}
