import * as THREE from 'three'

import { CAMERA } from './constants'

export interface LabelSpriteOptions {
  /** 字号（px）：大屏中文标签规范 16px */
  fontSize?: number
  /** 填充色 */
  fillColor?: string
  /** 描边色 */
  outlineColor?: string
  /** 描边宽度（对标原 outlineWidth: 2） */
  outlineWidth?: number
  /** 屏幕恒定像素尺寸（不随相机缩放），须配合 applyFixedScreenScale 使用 */
  fixedScreen?: boolean
}

/** 纹理超采样倍率：按 4 倍逻辑像素绘制，避免 sprite 缩放后文字边缘发虚 */
const SUPERSAMPLE = 4

/** 字体栈：拉丁字符走 Helvetica，中文回退苹方/雅黑 */
const FONT_FAMILY = `Helvetica, Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif`

/**
 * 屏幕恒定尺寸的 NDC 换算因子：2·tan(fov/2)
 *
 * sizeAttenuation:false 时 sprite 顶点着色器以 scale *= -mvPosition.z 抵消
 * 透视除法 → NDC 高 = scale.y / tan(fov/2)，即视口占比 = scale.y / FOV_NDC。
 */
const FOV_NDC = 2 * Math.tan(((CAMERA.fov / 2) * Math.PI) / 180)

/**
 * 文字 sprite 工厂（替代 Cesium label 实体）
 *
 * canvas 绘制白字黑描边（FILL_AND_OUTLINE 等效）→ CanvasTexture
 * → Sprite。sprite.scale 按 canvas 宽高比换算为世界尺寸。
 */
export const createLabelSprite = (
  text: string,
  options: LabelSpriteOptions = {}
): THREE.Sprite => {
  const {
    fontSize = 16,
    fillColor = '#ffffff',
    outlineColor = '#000000',
    outlineWidth = 2,
    fixedScreen = false,
  } = options

  const font = `${fontSize}px ${FONT_FAMILY}`
  const padding = outlineWidth * 2 + 4

  // 量词尺寸自适应文字长度（逻辑像素，实际画布按 SUPERSAMPLE 放大）
  const measureCanvas = document.createElement('canvas')
  const measureCtx = measureCanvas.getContext('2d')
  let textWidth = fontSize * text.length
  if (measureCtx) {
    measureCtx.font = font
    textWidth = Math.ceil(measureCtx.measureText(text).width)
  }

  const width = textWidth + padding * 2
  const height = fontSize + padding * 2
  const canvas = document.createElement('canvas')
  canvas.width = width * SUPERSAMPLE
  canvas.height = height * SUPERSAMPLE
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.scale(SUPERSAMPLE, SUPERSAMPLE)
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = outlineWidth * 2
    ctx.strokeStyle = outlineColor
    ctx.strokeText(text, width / 2, height / 2)
    ctx.fillStyle = fillColor
    ctx.fillText(text, width / 2, height / 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    sizeAttenuation: !fixedScreen,
  })
  const sprite = new THREE.Sprite(material)
  // 世界尺寸：字高约 0.06（单位球尺度），宽按 canvas 比例
  const worldHeight = 0.06
  sprite.scale.set(worldHeight * (canvas.width / canvas.height), worldHeight, 1)
  if (fixedScreen) {
    // 恒定像素模式的换算参数（宽高比 + canvas 逻辑高），供 applyFixedScreenScale 读取
    sprite.userData.aspect = canvas.width / canvas.height
    sprite.userData.logicalH = height
  }
  return sprite
}

/**
 * 为 fixedScreen 文字 sprite 应用固定 CSS 像素尺寸
 *
 * canvas 逻辑高 1:1 映射为屏幕像素（16px 字号 + 描边留白 = 32px 标签高，
 * 恒定不随相机缩放）。需在每帧或视口 resize 后调用。
 */
export const applyFixedScreenScale = (
  sprite: THREE.Sprite,
  viewportHeightPx: number
) => {
  const { aspect, logicalH } = sprite.userData as {
    aspect?: number
    logicalH?: number
  }
  if (!aspect || !logicalH || viewportHeightPx <= 0) return
  const scaleY = (logicalH / viewportHeightPx) * FOV_NDC
  sprite.scale.set(scaleY * aspect, scaleY, 1)
}

/** 释放文字 sprite 的纹理与材质 */
export const disposeLabelSprite = (sprite: THREE.Sprite) => {
  sprite.material.map?.dispose()
  sprite.material.dispose()
}
