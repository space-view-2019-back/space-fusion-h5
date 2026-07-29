import * as THREE from 'three'

import { SAT_ORBIT_COLOR } from './constants'

/** 图标画布边长（超采样尺寸，sprite 缩放至世界单位后依然锐利） */
const ICON_SIZE = 128

/** 图标强调色（由 SAT_ORBIT_COLOR 单一来源派生） */
const ACCENT = `#${SAT_ORBIT_COLOR.toString(16).padStart(6, '0')}`

/** #rrggbb → rgba() 字符串 */
const rgba = (hex: string, alpha: number): string => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

/** 圆角矩形路径（arcTo 实现，兼容不支持 ctx.roundRect 的环境） */
const roundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/**
 * 绘制卫星图形（局部坐标系：原点即画布中心，-18° 斜置构图）
 *
 * 结构：外层辉光 → 左右太阳翼（渐变 + 电池格 + 亮边）→ 连接桁架 →
 * 金属星体 → 传感器窗口 → 天线与信号弧。
 */
const drawSatelliteIcon = (
  ctx: CanvasRenderingContext2D,
  size: number,
  accent: string
) => {
  const c = size / 2

  // ① 外层辉光（径向渐变，边缘渐隐为透明，避免 sprite 方角硬切）
  const glow = ctx.createRadialGradient(c, c, size * 0.06, c, c, size * 0.46)
  glow.addColorStop(0, rgba(accent, 0.5))
  glow.addColorStop(0.55, rgba(accent, 0.16))
  glow.addColorStop(1, rgba(accent, 0))
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, size, size)

  // ② 斜置构图，赋予图标动感
  ctx.save()
  ctx.translate(c, c)
  ctx.rotate(-Math.PI / 10)

  // ③ 太阳翼：深蓝渐变 + 电池格分隔线 + 亮边
  const panel = (x: number) => {
    const grad = ctx.createLinearGradient(x, -13, x, 13)
    grad.addColorStop(0, '#123f6b')
    grad.addColorStop(0.5, '#3f9cd6')
    grad.addColorStop(1, '#123f6b')
    ctx.fillStyle = grad
    ctx.fillRect(x, -13, 26, 26)
    ctx.strokeStyle = 'rgba(170, 220, 250, 0.9)'
    ctx.lineWidth = 1.2
    ctx.strokeRect(x + 0.6, -12.4, 24.8, 24.8)
    ctx.strokeStyle = 'rgba(215, 240, 255, 0.4)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let i = 1; i < 3; i++) {
      ctx.moveTo(x + (26 / 3) * i, -13)
      ctx.lineTo(x + (26 / 3) * i, 13)
    }
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 26, 0)
    ctx.stroke()
  }
  panel(-52)
  panel(26)

  // ④ 连接桁架（灰蓝金属臂）
  ctx.fillStyle = '#9db9ca'
  ctx.fillRect(-26, -2.2, 12, 4.4)
  ctx.fillRect(14, -2.2, 12, 4.4)

  // ⑤ 星体：对角金属渐变 + 亮边
  const body = ctx.createLinearGradient(-14, -17, 14, 17)
  body.addColorStop(0, '#f2f8fc')
  body.addColorStop(0.5, '#b9cfdd')
  body.addColorStop(1, '#6d8da5')
  ctx.fillStyle = body
  roundedRect(ctx, -14, -17, 28, 34, 4)
  ctx.fill()
  ctx.strokeStyle = 'rgba(235, 248, 255, 0.9)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  // ⑥ 星体细节：分隔线 + 强调色传感器窗口（白色内芯点睛）
  ctx.strokeStyle = 'rgba(90, 120, 145, 0.55)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-14, -7)
  ctx.lineTo(14, -7)
  ctx.stroke()
  ctx.fillStyle = rgba(accent, 0.95)
  ctx.beginPath()
  ctx.arc(0, 4, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(0, 4, 1.6, 0, Math.PI * 2)
  ctx.fill()

  // ⑦ 天线与双层信号弧
  ctx.strokeStyle = '#d3e6f2'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(0, -17)
  ctx.lineTo(0, -27)
  ctx.stroke()
  ctx.fillStyle = '#eaf5fb'
  ctx.beginPath()
  ctx.arc(0, -28.5, 2.4, 0, Math.PI * 2)
  ctx.fill()
  const arc = (r: number, alpha: number) => {
    ctx.strokeStyle = rgba(accent, alpha)
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.arc(0, -28.5, r, -Math.PI * 0.78, -Math.PI * 0.22)
    ctx.stroke()
  }
  arc(5.5, 0.75)
  arc(9, 0.4)

  ctx.restore()
}

/**
 * 卫星图标纹理工厂（替代原白色圆点标记）
 *
 * 多色图标将配色直接烘焙进 canvas（SpriteMaterial 不再 tint 颜色），
 * 并标记 sRGB 色彩空间保证色彩还原；全部卫星共享同一纹理。
 */
export const createSatelliteIconTexture = (): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas')
  canvas.width = ICON_SIZE
  canvas.height = ICON_SIZE
  const ctx = canvas.getContext('2d')
  if (ctx) drawSatelliteIcon(ctx, ICON_SIZE, ACCENT)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
