import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface ExerciseRobotProps {
  exercise: 'pullup' | 'pushup' | 'squat' | 'dips'
}

const ExerciseRobot = ({ exercise }: ExerciseRobotProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Scene setup
    const scene = new THREE.Scene()
    sceneRef.current = scene
    scene.background = new THREE.Color(0x2a2a2a)

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    )
    camera.position.z = 5
    camera.position.y = 0

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    rendererRef.current = renderer
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    containerRef.current.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 10, 5)
    scene.add(directionalLight)

    // Create robot parts
    const headGeometry = new THREE.SphereGeometry(0.3, 16, 16)
    const bodyGeometry = new THREE.CylinderGeometry(0.25, 0.3, 1, 16)
    const limbGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 16)
    
    const material = new THREE.MeshPhongMaterial({ color: 0x646cff })
    const jointMaterial = new THREE.MeshPhongMaterial({ color: 0xff6b6b })

    // Head
    const head = new THREE.Mesh(headGeometry, material)
    head.position.y = 1.3
    scene.add(head)

    // Body
    const body = new THREE.Mesh(bodyGeometry, material)
    body.position.y = 0.5
    scene.add(body)

    // Arms
    const leftArm = new THREE.Mesh(limbGeometry, material)
    const rightArm = new THREE.Mesh(limbGeometry, material)
    leftArm.position.set(-0.5, 0.7, 0)
    rightArm.position.set(0.5, 0.7, 0)
    scene.add(leftArm)
    scene.add(rightArm)

    // Legs
    const leftLeg = new THREE.Mesh(limbGeometry, material)
    const rightLeg = new THREE.Mesh(limbGeometry, material)
    leftLeg.position.set(-0.2, -0.4, 0)
    rightLeg.position.set(0.2, -0.4, 0)
    scene.add(leftLeg)
    scene.add(rightLeg)

    // Joints (hands and feet)
    const jointGeometry = new THREE.SphereGeometry(0.12, 16, 16)
    const leftHand = new THREE.Mesh(jointGeometry, jointMaterial)
    const rightHand = new THREE.Mesh(jointGeometry, jointMaterial)
    const leftFoot = new THREE.Mesh(jointGeometry, jointMaterial)
    const rightFoot = new THREE.Mesh(jointGeometry, jointMaterial)
    scene.add(leftHand)
    scene.add(rightHand)
    scene.add(leftFoot)
    scene.add(rightFoot)

    // Add pull-up bar
    const barGeometry = new THREE.CylinderGeometry(0.05, 0.05, 2, 16)
    const barMaterial = new THREE.MeshPhongMaterial({ color: 0x888888 })
    const bar = new THREE.Mesh(barGeometry, barMaterial)
    bar.rotation.z = Math.PI / 2
    bar.position.set(0, 2, 0)
    scene.add(bar)

    // Add floor for pushups
    const floorGeometry = new THREE.PlaneGeometry(3, 3)
    const floorMaterial = new THREE.MeshPhongMaterial({ color: 0x333333, side: THREE.DoubleSide })
    const floor = new THREE.Mesh(floorGeometry, floorMaterial)
    floor.rotation.x = Math.PI / 2
    floor.position.y = -1
    scene.add(floor)

    // Animation variables
    let time = 0
    const speed = 1.5

    // Animation loop
    const animate = () => {
      time += 0.016 * speed
      const cycle = Math.sin(time)

      // Reset rotations
      body.rotation.x = 0
      body.rotation.z = 0
      head.rotation.x = 0
      leftArm.rotation.x = 0
      leftArm.rotation.z = 0
      rightArm.rotation.x = 0
      rightArm.rotation.z = 0
      leftLeg.rotation.x = 0
      rightLeg.rotation.x = 0

      switch (exercise) {
        case 'pullup':
          // 턱걸이: 바에 매달려 몸을 올렸다 내림
          camera.position.set(0, 1, 5)
          camera.lookAt(0, 0.5, 0)
          bar.visible = true
          floor.visible = false
          
          const pullupHeight = cycle * 0.6 - 0.2
          
          // 팔이 바에 고정되어 있고 팔꿈치가 굽혀짐
          leftArm.position.set(-0.5, 2, 0)
          rightArm.position.set(0.5, 2, 0)
          leftArm.rotation.z = Math.PI / 4 + cycle * 0.4
          rightArm.rotation.z = -Math.PI / 4 - cycle * 0.4
          
          // 몸 전체가 위아래로 움직임
          body.position.set(0, 0.8 + pullupHeight, 0)
          head.position.set(0, 1.6 + pullupHeight, 0)
          
          // 다리는 약간 구부려서 매달림
          leftLeg.position.set(-0.2, 0.0 + pullupHeight, 0)
          rightLeg.position.set(0.2, 0.0 + pullupHeight, 0)
          leftLeg.rotation.x = 0.3
          rightLeg.rotation.x = 0.3
          break

        case 'pushup':
          // 푸시업: 엎드린 자세에서 팔을 굽혔다 폄
          camera.position.set(3, 1.5, 3)
          camera.lookAt(0, 0, 0)
          bar.visible = false
          floor.visible = true
          
          const pushupHeight = cycle * 0.3 + 0.3
          
          // 몸이 수평으로 누워있음
          body.rotation.x = Math.PI / 2
          body.rotation.z = Math.PI / 2
          body.position.set(0, pushupHeight, 0)
          
          // 머리
          head.rotation.x = Math.PI / 2
          head.position.set(0, pushupHeight, 0.8)
          
          // 팔이 바닥을 짚고 굽혔다 폄
          leftArm.rotation.x = Math.PI / 2
          leftArm.rotation.z = -cycle * 0.5
          leftArm.position.set(-0.5, pushupHeight - 0.3, 0.2)
          rightArm.rotation.x = Math.PI / 2
          rightArm.rotation.z = cycle * 0.5
          rightArm.position.set(0.5, pushupHeight - 0.3, 0.2)
          
          // 다리는 쭉 펴져 있음
          leftLeg.rotation.x = Math.PI / 2
          leftLeg.position.set(-0.2, pushupHeight, -0.5)
          rightLeg.rotation.x = Math.PI / 2
          rightLeg.position.set(0.2, pushupHeight, -0.5)
          break

        case 'squat':
          // 스쿼트: 서서 앉았다 일어남
          camera.position.set(0, 0.5, 5)
          camera.lookAt(0, 0.5, 0)
          bar.visible = false
          floor.visible = false
          
          const squatDepth = (cycle * 0.5 + 0.5) * 0.6
          
          // 몸이 위아래로 움직임
          body.position.set(0, 0.5 - squatDepth, 0)
          head.position.set(0, 1.3 - squatDepth, 0)
          
          // 팔은 앞으로 뻗음
          leftArm.rotation.z = Math.PI / 4 + squatDepth * 0.5
          rightArm.rotation.z = -Math.PI / 4 - squatDepth * 0.5
          leftArm.rotation.x = -1.2 - squatDepth * 0.3
          rightArm.rotation.x = -1.2 - squatDepth * 0.3
          leftArm.position.set(-0.5, 0.7 - squatDepth, 0)
          rightArm.position.set(0.5, 0.7 - squatDepth, 0)
          
          // 무릎이 굽혀짐
          leftLeg.rotation.x = squatDepth * 1.2
          rightLeg.rotation.x = squatDepth * 1.2
          leftLeg.position.set(-0.2, -0.3 - squatDepth * 0.5, squatDepth * 0.2)
          rightLeg.position.set(0.2, -0.3 - squatDepth * 0.5, squatDepth * 0.2)
          break

        case 'dips':
          // 딥스: 평행봉 자세에서 팔꿈치를 굽혔다 폄
          camera.position.set(0, 0.5, 5)
          camera.lookAt(0, 0.5, 0)
          bar.visible = false
          floor.visible = false
          
          const dipsDepth = (1 - cycle) * 0.4
          
          // 팔이 몸 옆에서 지탱
          leftArm.rotation.z = Math.PI / 2.5 - dipsDepth * 0.8
          rightArm.rotation.z = -Math.PI / 2.5 + dipsDepth * 0.8
          leftArm.position.set(-0.6, 1.2 - dipsDepth, 0)
          rightArm.position.set(0.6, 1.2 - dipsDepth, 0)
          
          // 몸 전체가 위아래로 움직임
          body.position.set(0, 0.7 - dipsDepth, 0)
          head.position.set(0, 1.5 - dipsDepth, 0)
          
          // 다리는 약간 구부림
          leftLeg.rotation.x = 0.5
          rightLeg.rotation.x = 0.5
          leftLeg.position.set(-0.2, -0.2 - dipsDepth, 0)
          rightLeg.position.set(0.2, -0.2 - dipsDepth, 0)
          break
      }

      // Update joint positions
      leftHand.position.copy(leftArm.position)
      leftHand.position.y -= 0.5
      leftHand.position.x -= Math.sin(leftArm.rotation.z) * 0.3
      leftHand.position.z -= Math.sin(leftArm.rotation.x) * 0.3
      
      rightHand.position.copy(rightArm.position)
      rightHand.position.y -= 0.5
      rightHand.position.x -= Math.sin(rightArm.rotation.z) * 0.3
      rightHand.position.z -= Math.sin(rightArm.rotation.x) * 0.3
      
      leftFoot.position.copy(leftLeg.position)
      leftFoot.position.y -= 0.5
      leftFoot.position.z += Math.sin(leftLeg.rotation.x) * 0.3
      
      rightFoot.position.copy(rightLeg.position)
      rightFoot.position.y -= 0.5
      rightFoot.position.z += Math.sin(rightLeg.rotation.x) * 0.3

      renderer.render(scene, camera)
      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [exercise])

  return <div ref={containerRef} style={{ width: '100%', height: '400px', borderRadius: '12px' }} />
}

export default ExerciseRobot
