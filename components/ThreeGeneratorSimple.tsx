'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

interface ModelObject {
  type: string
  params: any
  color: string
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  description?: string
}

interface ThreeGeneratorProps {
  modelData: {
    objects?: ModelObject[]
    summary?: string
  } | null
  className?: string
}

export default function ThreeGeneratorSimple({ modelData, className = '' }: ThreeGeneratorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const [sceneReady, setSceneReady] = useState(false)

  useEffect(() => {
    if (!containerRef.current) {
      console.error('❌ Container element not ready')
      return
    }

    // 创建场景
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x1a1a2e)
    sceneRef.current = scene

    // 创建相机
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    )
    camera.position.set(2, 2, 3)
    camera.lookAt(0, 0.5, 0)
    cameraRef.current = camera

    // 创建渲染器 - 获取实际尺寸
    const containerWidth = containerRef.current.clientWidth
    const containerHeight = containerRef.current.clientHeight
    
    // 如果容器尺寸为0，使用默认值
    const width = containerWidth > 0 ? containerWidth : 800
    const height = containerHeight > 0 ? containerHeight : 600
    
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(window.devicePixelRatio)
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // 添加光源
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 10, 7.5)
    scene.add(directionalLight)

    // 添加网格地面
    const gridHelper = new THREE.GridHelper(10, 10, 0x444444, 0x222222)
    scene.add(gridHelper)

    // 简单的鼠标控制
    let isDragging = false
    let previousMousePosition = { x: 0, y: 0 }
    const rotationSpeed = 0.005

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true
      previousMousePosition = { x: e.clientX, y: e.clientY }
    }

    const onMouseUp = () => {
      isDragging = false
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return
      
      const deltaX = e.clientX - previousMousePosition.x
      const deltaY = e.clientY - previousMousePosition.y

      camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -deltaX * rotationSpeed)
      camera.position.y += deltaY * rotationSpeed
      camera.lookAt(0, 0.5, 0)

      previousMousePosition = { x: e.clientX, y: e.clientY }
    }

    renderer.domElement.addEventListener('mousedown', onMouseDown)
    renderer.domElement.addEventListener('mouseup', onMouseUp)
    renderer.domElement.addEventListener('mousemove', onMouseMove)

    // 动画循环
    let animationId: number
    const animate = () => {
      animationId = requestAnimationFrame(animate)
      renderer.render(scene, camera)
    }
    animate()

    // 处理窗口大小变化
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return
      
      const newWidth = containerRef.current.clientWidth
      const newHeight = containerRef.current.clientHeight
      
      if (newWidth > 0 && newHeight > 0) {
        camera.aspect = newWidth / newHeight
        camera.updateProjectionMatrix()
        renderer.setSize(newWidth, newHeight)
      }
    }
    
    window.addEventListener('resize', handleResize)
    
    // 初始化完成后立即调用一次 handleResize
    setTimeout(() => {
      handleResize()
    }, 100)

    setSceneReady(true)

    // 清理
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
      renderer.domElement.removeEventListener('mousedown', onMouseDown)
      renderer.domElement.removeEventListener('mouseup', onMouseUp)
      renderer.domElement.removeEventListener('mousemove', onMouseMove)
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  // 当模型数据改变时生成模型
  useEffect(() => {
    if (!sceneReady || !sceneRef.current || !modelData?.objects) {
      return
    }

    const scene = sceneRef.current

    // 清除旧模型
    const toRemove: THREE.Object3D[] = []
    scene.children.forEach((child) => {
      if (child instanceof THREE.Mesh && child.userData.isGeneratedModel) {
        toRemove.push(child)
      }
    })
    toRemove.forEach(obj => scene.remove(obj))

    // 生成新模型
    modelData.objects.forEach((obj, index) => {
      
      let geometry: THREE.BufferGeometry | null = null

      switch (obj.type.toLowerCase()) {
        case 'box':
          geometry = new THREE.BoxGeometry(
            obj.params.width || 1,
            obj.params.height || 1,
            obj.params.depth || 1
          )
          break
        case 'sphere':
          geometry = new THREE.SphereGeometry(
            obj.params.radius || 0.5,
            obj.params.widthSegments || 32,
            obj.params.heightSegments || 16
          )
          break
        case 'cylinder':
          geometry = new THREE.CylinderGeometry(
            obj.params.radiusTop || 0.5,
            obj.params.radiusBottom || 0.5,
            obj.params.height || 1,
            obj.params.radialSegments || 32
          )
          break
        case 'cone':
          geometry = new THREE.ConeGeometry(
            obj.params.radius || 0.5,
            obj.params.height || 1,
            obj.params.radialSegments || 32
          )
          break
        case 'torus':
          geometry = new THREE.TorusGeometry(
            obj.params.radius || 0.5,
            obj.params.tube || 0.2,
            obj.params.radialSegments || 16,
            obj.params.tubularSegments || 100
          )
          break
        default:
          console.warn('未知几何体类型:', obj.type)
          return
      }

      if (!geometry) return

      const material = new THREE.MeshStandardMaterial({
        color: obj.color || '#ffffff',
        metalness: 0.3,
        roughness: 0.4,
      })

      const mesh = new THREE.Mesh(geometry, material)
      mesh.userData.isGeneratedModel = true
      
      mesh.position.set(obj.position[0], obj.position[1], obj.position[2])
      mesh.rotation.set(obj.rotation[0], obj.rotation[1], obj.rotation[2])
      mesh.scale.set(obj.scale[0], obj.scale[1], obj.scale[2])

      scene.add(mesh)
    })

    // 强制重新渲染一次
    if (rendererRef.current && cameraRef.current) {
      rendererRef.current.render(scene, cameraRef.current)
    }
  }, [modelData, sceneReady])

  return (
    <div 
      ref={containerRef} 
      className={className}
      style={{ 
        width: '100%', 
        height: '100%', 
        minHeight: '500px',
        position: 'relative',
        overflow: 'hidden',
        display: 'block'
      }}
    >
      {!sceneReady && (
        <div 
          className="flex items-center justify-center bg-gray-900"
          style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0
          }}
        >
          <div className="text-gray-500">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-sm">Initializing 3D scene...</p>
          </div>
        </div>
      )}
    </div>
  )
}

