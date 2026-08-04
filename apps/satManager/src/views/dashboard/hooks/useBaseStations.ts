import * as THREE from 'three'

import { onBeforeUnmount } from 'vue'

import eventbus from '@/utils/eventbus'

import { STATION } from '../three/constants'
import { lngLatToVector3 } from '../three/geoSegments'
import {
  applyStationSharedFade,
  createGlowTexture,
  createStationAssembly,
  createStationLabel,
  createStationShared,
  disposeStationLabel,
  disposeStationShared,
  type StationShared,
} from '../three/stationIcon'

interface Station {
  id: string
  name: string
  longitude: number
  latitude: number
  altitude: number
  providerId: string
}

interface StationRenderable {
  /** 3D 立起的天线装配体（底座/桅杆/碟体/陀螺环） */
  assembly: THREE.Group
  /** 碟体枢机：承载慢速扫描转动 / 过境链路瞄准转动 */
  pivot: THREE.Group
  /** 陀螺进动环 A/B（渲染循环驱动 rotation.y） */
  gyroA: THREE.Group
  gyroB: THREE.Group
  /** 站点球面位置缓存（地球组局部坐标，瞄准方向计算用，免逐帧取 assembly.position） */
  position: THREE.Vector3
  /** 装配体局部四元数的逆（瞄准方向 地球组局部 → 装配体局部 换算用，创建后恒定） */
  invQuat: THREE.Quaternion
  label: THREE.Sprite
  ring: THREE.Mesh
  ringGeometry: THREE.CircleGeometry
  ringMaterial: THREE.ShaderMaterial
  beam: THREE.Mesh
  beamGeometry: THREE.CylinderGeometry
  beamMaterial: THREE.ShaderMaterial
  core: THREE.Sprite
  coreMaterial: THREE.SpriteMaterial
  /** 驱动能量环（背锥底缘八边形封印，渲染循环驱动逐站缩放呼吸） */
  coreRing: THREE.Mesh
  /** 驱动光晕材质（背锥背后柔光，逐站独立材质供呼吸与释放） */
  coreHaloMaterial: THREE.SpriteMaterial
  /** 随机相位 0..1：错开各站 ping / 脉冲 / 呼吸的节奏 */
  phase: number
}

/** 尊重系统"减少动态"偏好：归零扩散/呼吸/脉冲幅度，仅保留静态基环 */
const MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ? 0
  : 1

/** 共享顶点着色器：直通 uv 供片元使用（quad / 圆柱体通用） */
const stationVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * 地面垫片元着色器——单 quad 叠加四层图形：
 * ① 静态基环（安装占地圈）② 8 个刻度（工程测绘感）③ 中心点 ④ 双 ping 扩散
 * （半周期错开、随扩张衰减，扩散半径上限 ×uPingRadius；整体幅度 ×uMotion 支持减少动态）
 */
const padFragmentShader = `
  uniform vec3 uBaseColor;
  uniform vec3 uPingColor;
  uniform float uTime;
  uniform float uDuration;
  uniform float uPhase;
  uniform float uMotion;
  uniform float uBaseRadius;
  uniform float uPingRadius;
  /** ping 环带半宽（地垫 quad 比例，来自 STATION.pingWidth） */
  uniform float uPingWidth;
  /** ping 强度倍率（来自 STATION.pingIntensity，1 = 基准） */
  uniform float uPingIntensity;
  /** 静态层 A（STATION.pad）：x 基环亮度 / y 基环半宽 / z 轮辐亮度 / w 内微环亮度 */
  uniform vec4 uLayerStatic;
  /** 静态层 B（STATION.pad）：x 内微环半宽 / y 刻度亮度 / z 刻度半宽 / w 中心点亮度 */
  uniform vec4 uLayerDetail;
  /** 全局（STATION.pad）：x 中心点半径 / y 链路增亮增量 / z 扫掠亮度 / w 整体透明度封顶 */
  uniform vec4 uLayerExtra;
  /** 扫描层（STATION.pad）：x 段环转速 rad/s / y 段环亮度 / z 段环半宽 / w 扫掠速度 rad/s */
  uniform vec4 uLayerScan;
  /** 第二道 ping：x 半宽比 / y 亮度比（相对主 ping，来自 STATION.pingSecond*） */
  uniform vec2 uPingSecond;
  /** 链路关联态（0/1）：过境链路锁定时 ping 提速一倍 + 基环增亮 */
  uniform float uLinked;
  varying vec2 vUv;

  /**
   * 细环带：d 距离 / r 半径 / w 半宽。
   * 边缘过渡宽取 fwidth(d)（屏幕空间像素导数）——任意缩放下环带边缘
   * 恒为 ≈1px 抗锯齿锐线，带身平顶实色；UV 定宽在放大时会摊成软渐变
   * （模糊之源），故仅 w 远大于像素时呈设计厚度，亚像素时退化为细线
   */
  float band(float d, float r, float w) {
    float aa = fwidth(d);
    return 1.0 - smoothstep(max(w - aa, aa * 0.5), w + aa, abs(d - r));
  }

  void main() {
    float d = distance(vUv, vec2(0.5)) * 2.0;
    if (d > 1.0) discard;

    // 静态层：基环 + 八向轮辐 + 内微环 + 刻度 + 中心点
    // 亮度/环宽由 uLayerStatic/uLayerDetail 统一调定（constants.ts STATION.pad）；
    // 48.0/36.0 = 轮辐/刻度锐化指数，4.0 = 八向对称周期，0.92/0.18 = 轮辐径向范围——形状工程定值
    float ang = atan(vUv.y - 0.5, vUv.x - 0.5);
    float base = band(d, uBaseRadius, uLayerStatic.y) * uLayerStatic.x;
    base += pow(abs(cos(ang * 4.0)), 48.0)
          * smoothstep(uBaseRadius * 0.92, uBaseRadius * 0.18, d) * uLayerStatic.z;
    base += band(d, uBaseRadius * 0.6, uLayerDetail.x) * uLayerStatic.w;
    base += pow(abs(sin(ang * 4.0)), 36.0)
          * band(d, uBaseRadius, uLayerDetail.z) * uLayerDetail.y;
    base += smoothstep(uLayerExtra.x, 0.0, d) * uLayerDetail.w;
    // 链路锁定：感知层整体增亮（比例提升，中心点不过曝）
    base *= 1.0 + uLinked * uLayerExtra.y;

    // 扫描层（全息青）：24 段旋转段环 + 雷达扫掠拖尾
    // 3.8197 = 24 段 ÷ 2π，0.72 = 段环占空，6.0 = 拖尾衰减指数，0.8/0.12 = 径向范围——形状工程定值
    float seg = step(0.72, fract((ang + uTime * uLayerScan.x) * 3.8197));
    float scan = seg * band(d, uBaseRadius * 0.8, uLayerScan.z) * uLayerScan.y;
    float sw = fract((ang - uTime * uLayerScan.w) / 6.28318);
    scan += pow(1.0 - sw, 6.0)
          * smoothstep(uBaseRadius, uBaseRadius * 0.12, d) * uLayerExtra.z;
    scan *= uMotion;

    // 能量层（琥珀）：双 ping 半周期错开，扩散半径上限 = uPingRadius（地垫比例）
    // uLinked 将 ping 周期减半（锁定过境卫星时的"加速心跳"叙事）
    float linkDur = uDuration * mix(1.0, 0.5, uLinked);
    float cyc = fract(uTime / linkDur + uPhase);
    float cyc2 = fract(uTime / linkDur + uPhase + 0.5);
    float per = cyc * uPingRadius;
    float per2 = cyc2 * uPingRadius;
    float ping = band(d, per, uPingWidth) * (1.0 - cyc);
    ping += band(d, per2, uPingWidth * uPingSecond.x) * (1.0 - cyc2) * uPingSecond.y;
    ping *= uMotion * uPingIntensity;

    // 感知层（静态 + 扫描）取全息青、能量层取琥珀高亮，按权重混色
    float wB = base + scan;
    float wP = ping;
    vec3 color = (wB * uBaseColor + wP * uPingColor) / max(wB + wP, 1e-4);
    // 整体透明度封顶 = STATION.pad.opacity（加色混合下 alpha ≡ 亮度）
    gl_FragColor = vec4(color, min(wB + wP, 1.0) * uLayerExtra.w);
  }
`

/**
 * 上行数据流片元着色器：
 * 5 段高斯亮包沿柱体上行（-uTime → 向 +y 移动）形成数据包流，
 * 包心白热化、整体随高度衰减 + 缓慢呼吸脉冲
 */
const beamFragmentShader = `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uPhase;
  uniform float uMotion;
  /** 链路关联态（0/1）：锁定时光束增强 + 包心更白热 */
  uniform float uLinked;
  /** 深缩淡变系数（1→minOpacity，见 STATION.fade）：整体透明度乘子 */
  uniform float uFade;
  varying vec2 vUv;

  void main() {
    float fade = pow(1.0 - vUv.y, 1.3);
    float stream = fract(vUv.y * 5.0 - uTime * 1.6 * uMotion);
    float packet = exp(-pow((stream - 0.5) * 5.0, 2.0));
    float pulse = 0.7 + 0.3 * sin(uTime * 2.2 + uPhase * 6.28318) * uMotion;
    vec3 col = mix(uColor, vec3(1.0, 0.95, 0.85), packet * mix(0.7, 0.95, uLinked));
    gl_FragColor = vec4(col, fade * (0.28 + packet * 0.55) * pulse * mix(1.0, 1.6, uLinked) * uFade);
  }
`

/**
 * 基站业务（"深空阵列"视觉重构）
 *
 * eventbus stationSelectChange → 每站五层复合体：
 * 3D 深空天线装配体（DSN 形制 + 全息罩/陀螺环）+ HUD 铭牌 +
 * 地面垫（基环/轮辐/段环/雷达扫掠/双 ping）+ 上行数据流 + 呼吸核心。
 * id 差集增删镜像原实现；ping/脉冲 time uniform 由渲染循环 onFrame 统一驱动，
 * 各站相位随机错开。全部纹理/几何/材质随 onBeforeUnmount 完整释放。
 *
 * 在 setup 上下文调用（内部注册 onBeforeUnmount 自动清理）。
 */
export const useBaseStations = (deps: {
  getEarthGroup: () => THREE.Group
  onFrame: (cb: (elapsedMs: number) => void) => () => void
  /** 俯瞰相机：深缩淡变按视距（相机到原点距离）驱动 */
  getCamera: () => THREE.PerspectiveCamera
}) => {
  const stations = new Map<string, StationRenderable>()

  /** 链路瞄准目标表：stationId → 目标位置（地球组局部坐标，调用方传入的活引用） */
  const aimTargets = new Map<string, THREE.Vector3>()

  /** 所有基站共享的资源：天线几何/材质 + 核心辉光纹理 */
  let shared: StationShared | undefined
  let glowTexture: THREE.Texture | undefined

  // 定向复用对象（创建期使用，非逐帧）
  const planeNormal = new THREE.Vector3(0, 0, 1)
  /** 局部 +Y：天线装配体竖立方向 / 光束轴向 / 碟体光轴（枢机静止姿态指向） */
  const upAxis = new THREE.Vector3(0, 1, 0)
  /** 瞄准方向换算复用向量（帧循环内使用，零分配） */
  const aimLocalDir = new THREE.Vector3()
  /** 瞄准目标姿态复用四元数（帧循环内使用，零分配） */
  const aimTargetQuat = new THREE.Quaternion()

  const createRenderable = (station: Station): StationRenderable => {
    const group = deps.getEarthGroup()
    const phase = Math.random()
    // 球面略上偏移防 z-fighting（沿用原实现常量偏移策略）
    const position = lngLatToVector3(station.longitude, station.latitude, 1.001)
    const normal = position.clone().normalize()

    // ① 3D 立起的天线装配体（沿球面法线竖立 + 随机方位，模拟各站跟踪不同目标）
    shared ??= createStationShared()
    glowTexture ??= createGlowTexture()
    const {
      group: assembly,
      pivot,
      gyroA,
      gyroB,
      coreRing,
      coreHalo,
    } = createStationAssembly(shared, glowTexture)
    assembly.position.copy(position)
    assembly.quaternion.setFromUnitVectors(upAxis, normal)
    assembly.rotateY(Math.random() * Math.PI * 2)
    assembly.scale.setScalar(STATION.iconSize)

    // ② 遥测铭牌（深海军蓝芯片 + 琥珀边框 + 状态菱形）
    const label = createStationLabel(station.name)
    label.position.copy(position).multiplyScalar(STATION.labelOffset)

    // ③ 地面垫：单 quad 片元着色器（基环/刻度/中心点/双 ping）
    // 图层亮度/透明度/动效速度全部来自 STATION.pad（vec4 打包注入，调定见 constants.ts）
    const pad = STATION.pad
    const ringGeometry = new THREE.CircleGeometry(STATION.padRadiusNorm, 64)
    const ringMaterial = new THREE.ShaderMaterial({
      vertexShader: stationVertexShader,
      fragmentShader: padFragmentShader,
      uniforms: {
        uBaseColor: { value: new THREE.Color(STATION.colors.holo) },
        uPingColor: { value: new THREE.Color(STATION.colors.amberHot) },
        uTime: { value: 0 },
        uDuration: { value: STATION.pingDuration / 1000 },
        uPhase: { value: phase },
        uMotion: { value: MOTION },
        uBaseRadius: { value: STATION.baseRingRadius },
        uPingRadius: { value: STATION.pingRadius },
        uPingWidth: { value: STATION.pingWidth },
        uPingIntensity: { value: STATION.pingIntensity },
        uLayerStatic: {
          value: new THREE.Vector4(
            pad.baseAlpha,
            pad.baseWidth,
            pad.spokeAlpha,
            pad.innerAlpha
          ),
        },
        uLayerDetail: {
          value: new THREE.Vector4(
            pad.innerWidth,
            pad.tickAlpha,
            pad.tickWidth,
            pad.coreAlpha
          ),
        },
        uLayerExtra: {
          value: new THREE.Vector4(
            pad.coreRadius,
            pad.linkedBoost,
            pad.sweepAlpha,
            pad.opacity
          ),
        },
        uLayerScan: {
          value: new THREE.Vector4(
            pad.scanSpeed,
            pad.scanAlpha,
            pad.scanWidth,
            pad.sweepSpeed
          ),
        },
        uPingSecond: {
          value: new THREE.Vector2(
            STATION.pingSecondWidth,
            STATION.pingSecondAlpha
          ),
        },
        uLinked: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    const ring = new THREE.Mesh(ringGeometry, ringMaterial)
    ring.position.copy(position)
    ring.quaternion.setFromUnitVectors(planeNormal, normal)

    // ④ 上行光束：底粗顶细圆柱沿球面法线竖起，与地面垫共享 uTime uniform
    const beamGeometry = new THREE.CylinderGeometry(
      STATION.beam.radiusTop,
      STATION.beam.radiusBottom,
      STATION.beam.height,
      10,
      1,
      true
    )
    const beamMaterial = new THREE.ShaderMaterial({
      vertexShader: stationVertexShader,
      fragmentShader: beamFragmentShader,
      uniforms: {
        uColor: { value: new THREE.Color(STATION.colors.amberHot) },
        uTime: ringMaterial.uniforms.uTime,
        uPhase: { value: phase },
        uMotion: { value: MOTION },
        uLinked: ringMaterial.uniforms.uLinked,
        uFade: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    const beam = new THREE.Mesh(beamGeometry, beamMaterial)
    beam.position
      .copy(normal)
      .multiplyScalar(STATION.beam.height / 2)
      .add(position)
    beam.quaternion.setFromUnitVectors(upAxis, normal)

    // ⑤ 核心呼吸辉光（加色小 sprite，透明度由渲染循环正弦驱动）
    const coreMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color: STATION.colors.amber,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: MOTION ? 0.6 : 0.55,
    })
    const core = new THREE.Sprite(coreMaterial)
    core.position.copy(position).multiplyScalar(1.002)
    const coreSize = STATION.coreSize
    core.scale.set(coreSize, coreSize, 1)

    group.add(assembly, label, ring, beam, core)
    return {
      assembly,
      pivot,
      gyroA,
      gyroB,
      position: position.clone(),
      invQuat: assembly.quaternion.clone().invert(),
      label,
      ring,
      ringGeometry,
      ringMaterial,
      beam,
      beamGeometry,
      beamMaterial,
      core,
      coreMaterial,
      coreRing,
      coreHaloMaterial: coreHalo.material as THREE.SpriteMaterial,
      phase,
    }
  }

  const disposeRenderable = (r: StationRenderable) => {
    const group = deps.getEarthGroup()
    // 装配体网格共享 shared 的几何/材质，仅从场景摘除，不逐网格 dispose
    group.remove(r.assembly, r.label, r.ring, r.beam, r.core)
    disposeStationLabel(r.label)
    r.ringGeometry.dispose()
    r.ringMaterial.dispose()
    r.beamGeometry.dispose()
    r.beamMaterial.dispose()
    r.coreMaterial.dispose()
    r.coreHaloMaterial.dispose()
  }

  /** id 差集增删（镜像原 addBaseStation 语义） */
  const onStationSelectChange = (stationList: Station[]) => {
    const stationIdList = stationList.map((s) => s.id)

    // 删除新列表中不存在的基站
    Array.from(stations.keys()).forEach((id) => {
      if (!stationIdList.includes(id)) {
        disposeRenderable(stations.get(id)!)
        stations.delete(id)
        aimTargets.delete(id)
      }
    })

    // 添加新列表中不存在的基站
    stationList.forEach((station) => {
      if (station.id && !stations.has(station.id)) {
        stations.set(station.id, createRenderable(station))
      }
    })
  }

  // 动画驱动：ping 扩散 + 光束脉冲共享 time uniform；核心辉光呼吸（透明度正弦）；
  // 背锥驱动三件套（暗甲全网同相慢拍心跳 + 能量环/光晕逐站错拍呼吸）；
  // 碟体绕枢机慢速扫描（各站相位错开）；馈源全网同相心跳（共享材质单点更新）；
  // 深缩淡变：街道瓦片显现后站点五层整体退隐至 minOpacity（防挡住地图，STATION.fade）
  const unregisterFrame = deps.onFrame((elapsedMs) => {
    const t = elapsedMs / 1000
    const { dishTilt, slewAmplitude, slewSpeed } = STATION.assembly
    // 深缩淡变系数（视距驱动，target 恒原点 → 视距 = 相机位置模长，零分配）：
    // start 起线性减淡、end 处降至 minOpacity 保持；> start 俯瞰端系数恒 1 逐位不变
    const { start, end, minOpacity } = STATION.fade
    const viewDist = deps.getCamera().position.length()
    const fadeRatio = Math.min(Math.max((viewDist - end) / (start - end), 0), 1)
    const fadeOpacity = minOpacity + (1 - minOpacity) * fadeRatio
    stations.forEach((r, id) => {
      r.ringMaterial.uniforms.uTime.value = t
      // 地垫透明度封顶 × 淡变系数（加色混合下 alpha ≡ 亮度）
      r.ringMaterial.uniforms.uLayerExtra.value.w =
        STATION.pad.opacity * fadeOpacity
      r.beamMaterial.uniforms.uFade.value = fadeOpacity
      // 铭牌为屏幕恒定尺寸 sprite，仅随淡变同步减淡
      r.label.material.opacity = fadeOpacity
      r.coreMaterial.opacity =
        (MOTION
          ? 0.45 + 0.3 * Math.sin(t * 2.2 + r.phase * Math.PI * 2)
          : 0.55) * fadeOpacity
      // 背锥驱动能量环/光晕：逐站错拍呼吸（drive 0..1，相位散开避免齐步）
      const drive = MOTION
        ? 0.5 + 0.5 * Math.sin(t * 1.8 + r.phase * Math.PI * 2)
        : 0.5
      r.coreHaloMaterial.opacity = (0.3 + 0.35 * drive) * fadeOpacity
      r.coreRing.scale.setScalar(1 + 0.06 * drive)
      // 链路瞄准：碟体光轴（枢机局部 +Y）全姿态对准过境卫星——
      // setFromUnitVectors 最小旋转四元数（方位+俯仰一步到位，无 roll 扭曲），
      // slerp 平滑追踪。不用单节点欧拉角：pivot 的 x/y 欧拉序存在方位-俯仰
      // 耦合，无法任意指向（上一轮迭代已验证的定案，此处沿用）
      const aim = aimTargets.get(id)
      if (aim) {
        aimLocalDir
          .copy(aim)
          .sub(r.position)
          .applyQuaternion(r.invQuat)
          .normalize()
        aimTargetQuat.setFromUnitVectors(upAxis, aimLocalDir)
        if (MOTION) {
          r.pivot.quaternion.slerp(aimTargetQuat, STATION.assembly.aimLerp)
        } else {
          r.pivot.quaternion.copy(aimTargetQuat)
        }
      } else {
        // 解除瞄准：确定性恢复静止姿态（清掉四元数跟踪残留的欧拉分解）+ 原慢速扫描
        r.pivot.rotation.set(
          dishTilt,
          MOTION
            ? Math.sin(t * slewSpeed + r.phase * Math.PI * 2) * slewAmplitude
            : 0,
          0
        )
      }
      // 陀螺进动环：反向进动（相位散开避免齐步）
      r.gyroA.rotation.y = r.phase * Math.PI * 2 + t * 0.85 * MOTION
      r.gyroB.rotation.y = r.phase * Math.PI - t * 0.6 * MOTION
    })
    if (shared) {
      // 装配体共享材质整体淡变（全网单点写入，与逐站动效独立相乘）
      applyStationSharedFade(shared, fadeOpacity)
      // 馈源全网同相心跳（共享材质单点更新）
      shared.feedCore.emissiveIntensity = MOTION
        ? 1.5 + 0.9 * Math.sin(t * 2.2)
        : 1.5
      // 背锥驱动核慢拍心跳：1.8Hz 与馈源 2.2Hz 错拍成复节奏（共享材质单点更新）
      shared.backCore.emissiveIntensity = MOTION
        ? 0.5 + 0.4 * Math.sin(t * 1.8)
        : 0.55
      // 信标灯航空式短闪：sin^10 压出窄脉冲，亮度 0.25 → 3.45
      shared.beaconLight.emissiveIntensity = MOTION
        ? 0.25 + Math.pow(Math.max(Math.sin(t * 2.6), 0), 10) * 3.2
        : 1.4
    }
  })

  /**
   * 链路关联态开关（供 useTransitLink 调用）：
   * 锁定 → ping 周期减半 + 基环/光束增亮（uLinked 0/1，片元内 mix 不新建材质）
   */
  const setStationLinked = (stationId: string, linked: boolean) => {
    const r = stations.get(stationId)
    if (!r) return
    r.ringMaterial.uniforms.uLinked.value = linked ? 1 : 0
    if (!linked) aimTargets.delete(stationId)
  }

  /**
   * 天线瞄准（供 useTransitLink 逐帧调用）：
   * target 非 null → pivot 平滑追踪目标（地球组局部坐标）；null → 恢复慢速扫描
   */
  const setStationAim = (stationId: string, target: THREE.Vector3 | null) => {
    if (!stations.has(stationId)) return
    if (target) aimTargets.set(stationId, target)
    else aimTargets.delete(stationId)
  }

  eventbus.$on('stationSelectChange', onStationSelectChange)

  onBeforeUnmount(() => {
    eventbus.$off('stationSelectChange')
    unregisterFrame()
    stations.forEach((r) => disposeRenderable(r))
    stations.clear()
    aimTargets.clear()
    if (shared) {
      disposeStationShared(shared)
      shared = undefined
    }
    glowTexture?.dispose()
    glowTexture = undefined
  })

  return { setStationLinked, setStationAim }
}
