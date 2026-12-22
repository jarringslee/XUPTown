import { pathLamps } from './layout'
import { span } from './weatherCover'

// 每片雪有独立的速度、相位和摆幅。横向飘移后再查垂直遮挡图，檐下不继续飘雪。
export const snowVertex = `
  uniform highp sampler2D cover;
  uniform float seconds, viewportHeight;
  uniform bool night;
  uniform vec3 lamps[${pathLamps.length}];
  varying vec4 tint;
  void main() {
    float seed = position.z;
    float weight = fract(seed * 139.0);
    float speed = 1.05 + 1.15 * weight;
    float y = 54.0 - mod(seed * 55.0 + speed * seconds, 55.0);
    float phase = seed * 431.0 + seconds * (0.6 + fract(seed * 71.0));
    vec2 drift = vec2(0.15 * (30.0-y) + 0.52 * sin(phase), 0.33 * cos(phase * 0.81));
    vec2 xz = (position.xy - 0.5) * ${span}.0 + drift;
    float ground = texture2D(cover, xz / ${span}.0 + 0.5).r;
    vec3 p = vec3(xz.x, y, xz.y);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    float distanceZ = -mv.z;
    float px = 0.5 * viewportHeight * projectionMatrix[1][1] / (isOrthographic ? 1.0 : max(1.,distanceZ));
    float size = px * (0.092 + 0.158 * weight);
    float alpha = (0.46 + 0.5 * weight) * smoothstep(0.04, 0.55, y-ground);
    alpha *= smoothstep(0., 12., ${(span * 0.5).toFixed(1)} - max(abs(xz.x),abs(xz.y)));
    alpha *= 1.0-smoothstep(49.0,54.0,y);
    if (isOrthographic) {
      alpha *= mix(0.32,0.9,smoothstep(3.0,19.0,px));
    } else {
      alpha *= smoothstep(4.0, 13.0, distanceZ) * (1.0 - smoothstep(40.0, 120.0, distanceZ));
    }
    float light = 0.0;
    if (night) {
      for (int i = 0; i < ${pathLamps.length}; i++) {
        light += 1.0 - smoothstep(0.0, 8.8, distance(p, lamps[i]));
      }
    }
    vec3 cool = night ? vec3(0.67, 0.82, 1.0) : vec3(0.99, 1.0, 1.0);
    tint = vec4(mix(cool, vec3(1.0,0.81,0.46), light), min(1.0, alpha * (1.0 + light)));
    gl_PointSize = clamp(floor(size + 0.5), 1., 6.);
    gl_Position = alpha < 0.01 ? vec4(2.,2.,2.,1.) : projectionMatrix * mv;
  }
`

export const snowFragment = `
  varying vec4 tint;
  void main() {
    // 大颗粒切去四角，小颗粒保留方形像素。
    vec2 cell = abs(gl_PointCoord - 0.5);
    if (min(cell.x, cell.y) > 0.27) discard;
    gl_FragColor = tint;
    #include <colorspace_fragment>
  }
`
