import * as THREE from 'three'

/**
 * 顶点着色器
 * ★ 法线经 modelMatrix 转世界空间（而非 normalMatrix 的视图空间），
 *   与 cameraPosition / viewDir 同空间——否则相机公转（拖拽）时
 *   光影会随视角漂移，辉光无法固定在球体边缘
 */
const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vPositionW;
  void main() {
    vNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vPositionW = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

/** Fresnel 边缘辉光：视线与法线夹角越大（越靠近边缘）alpha 越高 */
const fragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPositionW;
  uniform vec3 glowColor;
  uniform float intensity;
  uniform float power;
  void main() {
    vec3 viewDir = normalize(cameraPosition - vPositionW);
    float rim = 1.0 - max(0.0, dot(viewDir, vNormal));
    float alpha = pow(rim, power) * intensity;
    gl_FragColor = vec4(glowColor, alpha);
  }
`

/**
 * 创建大气辉光球（Fresnel rim）
 *
 * 移植自参考实现 deepseek_html_20260723_cc1156.html 的双层大气：
 * - 内层：createAtmosphere(ATMOS_INNER.radius/color/power/intensity)
 * - 外层：createAtmosphere(ATMOS_OUTER.radius/color/power/intensity)
 *
 * @param radius 球体半径（略大于底衬球，如 1.015 / 1.05）
 * @param color 辉光颜色（十六进制）
 * @param power rim 的幂指数，越大边缘衰减越锐利（内层 4 / 外层 6）
 * @param intensity 辉光强度（内层 0.6 / 外层 0.25）
 */
export const createAtmosphere = (
  radius: number,
  color: number,
  power: number,
  intensity: number
): THREE.Mesh => {
  const geometry = new THREE.SphereGeometry(radius, 64, 64)
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      glowColor: { value: new THREE.Color(color) },
      intensity: { value: intensity },
      power: { value: power },
    },
    transparent: true,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  return new THREE.Mesh(geometry, material)
}
