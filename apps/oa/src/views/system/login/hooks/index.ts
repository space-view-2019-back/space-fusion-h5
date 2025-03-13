// @ts-ignore
import * as THREE from 'three'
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

// Three JS Template
//----------------------------------------------------------------- BASIC parameters
export function initThreeScene(
  domId: string,
  initialTheme: ThemeType = 'dark'
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)

  if (window.innerWidth > 800) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.shadowMap.needsUpdate = true
    //renderer.toneMapping = THREE.ReinhardToneMapping;
    //console.log(window.innerWidth);
  }
  //---
  const container = document.getElementById(domId)
  container?.appendChild(renderer.domElement)
  // document.body.appendChild(renderer.domElement)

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
  //scene.fog = new THREE.FogExp2(setcolor, 0.05);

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
    const segments = 2
    for (let i = 1; i < 100; i++) {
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
        //opacity:0.9,
        //transparent:true,
        //roughness: 0.3,
        //metalness: 1,
        // @ts-ignore
        shading: THREE.SmoothShading,
        //shading:THREE.FlatShading,
        side: THREE.DoubleSide,
      })
      const wmaterial = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.03,
        side: THREE.DoubleSide /*,
        shading:THREE.FlatShading*/,
      })

      const cube = new THREE.Mesh(geometry, material) as CustomMesh
      const wire = new THREE.Mesh(geometry, wmaterial)
      const floor = new THREE.Mesh(geometry, material)
      const wfloor = new THREE.Mesh(geometry, wmaterial)

      cube.add(wfloor)
      cube.castShadow = true
      cube.receiveShadow = true
      cube.rotationValue = 0.1 + Math.abs(mathRandom(8))

      //floor.scale.x = floor.scale.z = 1+mathRandom(0.33);
      floor.scale.y = 0.05 //+mathRandom(0.5);
      cube.scale.y = 0.1 + Math.abs(mathRandom(8))
      //TweenMax.to(cube.scale, 1, {y:cube.rotationValue, repeat:-1, yoyo:true, delay:i*0.005, ease:Power1.easeInOut});
      /*cube.setScale = 0.1+Math.abs(mathRandom());

      TweenMax.to(cube.scale, 4, {y:cube.setScale, ease:Elastic.easeInOut, delay:0.2*i, yoyo:true, repeat:-1});
      TweenMax.to(cube.position, 4, {y:cube.setScale / 2, ease:Elastic.easeInOut, delay:0.2*i, yoyo:true, repeat:-1});*/

      const cubeWidth = 0.9
      cube.scale.x = cube.scale.z = cubeWidth + mathRandom(1 - cubeWidth)
      //cube.position.y = cube.scale.y / 2;
      cube.position.x = Math.round(mathRandom())
      cube.position.z = Math.round(mathRandom())

      floor.position.set(
        cube.position.x,
        0 /*floor.scale.y / 2*/,
        cube.position.z
      )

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

    for (let h = 10; h < 300; h++) {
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
      // @ts-ignore
      roughness: 10,
      metalness: 0.6,
      opacity: 0.9,
      transparent: true,
    })
    const pgeometry = new THREE.PlaneGeometry(60, 60)
    const pelement = new THREE.Mesh(pgeometry, pmaterial)
    pelement.rotation.x = (-90 * Math.PI) / 180
    pelement.position.y = -0.001
    pelement.receiveShadow = true
    //pelement.material.emissive.setHex(0xFFFFFF + Math.random() * 100000);

    city.add(pelement)
  }

  //----------------------------------------------------------------- MOUSE function
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()
  const INTERSECTED: THREE.Mesh | null = null
  let intersected: THREE.Intersection[] | undefined

  function onMouseMove(event: MouseEvent) {
    event.preventDefault()
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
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
  window.addEventListener('mousemove', onMouseMove, false)
  window.addEventListener('touchstart', onDocumentTouchStart, false)
  window.addEventListener('touchmove', onDocumentTouchMove, false)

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

  // const spotLightHelper = new THREE.SpotLightHelper(lightFront)
  // scene.add(spotLightHelper)

  lightFront.rotation.x = (45 * Math.PI) / 180
  lightFront.rotation.z = (-45 * Math.PI) / 180
  lightFront.position.set(5, 5, 5)
  lightFront.castShadow = true
  lightFront.shadow.mapSize.width = 6000
  lightFront.shadow.mapSize.height = lightFront.shadow.mapSize.width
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
    120,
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
    cElem.receiveShadow = true
    cElem.castShadow = true
    cElem.position.y = Math.abs(mathRandom(5))
    city.add(cElem)
  }

  const generateLines = function () {
    for (let i = 0; i < 60; i++) {
      createCars(0.1, 20)
    }
  }

  //----------------------------------------------------------------- CAMERA position

  const cameraSet = function () {
    createCars(0.1, 20, themeConfig[currentTheme].carColor)
    //TweenMax.to(camera.position, 1, {y:1+Math.random()*4, ease:Expo.easeInOut})
  }

  cameraSet()

  //----------------------------------------------------------------- ANIMATE

  // 添加一个标志来控制动画循环
  let isAnimating = true

  const animate = function () {
    // 如果不再动画，则退出循环
    if (!isAnimating) return

    const time = Date.now() * 0.00005
    requestAnimationFrame(animate)

    city.rotation.y -= (mouse.x * 8 - camera.rotation.y) * uSpeed
    city.rotation.x -= (-(mouse.y * 2) - camera.rotation.x) * uSpeed
    if (city.rotation.x < -0.05) city.rotation.x = -0.05
    else if (city.rotation.x > 1) city.rotation.x = 1
    const cityRotation = Math.sin(Date.now() / 5000) * 13
    //city.rotation.x = cityRotation * Math.PI / 180;

    //console.log(city.rotation.x);
    //camera.position.y -= (-(mouse.y * 20) - camera.rotation.y) * uSpeed;;

    for (let i = 0, l = town.children.length; i < l; i++) {
      const object = town.children[i]
      //object.scale.y = Math.sin(time*50) * object.rotationValue;
      //object.rotation.y = (Math.sin((time/object.rotationValue) * Math.PI / 180) * 180);
      //object.rotation.z = (Math.cos((time/object.rotationValue) * Math.PI / 180) * 180);
    }

    smoke.rotation.y += 0.01
    smoke.rotation.x += 0.01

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
        120,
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
  }
}
