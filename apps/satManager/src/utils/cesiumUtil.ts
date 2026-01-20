import * as turf from '@turf/turf'

import { getRandomId } from '@monorepo/utils'

import backgroundBottom from '@/assets/images/bigScreen/background-bottom.png'
import pointIcon from '@/assets/images/point.png'

/**
 * 绑定雷达效果
 */
export const bindRendering = () => {
  /*
    流动纹理线
    color 颜色
    duration 持续时间 毫秒
  */
  // 定义 EllipsoidFadeMaterialProperty 的接口类型
  interface EllipsoidFadeMaterialPropertyType {
    _definitionChanged: Cesium.Event
    _color: Cesium.Color | Cesium.Property | undefined
    _colorSubscription: (() => void) | undefined
    color: Cesium.Color | Cesium.Property
    duration: number
    _time: number
    _phase: number
    isConstant: boolean
    definitionChanged: Cesium.Event
    getType(time: any): string
    getValue(time: any, result: any): any
    equals(other: any): boolean
  }

  function EllipsoidFadeMaterialProperty(
    this: EllipsoidFadeMaterialPropertyType,
    color: Cesium.Color,
    duration: number,
    phase = 0
  ) {
    this._definitionChanged = new Cesium.Event()
    this._color = undefined
    this._colorSubscription = undefined
    this.color = color
    this.duration = duration
    this._time = new Date().getTime()
    this._phase = phase // 相位偏移
  }
  // 使用 Object.defineProperty 替代已废弃的 Cesium.defineProperties
  Object.defineProperty(EllipsoidFadeMaterialProperty.prototype, 'isConstant', {
    get: function (this: EllipsoidFadeMaterialPropertyType) {
      return false
    },
    configurable: true,
    enumerable: true,
  })

  Object.defineProperty(
    EllipsoidFadeMaterialProperty.prototype,
    'definitionChanged',
    {
      get: function (this: EllipsoidFadeMaterialPropertyType) {
        return this._definitionChanged
      },
      configurable: true,
      enumerable: true,
    }
  )

  // 手动实现 color 属性的 getter 和 setter，替代 Cesium.createPropertyDescriptor
  Object.defineProperty(EllipsoidFadeMaterialProperty.prototype, 'color', {
    get: function (this: EllipsoidFadeMaterialPropertyType) {
      return this._color
    },
    set: function (
      this: EllipsoidFadeMaterialPropertyType,
      value: Cesium.Color | Cesium.Property
    ) {
      const oldValue = this._color
      if (oldValue !== value) {
        // 取消旧的订阅
        if (Cesium.defined(this._colorSubscription)) {
          if (typeof this._colorSubscription === 'function') {
            this._colorSubscription()
          }
          this._colorSubscription = undefined
        }
        // 设置新值
        this._color = value
        // 如果新值是 Property 对象，订阅其变化
        if (
          Cesium.defined(value) &&
          'definitionChanged' in value &&
          Cesium.defined((value as Cesium.Property).definitionChanged)
        ) {
          this._colorSubscription = (
            value as Cesium.Property
          ).definitionChanged.addEventListener(() => {
            this._definitionChanged.raiseEvent(this)
          })
        }
        // 触发定义变化事件
        this._definitionChanged.raiseEvent(this)
      }
    },
    configurable: true,
    enumerable: true,
  })
  EllipsoidFadeMaterialProperty.prototype.getType = function (
    this: EllipsoidFadeMaterialPropertyType,
    time: any
  ) {
    return 'EllipsoidFade'
  }
  EllipsoidFadeMaterialProperty.prototype.getValue = function (
    this: EllipsoidFadeMaterialPropertyType,
    time: any,
    result: any
  ) {
    if (!Cesium.defined(result)) {
      result = {}
    }
    // 处理 color 属性，支持 Property 对象或直接值
    if (Cesium.defined(this._color)) {
      if (
        'getValue' in this._color &&
        Cesium.defined((this._color as Cesium.Property).getValue) &&
        typeof (this._color as Cesium.Property).getValue === 'function'
      ) {
        // 如果是 Property 对象，调用其 getValue 方法
        result.color = (this._color as Cesium.Property).getValue(
          time,
          result.color
        )
      } else {
        // 如果是直接值，克隆它
        result.color = Cesium.Color.clone(
          this._color as Cesium.Color,
          result.color || new Cesium.Color()
        )
      }
    } else {
      result.color = Cesium.Color.clone(
        Cesium.Color.WHITE,
        result.color || new Cesium.Color()
      )
    }
    // result.time = ((new Date().getTime() - this._time) % this.duration) / this.duration
    const timeSinceStart = (new Date().getTime() - this._time) % this.duration
    result.time = (timeSinceStart / this.duration + this._phase) % 1 // 应用相位偏移
    return result
  }
  EllipsoidFadeMaterialProperty.prototype.equals = function (
    this: EllipsoidFadeMaterialPropertyType,
    other: any
  ) {
    if (this === other) {
      return true
    }
    if (!(other instanceof EllipsoidFadeMaterialProperty)) {
      return false
    }
    // 手动比较 color 属性
    const thisColor = this._color
    const otherColor = (other as EllipsoidFadeMaterialPropertyType)._color
    if (thisColor === otherColor) {
      return true
    }
    if (!Cesium.defined(thisColor) || !Cesium.defined(otherColor)) {
      return false
    }
    // 如果都是 Color 对象，使用 equals 方法
    if (
      Cesium.defined(thisColor.equals) &&
      typeof thisColor.equals === 'function'
    ) {
      return (
        (thisColor as any).equals(otherColor) &&
        this._phase === (other as EllipsoidFadeMaterialPropertyType)._phase
      )
    }
    // 否则直接比较
    return (
      Cesium.Color.equals(
        thisColor as Cesium.Color,
        otherColor as Cesium.Color
      ) && this._phase === (other as EllipsoidFadeMaterialPropertyType)._phase
    )
  }
  // @ts-ignore - 动态扩展 Cesium 对象
  Cesium.EllipsoidFadeMaterialProperty = EllipsoidFadeMaterialProperty
  // @ts-ignore - 动态扩展 Material 类型
  Cesium.Material.EllipsoidFadeType = 'EllipsoidFade'
  // @ts-ignore - 动态扩展 Material 类型
  Cesium.Material.EllipsoidFadeSource =
    'czm_material czm_getMaterial(czm_materialInput materialInput)\n' +
    '{\n' +
    'czm_material material = czm_getDefaultMaterial(materialInput);\n' +
    'material.diffuse = 1.5 * color.rgb;\n' +
    'vec2 st = materialInput.st;\n' +
    'float dis = distance(st, vec2(0.5, 0.5));\n' +
    'float per = fract(time);\n' +
    'if(dis > per * 0.5){\n' +
    'material.alpha = 0.0;\n' +
    'discard;\n' +
    '}else {\n' +
    'material.alpha = color.a  * dis / per / 1.0;\n' +
    '}\n' +
    'return material;\n' +
    '}'
  // @ts-ignore - 动态扩展 Material 类型，访问内部 _materialCache
  Cesium.Material._materialCache.addMaterial(
    // @ts-ignore
    Cesium.Material.EllipsoidFadeType,
    {
      fabric: {
        // @ts-ignore
        type: Cesium.Material.EllipsoidFadeType,
        uniforms: {
          color: new Cesium.Color(1.0, 0.0, 0.0, 1),
          time: 0,
        },
        // @ts-ignore
        source: Cesium.Material.EllipsoidFadeSource,
      },
      translucent: function (material: any) {
        return true
      },
    }
  )
}

export const timeFormat = (viewer: Cesium.Viewer) => {
  //cesium时钟时间格式化
  function CesiumTimeFormatter(datetime: Cesium.JulianDate, viewModel: any) {
    const julianDT = new Cesium.JulianDate()
    Cesium.JulianDate.addHours(datetime, 8, julianDT)
    const gregorianDT = Cesium.JulianDate.toGregorianDate(julianDT)

    const hour = gregorianDT.hour + ''
    const minute = gregorianDT.minute + ''
    const second = gregorianDT.second + ''
    return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}:${second.padStart(
      2,
      '0'
    )}`
  }
  //cesium时钟日期格式化
  function CesiumDateFormatter(
    datetime: Cesium.JulianDate,
    viewModel: any,
    ignoredate: boolean
  ) {
    const julianDT = new Cesium.JulianDate()
    Cesium.JulianDate.addHours(datetime, 8, julianDT)
    const gregorianDT = Cesium.JulianDate.toGregorianDate(julianDT)

    return `${gregorianDT.year}年${gregorianDT.month}月${gregorianDT.day}日`
  }

  function twoDigits(str: number) {
    return String(str).length < 2 ? '0' + str : str
  }
  //cesium时间轴格式化
  function CesiumDateTimeFormatter(
    datetime: Cesium.JulianDate,
    viewModel: any,
    ignoredate: boolean
  ) {
    const date = new Date()
    const h = 0 - date.getTimezoneOffset()
    const dateZone = Cesium.JulianDate.addMinutes(
      datetime,
      h,
      new Cesium.JulianDate()
    )
    const t = Cesium.JulianDate.toGregorianDate(dateZone)
    const i = t.millisecond
    let r = ' UTC'
    // @ts-ignore
    if (0 < i && this._timeBarSecondsSpan < 3600) {
      for (r = Math.floor(i).toString(); r.length < 3; ) r = '0' + r
      r = '.' + r
    }
    //这里就是设置格式的地方
    return (
      t.year +
      '-' +
      t.month +
      '-' +
      t.day +
      ' ' +
      twoDigits(t.hour) +
      ':' +
      twoDigits(t.minute) +
      ':' +
      twoDigits(t.second)
    )
  }
  // @ts-ignore
  viewer.timeline.makeLabel = CesiumDateTimeFormatter
  viewer.animation.viewModel.dateFormatter = CesiumDateFormatter as any
  viewer.animation.viewModel.timeFormatter = CesiumTimeFormatter
}

/**
 * 将笛卡尔坐标转换为经纬度坐标
 * @param cartesian3 笛卡尔坐标
 * @returns 经纬度坐标对象，包含longitude和latitude属性
 */
export function cartesianToDegrees(cartesian3: Cesium.Cartesian3): {
  longitude: number
  latitude: number
} {
  const cartographic = Cesium.Cartographic.fromCartesian(cartesian3)
  return {
    longitude: Cesium.Math.toDegrees(cartographic.longitude),
    latitude: Cesium.Math.toDegrees(cartographic.latitude),
  }
}

/**
 * 计算多边形坐标
 * @param longitude 中心点经度
 * @param latitude 中心点纬度
 * @param radius 半径(度)
 * @param isDecimal 是否为小数形式，true为小数形式，false为度分秒形式
 * @returns 多边形坐标数组
 */
export function calculatePolygonCoordinates(
  longitude: number,
  latitude: number,
  radius: number = 10,
  isDecimal: boolean = true
): number[][] {
  const points: number[][] = []
  const numberOfPoints = 36 // 36个点，每10度一个点
  const radiusInRadians = (radius * Math.PI) / 180 // 将半径转换为弧度

  for (let i = 0; i < numberOfPoints; i++) {
    const angle = (i / numberOfPoints) * 2 * Math.PI
    const x = radiusInRadians * Math.cos(angle)
    const y = radiusInRadians * Math.sin(angle)

    // 计算新的经纬度
    const newLatitude = latitude + (y * 180) / Math.PI
    const newLongitude =
      longitude + (x * 180) / (Math.PI * Math.cos((latitude * Math.PI) / 180))

    if (isDecimal) {
      points.push([newLongitude, newLatitude])
    } else {
      // 转换为度分秒形式
      points.push([
        Math.floor(newLongitude) + ((newLongitude % 1) * 60) / 100,
        Math.floor(newLatitude) + ((newLatitude % 1) * 60) / 100,
      ])
    }
  }

  // 闭合多边形
  points.push(points[0])
  return points
}

/**
 * 绘制点
 * @param viewer Cesium视图
 * @param callback 回调函数，传入绘制的实体
 */
export function drawPoint(
  viewer: Cesium.Viewer,
  callback: (entity: Cesium.Entity) => void
): void {
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)

  handler.setInputAction((click: any) => {
    const cartesian = viewer.camera.pickEllipsoid(click.position)
    if (!cartesian) return

    const position = cartesian
    const id = generateEntityId()

    const entity = viewer.entities.add({
      id,
      position,
      billboard: {
        image: pointIcon, // 需要替换为实际的图标路径
        scale: 1.2,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // 确保以底部为锚点
        scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1.5, 1.5e7, 0.5),
        disableDepthTestDistance: Number.POSITIVE_INFINITY, // 禁用深度测试，确保标签始终在前景显示
        heightReference: Cesium.HeightReference.NONE, // 确保标签不被地形影响
      },
      label: {
        text: `点_${id.slice(-6)}`,
        font: '24px Helvetica',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 2,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, 6),
        scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1, 1.5e7, 0.2),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        heightReference: Cesium.HeightReference.NONE,
      },
    })

    entity.name = '点'
    handler.destroy()
    callback(entity)
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)

  // 取消绘制
  handler.setInputAction(() => {
    handler.destroy()
  }, Cesium.ScreenSpaceEventType.RIGHT_CLICK)
}

/**
 * 创建多边形
 * @param viewer Cesium视图
 * @param options 配置选项
 * @param callback 回调函数，传入绘制的实体和面积
 */
export function createPolygon(
  viewer: Cesium.Viewer,
  options: {
    color?: Cesium.Color
    outlineColor?: Cesium.Color
  } = {},
  callback?: (entity: Cesium.Entity, area: string) => void
): void {
  // 添加提示信息
  const tooltip = addTooltip('左键点击绘制多边形，右键结束绘制')

  // 设置颜色
  const color = options.color || Cesium.Color.WHITE
  const outlineColor = options.outlineColor || color.withAlpha(1)

  // 创建事件处理器
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas)
  const activeShapePoints: Cesium.Cartesian3[] = []
  let polygon: Cesium.Entity | undefined
  let floatingPoint: Cesium.Entity | undefined
  const tempPointEntities: Cesium.Entity[] = []

  // 鼠标左击事件
  handler.setInputAction((event: any) => {
    const ray = viewer.camera.getPickRay(event.position)
    if (!ray) return
    const earthPosition = viewer.scene.globe.pick(ray, viewer.scene)
    if (!earthPosition) return

    // 鼠标开始点击多边形的第一个点
    if (activeShapePoints.length === 0) {
      floatingPoint = drawPointByPosition(viewer, earthPosition)
      tempPointEntities.push(floatingPoint)

      // 将第一个左击的点添加到多边形顶点集合中
      activeShapePoints.push(earthPosition)

      // 多边形的坐标采用回调的形式
      // 多边形边界顶点
      const polylinePoints = new Cesium.CallbackProperty(() => {
        const vertexPoints = activeShapePoints.concat([activeShapePoints[0]])
        return vertexPoints
      }, false)

      // 多边形顶点
      const dynamicPositions = new Cesium.CallbackProperty(() => {
        return new Cesium.PolygonHierarchy(activeShapePoints)
      }, false)

      // 添加一个多边形
      polygon = viewer.entities.add({
        name: '多边形',
        id: generateEntityId(),
        polyline: {
          positions: polylinePoints,
          width: 2,
          material: outlineColor,
          clampToGround: true,
        },
        polygon: {
          hierarchy: dynamicPositions,
          material: new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5),
          // heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        },
      })
    }

    // 将鼠标点击的点添加到多边形顶点集合中
    activeShapePoints.push(earthPosition)
    tempPointEntities.push(drawPointByPosition(viewer, earthPosition))
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)

  // 鼠标移动事件
  handler.setInputAction((movement: any) => {
    moveTooltip(tooltip, movement)

    // 获取鼠标所在的位置
    const ray = viewer.camera.getPickRay(movement.endPosition)
    if (!ray) return
    const newPosition = viewer.scene.globe.pick(ray, viewer.scene)
    if (!newPosition) return

    // 已经定义了polygon
    if (Cesium.defined(polygon) && floatingPoint) {
      // 更新浮动点的位置
      // @ts-ignore
      floatingPoint!.position?.setValue(newPosition)
      // 删除多边形顶点中最新的一个点
      activeShapePoints.pop()
      // 将最新获取到的点添加到多边形顶点集合中
      activeShapePoints.push(newPosition)
    }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

  // 鼠标右击事件
  handler.setInputAction(() => {
    if (activeShapePoints.length < 4) {
      return
    }

    // 删除最后一个点（重复添加的点）
    activeShapePoints.pop()

    // 保存绘制点
    // @ts-ignore
    polygon!.pottingPoint = activeShapePoints

    // 销毁右击事件
    endDraw()

    // 回调函数
    if (typeof callback === 'function') {
      // 计算面积
      // @ts-ignore
      const area = calculateArea(polygon.polyline.positions.getValue())
      callback(polygon!, area)
    }
  }, Cesium.ScreenSpaceEventType.RIGHT_DOWN)

  // 结束绘制
  function endDraw() {
    handler.destroy()
    removeTooltip(tooltip)

    // 移除临时点标记
    tempPointEntities.forEach((entity) => {
      viewer.entities.remove(entity)
    })
  }
}

// 添加tooltip
function addTooltip(name: string): HTMLDivElement {
  // 如果存在tooltip 则删除
  if (document.getElementById('def_draw_tooltip')) {
    document.getElementById('def_draw_tooltip')?.remove()
  }
  const tooltip = document.createElement('div')
  tooltip.id = 'def_draw_tooltip'
  tooltip.style.cssText = `
    position: fixed;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 14px;
    pointer-events: none;
    z-index: 9999;
    display: none;
  `
  document.body.appendChild(tooltip)
  tooltip.innerHTML = name || '点击绘制'

  // cursor设置为crosshair
  const target = document.querySelector('.cesium-viewer')
  if (target) {
    // @ts-ignore
    target.style.cursor = 'crosshair'
  }
  return tooltip
}

/**
 * 移动提示框
 * @param tooltip 提示框元素
 * @param movement 鼠标移动事件
 */
function moveTooltip(tooltip: HTMLDivElement, movement: any): void {
  if (!tooltip) return

  tooltip.style.display = 'block'
  tooltip.style.left = movement.endPosition.x + 10 + 'px'
  tooltip.style.top = movement.endPosition.y + 10 + 'px'
}

/**
 * 移除提示框
 * @param tooltip 提示框元素
 */
function removeTooltip(tooltip: HTMLDivElement): void {
  if (tooltip && tooltip.parentNode) {
    tooltip.parentNode.removeChild(tooltip)
  }

  // 恢复鼠标样式
  const target = document.querySelector('.cesium-viewer')
  if (target) {
    // @ts-ignore
    target.style.cursor = 'default'
  }
}

/**
 * 在指定位置绘制点
 * @param viewer Cesium视图
 * @param position 位置
 * @returns 创建的实体
 */
function drawPointByPosition(
  viewer: Cesium.Viewer,
  position: Cesium.Cartesian3
): Cesium.Entity {
  const entity = viewer.entities.add({
    position,
    point: {
      pixelSize: 8,
      color: Cesium.Color.fromCssColorString('#47a1e9'),
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 2,
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
    },
  })
  return entity
}

/**
 * 计算多边形面积
 * @param positions 多边形顶点数组
 * @returns 面积（平方米）
 */
function calculateArea(positions: Cesium.Cartesian3[]): string {
  if (positions.length < 3) return '0'

  const degrees = positions.map((cartesian3) => {
    const { longitude, latitude } = cartesianToDegrees(cartesian3)
    return [longitude, latitude]
  })
  const polygon = turf.polygon([degrees])
  const area = turf.area(polygon)
  const areaAbs = Math.abs(area)
  if (areaAbs > 1000 * 1000) {
    return (areaAbs / 1000000).toFixed(2)
  } else if (areaAbs > 1000) {
    return (areaAbs / 1000000).toFixed(4)
  } else {
    return (areaAbs / 1000000).toFixed(6)
  }
}

/**
 * 绘制矩形
 * @param viewer Cesium视图
 * @param callback 回调函数，传入绘制的实体和面积
 */
export function drawRectangle(
  viewer: Cesium.Viewer,
  callback: (entity: Cesium.Entity, area: string) => void
): void {
  const tooltip = addTooltip('左键点击绘制矩形，右键结束绘制')
  //viewer.scene.globe.depthTestAgainstTerrain = true
  const activeShapePoints: Cesium.Cartesian3[] = []
  let activeShape: Cesium.Entity | undefined
  let floatingPoint: Cesium.Entity | undefined
  const tempPointEntities: Cesium.Entity[] = []
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas)

  //绘制点
  function createPoint(worldPosition: Cesium.Cartesian3): Cesium.Entity {
    return viewer.entities.add({
      position: worldPosition,
      point: {
        color: Cesium.Color.WHITE,
        pixelSize: 5,
        show: false,
      },
    })
  }
  //绘制图形
  function drawShape(positionData: any): Cesium.Entity {
    //当positionData为数组时绘制最终图，如果为function则绘制动态图
    const arr =
      typeof positionData.getValue === 'function'
        ? positionData.getValue(0)
        : positionData
    return viewer.entities.add({
      id: generateEntityId(),
      name: '矩形',
      rectangle: {
        coordinates: new Cesium.CallbackProperty(function () {
          return Cesium.Rectangle.fromCartesianArray(arr)
        }, false),
        material: new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5),
      },
    })
  }
  const we: number[] = []
  const ns: number[] = []
  //鼠标左键
  handler.setInputAction(function (event: any) {
    // 我们在这里使用“viewer.scene.pickPosition”而不是“viewer.camera.pick椭球体”
    // 我们在地形上移动时得到了正确的点。
    const earthPosition = viewer.scene.pickPosition(event.position)
    // `如果我们的鼠标不在地球上，地球位置将是不确定的
    if (Cesium.defined(earthPosition)) {
      if (activeShapePoints.length === 0) {
        floatingPoint = createPoint(earthPosition)
        tempPointEntities.push(floatingPoint)
        activeShapePoints.push(earthPosition)
        const dynamicPositions = new Cesium.CallbackProperty(function () {
          return activeShapePoints
        }, false)
        activeShape = drawShape(dynamicPositions) //绘制动态图
      } else {
        return
      }
      activeShapePoints.push(earthPosition)
      tempPointEntities.push(createPoint(earthPosition))
      //将笛卡尔坐标转换为地理坐标
      const cartographic =
        viewer.scene.globe.ellipsoid.cartesianToCartographic(earthPosition)
      //将弧度转为度的十进制度表示
      const longitudeString = Cesium.Math.toDegrees(cartographic.longitude)
      const latitudeString = Cesium.Math.toDegrees(cartographic.latitude)
      we.push(longitudeString)
      ns.push(latitudeString)
      ns.sort(function (a, b) {
        return a - b
      })
      we.sort(function (a, b) {
        return a - b
      })
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
  //鼠标移动
  handler.setInputAction(function (event: any) {
    moveTooltip(tooltip, event)
    if (Cesium.defined(floatingPoint)) {
      const newPosition = viewer.scene.pickPosition(event.endPosition)
      if (Cesium.defined(newPosition)) {
        // @ts-ignore
        floatingPoint?.position?.setValue(newPosition)
        activeShapePoints.pop()
        activeShapePoints.push(newPosition)
      }
    }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
  // 重新绘制形状，使其不是动态的，然后删除动态形状
  function terminateShape() {
    // activeShapePoints.pop() //去除最后一个动态点
    if (activeShapePoints.length) {
      const rectangle = Cesium.Rectangle.fromCartesianArray(activeShapePoints)
      const positions = rectangleToCartesian3(rectangle)
      const area = calculateArea(positions)
      const result = drawRectangleByPosition2(
        viewer,
        positions,
        generateEntityId()
      ) //绘制最终图
      callback(result, area)
    }
    viewer.entities.remove(floatingPoint!) //去除动态点图形（当前鼠标点）
    viewer.entities.remove(activeShape!) //去除动态图形
    floatingPoint = undefined
    activeShape = undefined
    activeShapePoints.length = 0
  }
  handler.setInputAction(function (event: any) {
    terminateShape()
    removeTooltip(tooltip)
    //viewer.scene.globe.depthTestAgainstTerrain = false
    tempPointEntities.forEach((entity) => {
      viewer.entities.remove(entity)
    })
    handler.destroy()
  }, Cesium.ScreenSpaceEventType.RIGHT_CLICK)
}

// 矩形东西南北转为Cartesian3
export function rectangleToCartesian3(
  rectangle: Cesium.Rectangle
): Cesium.Cartesian3[] {
  const { east, north, south, west } = rectangle // 得到弧度
  const cartesian3Array = Cesium.Cartesian3.fromRadiansArray([
    east,
    north,
    west,
    north,
    west,
    south,
    east,
    south,
    east,
    north,
  ])
  return cartesian3Array
}

export function drawRectangleByPosition2(
  viewer: Cesium.Viewer,
  position: Cesium.Cartesian3[],
  id: string,
  option = {}
): Cesium.Entity {
  return viewer.entities.add({
    name: '矩形',
    id: id || generateEntityId(),
    position: getPositionsCenter(position),
    // @ts-ignore
    label: option?.label
      ? {
          text: '',
          font: '24px Helvetica',
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1, 1.5e7, 0.2),
          disableDepthTestDistance: Number.POSITIVE_INFINITY, // 禁用深度测试，确保标签始终在前景显示
          heightReference: Cesium.HeightReference.NONE, // 确保标签不被地形影响
          // @ts-ignore
          ...option?.label,
        }
      : undefined,
    polyline: {
      positions: position,
      width: 2,
      material: Cesium.Color.fromCssColorString('#47a1e9'),
      clampToGround: true,
    },
    polygon: {
      hierarchy: position.slice(0, -1),
      material: new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5),
    },
  })
}

/**
 * 绘制圆
 * @param viewer Cesium视图
 * @param callback 回调函数，传入绘制的实体和面积
 */
export function drawCircle(
  viewer: Cesium.Viewer,
  callback: (entity: Cesium.Entity, area: string) => void
): void {
  const tooltip = addTooltip('左键开始绘制，再次点击左键结束绘制')
  //viewer.scene.globe.depthTestAgainstTerrain = true
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
  let circle_center_entity: Cesium.Entity | undefined = undefined // 圆心点 entity
  let temporary_circle_entity: Cesium.Entity | undefined = undefined // 临时圆形entity
  let circle_entity: Cesium.Entity | undefined = undefined // 结果圆形entity
  let circle_end_point: any = undefined // 结束点
  let circle_center_point: any = undefined // 圆心点

  // 鼠标点击左键
  handler.setInputAction((event: any) => {
    // 屏幕坐标转为世界坐标
    const cartesian = viewer.scene.globe.pick(
      // @ts-ignore
      viewer.camera.getPickRay(event.position),
      viewer.scene
    )
    if (!cartesian) return
    const ellipsoid = viewer.scene.globe.ellipsoid
    const cartographic = ellipsoid.cartesianToCartographic(cartesian)
    const lon = Cesium.Math.toDegrees(cartographic.longitude) // 经度
    const lat = Cesium.Math.toDegrees(cartographic.latitude) // 纬度

    // 判断圆心是否已经绘制，如果绘制了，再次点击左键的时候，就是绘制最终结果圆形
    if (circle_center_entity) {
      const latitude = circle_center_point.lat
      const longitude = circle_center_point.lon
      const radius = two_points_distance(circle_center_point, circle_end_point)

      // 使用 generateCirclePositions 生成圆形边界点（接受米作为单位，返回 Cartesian3[]）
      const centerPosition = Cesium.Cartesian3.fromDegrees(
        longitude,
        latitude,
        0
      )
      const positions = generateCirclePositions(centerPosition, radius, 64)

      circle_entity = drawPolygonByPosition(
        viewer,
        positions,
        generateEntityId()
      )
      const area = calculateArea(positions)

      callback(circle_entity, area)
      // 清除事件
      handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK)
      handler.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE)
      // 清除 绘制的中心点和临时圆
      viewer.entities.remove(circle_center_entity)
      viewer.entities.remove(temporary_circle_entity!)
      removeTooltip(tooltip)
      //viewer.scene.globe.depthTestAgainstTerrain = false
    } else {
      // 设置中心点坐标和结束点坐标
      circle_end_point = circle_center_point = {
        lon: lon,
        lat: lat,
        height: 0,
      }
      // 绘制圆心点
      create_circle_center_point([lon, lat])
      // 开始绘制动态圆形
      draw_dynamic_circle(circle_center_point)

      // 鼠标移动--实时绘制圆形
      handler.setInputAction((event: any) => {
        moveTooltip(tooltip, event)
        // 屏幕坐标转为世界坐标
        const cartesian: any = viewer.scene.globe.pick(
          // @ts-ignore
          viewer.camera.getPickRay(event.endPosition),
          viewer.scene
        )
        const ellipsoid = viewer.scene.globe.ellipsoid
        const cartographic = ellipsoid.cartesianToCartographic(cartesian)
        const lon = Cesium.Math.toDegrees(cartographic.longitude) // 经度
        const lat = Cesium.Math.toDegrees(cartographic.latitude) // 纬度

        if (temporary_circle_entity) {
          // 修改结束点-用于动态绘制圆形
          circle_end_point = {
            lon: lon,
            lat: lat,
            height: 0,
          }
        }
      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)

  // 鼠标移动--实时绘制圆形
  handler.setInputAction((event: any) => {
    moveTooltip(tooltip, event)
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

  // 创建圆心点
  function create_circle_center_point(point_arr: any) {
    circle_center_entity = viewer.entities.add({
      // fromDegrees（经度，纬度，高度）以度为单位的经度和纬度值返回Cartesian3位置
      position: Cesium.Cartesian3.fromDegrees(point_arr[0], point_arr[1], 100),
      point: {
        // 点的大小（像素）
        pixelSize: 5,
        // 点位颜色，fromCssColorString 可以直接使用CSS颜色
        color: Cesium.Color.fromCssColorString('#00C2C2'),
        // 是否显示
        show: true,
      },
    })
  }

  // 绘制动态圆
  function draw_dynamic_circle(point: any) {
    temporary_circle_entity = viewer.entities.add({
      position: Cesium.Cartesian3.fromDegrees(point.lon, point.lat),
      ellipse: {
        // 半短轴（画圆：半短轴和半长轴一致即可）
        semiMinorAxis: new Cesium.CallbackProperty(() => {
          // PolygonHierarchy 定义多边形及其孔的线性环的层次结构（空间坐标数组）
          return two_points_distance(point, circle_end_point)
        }, false),
        // 半长轴
        semiMajorAxis: new Cesium.CallbackProperty(() => {
          // PolygonHierarchy 定义多边形及其孔的线性环的层次结构（空间坐标数组）
          return two_points_distance(point, circle_end_point)
        }, false),
        // 填充色
        material: new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5),
      },
    })
  }

  // 根据经纬度计算两点之前的直线距离
  function two_points_distance(start_point: any, end_point: any) {
    // 经纬度转换为世界坐标
    const start_position = Cesium.Cartesian3.fromDegrees(
      start_point.lon,
      start_point.lat,
      start_point.height
    )
    const end_position = Cesium.Cartesian3.fromDegrees(
      end_point.lon,
      end_point.lat,
      end_point.height
    )
    // 返回两个坐标的距离（单位：米）
    return Cesium.Cartesian3.distance(start_position, end_position)
  }
}

/**
 * 根据位置和半径生成圆的边界点
 * @param center 圆心位置
 * @param radius 半径（米）
 * @param numberOfPoints 点的数量
 * @returns 圆的边界点数组
 */
function generateCirclePositions(
  center: Cesium.Cartesian3,
  radius: number,
  numberOfPoints: number
): Cesium.Cartesian3[] {
  const positions: Cesium.Cartesian3[] = []
  const cartographicCenter = Cesium.Cartographic.fromCartesian(center)

  for (let i = 0; i < numberOfPoints; i++) {
    const angle = (i / numberOfPoints) * 2 * Math.PI
    const x = radius * Math.cos(angle)
    const y = radius * Math.sin(angle)

    // 将偏移量转换为经纬度偏移
    const deltaLatitude = (y / 6378137) * (180 / Math.PI)
    const deltaLongitude =
      ((x / 6378137) * (180 / Math.PI)) / Math.cos(cartographicCenter.latitude)

    const newPosition = Cesium.Cartesian3.fromRadians(
      cartographicCenter.longitude + (deltaLongitude * Math.PI) / 180,
      cartographicCenter.latitude + (deltaLatitude * Math.PI) / 180,
      0
    )

    positions.push(newPosition)
  }

  // 闭合圆
  positions.push(positions[0])

  return positions
}

/**
 * 计算多边形面积
 * @param positions 多边形顶点数组
 * @returns 面积（平方米）
 */
function calculatePolygonArea(positions: Cesium.Cartesian3[]): number {
  // 简化处理，实际应用中应该使用更精确的计算方法
  let area = 0
  const positionsLength = positions.length

  for (let i = 0; i < positionsLength; i++) {
    const j = (i + 1) % positionsLength
    const cartographic1 = Cesium.Cartographic.fromCartesian(positions[i])
    const cartographic2 = Cesium.Cartographic.fromCartesian(positions[j])

    // 使用梯形公式计算面积
    const x1 = cartographic1.longitude * 6378137
    const y1 = cartographic1.latitude * 6378137
    const x2 = cartographic2.longitude * 6378137
    const y2 = cartographic2.latitude * 6378137

    area += (x1 * y2 - x2 * y1) / 2
  }

  return Math.abs(area)
}

/**
 * 计算矩形面积
 * @param north 北边界纬度（弧度）
 * @param south 南边界纬度（弧度）
 * @param east 东边界经度（弧度）
 * @param west 西边界经度（弧度）
 * @returns 面积（平方米）
 */
function calculateRectangleArea(
  north: number,
  south: number,
  east: number,
  west: number
): number {
  const earthRadius = 6378137 // 地球半径（米）

  // 将经纬度转换为实际距离
  const width = earthRadius * (east - west) * Math.cos((north + south) / 2)
  const height = earthRadius * (north - south)

  return Math.abs(width * height)
}

/**
 * 获取位置数组的中心点
 * @param positions 位置数组
 * @returns 中心点位置
 */
export function getPositionsCenter(
  positions: Cesium.Cartesian3[]
): Cesium.Cartesian3 {
  const positionsLength = positions.length
  let x = 0,
    y = 0,
    z = 0

  for (let i = 0; i < positionsLength; i++) {
    const position = positions[i]
    x += position.x
    y += position.y
    z += position.z
  }

  return new Cesium.Cartesian3(
    x / positionsLength,
    y / positionsLength,
    z / positionsLength
  )
}

/**
 * 绘制指定位置的点
 * @param viewer Cesium视图
 * @param position 位置
 * @param id 实体ID
 * @param options 样式选项
 * @returns 创建的实体
 */
export function drawBillboardByPosition(
  viewer: Cesium.Viewer,
  position: Cesium.Cartesian3,
  id: string,
  options: {
    label?: {
      text?: string
      font?: string
      fillColor?: Cesium.Color
      outlineColor?: Cesium.Color
      outlineWidth?: number
    }
  } = {}
): Cesium.Entity {
  const entityId = id || generateEntityId()
  const center = position

  const entity = viewer.entities.add({
    id: entityId,
    position: center,
    point: {
      pixelSize: 10,
      color: Cesium.Color.fromCssColorString('#47a1e9'),
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 2,
    },
    billboard: {
      image: '../assets/images/point.png', // 需要替换为实际的图标路径
      scale: 1.2,
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
    },
  })

  entity.name = '点'

  // 添加标签
  if (options.label) {
    // @ts-ignore
    entity.label = {
      text: options.label.text || `点_${entityId.slice(-6)}`,
      font: options.label.font || '24px Helvetica',
      fillColor: options.label.fillColor || Cesium.Color.WHITE,
      outlineColor: options.label.outlineColor || Cesium.Color.BLACK,
      outlineWidth: options.label.outlineWidth || 2,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      pixelOffset: new Cesium.Cartesian2(0, 6),
      scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1, 1.5e7, 0.2),
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
      heightReference: Cesium.HeightReference.NONE,
    } as Cesium.LabelGraphics
  }

  return entity
}

/**
 * 绘制指定位置的多边形
 * @param viewer Cesium视图
 * @param positions 位置数组
 * @param id 实体ID
 * @param options 样式选项
 * @returns 创建的实体
 */
export function drawPolygonByPosition(
  viewer: Cesium.Viewer,
  positions: Cesium.Cartesian3[],
  id: string,
  options: {
    label?: {
      text?: string
      font?: string
      fillColor?: Cesium.Color
      outlineColor?: Cesium.Color
      outlineWidth?: number
    }
    polygon?: {
      material?: Cesium.Color
      outline?: boolean
      outlineColor?: Cesium.Color
    }
    polyline?: {
      material?: Cesium.Color
      width?: number
    }
  } = {}
): Cesium.Entity {
  const entityId = id || generateEntityId()
  return viewer.entities.add({
    name: '多边形',
    id: entityId,
    position: getPositionsCenter(positions),
    label: options?.label
      ? {
          text: `polygon_${entityId.slice(-6)}`,
          font: '24px Helvetica',
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1, 1.5e7, 0.2),
          disableDepthTestDistance: Number.POSITIVE_INFINITY, // 禁用深度测试，确保标签始终在前景显示
          heightReference: Cesium.HeightReference.NONE, // 确保标签不被地形影响
          // @ts-ignore
          ...options?.label,
        }
      : undefined,
    polyline: {
      positions: positions,
      width: 2,
      material: Cesium.Color.fromCssColorString('#47a1e9'),
      clampToGround: true,
      ...options?.polyline,
    },
    polygon: {
      hierarchy: positions.slice(0, -1),
      material: new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5),
      fill: true,
      zIndex: 1,
      // @ts-ignore
      ...options?.polygon,
    },
  })
}

/**
 * 重置视图
 * @param viewer Cesium视图
 */
export function resetView(viewer: Cesium.Viewer): void {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(116.4074, 39.9042, 15000000), // 中国中心点
  })
}

/**
 * 加载GeoJson字符串
 * @param viewer Cesium视图
 * @param geoJsonStr GeoJson字符串
 * @param id 实体ID
 * @param options 样式选项
 */
export function loadGeoJsonStr(
  viewer: Cesium.Viewer,
  geoJsonStr: string,
  id: string,
  options: {
    polyline?: {
      material?: Cesium.Color
      width?: number
    }
    polygon?: {
      fill?: boolean
      material?: Cesium.Color
      outline?: boolean
      outlineColor?: Cesium.Color
    }
  } = {}
): void {
  try {
    const geoJson = JSON.parse(geoJsonStr)

    if (geoJson.type === 'FeatureCollection') {
      geoJson.features.forEach((feature: any, index: number) => {
        const featureId = `${id}_${index}`
        loadFeature(viewer, feature, featureId, options)
      })
    } else if (geoJson.type === 'Feature') {
      loadFeature(viewer, geoJson, id, options)
    }
  } catch (error) {
    console.error('解析GeoJson失败:', error)
  }
}

/**
 * 加载单个GeoJson要素
 * @param viewer Cesium视图
 * @param feature GeoJson要素
 * @param id 实体ID
 * @param options 样式选项
 */
function loadFeature(
  viewer: Cesium.Viewer,
  feature: any,
  id: string,
  options: {
    polyline?: {
      material?: Cesium.Color
      width?: number
    }
    polygon?: {
      fill?: boolean
      material?: Cesium.Color
      outline?: boolean
      outlineColor?: Cesium.Color
    }
  } = {}
): void {
  const geometry = feature.geometry

  if (geometry.type === 'Polygon') {
    const coordinates = geometry.coordinates[0]
    const positions = []

    for (let i = 0; i < coordinates.length - 1; i++) {
      positions.push(
        Cesium.Cartesian3.fromDegrees(coordinates[i][0], coordinates[i][1])
      )
    }

    viewer.entities.add({
      id,
      position: getPositionsCenter(positions),
      polygon: {
        hierarchy: new Cesium.PolygonHierarchy(positions),
        material:
          options.polygon?.fill !== false
            ? options.polygon?.material ||
              new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5)
            : Cesium.Color.TRANSPARENT,
        outline: options.polygon?.outline !== false,
        outlineColor:
          options.polygon?.outlineColor ||
          Cesium.Color.fromCssColorString('#47a1e9'),
        height: 0,
        extrudedHeight: 0,
      },
      polyline: {
        positions: [...positions, positions[0]], // 闭合多边形
        width: options.polyline?.width || 2,
        material:
          options.polyline?.material ||
          Cesium.Color.fromCssColorString('#47a1e9'),
        clampToGround: true,
      },
    })
  } else if (geometry.type === 'MultiPolygon') {
    geometry.coordinates.forEach((polygon: any[], index: number) => {
      const polygonCoordinates = polygon[0]
      const positions = []

      for (let i = 0; i < polygonCoordinates.length - 1; i++) {
        positions.push(
          Cesium.Cartesian3.fromDegrees(
            polygonCoordinates[i][0],
            polygonCoordinates[i][1]
          )
        )
      }

      viewer.entities.add({
        id: `${id}_${index}`,
        position: getPositionsCenter(positions),
        polygon: {
          hierarchy: new Cesium.PolygonHierarchy(positions),
          material:
            options.polygon?.fill !== false
              ? options.polygon?.material ||
                new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5)
              : Cesium.Color.TRANSPARENT,
          outline: options.polygon?.outline !== false,
          outlineColor:
            options.polygon?.outlineColor ||
            Cesium.Color.fromCssColorString('#47a1e9'),
          height: 0,
          extrudedHeight: 0,
        },
        polyline: {
          positions: [...positions, positions[0]], // 闭合多边形
          width: options.polyline?.width || 2,
          material:
            options.polyline?.material ||
            Cesium.Color.fromCssColorString('#47a1e9'),
          clampToGround: true,
        },
      })
    })
  }
}

/**
 * 解析KML文件
 * @param kmlStr KML字符串
 * @param callback 回调函数，传入解析后的实体数组
 */
export function parseKml(
  kmlStr: string,
  callback: (entities: any[]) => void
): void {
  try {
    // 这里应该使用专门的KML解析库，这里提供一个简化的实现
    // 在实际应用中，应该使用如turf.js等库进行解析

    // 简单的XML解析
    const parser = new DOMParser()
    const xmlDoc = parser.parseFromString(kmlStr, 'text/xml')
    const placemarks = xmlDoc.getElementsByTagName('Placemark')

    const entities: any[] = []

    for (let i = 0; i < placemarks.length; i++) {
      const placemark = placemarks[i]
      const name = placemark.getElementsByTagName('name')[0]?.textContent || ''

      // 尝试解析点
      const point = placemark.getElementsByTagName('Point')[0]
      if (point) {
        const coordinates =
          point.getElementsByTagName('coordinates')[0]?.textContent || ''
        const [longitude, latitude] = coordinates.split(',').map(Number)

        if (!isNaN(longitude) && !isNaN(latitude)) {
          entities.push({
            name,
            position: Cesium.Cartesian3.fromDegrees(longitude, latitude),
            label: { text: name },
          })
        }
      }

      // 尝试解析多边形
      const polygon = placemark.getElementsByTagName('Polygon')[0]
      if (polygon) {
        const coordinates =
          polygon.getElementsByTagName('coordinates')[0]?.textContent || ''
        const points = coordinates.trim().split(/\s+/)

        const positions = []
        for (let j = 0; j < points.length - 1; j++) {
          // 最后一个点通常是重复的
          const [longitude, latitude] = points[j].split(',').map(Number)

          if (!isNaN(longitude) && !isNaN(latitude)) {
            positions.push(Cesium.Cartesian3.fromDegrees(longitude, latitude))
          }
        }

        if (positions.length >= 3) {
          entities.push({
            name,
            position: positions,
            polygon: {
              hierarchy: new Cesium.PolygonHierarchy(positions),
              material: new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5),
              outline: true,
              outlineColor: Cesium.Color.fromCssColorString('#47a1e9'),
            },
            polyline: {
              positions: [...positions, positions[0]], // 闭合多边形
              width: 2,
              material: Cesium.Color.fromCssColorString('#47a1e9'),
            },
          })
        }
      }
    }

    callback(entities)
  } catch (error) {
    console.error('解析KML失败:', error)
    callback([])
  }
}

/**
 * 生成唯一的实体ID
 * @returns 唯一的实体ID
 */
function generateEntityId(): string {
  return getRandomId()
}

/**
 * 将十进制度数转换为度分秒格式
 * @param decimal 十进制度数
 * @param type 类型，'latitude'或'longitude'
 * @returns 度分秒格式字符串
 */
export function decimalToDMS(
  decimal: number,
  type: 'latitude' | 'longitude'
): string {
  const absolute = Math.abs(decimal)
  const degrees = Math.floor(absolute)
  const minutesNotTruncated = (absolute - degrees) * 60
  const minutes = Math.floor(minutesNotTruncated)
  const seconds = ((minutesNotTruncated - minutes) * 60).toFixed(2)

  let direction = ''
  if (type === 'latitude') {
    direction = decimal >= 0 ? 'N' : 'S'
  } else {
    direction = decimal >= 0 ? 'E' : 'W'
  }

  return `${degrees}°${minutes}'${seconds}"${direction}`
}

/**
 * 格式化日期为默认格式
 * @param date 日期对象
 * @returns 格式化后的日期字符串
 */
export function formatByDefault(date: Date): string {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  const hours = d.getHours().toString().padStart(2, '0')
  const minutes = d.getMinutes().toString().padStart(2, '0')
  const seconds = d.getSeconds().toString().padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

/**
 * 生成雪花ID
 * @returns 雪花ID
 */
export function generateSnowflakeId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

/**
 * 加载geoJson
 */
export function loadGeoJson(viewer: Cesium.Viewer, url: string, options: any) {
  fetch(url) // 注意路径是相对于网站根目录的
    .then((response) => {
      if (!response.ok) {
        throw new Error('Network response was not ok ' + response.statusText)
      }
      return response.json()
    })
    .then((json) => {
      addToViewer(json)
    })
    .catch((error) => {
      console.error(
        'There has been a problem with your fetch operation:',
        error
      )
    })

  function addToViewer(json: any) {
    viewer.dataSources
      .add(Cesium.GeoJsonDataSource.load(json, options))
      .then(function (dataSource) {
        const entities = dataSource.entities.values
        for (let i = 0; i < entities.length; i++) {
          const entity = entities[i]
          // @ts-ignore
          entity.polygon && (entity.polygon.extrudedHeight = 50000.0)
          // 添加一个自定义属性来标识该实体不应被选中
          // entity.isSelectable = false
        }
      })
  }
}

export const dynamicWall = (viewer: Cesium.Viewer, positions: number[][]) => {
  const maximumHeights = Array(positions.length).fill(80000)
  const minimumHeights = Array(positions.length).fill(0)
  const dayMaximumHeights = Array(minimumHeights.length).fill(80000)
  viewer.entities.add({
    id: generateSnowflakeId(),
    name: '动态墙',
    show: true,
    wall: {
      positions: Cesium.Cartesian3.fromDegreesArray(positions.flat()),
      maximumHeights: new Cesium.CallbackProperty(() => {
        for (let i = 0; i < minimumHeights.length; i++) {
          dayMaximumHeights[i] += maximumHeights[i] * 0.01
          if (dayMaximumHeights[i] > maximumHeights[i]) {
            dayMaximumHeights[i] = minimumHeights[i]
          }
        }
        return dayMaximumHeights
      }, false),
      minimumHeights,
      material: new Cesium.ImageMaterialProperty({
        // @ts-ignore
        color: new Cesium.Color.fromCssColorString('#00ffff99'),
        image: backgroundBottom,
      }),
    },
  })
}

/**
 * 添加闪烁点
 * @param viewer Cesium.Viewer 实例
 * @param lng 经度
 * @param lat 纬度
 * @param height 高度
 * @param color 颜色 (支持 hex 或 rgb 字符串，如 '#6dffe9')
 * @param radius 半径（米）
 * @param id 可选的点 ID
 */
export const addBlinkingPoint = (
  viewer: Cesium.Viewer,
  lng: number,
  lat: number,
  height: number,
  color: string,
  radius: number,
  id?: string
) => {
  // 解析颜色
  const cesiumColor = Cesium.Color.fromCssColorString(color)

  // 创建闪烁效果的回调属性
  let alpha = 1
  let direction = -1
  const blinkSpeed = 0.02

  viewer.entities.add({
    id: id || `blinking-point-${generateSnowflakeId()}`,
    name: '闪烁点',
    position: Cesium.Cartesian3.fromDegrees(lng, lat, height),
    point: {
      pixelSize: new Cesium.CallbackProperty(() => {
        // 通过改变大小和透明度实现闪烁效果
        alpha += direction * blinkSpeed
        if (alpha <= 0.3) {
          alpha = 0.3
          direction = 1
        } else if (alpha >= 1) {
          alpha = 1
          direction = -1
        }
        return radius
      }, false),
      color: new Cesium.CallbackProperty(() => {
        return cesiumColor.withAlpha(alpha)
      }, false),
      outlineColor: cesiumColor,
      outlineWidth: 2,
    },
  })
}
