import { useRef, useEffect } from 'react'
import * as THREE from 'three'

export default function WeightOrb({ currentWeight, startWeight, goalWeight }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth
    const height = container.clientHeight

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
    camera.position.set(0, 0, 5)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Progress: 0 = no progress, 1 = goal reached
    let progress = 0
    if (startWeight && goalWeight && startWeight !== goalWeight) {
      progress = (startWeight - currentWeight) / (startWeight - goalWeight)
      progress = Math.max(0, Math.min(1, progress))
    }

    // Color: gold at start, teal-green at goal
    const goldColor = new THREE.Color('#FFD700')
    const goalColor = new THREE.Color('#1D9E75')
    const coreColor = goldColor.clone().lerp(goalColor, progress)

    // --- Core sphere (smooth, metallic) ---
    const coreGeo = new THREE.SphereGeometry(0.85, 64, 64)
    const coreMat = new THREE.MeshStandardMaterial({
      color: coreColor,
      metalness: 0.6,
      roughness: 0.2,
      emissive: coreColor.clone().multiplyScalar(0.15),
    })
    const core = new THREE.Mesh(coreGeo, coreMat)
    scene.add(core)

    // --- Inner glow sphere (slightly larger, transparent) ---
    const innerGlowGeo = new THREE.SphereGeometry(1.05, 32, 32)
    const innerGlowMat = new THREE.MeshStandardMaterial({
      color: coreColor,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
      depthWrite: false,
    })
    const innerGlow = new THREE.Mesh(innerGlowGeo, innerGlowMat)
    scene.add(innerGlow)

    // --- Outer halo shell (large, very transparent) ---
    const haloGeo = new THREE.SphereGeometry(1.4, 32, 32)
    const haloMat = new THREE.MeshStandardMaterial({
      color: coreColor,
      transparent: true,
      opacity: 0.04,
      side: THREE.BackSide,
      depthWrite: false,
    })
    const halo = new THREE.Mesh(haloGeo, haloMat)
    scene.add(halo)

    // --- Equatorial ring ---
    const ringGeo = new THREE.TorusGeometry(1.15, 0.012, 16, 120)
    const ringMat = new THREE.MeshStandardMaterial({
      color: coreColor,
      emissive: coreColor.clone().multiplyScalar(0.5),
      metalness: 0.8,
      roughness: 0.1,
      transparent: true,
      opacity: 0.6,
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.rotation.x = Math.PI * 0.18
    scene.add(ring)

    // --- Second tilted ring ---
    const ring2Geo = new THREE.TorusGeometry(1.22, 0.007, 16, 120)
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: coreColor,
      emissive: coreColor.clone().multiplyScalar(0.3),
      metalness: 0.8,
      roughness: 0.1,
      transparent: true,
      opacity: 0.35,
    })
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat)
    ring2.rotation.x = Math.PI * 0.42
    ring2.rotation.y = Math.PI * 0.25
    scene.add(ring2)

    // --- Orbiting particles ---
    const particleCount = 60
    const particlePositions = new Float32Array(particleCount * 3)
    const particleAngles = []
    const particleSpeeds = []
    const particleRadii = []
    const particleTilts = []

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2
      const radius = 1.3 + Math.random() * 0.35
      const tilt = (Math.random() - 0.5) * Math.PI * 0.6
      particleAngles.push(angle)
      particleSpeeds.push(0.003 + Math.random() * 0.004)
      particleRadii.push(radius)
      particleTilts.push(tilt)
      particlePositions[i * 3] = Math.cos(angle) * radius
      particlePositions[i * 3 + 1] = Math.sin(tilt) * 0.3
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius
    }

    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    const particleMat = new THREE.PointsMaterial({
      color: coreColor,
      size: 0.028,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // --- Lighting ---
    const ambient = new THREE.AmbientLight(0xffffff, 0.4)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5)
    keyLight.position.set(3, 4, 5)
    scene.add(keyLight)

    // Gold-tinted rim light
    const rimLight = new THREE.PointLight(coreColor.getHex(), 2.5, 15)
    rimLight.position.set(-2, -1, 2)
    scene.add(rimLight)

    // Back fill
    const fillLight = new THREE.PointLight(0xffffff, 0.6, 20)
    fillLight.position.set(0, -3, -3)
    scene.add(fillLight)

    // --- Animation ---
    let frameId
    let t = 0

    function animate() {
      t += 0.012

      // Core slow rotation
      core.rotation.y += 0.004
      core.rotation.x = Math.sin(t * 0.3) * 0.06

      // Pulse: scale breathes in and out
      const pulse = 1 + Math.sin(t * 1.2) * 0.025
      core.scale.setScalar(pulse)
      innerGlow.scale.setScalar(pulse * 1.0)

      // Halo pulses more dramatically
      const haloPulse = 1 + Math.sin(t * 1.2 + 0.5) * 0.06
      halo.scale.setScalar(haloPulse)

      // Inner glow opacity throb
      innerGlowMat.opacity = 0.06 + Math.sin(t * 1.2) * 0.04
      haloMat.opacity = 0.03 + Math.sin(t * 1.2 + 0.5) * 0.025

      // Rings rotate
      ring.rotation.z += 0.006
      ring2.rotation.z -= 0.004
      ring2.rotation.y += 0.002

      // Rim light pulses
      rimLight.intensity = 2.0 + Math.sin(t * 1.2) * 0.8

      // Update particle orbits
      const positions = particleGeo.attributes.position.array
      for (let i = 0; i < particleCount; i++) {
        particleAngles[i] += particleSpeeds[i]
        const a = particleAngles[i]
        const r = particleRadii[i]
        const tilt = particleTilts[i]
        positions[i * 3] = Math.cos(a) * r
        positions[i * 3 + 1] = Math.sin(tilt + t * 0.1) * 0.25
        positions[i * 3 + 2] = Math.sin(a) * r
      }
      particleGeo.attributes.position.needsUpdate = true

      // Whole scene gentle bob
      scene.position.y = Math.sin(t * 0.5) * 0.06

      renderer.render(scene, camera)
      frameId = requestAnimationFrame(animate)
    }
    animate()

    function handleResize() {
      const w = container.clientWidth
      const h = container.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
      coreGeo.dispose()
      coreMat.dispose()
      innerGlowGeo.dispose()
      innerGlowMat.dispose()
      haloGeo.dispose()
      haloMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
      ring2Geo.dispose()
      ring2Mat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [currentWeight, startWeight, goalWeight])

  return <div ref={containerRef} className="w-full h-52" />
}
