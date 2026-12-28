import 'package:prism_ui/icons/icons.dart';

/// Glyphs used by the manager, drawn on prism_ui's stroke engine.
abstract final class ManagerGlyphs {
  static const home = Glyph([
    GlyphPolyline([
      GlyphVertex(3.5, 11.2),
      GlyphVertex(12, 4.2, 1.2),
      GlyphVertex(20.5, 11.2),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(5.6, 9.8),
      GlyphVertex(5.6, 19.6, 1.4),
      GlyphVertex(18.4, 19.6, 1.4),
      GlyphVertex(18.4, 9.8),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(9.8, 19.6),
      GlyphVertex(9.8, 14.2, 0.8),
      GlyphVertex(14.2, 14.2, 0.8),
      GlyphVertex(14.2, 19.6),
    ], role: GlyphRole.line),
  ]);

  static const discord = Glyph([
    GlyphBox(4.0, 5.6, 20.0, 18.4, 5.5),
    GlyphCircle(9.2, 12.0, 1.35, solid: true, role: GlyphRole.detail),
    GlyphCircle(14.8, 12.0, 1.35, solid: true, role: GlyphRole.detail),
  ]);

  static const plugins = Glyph([
    GlyphBox(4.0, 4.0, 10.6, 10.6, 2.0),
    GlyphBox(13.4, 4.0, 20.0, 10.6, 2.0),
    GlyphBox(4.0, 13.4, 10.6, 20.0, 2.0),
    GlyphBox(13.4, 13.4, 20.0, 20.0, 2.0),
  ]);

  static const settings = Glyph([
    GlyphPolyline([
      GlyphVertex(4.0, 7.0),
      GlyphVertex(20.0, 7.0),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(4.0, 12.0),
      GlyphVertex(20.0, 12.0),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(4.0, 17.0),
      GlyphVertex(20.0, 17.0),
    ], role: GlyphRole.line),
    GlyphCircle(9.0, 7.0, 2.2, solid: true, role: GlyphRole.detail),
    GlyphCircle(15.0, 12.0, 2.2, solid: true, role: GlyphRole.detail),
    GlyphCircle(10.5, 17.0, 2.2, solid: true, role: GlyphRole.detail),
  ]);

  static const runtime = Glyph([
    GlyphBox(3.2, 4.8, 20.8, 19.2, 2.8),
    GlyphPolyline([
      GlyphVertex(7.0, 9.6),
      GlyphVertex(10.4, 12.0, 0.6),
      GlyphVertex(7.0, 14.4),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(12.8, 14.6),
      GlyphVertex(16.8, 14.6),
    ], role: GlyphRole.line),
  ]);

  static const refresh = Glyph([
    GlyphArc(12, 12, 7.0, -0.9, 4.9),
    GlyphPolyline([
      GlyphVertex(16.0, 3.8),
      GlyphVertex(18.4, 7.2),
      GlyphVertex(14.4, 8.6),
    ], role: GlyphRole.line),
  ]);

  static const plus = Glyph([
    GlyphPolyline([
      GlyphVertex(12, 5),
      GlyphVertex(12, 19),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(5, 12),
      GlyphVertex(19, 12),
    ], role: GlyphRole.line),
  ]);

  static const trash = Glyph([
    GlyphPolyline([
      GlyphVertex(5, 7.2),
      GlyphVertex(19, 7.2),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(9.0, 7.2),
      GlyphVertex(9.6, 4.6, 0.6),
      GlyphVertex(14.4, 4.6, 0.6),
      GlyphVertex(15.0, 7.2),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(6.8, 7.2),
      GlyphVertex(7.8, 19.4, 1.2),
      GlyphVertex(16.2, 19.4, 1.2),
      GlyphVertex(17.2, 7.2),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(10.2, 10.6),
      GlyphVertex(10.2, 16.0),
    ], role: GlyphRole.detail),
    GlyphPolyline([
      GlyphVertex(13.8, 10.6),
      GlyphVertex(13.8, 16.0),
    ], role: GlyphRole.detail),
  ]);

  static const code = Glyph([
    GlyphPolyline([
      GlyphVertex(8.6, 7.2),
      GlyphVertex(4.2, 12.0, 0.6),
      GlyphVertex(8.6, 16.8),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(15.4, 7.2),
      GlyphVertex(19.8, 12.0, 0.6),
      GlyphVertex(15.4, 16.8),
    ], role: GlyphRole.line),
  ]);

  static const bolt = Glyph([
    GlyphPolyline([
      GlyphVertex(13.4, 3.4),
      GlyphVertex(6.0, 13.2),
      GlyphVertex(11.4, 13.2),
      GlyphVertex(10.6, 20.6),
      GlyphVertex(18.0, 10.8),
      GlyphVertex(12.6, 10.8),
    ], closed: true, role: GlyphRole.line),
  ]);

  static const download = Glyph([
    GlyphPolyline([
      GlyphVertex(12, 4.2),
      GlyphVertex(12, 15.0),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(7.8, 10.8),
      GlyphVertex(12, 15.0, 0.5),
      GlyphVertex(16.2, 10.8),
    ], role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(5.0, 19.0),
      GlyphVertex(19.0, 19.0),
    ], role: GlyphRole.line),
  ]);

  static const file = Glyph([
    GlyphPolyline([
      GlyphVertex(6.2, 3.8),
      GlyphVertex(14.4, 3.8, 0.8),
      GlyphVertex(18.4, 7.8, 0.8),
      GlyphVertex(18.4, 20.2, 1.2),
      GlyphVertex(6.2, 20.2, 1.2),
    ], closed: true, role: GlyphRole.line),
    GlyphPolyline([
      GlyphVertex(14.2, 3.8),
      GlyphVertex(14.2, 8.0),
      GlyphVertex(18.4, 8.0),
    ], role: GlyphRole.detail),
  ]);
}
