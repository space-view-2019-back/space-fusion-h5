import * as THREE from 'three'

/** GeoJSON 几何（最小结构，不依赖 @types/geojson） */
interface GeoJsonGeometry {
  type: string
  coordinates: any
}

export interface GeoJsonFeature {
  geometry: GeoJsonGeometry | null | undefined
}

/**
 * 经纬度 → 单位球面顶点（经度取反映射）
 *
 * 与参考实现的坐标公式保持一致：对经度取反（-lng），使地图
 * 左右方向在球面外视角下正确（鸡头朝上，不镜像）。
 *
 * 该映射与 CZML ECEF 笛卡尔坐标（WGS84，Z-up）→ Three.js（Y-up）
 * 的标准换算 (x/R, z/R, -y/R) 数学恒等——卫星、基站、线框
 * 共用本函数即可保证同坐标系，无需额外对齐。
 *
 * @param lng 经度（度）
 * @param lat 纬度（度）
 * @param radius 球面半径，默认 1（单位球）
 */
export const lngLatToVector3 = (
  lng: number,
  lat: number,
  radius = 1
): THREE.Vector3 => {
  // ★ 经度取反，修正方向镜像问题
  const lon = (-lng * Math.PI) / 180
  const latRad = (lat * Math.PI) / 180
  return new THREE.Vector3(
    radius * Math.cos(latRad) * Math.cos(lon),
    radius * Math.sin(latRad),
    radius * Math.cos(latRad) * Math.sin(lon)
  )
}

/**
 * GeoJSON 面要素 → 线段顶点数组（供 THREE.LineSegments 使用）
 *
 * 支持 Polygon / MultiPolygon，逐环首尾相连（含闭合边）；
 * 其他几何类型与空环直接跳过。移植自参考实现
 * deepseek_html_20260723_cc1156.html 的 geoJsonToLineSegments。
 *
 * @param features GeoJSON Feature 数组（topojson.feature 转换结果或直接 GeoJSON）
 * @param radius 球面半径，默认 1
 * @returns Float32Array，每线段 2 顶点 ×3 分量，长度恒为 6 的倍数
 */
export const geoJsonToLineSegments = (
  features: GeoJsonFeature[],
  radius = 1
): Float32Array => {
  const vertices: number[] = []
  features.forEach((feature) => {
    const geometry = feature.geometry
    if (!geometry) return
    const coords = geometry.coordinates
    let rings: number[][][] = []
    if (geometry.type === 'Polygon') {
      rings = coords
    } else if (geometry.type === 'MultiPolygon') {
      coords.forEach((poly: number[][][]) => {
        rings.push(...poly)
      })
    } else {
      return
    }
    rings.forEach((ring) => {
      if (ring.length < 2) return
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length
        const p1 = ring[i]
        const p2 = ring[j]
        const v1 = lngLatToVector3(p1[0], p1[1], radius)
        const v2 = lngLatToVector3(p2[0], p2[1], radius)
        vertices.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z)
      }
    })
  })
  return new Float32Array(vertices)
}
