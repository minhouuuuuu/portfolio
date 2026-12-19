// The print of a Proof (D-038), drawn over its media box on the stage.
//
// Two halftone plates, ink at 45° and vermillion at 15° like a two-colour
// riso, printed by multiplication on the raised paper. Each plate's dots are
// sized from the photo under the dot's centre. They resolve into the photo
// cell by cell in a random order, so the picture dries in rather than wipes.
// The plates can be pushed out of register (uReg), and the whole sheet bends
// with the scroll speed (uBend), leaving the page's paper where it lifts.

export const PRINT_FS = /* glsl */ `#version 300 es
precision highp float;

uniform sampler2D uImage;
uniform vec4 uCover;      // xy scale, zw offset: object-fit: cover in UV
uniform vec2 uPan;        // x zoom, y shift (share of the height): the photo's pan
uniform vec2 uOrigin;     // the view's bottom left in the buffer, device px
uniform vec2 uCss;        // box size, CSS px
uniform float uDpr;
uniform float uProgress;  // 0 halftone only, 1 photo only
uniform float uHover;     // share of the halftone that comes back on hover
uniform vec2 uReg;        // registration offset of the plates, CSS px
uniform float uBend;      // sag at the middle, share of the height
uniform float uCell;      // halftone cell, CSS px
uniform float uRadius;    // corner radius, CSS px
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uSeal;

out vec4 outColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 photo(vec2 css) {
  vec2 uv = clamp(css / uCss, 0.0, 1.0);
  // The same crop as the DOM photo: scaled about the centre, then moved.
  uv = (uv - 0.5 - vec2(0.0, uPan.y)) / uPan.x + 0.5;
  return texture(uImage, uv * uCover.xy + uCover.zw).rgb;
}

// One plate: the coverage of its dot at css, and the id of its cell.
float plate(vec2 css, float angle, bool ink, out vec2 id) {
  float c = cos(angle), s = sin(angle);
  mat2 rot = mat2(c, -s, s, c);
  vec2 q = rot * css / uCell;
  id = floor(q);
  vec2 local = fract(q) - 0.5;
  vec2 centre = transpose(rot) * ((id + 0.5) * uCell);
  vec3 col = photo(centre);
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float chroma = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
  float amount = ink ? (1.0 - luma) * 0.92 : clamp(chroma * 1.1 + (col.r - luma) * 0.6, 0.0, 1.0) * 0.8;
  // A dot of area amount; past half the cell it merges with its neighbours.
  float r = sqrt(amount) * 0.62;
  float aa = 0.75 / (uCell * uDpr);
  return smoothstep(r + aa, r - aa, length(local));
}

void main() {
  vec2 fc = (gl_FragCoord.xy - uOrigin) / uDpr;
  vec2 css = vec2(fc.x, uCss.y - fc.y);

  // The sheet sags in the middle of its width with the scroll speed.
  float u = css.x / uCss.x;
  css.y -= uBend * uCss.y * (1.0 - (2.0 * u - 1.0) * (2.0 * u - 1.0));

  // Rounded corners, and the gap the bend opens, show the page.
  vec2 half_ = uCss * 0.5;
  vec2 d = abs(css - half_) - (half_ - uRadius);
  float sdf = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - uRadius;
  float alpha = clamp(0.5 - sdf * uDpr, 0.0, 1.0);
  if (alpha <= 0.0) {
    outColor = vec4(0.0);
    return;
  }

  vec2 inkId, sealId;
  float inkDot = plate(css + uReg, 0.785398, true, inkId);
  float sealDot = plate(css - uReg, 0.261799, false, sealId);
  vec3 print = uPaper * mix(vec3(1.0), uSeal / max(uPaper, vec3(0.01)), sealDot);
  print *= mix(vec3(1.0), uInk / max(uPaper, vec3(0.01)), inkDot);

  // Each cell of the ink plate turns to photo at its own moment.
  float t = hash12(inkId) * 0.65;
  float w = smoothstep(t, t + 0.35, uProgress) * (1.0 - uHover);
  vec3 col = mix(print, photo(css), w);

  outColor = vec4(col * alpha, alpha);
}`
