// The light of the room is worked out beforehand and stored in two pictures, one channel for each group of lamps.
// These shaders add the reflections, the storm outside the window and the small things that move.

// Like smoothstep, but it can also run backwards.
const ease = /* glsl */ `
float ease(float from, float to, float x) { x = clamp((x - from) / (to - from), 0., 1.); return x * x * (3. - 2. * x); }`;

const tone = /* glsl */ `
// AgX, with a little more contrast. Steps that can be done at once have been multiplied together.
vec3 agx(vec3 color) {
  color = mat3(.54481475, .14041695, .08881042, .3737874, .75413756, .17887176, .08139786, .1054455, .73231782) * color;
  color = clamp(log2(max(color, 1e-10)) * .07398182 + .76850851, 0., 1.);
  vec3 two = color * color, four = two * two;
  color = 15.5 * four * two - 40.14 * four * color + 31.96 * four - 6.868 * two * color + .4298 * two + .1191 * color - .00232;
  color = mat3(1.17410591, -.15952175, -.15952175, -.1530531, 1.18057456, -.1530531, -.02105281, -.02105281, 1.31257486) * color;
  color = pow(max(color, 0.), vec3(2.2));
  color = mat3(1.66049100, -.12455047, -.01815076, -.58764114, 1.13289990, -.10057890, -.07284986, -.00834942, 1.11872966) * color;
  return clamp(color, 0., 1.);
}
vec3 show(vec3 color) {
  color = agx(color);
  color = mix(color * 12.92, 1.055 * pow(max(color, 1e-6), vec3(1. / 2.4)) - .055, step(.0031308, color));
  return color + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
}`;

const noise = /* glsl */ `
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float cloud(vec2 p) { float sum = 0., size = .5; for (int i = 0; i < 5; i++) { sum += noise(p) * size; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; size *= .5; } return sum; }`;

export const solidVertex = /* glsl */ `
precision highp float;
${ease}
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float uRepeat, uTime, uWind;
in vec3 position, normal;
in vec2 uv, uv1;
out vec3 vSpot, vNormal;
out vec2 vUv, vLight;
void main() {
  vec4 spot = modelMatrix * vec4(position, 1.);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vUv = uv * uRepeat; vLight = uv1;
#ifdef CURTAIN
  float drop = clamp((2.72 - spot.y) / 2.1, 0., 1.);
  drop *= drop * mix(1., ease(.02, .55, abs(spot.y - 1.44)), step(spot.x, -1.6));
  float sway = sin(uTime * 1.25 + spot.x * 6. - spot.y * 1.6) * .6 + sin(uTime * 2.7 + spot.x * 13. + spot.y * 2.3) * .4;
  spot.z += drop * (sway * (.010 + .055 * uWind) + .10 * uWind * (.6 + .4 * sin(uTime * .8)));
  spot.x += drop * sway * .02 * uWind;
#endif
#ifdef FLAG
  float free = ease(.08, 1., vUv.x);
  spot.xyz += vNormal * sin(vUv.x * 7. - uTime * 5.5 + spot.x * 40.) * free * (.0035 + .006 * uWind);
#endif
  vSpot = spot.xyz;
  gl_Position = projectionMatrix * viewMatrix * spot;
}`;

export const solidFragment = /* glsl */ `
precision highp float;
${ease}
uniform vec3 cameraPosition, uColor, uGlow, uTint;
uniform float uRough, uBlur, uMetal, uPoint;
uniform vec4 uPolish;
uniform vec2 uMirror;
uniform mat4 uGain;
uniform sampler2D uLight, uWarm, uCold;
#ifdef PICTURE
uniform sampler2D uPicture;
#endif
#ifdef OVER
uniform sampler2D uOver;
#endif
#ifdef DRAWN
uniform float uDrawn, uRake;
#endif
#ifdef RELIEF
uniform sampler2D uRelief;
#endif
#ifdef ROOM
uniform sampler2D uFallen;
uniform float uBroken;
#endif
in vec3 vSpot, vNormal;
in vec2 vUv, vLight;
out vec4 color;
${tone}
vec2 around(vec3 way) { return vec2(atan(way.x, -way.z) * .15915494 + .5, asin(clamp(way.y, -1., 1.)) * .31830989 + .5); }
void main() {
  vec3 view = normalize(cameraPosition - vSpot), normal = normalize(vNormal);
#ifdef BOTH
  if (dot(normal, view) < 0.) normal = -normal;
#endif
#ifdef RELIEF
  vec2 stepX = dFdx(vUv), stepY = dFdy(vUv);
  float height = texture(uRelief, vUv).r;
  vec2 rise = (vec2(texture(uRelief, vUv + stepX).r, texture(uRelief, vUv + stepY).r) - height) * .0042;
  vec3 sideX = dFdx(vSpot), sideY = dFdy(vSpot), crossX = cross(sideY, normal), crossY = cross(normal, sideX);
  float area = dot(sideX, crossX);
  normal = normalize(abs(area) * normal - sign(area) * (rise.x * crossX + rise.y * crossY));
#endif
  vec3 base = uColor;
#ifdef PICTURE
  base = texture(uPicture, vUv).rgb;
#endif
  vec3 glow = uGlow;
#ifdef SCREEN
  glow *= base; base = vec3(.008);
#endif
#ifdef PAINTING
  // The photograph from the archives covers the painting as far as the line.
  base = mix(base, texture(uOver, vUv).rgb, step(vUv.x, uDrawn));
  glow += vec3(.55, .50, .40) * ease(.007, .003, abs(vUv.x - uDrawn)) * step(.004, uDrawn);
#endif
#ifdef CARVED
  // The cuts are so worn that only a light from one side shows them. Once somebody has read them, they are gold.
  vec2 cut = texture(uOver, vUv).rg;
  float gold = cut.g * ease(uDrawn * 1.3, uDrawn * 1.3 - .3, vUv.x * .3 + (1. - vUv.y) * .7);
  base = mix(base * (1. + (cut.r - .502) * .94 * uRake), vec3(.90, .60, .13), gold); glow += vec3(.55, .32, .05) * gold;
#endif
#ifdef PENCIL
  // A ring around the number that somebody wrote in pencil. Inside, what is faint shows more, as under a lens.
  vec2 off = (vUv - vec2(.59, .16)) * vec2(1., 1.24);
  vec3 soft = textureLod(uPicture, vUv, 5.).rgb;
  base = mix(base, clamp(soft + (base - soft) * 2.6, 0., 1.), ease(.074, .068, length(off)) * uDrawn);
  float ring = ease(.013, .008, abs(length(off) - .075)) * step(atan(off.x, off.y) * .15915494 + .5, uDrawn) * step(.001, uDrawn);
  base = mix(base, vec3(1., .74, .06), ring); glow += vec3(.40, .28, .02) * ring;
#endif
  vec4 coded = texture(uLight, vLight);
#ifdef ROOM
  // Once the chair lies in pieces, its shadow leaves the wall and new ones fall on the floor. The left half of the picture is the wall.
  bool ground = vNormal.y > .7 && vSpot.y < .04, wall = vNormal.z > .7 && vSpot.z < .06;
  vec2 corner = ground ? (vSpot.xz - vec2(.70, 0.)) / vec2(2.15, 2.10) : (vSpot.xy - vec2(.55, 0.)) / vec2(1.75, 1.90);
  if (uBroken > 0. && (ground || wall) && clamp(corner, 0., 1.) == corner)
    coded *= exp2((textureLod(uFallen, vec2(corner.x * .5 + (ground ? .5 : 0.), corner.y), 0.) - .50196) * 6. * uBroken);
#endif
  vec3 light = (uGain * (coded * coded)).rgb;
  float bright = dot(light, vec3(.2126, .7152, .0722));

  // The reflection was seen from the middle of the desk. Following the ray to the nearest wall corrects it for the rest of the room.
  vec3 way = reflect(-view, normal), reach = (sign(way) * vec3(2.85, 1.65, 2.8) + vec3(0., 1.65, 2.8) - vSpot) / (way + sign(way) * 1e-5);
  vec2 at = around(normalize(vSpot + way * min(min(reach.x, reach.y), reach.z) - vec3(.05, 1.22, 1.15)));
  vec3 mirror = textureLod(uWarm, at, uBlur).rgb * uMirror.x + textureLod(uCold, at, uBlur).rgb * uMirror.y;
  mirror = mix(mirror, light, uRough * uRough * .8);

  float facing = clamp(dot(normal, view), 0., 1.);
  float a = min(uPolish.x * uPolish.x, exp2(-9.28 * facing)) * uPolish.x + uPolish.y;
  vec3 gloss = mix(vec3(.04), base, uMetal) * (-1.04 * a + uPolish.z) + (1.04 * a + uPolish.w);
  float open = ease(0., .11, bright / max(uMirror.x, .12));

  vec3 sum = base * (1. - uMetal) * light + gloss * mirror * mix(.25, 1., open) + glow;
  sum += uPoint * uTint * (base * .55 + .022 + .30 * pow(1. - facing, 3.2));
  color = vec4(show(sum), 1.);
}`;

export const stormFragment = /* glsl */ `
precision highp float;
${ease}
uniform vec3 cameraPosition;
uniform float uTime, uFlash, uWind;
uniform vec2 uStrike;
in vec3 vSpot;
out vec4 color;
${tone}
${noise}
// Rain on the pane: beads that swell and vanish, and a few that run down. Returns how much they bend the view.
vec2 drops(vec2 at) {
  vec2 bend = vec2(0.);
  for (int i = 0; i < 2; i++) {
    vec2 grid = at * (i == 0 ? 34. : 61.) + float(i) * 7.3, cell = floor(grid), part = fract(grid) - .5;
    float seed = hash(cell), life = fract(uTime * (.05 + .08 * seed) + seed * 9.), size = (.12 + .3 * fract(seed * 57.)) * ease(0., .25, life) * ease(1., .8, life);
    vec2 centre = (vec2(seed, fract(seed * 17.)) - .5) * .5, from = part - centre;
    bend += step(.42, seed) * from * ease(size, size * .2, length(from)) * (i == 0 ? 3. : 1.8);
  }
  for (int i = 0; i < 2; i++) {
    float wide = i == 0 ? 15. : 24., lane = floor(at.x * wide), seed = hash(vec2(lane, float(i) + 3.));
    float fall = fract(uTime * (.07 + .16 * seed) + seed), y = 2.9 - fall * 2.1 + .02 * sin(fall * 60.), x = (lane + .5 + .3 * sin(at.y * 21. + seed * 30.) * .5) / wide;
    vec2 from = vec2(at.x - x, (at.y - y) * .62);
    float trail = ease(.0045, .001, abs(from.x)) * step(0., from.y) * ease(.42, 0., from.y) * step(.5, seed);
    bend += step(.5, seed) * from * ease(.011, .003, length(from)) * 90. + vec2(from.x * 60. * trail, 0.);
  }
  return bend;
}
void main() {
  vec3 way = normalize(vSpot - cameraPosition);
  vec2 pane = (cameraPosition + way * (-.284 - cameraPosition.z) / way.z).xy, bend = drops(pane), p = way.xy / -way.z - bend * .16;
  float gust = uTime * (.10 + .05 * uWind), horizon = -.015;
  float thick = cloud(vec2(p.x * 3.4 + gust * 2.2, p.y * 8.5 - gust * .3)), torn = cloud(vec2(p.x * 7. + gust * 5., p.y * 15.) + thick * 1.6);
  float high = clamp((p.y - horizon) * 3., 0., 1.), mass = ease(.28, .78, mix(thick, torn, .42));
  vec3 sky = mix(vec3(.075, .125, .155), vec3(.020, .036, .050), high) * mix(1.9, .55, mass);
  sky += vec3(.08, .12, .14) * exp(-abs(p.y - horizon) * 22.);
  // Lightning lights the clouds from behind, near where it falls.
  float near = exp(-length((p - uStrike) * vec2(2.2, 3.4)) * 1.7);
  sky += uFlash * vec3(.62, .76, 1.) * (near * (1.5 - mass) * 1.9 + .10);
  float zig = (noise(vec2(p.y * 26., uStrike.x * 90.)) - .5) * .085 + (noise(vec2(p.y * 90., uStrike.x * 40.)) - .5) * .022, bolt = abs(p.x - uStrike.x - zig * ease(uStrike.y, horizon, p.y));
  sky += uFlash * step(horizon, p.y) * step(p.y, uStrike.y) * (ease(.0035, .0008, bolt) * vec3(7., 8., 10.) + .02 / (bolt * 60. + .05) * vec3(.5, .65, 1.));
  // The island: a volcano far away.
  float slope = .118 - abs(p.x + .22) * .52 + (noise(vec2(p.x * 38., 2.)) - .5) * .014 + (noise(vec2(p.x * 120., 5.)) - .5) * .004;
  sky = mix(sky, vec3(.018, .032, .042) * (1. + uFlash * 1.5), ease(-.002, .002, horizon + max(slope, .004) - p.y) * .93);
  // The sea.
  float deep = 1. / max(horizon - p.y, .004), swell = noise(vec2(p.x * deep * 1.4 + uTime * .5, deep * 1.7 + uTime * .9)), foam = ease(.62, .86, noise(vec2(p.x * deep * 5. - uTime * .7, deep * 6. + uTime * 1.6)) * .55 + swell * .5);
  vec3 sea = mix(vec3(.012, .030, .038), vec3(.075, .125, .14), swell * swell) + foam * vec3(.17, .22, .24) + uFlash * vec3(.10, .14, .18) * swell;
  sky = mix(sky, sea, ease(horizon + .001, horizon - .001, p.y));
  // Rain, blown by the wind.
  float rain = noise(vec2((p.x + p.y * .28) * 170., p.y * 5. + uTime * 13.)) * noise(vec2((p.x + p.y * .28) * 75., p.y * 3. + uTime * 9.));
  sky += ease(.52, .95, rain) * (.045 + uFlash * .25) * vec3(.8, .95, 1.);
  sky *= 1. + clamp(bend.y * 1.1, -.35, .9);
  color = vec4(show(sky * 1.25), 1.);
}`;

/** A palm outside, bent by the wind. */
export const palmVertex = /* glsl */ `
precision highp float;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float uTime, uWind;
in vec3 position; in vec2 uv;
out vec2 vUv;
void main() {
  vec4 spot = modelMatrix * vec4(position, 1.);
  float bend = uv.y * uv.y, gust = .55 + .3 * sin(uTime * 1.7 + spot.z * 9.) + .15 * sin(uTime * 4.3);
  spot.x += bend * gust * (.10 + .16 * uWind); spot.y -= bend * bend * gust * .06;
  spot.x += (uv.x - .5) * step(.55, uv.y) * sin(uTime * 9. + uv.x * 20.) * .012;
  vUv = uv; gl_Position = projectionMatrix * viewMatrix * spot;
}`;
export const palmFragment = /* glsl */ `
precision highp float;
uniform sampler2D uPicture; uniform float uFlash;
in vec2 vUv; out vec4 color;
${tone}
void main() { float a = texture(uPicture, vUv).a; if (a < .04) discard; color = vec4(show(vec3(.010, .017, .020) * (1. + uFlash * 4.)), a); }`;

/** The glass of the window: it only adds what it reflects. */
export const glassFragment = /* glsl */ `
precision highp float;
uniform vec3 cameraPosition; uniform vec2 uMirror; uniform sampler2D uWarm;
in vec3 vSpot, vNormal; out vec4 color;
void main() {
  vec3 view = normalize(cameraPosition - vSpot), way = reflect(-view, vec3(0., 0., 1.));
  vec3 seen = textureLod(uWarm, vec2(atan(way.x, -way.z) * .15915494 + .5, asin(way.y) * .31830989 + .5), 2.5).rgb;
  float facing = clamp(view.z, 0., 1.);
  color = vec4(seen * uMirror.x * (.05 + .6 * pow(1. - facing, 4.)) * 1.4, 1.);
}`;

/** Soft light around a lamp, always turned towards the camera. */
export const haloVertex = /* glsl */ `
precision highp float;
uniform mat4 viewMatrix, projectionMatrix;
in vec3 position, center; in vec2 size; in vec4 tint;
out vec2 vAt; out vec4 vTint;
uniform vec4 uLevel;
void main() {
  vec4 spot = viewMatrix * vec4(center, 1.);
  spot.z += .10; spot.xy += position.xy * size;
  vAt = position.xy; vTint = vec4(tint.rgb * (tint.a < .5 ? uLevel.x : tint.a < 1.5 ? uLevel.y : uLevel.w), 1.); gl_Position = projectionMatrix * spot;
}`;
export const haloFragment = /* glsl */ `
precision highp float;
in vec2 vAt; in vec4 vTint; out vec4 color;
void main() { float far = clamp(1. - length(vAt), 0., 1.); color = vec4(vTint.rgb * far * far * far, 1.); }`;

/** Dust in the light of the lamp and of the window. */
export const dustVertex = /* glsl */ `
precision highp float;
uniform mat4 viewMatrix, projectionMatrix; uniform float uTime, uSize; uniform vec4 uLevel;
in vec3 position; in float seed;
out vec3 vTint;
void main() {
  vec3 spot = position + .16 * vec3(sin(uTime * .11 + seed * 40.), sin(uTime * .07 + seed * 71.), cos(uTime * .09 + seed * 23.));
  spot.y = 1. + mod(spot.y - 1. - uTime * .008 * (.5 + seed), 1.5);
  vec4 seen = viewMatrix * vec4(spot, 1.); gl_Position = projectionMatrix * seen;
  gl_PointSize = uSize * (.6 + seed) / -seen.z;
  float lamp = exp(-dot(spot - vec3(.42, 1.12, .34), spot - vec3(.42, 1.12, .34)) * 5.), pane = exp(-dot(spot.xy - vec2(-1.2, 1.7), spot.xy - vec2(-1.2, 1.7)) * 2.);
  vTint = (vec3(1., .74, .42) * lamp * uLevel.x * .9 + vec3(1., .8, .6) * .06 * uLevel.y + vec3(.45, .65, .9) * pane * min(uLevel.z, 2.) * .16) * (.5 + .5 * sin(uTime * .6 + seed * 90.));
}`;
export const dustFragment = /* glsl */ `
precision highp float;
${ease}
in vec3 vTint; out vec4 color;
void main() { float far = length(gl_PointCoord - .5) * 2.; color = vec4(vTint * ease(1., .1, far) * .5, 1.); }`;

/** Steam over the mug. */
export const steamFragment = /* glsl */ `
precision highp float;
${ease}
uniform float uTime; uniform vec4 uLevel;
in vec2 vAt; out vec4 color;
${noise}
void main() {
  float up = vAt.y * .5 + .5, drift = (noise(vec2(up * 3. - uTime * .55, 4.)) - .5) * up * 1.1;
  float wisp = ease(.34 + up * .25, 0., abs(vAt.x - drift)) * noise(vec2(vAt.x * 3. + drift * 4., up * 4. - uTime * .9)) * ease(0., .18, up) * ease(1., .35, up);
  color = vec4(vec3(1., .86, .68) * wisp * .16 * (.25 * uLevel.y + .75 * uLevel.x), 1.);
}`;

/** The soft shadow of something that can leave its place, so it is not in the pictures of the light. A rectangle, or a ring if it has no height. */
export const shadowVertex = /* glsl */ `
precision highp float;
uniform mat4 modelViewMatrix, projectionMatrix;
in vec3 position; in vec2 uv; out vec2 vAt;
void main() { vAt = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
export const shadowFragment = /* glsl */ `
precision highp float;
uniform vec2 uSolid; uniform float uDark;
in vec2 vAt; out vec4 color;
void main() {
  float far = uSolid.y > 0. ? length(max(abs(vAt) - uSolid, 0.) / (1. - uSolid)) : abs(length(vAt) - uSolid.x) / (1. - uSolid.x);
  far = 1. - clamp(far, 0., 1.); color = vec4(0., 0., 0., uDark * far * far);
}`;

/** Letters painted on the wall. They take the light that falls on the plaster. */
export const letterFragment = /* glsl */ `
precision highp float;
uniform sampler2D uPicture, uLight; uniform mat4 uGain; uniform vec4 uAcross; uniform vec2 uCorner; uniform float uShow;
in vec3 vSpot; in vec2 vUv; out vec4 color;
${tone}
void main() {
  float ink = texture(uPicture, vUv).a * uShow; if (ink < .01) discard;
  vec4 coded = texture(uLight, uCorner + vSpot.x * uAcross.xy + vSpot.y * uAcross.zw);
  color = vec4(show(vec3(.93, .80, .55) * (uGain * (coded * coded)).rgb * 1.25), ink);
}`;

/** Feathers that burst out of the cushion. */
export const featherVertex = /* glsl */ `
precision highp float;
uniform mat4 viewMatrix, projectionMatrix; uniform float uAge; uniform vec3 uFrom;
in vec3 position; in vec4 seed;
out float vShade; out float vFade;
mat3 turn(vec3 a) { vec3 s = sin(a), c = cos(a); return mat3(c.y * c.z, c.y * s.z, -s.y, s.x * s.y * c.z - c.x * s.z, s.x * s.y * s.z + c.x * c.z, s.x * c.y, c.x * s.y * c.z + s.x * s.z, c.x * s.y * s.z - s.x * c.z, c.x * c.y); }
void main() {
  float age = max(uAge - seed.w * .12, 0.), burst = 1. - exp(-age * 3.2), angle = seed.x * 6.2832;
  vec3 push = vec3(cos(angle) * (.15 + .5 * seed.y), .25 + .65 * seed.z, .1 + sin(angle) * (.1 + .35 * seed.y));
  vec3 spot = uFrom + push * burst; spot.y -= age * age * .02 + age * .11 * (.7 + .6 * seed.w);
  spot.xz += .07 * vec2(sin(age * 2.1 + seed.x * 30.), cos(age * 1.7 + seed.y * 30.)) * min(age, 1.);
  float floorAt = .012 + .02 * seed.x, down = step(floorAt, spot.y); spot.y = max(spot.y, floorAt);
  vec3 shape = turn(vec3(age * 1.9 * down + seed.x * 6., age * 1.3 * down + seed.y * 6., seed.z * 6.)) * (position * (.7 + .7 * seed.w));
  shape.y *= mix(.15, 1., down);
  vShade = .55 + .45 * seed.z; vFade = step(.001, age); gl_Position = projectionMatrix * viewMatrix * vec4(spot + shape, 1.);
}`;
export const featherFragment = /* glsl */ `
precision highp float;
uniform vec4 uLevel; in float vShade; in float vFade; out vec4 color;
${tone}
void main() { if (vFade < .5) discard; color = vec4(show(vec3(.95, .90, .82) * vShade * (.05 * uLevel.x + .24 * uLevel.y) + vec3(.02, .03, .04) * uLevel.z), 1.); }`;
