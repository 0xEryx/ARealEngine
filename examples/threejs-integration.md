# Three.js 集成示例

本文档展示如何在项目中集成更多Three.js功能。

## 基础Three.js查看器

虽然项目默认使用model-viewer，但你也可以创建自定义的Three.js查看器。

### 创建自定义Three.js组件

```typescript
// components/ThreeViewer.tsx
'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'

interface ThreeViewerProps {
  modelUrl: string
  width?: string
  height?: string
}

export default function ThreeViewer({ 
  modelUrl, 
  width = '100%', 
  height = '600px' 
}: ThreeViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // 创建场景
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf5f5f5)
    sceneRef.current = scene

    // 创建相机
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    )
    camera.position.z = 5
    cameraRef.current = camera

    // 创建渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(
      containerRef.current.clientWidth,
      containerRef.current.clientHeight
    )
    renderer.setPixelRatio(window.devicePixelRatio)
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // 添加光源
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(1, 1, 1)
    scene.add(directionalLight)

    // 添加轨道控制器
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05

    // 加载模型
    const loader = new GLTFLoader()
    loader.load(
      modelUrl,
      (gltf) => {
        scene.add(gltf.scene)
        
        // 自动调整模型大小和位置
        const box = new THREE.Box3().setFromObject(gltf.scene)
        const center = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())
        
        const maxDim = Math.max(size.x, size.y, size.z)
        const scale = 2 / maxDim
        gltf.scene.scale.multiplyScalar(scale)
        
        gltf.scene.position.sub(center.multiplyScalar(scale))
      },
      undefined,
      (error) => {
        console.error('Error loading model:', error)
      }
    )

    // 动画循环
    const animate = () => {
      requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    // 处理窗口大小变化
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return
      
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(
        containerRef.current.clientWidth,
        containerRef.current.clientHeight
      )
    }
    window.addEventListener('resize', handleResize)

    // 清理
    return () => {
      window.removeEventListener('resize', handleResize)
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [modelUrl])

  return <div ref={containerRef} style={{ width, height }} />
}
```

### 使用Three.js查看器

```typescript
// app/advanced/page.tsx
import ThreeViewer from '@/components/ThreeViewer'

export default function AdvancedPage() {
  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Three.js 高级查看器</h1>
      <ThreeViewer 
        modelUrl="/uploads/your-model.glb"
        width="100%"
        height="600px"
      />
    </div>
  )
}
```

## 高级功能

### 1. 添加后期处理效果

```typescript
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass'

// 在Three.js查看器中添加
const composer = new EffectComposer(renderer)
const renderPass = new RenderPass(scene, camera)
composer.addPass(renderPass)

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.5,  // strength
  0.4,  // radius
  0.85  // threshold
)
composer.addPass(bloomPass)

// 在动画循环中使用composer而不是renderer
composer.render()
```

### 2. 添加环境贴图

```typescript
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader'

const rgbeLoader = new RGBELoader()
rgbeLoader.load('/path/to/environment.hdr', (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping
  scene.environment = texture
  scene.background = texture
})
```

### 3. 添加模型动画

```typescript
let mixer: THREE.AnimationMixer | null = null

loader.load(modelUrl, (gltf) => {
  scene.add(gltf.scene)
  
  // 如果模型包含动画
  if (gltf.animations.length > 0) {
    mixer = new THREE.AnimationMixer(gltf.scene)
    gltf.animations.forEach((clip) => {
      mixer?.clipAction(clip).play()
    })
  }
})

// 在动画循环中更新
const clock = new THREE.Clock()
const animate = () => {
  requestAnimationFrame(animate)
  const delta = clock.getDelta()
  if (mixer) mixer.update(delta)
  renderer.render(scene, camera)
}
```

### 4. 添加交互功能

```typescript
import { Raycaster, Vector2 } from 'three'

const raycaster = new Raycaster()
const mouse = new Vector2()

const onMouseClick = (event: MouseEvent) => {
  if (!containerRef.current || !camera || !scene) return
  
  const rect = containerRef.current.getBoundingClientRect()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  
  raycaster.setFromCamera(mouse, camera)
  const intersects = raycaster.intersectObjects(scene.children, true)
  
  if (intersects.length > 0) {
    console.log('Clicked object:', intersects[0].object)
    // 执行点击操作
  }
}

containerRef.current?.addEventListener('click', onMouseClick)
```

### 5. 添加截图功能

```typescript
const takeScreenshot = () => {
  if (!renderer) return
  
  renderer.render(scene, camera)
  const screenshot = renderer.domElement.toDataURL('image/png')
  
  // 下载图片
  const link = document.createElement('a')
  link.download = 'screenshot.png'
  link.href = screenshot
  link.click()
}
```

## 性能优化

### 1. LOD（细节层次）

```typescript
import { LOD } from 'three'

const lod = new LOD()

// 添加不同细节层次的模型
lod.addLevel(highDetailMesh, 0)
lod.addLevel(mediumDetailMesh, 50)
lod.addLevel(lowDetailMesh, 100)

scene.add(lod)
```

### 2. 实例化渲染

```typescript
import { InstancedMesh } from 'three'

const geometry = new THREE.BoxGeometry()
const material = new THREE.MeshStandardMaterial()
const count = 1000

const instancedMesh = new InstancedMesh(geometry, material, count)

// 设置每个实例的位置
const matrix = new THREE.Matrix4()
for (let i = 0; i < count; i++) {
  matrix.setPosition(
    Math.random() * 10 - 5,
    Math.random() * 10 - 5,
    Math.random() * 10 - 5
  )
  instancedMesh.setMatrixAt(i, matrix)
}

scene.add(instancedMesh)
```

### 3. 纹理压缩

```typescript
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader'

const ktx2Loader = new KTX2Loader()
ktx2Loader.setTranscoderPath('/basis/')
ktx2Loader.detectSupport(renderer)

ktx2Loader.load('/path/to/texture.ktx2', (texture) => {
  material.map = texture
  material.needsUpdate = true
})
```

## 需要的额外依赖

如果要使用这些高级功能，确保安装Three.js的examples：

```bash
yarn add three
yarn add -D @types/three
```

## 参考资源

- [Three.js官方文档](https://threejs.org/docs/)
- [Three.js示例](https://threejs.org/examples/)
- [Three.js基础教程](https://threejs.org/manual/)
- [GLB格式规范](https://github.com/KhronosGroup/glTF)

## 注意事项

1. **性能考虑**: 复杂的3D场景可能影响性能，特别是在移动设备上
2. **文件大小**: 压缩和优化模型文件以减少加载时间
3. **浏览器兼容性**: 确保目标浏览器支持WebGL 2.0
4. **内存管理**: 及时清理不再使用的资源，避免内存泄漏

## 示例项目结构

```
app/
├── advanced/
│   └── page.tsx          # 使用Three.js高级功能的页面
components/
├── ThreeViewer.tsx       # 自定义Three.js查看器
├── ModelViewer.tsx       # model-viewer组件（当前）
└── effects/
    ├── Bloom.tsx         # 辉光效果
    ├── Outline.tsx       # 轮廓效果
    └── Shadow.tsx        # 阴影效果
```

通过这些示例，你可以扩展项目以支持更高级的3D可视化功能！

