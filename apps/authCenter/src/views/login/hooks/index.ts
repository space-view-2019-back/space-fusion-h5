// @ts-ignore
import * as THREE from 'three'
// @ts-ignore - 忽略gsap模块类型错误
import { Power1, TweenMax } from 'gsap/all'

// 定义接口和类型
interface CustomMesh extends THREE.Mesh {
  rotationValue?: number
  setScale?: number
  positionX?: number
  positionY?: number
  positionZ?: number
}

// 定义主题类型
export type ThemeType = 'dark' | 'light'

// 定义性能模式
export type PerformanceMode = 'high' | 'medium' | 'low'

// 主题配置
export const themeConfig = {
  dark: {
    backgroundColor: 0x136fd5, // 深蓝色背景
    buildingColor: 0x000000, // 黑色建筑
    gridColor: 0x000000, // 黑色网格
    carColor: 0xffff00, // 黄色车辆
    ambientLightIntensity: 4, // 环境光强度
    spotLightIntensity: 20, // 聚光灯强度
    pointLightIntensity: 0.5, // 点光源强度
  },
  light: {
    backgroundColor: 0x136fd5, // 深蓝色背景
    buildingColor: 0x4682b4, // 钢蓝色建筑
    gridColor: 0xd3d3d3, // 淡灰色网格
    carColor: 0x1e90ff, // 道奇蓝色车辆
    ambientLightIntensity: 2, // 更弱的环境光
    spotLightIntensity: 10, // 较弱的聚光灯
    pointLightIntensity: 0.3, // 更弱的点光源
  },
}

// 性能配置
const performanceConfig = {
  high: {
    particleCount: 300,
    carCount: 60,
    buildingCount: 100,
    shadowsEnabled: true,
    antialiasEnabled: true,
    animationSpeed: 0.01,
  },
  medium: {
    particleCount: 150,
    carCount: 30,
    buildingCount: 70,
    shadowsEnabled: true,
    antialiasEnabled: true,
    animationSpeed: 0.008,
  },
  low: {
    particleCount: 80,
    carCount: 15,
    buildingCount: 50,
    shadowsEnabled: false,
    antialiasEnabled: false,
    animationSpeed: 0.005,
  },
}

// Three JS Template
//----------------------------------------------------------------- BASIC parameters
export function initThreeScene(
  domId: string,
  initialTheme: ThemeType = 'dark'
) {
  // 自动检测性能模式
  let performanceMode: PerformanceMode = 'medium'

  // 检测是否为Chrome浏览器
  const isChrome =
    navigator.userAgent.indexOf('Chrome') > -1 &&
    navigator.userAgent.indexOf('Edge') === -1 &&
    navigator.userAgent.indexOf('Edg') === -1

  // Chrome浏览器默认使用低性能模式
  if (isChrome) {
    performanceMode = 'low'

    // 检查是否支持获取GPU信息
    try {
      // @ts-ignore - 访问Chrome特有的API
      if (navigator.gpu || window.chrome?.gpuInfo) {
        // 可能使用了强力GPU，测试WebGL性能
        const canvas = document.createElement('canvas')
        const gl =
          (canvas.getContext('webgl') as WebGLRenderingContext) ||
          (canvas.getContext('experimental-webgl') as WebGLRenderingContext)
        if (gl) {
          // 测试WebGL性能 - 创建大量纹理测试
          const testStart = performance.now()
          let textureCount = 0
          try {
            for (let i = 0; i < 20; i++) {
              const texture = gl.createTexture()
              gl.bindTexture(gl.TEXTURE_2D, texture)
              const pixels = new Uint8Array(1024 * 1024 * 4) // 1MB的纹理数据
              gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA,
                512,
                512,
                0,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                pixels
              )
              textureCount++
            }
          } catch (e) {
            console.log('WebGL性能测试中断:', e)
          }
          const testEnd = performance.now()
          const testTime = testEnd - testStart

          console.log(
            `WebGL性能测试: 创建了${textureCount}个纹理，耗时${testTime.toFixed(2)}ms`
          )

          // 如果性能足够好，可以使用中等质量
          if (testTime < 100) {
            performanceMode = 'medium'
            console.log('Chrome检测到较好的GPU性能，使用中等质量')
          }
        }
      }
    } catch (e) {
      console.error('GPU检测失败:', e)
    }
  } else {
    // 尝试通过WebGL信息判断GPU性能
    try {
      const canvas = document.createElement('canvas')
      const gl =
        (canvas.getContext('webgl') as WebGLRenderingContext) ||
        (canvas.getContext('experimental-webgl') as WebGLRenderingContext)
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
        if (debugInfo) {
          const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
          // 如果是集成显卡，使用低性能模式
          if (renderer.indexOf('Intel') >= 0) {
            performanceMode = 'low'
          } else {
            performanceMode = 'medium'
          }
        }
      }
    } catch (e) {
      console.error('无法检测GPU类型:', e)
    }
  }

  console.log('当前性能模式:', performanceMode)

  // 获取当前性能配置
  const config = performanceConfig[performanceMode]

  const renderer = new THREE.WebGLRenderer({
    antialias: config.antialiasEnabled,
    powerPreference: 'default', // 使用默认性能配置，避免强制使用高性能GPU
  })

  // 限制渲染分辨率，根据屏幕DPR自动调整，但不超过1.5
  const pixelRatio = Math.min(window.devicePixelRatio, 1.5)
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(window.innerWidth, window.innerHeight)

  if (window.innerWidth > 800 && config.shadowsEnabled) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.shadowMap.needsUpdate = true
  } else {
    renderer.shadowMap.enabled = false
  }

  const container = document.getElementById(domId)
  container?.appendChild(renderer.domElement)

  // 添加性能监视器（仅在开发模式使用）
  // let stats;
  // if (process.env.NODE_ENV === 'development') {
  //   stats = new Stats();
  //   container?.appendChild(stats.dom);
  // }

  window.addEventListener('resize', onWindowResize, false)
  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  }

  const camera = new THREE.PerspectiveCamera(
    30,
    window.innerWidth / window.innerHeight,
    1,
    500
  )

  camera.position.set(0, 2, 14)

  const scene = new THREE.Scene()
  const city = new THREE.Object3D()
  const smoke = new THREE.Object3D()
  const town = new THREE.Object3D()

  let createCarPos = true
  const uSpeed = 0.0003

  //----------------------------------------------------------------- FOG background

  // 当前主题
  let currentTheme = initialTheme

  // 使用主题配置的颜色
  let setcolor = themeConfig[currentTheme].backgroundColor

  // 更新背景色的函数
  function updateBackgroundColor(newColor: number) {
    setcolor = newColor
    scene.background = new THREE.Color(setcolor)
    scene.fog = new THREE.Fog(setcolor, 10, 16)
  }

  // 初始化背景色
  scene.background = new THREE.Color(setcolor)
  scene.fog = new THREE.Fog(setcolor, 10, 16)

  //----------------------------------------------------------------- RANDOM Function
  function mathRandom(num = 8): number {
    const numValue = -Math.random() * num + Math.random() * num
    return numValue
  }
  //----------------------------------------------------------------- CHANGE bluilding colors
  let setTintNum = true
  function setTintColor(): number {
    const setColor = themeConfig[currentTheme].buildingColor
    if (setTintNum) {
      setTintNum = false
    } else {
      setTintNum = true
    }
    return setColor
  }

  //----------------------------------------------------------------- CREATE City

  function init() {
    const segments = performanceMode === 'low' ? 1 : 2
    for (let i = 1; i < config.buildingCount; i++) {
      // @ts-ignore
      const geometry = new THREE.CubeGeometry(
        1,
        0,
        0,
        segments,
        segments,
        segments
      )
      const material = new THREE.MeshStandardMaterial({
        color: setTintColor(),
        wireframe: false,
        flatShading: true,
        side: THREE.DoubleSide,
      })
      const wmaterial = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.03,
        side: THREE.DoubleSide,
      })

      const cube = new THREE.Mesh(geometry, material) as CustomMesh
      const floor = new THREE.Mesh(geometry, material)
      const wfloor = new THREE.Mesh(geometry, wmaterial)

      // 低性能模式跳过一些效果
      if (performanceMode !== 'low') {
        cube.add(wfloor)
      }

      // 只在中高性能模式开启阴影
      if (performanceMode !== 'low' && config.shadowsEnabled) {
        cube.castShadow = true
        cube.receiveShadow = true
      }

      cube.rotationValue = 0.1 + Math.abs(mathRandom(8))

      floor.scale.y = 0.05
      cube.scale.y = 0.1 + Math.abs(mathRandom(8))

      const cubeWidth = 0.9
      cube.scale.x = cube.scale.z = cubeWidth + mathRandom(1 - cubeWidth)
      cube.position.x = Math.round(mathRandom())
      cube.position.z = Math.round(mathRandom())

      floor.position.set(cube.position.x, 0, cube.position.z)

      town.add(floor)
      town.add(cube)
    }
    //----------------------------------------------------------------- Particular

    const gmaterial = new THREE.MeshToonMaterial({
      color: themeConfig[currentTheme].carColor,
      side: THREE.DoubleSide,
    })
    const gparticular = new THREE.CircleGeometry(0.01, 3)
    const aparticular = 5

    // 减少粒子数量
    for (let h = 10; h < config.particleCount; h++) {
      const particular = new THREE.Mesh(gparticular, gmaterial)
      particular.position.set(
        mathRandom(aparticular),
        mathRandom(aparticular),
        mathRandom(aparticular)
      )
      particular.rotation.set(mathRandom(), mathRandom(), mathRandom())
      smoke.add(particular)
    }

    const pmaterial = new THREE.MeshPhongMaterial({
      color: themeConfig[currentTheme].buildingColor,
      side: THREE.DoubleSide,
      opacity: 0.9,
      transparent: true,
    })
    const pgeometry = new THREE.PlaneGeometry(60, 60)
    const pelement = new THREE.Mesh(pgeometry, pmaterial)
    pelement.rotation.x = (-90 * Math.PI) / 180
    pelement.position.y = -0.001

    if (config.shadowsEnabled) {
      pelement.receiveShadow = true
    }

    city.add(pelement)
  }

  //----------------------------------------------------------------- MOUSE function
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()
  const INTERSECTED: THREE.Mesh | null = null
  let intersected: THREE.Intersection[] | undefined

  // 防抖实现，限制鼠标事件触发频率
  let mouseMoveTimeout: number | null = null

  function onMouseMove(event: MouseEvent) {
    event.preventDefault()

    // 低性能模式使用防抖处理
    if (performanceMode === 'low') {
      if (mouseMoveTimeout) {
        clearTimeout(mouseMoveTimeout)
      }

      mouseMoveTimeout = window.setTimeout(() => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
      }, 50) as unknown as number
    } else {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
    }
  }

  function onDocumentTouchStart(event: TouchEvent) {
    if (event.touches.length == 1) {
      event.preventDefault()
      mouse.x = event.touches[0].pageX - window.innerWidth / 2
      mouse.y = event.touches[0].pageY - window.innerHeight / 2
    }
  }

  function onDocumentTouchMove(event: TouchEvent) {
    if (event.touches.length == 1) {
      event.preventDefault()
      mouse.x = event.touches[0].pageX - window.innerWidth / 2
      mouse.y = event.touches[0].pageY - window.innerHeight / 2
    }
  }

  window.addEventListener('mousemove', onMouseMove, { passive: false })
  window.addEventListener('touchstart', onDocumentTouchStart, {
    passive: false,
  })
  window.addEventListener('touchmove', onDocumentTouchMove, { passive: false })

  //----------------------------------------------------------------- Lights
  const ambientLight = new THREE.AmbientLight(
    0xffffff,
    themeConfig[currentTheme].ambientLightIntensity
  )
  const lightFront = new THREE.SpotLight(
    0xffffff,
    themeConfig[currentTheme].spotLightIntensity,
    10
  )
  const lightBack = new THREE.PointLight(
    0xffffff,
    themeConfig[currentTheme].pointLightIntensity
  )

  lightFront.rotation.x = (45 * Math.PI) / 180
  lightFront.rotation.z = (-45 * Math.PI) / 180
  lightFront.position.set(5, 5, 5)

  if (config.shadowsEnabled) {
    lightFront.castShadow = true
    lightFront.shadow.mapSize.width = performanceMode === 'high' ? 6000 : 1024
    lightFront.shadow.mapSize.height = lightFront.shadow.mapSize.width
  } else {
    lightFront.castShadow = false
  }

  lightFront.penumbra = 0.1
  lightBack.position.set(0, 6, 0)

  smoke.position.y = 2

  scene.add(ambientLight)
  city.add(lightFront)
  scene.add(lightBack)
  scene.add(city)
  city.add(smoke)
  city.add(town)

  //----------------------------------------------------------------- GRID Helper
  const gridHelper = new THREE.GridHelper(
    60,
    performanceMode === 'low' ? 60 : 120,
    themeConfig[currentTheme].gridColor,
    themeConfig[currentTheme].gridColor
  )
  city.add(gridHelper)

  //----------------------------------------------------------------- CAR world
  const generateCar = function () {}
  //----------------------------------------------------------------- LINES world

  const createCars = function (
    cScale = 2,
    cPos = 20,
    cColor = themeConfig[currentTheme].carColor
  ) {
    const cMat = new THREE.MeshToonMaterial({
      color: cColor,
      side: THREE.DoubleSide,
    })
    // @ts-ignore
    const cGeo = new THREE.CubeGeometry(1, cScale / 40, cScale / 40)
    const cElem = new THREE.Mesh(cGeo, cMat)
    const cAmp = 3

    if (createCarPos) {
      createCarPos = false
      cElem.position.x = -cPos
      cElem.position.z = mathRandom(cAmp)

      TweenMax.to(cElem.position, 3, {
        x: cPos,
        repeat: -1,
        yoyo: true,
        delay: mathRandom(3),
      })
    } else {
      createCarPos = true
      cElem.position.x = mathRandom(cAmp)
      cElem.position.z = -cPos
      cElem.rotation.y = (90 * Math.PI) / 180

      TweenMax.to(cElem.position, 5, {
        z: cPos,
        repeat: -1,
        yoyo: true,
        delay: mathRandom(3),
        ease: Power1.easeInOut,
      })
    }

    if (config.shadowsEnabled) {
      cElem.receiveShadow = true
      cElem.castShadow = true
    }

    cElem.position.y = Math.abs(mathRandom(5))
    city.add(cElem)
  }

  const generateLines = function () {
    for (let i = 0; i < config.carCount; i++) {
      createCars(0.1, 20)
    }
  }

  //----------------------------------------------------------------- CAMERA position

  const cameraSet = function () {
    createCars(0.1, 20, themeConfig[currentTheme].carColor)
  }

  cameraSet()

  //----------------------------------------------------------------- ANIMATE

  // 添加一个标志来控制动画循环
  let isAnimating = true

  // 添加帧控制
  let lastFrameTime = 0
  const targetFrameRate = performanceMode === 'low' ? 30 : 60
  const frameInterval = 1000 / targetFrameRate

  const animate = function (currentTime = 0) {
    // 如果不再动画，则退出循环
    if (!isAnimating) return

    // 帧率控制
    const deltaTime = currentTime - lastFrameTime
    if (deltaTime < frameInterval && performanceMode === 'low') {
      requestAnimationFrame(animate)
      return
    }

    lastFrameTime = currentTime - (deltaTime % frameInterval)

    requestAnimationFrame(animate)

    // 更新性能监视器
    // if (process.env.NODE_ENV === 'development' && stats) {
    //   stats.update()
    // }

    // 减慢动画速度以降低GPU占用
    city.rotation.y -= (mouse.x * 8 - camera.rotation.y) * uSpeed
    city.rotation.x -= (-(mouse.y * 2) - camera.rotation.x) * uSpeed
    if (city.rotation.x < -0.05) city.rotation.x = -0.05
    else if (city.rotation.x > 1) city.rotation.x = 1

    // 使用更慢的动画速度
    smoke.rotation.y += config.animationSpeed
    smoke.rotation.x += config.animationSpeed

    camera.lookAt(city.position)
    renderer.render(scene, camera)
  }

  //----------------------------------------------------------------- START functions

  setTimeout(() => {
    generateLines()
    init()
    animate()
  }, 100)

  // 主题切换函数
  function changeTheme(theme: ThemeType) {
    if (theme === currentTheme) return

    currentTheme = theme

    // 更新背景色
    updateBackgroundColor(themeConfig[theme].backgroundColor)

    // 更新灯光强度
    ambientLight.intensity = themeConfig[theme].ambientLightIntensity
    lightFront.intensity = themeConfig[theme].spotLightIntensity
    lightBack.intensity = themeConfig[theme].pointLightIntensity

    // 更新网格颜色
    if (gridHelper) {
      city.remove(gridHelper)
      const newGridHelper = new THREE.GridHelper(
        60,
        performanceMode === 'low' ? 60 : 120,
        themeConfig[theme].gridColor,
        themeConfig[theme].gridColor
      )
      city.add(newGridHelper)
    }

    // 重新初始化场景以更新建筑和车辆颜色
    // 清除旧的城市元素
    while (town.children.length > 0) {
      town.remove(town.children[0])
    }

    // 清除旧的烟雾粒子
    while (smoke.children.length > 0) {
      smoke.remove(smoke.children[0])
    }

    // 重新初始化
    init()
    generateLines()
  }

  // 切换性能模式
  function changePerformanceMode(mode: PerformanceMode) {
    if (mode === performanceMode) return

    // 更新当前性能模式
    performanceMode = mode

    // 获取新的配置
    const newConfig = performanceConfig[mode]

    console.log('切换到性能模式:', performanceMode)

    // 重新初始化场景
    while (town.children.length > 0) {
      town.remove(town.children[0])
    }

    while (smoke.children.length > 0) {
      smoke.remove(smoke.children[0])
    }

    // 更新阴影设置
    if (newConfig.shadowsEnabled) {
      renderer.shadowMap.enabled = true
      // 高性能模式使用更高质量的阴影贴图
      if (mode === 'high') {
        lightFront.shadow.mapSize.width = 6000
      } else {
        lightFront.shadow.mapSize.width = 1024
      }
      lightFront.shadow.mapSize.height = lightFront.shadow.mapSize.width
      lightFront.castShadow = true
    } else {
      renderer.shadowMap.enabled = false
      lightFront.castShadow = false
    }

    // 刷新网格
    city.remove(gridHelper)
    const newGridHelper = new THREE.GridHelper(
      60,
      performanceMode === 'low' ? 60 : 120,
      themeConfig[currentTheme].gridColor,
      themeConfig[currentTheme].gridColor
    )
    city.add(newGridHelper)

    // 重新初始化
    init()
    generateLines()
  }

  // 返回清理函数和更新背景色的函数
  return {
    cleanup: () => {
      // 停止动画循环
      isAnimating = false

      // 清理事件监听
      window.removeEventListener('resize', onWindowResize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchstart', onDocumentTouchStart)
      window.removeEventListener('touchmove', onDocumentTouchMove)

      // 清理渲染器
      renderer.dispose()

      // 移除 canvas
      container?.removeChild(renderer.domElement)
    },
    updateBackgroundColor, // 暴露更新背景色的函数
    changeTheme, // 暴露主题切换函数
    getCurrentTheme: () => currentTheme, // 获取当前主题
    changePerformanceMode, // 暴露切换性能模式的函数
    getCurrentPerformanceMode: () => performanceMode, // 获取当前性能模式
  }
}
