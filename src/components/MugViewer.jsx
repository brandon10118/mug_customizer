import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'

export default function MugViewer({ mugColor, designImage, canvases, partColors, selectedPart, onPartSelect }) {
  const mountRef = useRef(null)
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)
  const rendererRef = useRef(null)
  const mugRef = useRef(null)
  const designTexturesRef = useRef({
    body: null,
    handle: null,
    front: null,
    bottom: null
  })
  const mugLoadedRef = useRef(false)
  const [showCoffee, setShowCoffee] = useState(true)
  const [modelLoaded, setModelLoaded] = useState(false)

  useEffect(() => {
    if (!mountRef.current) return

    console.log('MugViewer: Initializing Three.js scene')

    // Scene setup
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf0f0f0)
    sceneRef.current = scene

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    )
    camera.position.set(0, 0, 5)
    cameraRef.current = camera

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight)
    renderer.shadowMap.enabled = true
    mountRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer
    console.log('MugViewer: Renderer created and attached')

    // Add OrbitControls for mouse interaction
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.enableZoom = true
    controls.enablePan = true
    controls.minDistance = 2
    controls.maxDistance = 10
    console.log('MugViewer: OrbitControls enabled')

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 5, 5)
    directionalLight.castShadow = true
    scene.add(directionalLight)

    // Add placeholder cylinder (mug shape) while loading
    const mugGroup = new THREE.Group()
    mugGroup.name = 'placeholder'
    
    // Mug body
    const bodyGeometry = new THREE.CylinderGeometry(0.8, 0.7, 2, 32)
    const bodyMaterial = new THREE.MeshStandardMaterial({ 
      color: mugColor,
      metalness: 0.3,
      roughness: 0.5
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.userData.isMug = true
    mugGroup.add(body)
    
    // Mug handle
    const handleGeometry = new THREE.TorusGeometry(0.5, 0.1, 16, 32, Math.PI)
    const handle = new THREE.Mesh(handleGeometry, bodyMaterial)
    handle.position.set(0.9, 0, 0)
    handle.rotation.z = Math.PI / 2
    handle.rotation.y = Math.PI / 2
    handle.userData.isMug = true
    mugGroup.add(handle)
    
    scene.add(mugGroup)
    mugRef.current = mugGroup
    mugLoadedRef.current = true
    console.log('MugViewer: Placeholder mug with handle added')

    // Load mug model
    console.log('MugViewer: Attempting to load GLB model from /models/mug.glb')
    const loader = new GLTFLoader()
    
    // Set up DRACOLoader for compressed models
    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
    loader.setDRACOLoader(dracoLoader)
    
    loader.load('/models/MUG(C).glb', 
      (gltf) => {
        console.log('MugViewer: GLB model loaded successfully', gltf)
        // Remove placeholder
        const placeholderObj = scene.getObjectByName('placeholder')
        if (placeholderObj) {
          scene.remove(placeholderObj)
        }
        
        const mug = gltf.scene
        mug.scale.set(2, 2, 2)
        mug.position.set(0, 0, 0)
        scene.add(mug)
        mugRef.current = mug
        mugLoadedRef.current = true

        // Apply material to mug
        mug.traverse((child) => {
          if (child.isMesh) {
            const originalMaterialName = child.material?.name || ''
            const meshName = child.name || ''
            console.log('MugViewer: Found mesh:', meshName, 'Material:', originalMaterialName, 'Parent:', child.parent?.name)
            
            // Apply different materials based on mesh name or material name
            if (meshName.toLowerCase().includes('coffee')) {
              // Coffee material
              child.material = new THREE.MeshStandardMaterial({
                color: 0x3d2817,
                metalness: 0.1,
                roughness: 0.8
              })
              child.userData.isCoffee = true
            } else if (
              originalMaterialName.toLowerCase().includes('printabgle') || 
              originalMaterialName.toLowerCase().includes('printable') ||
              originalMaterialName.includes('PRINTABgLE') ||
              originalMaterialName.includes('Material.002') ||
              meshName.toLowerCase().includes('printabgle') ||
              meshName.toLowerCase().includes('printable') ||
              meshName.includes('PRINTABgLE')
            ) {
              // Printable area - clean white surface, remove any existing textures
              if (child.material.map) {
                child.material.map.dispose()
              }
              child.material = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                metalness: 0.1,
                roughness: 0.3,
                map: null,
                normalMap: null,
                roughnessMap: null,
                metalnessMap: null
              })
              child.userData.isPrintable = true
              child.userData.originalMaterialName = originalMaterialName
              console.log('MugViewer: Cleaned PRINTABLE area (Material.002):', meshName, originalMaterialName)
            } else {
              // Other mug parts - identify and assign colors by part
              const lowerMeshName = meshName.toLowerCase()
              const lowerMaterialName = originalMaterialName.toLowerCase()
              let partName = 'body'
              
              // Check both mesh name and material name
              if (lowerMeshName.includes('handle') || lowerMaterialName.includes('handle')) {
                partName = 'handle'
              } else if (lowerMeshName.includes('front') || lowerMaterialName.includes('front')) {
                partName = 'front'
              } else if (lowerMeshName.includes('bottom') || lowerMaterialName.includes('bottom')) {
                partName = 'bottom'
              }
              
              // Use white as default during load - the useEffect will update with actual colors
              console.log('MugViewer: Assigning part:', partName, 'to mesh:', meshName)
              
              child.material = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                metalness: 0.3,
                roughness: 0.5
              })
              child.userData.isMug = true
              child.userData.partName = partName
            }
          }
        })
        
        console.log('MugViewer: Mug loaded and ready for texture')
        setModelLoaded(true)
      },
      (progress) => {
        const percent = progress.total > 0 ? (progress.loaded / progress.total * 100).toFixed(2) : 0
        console.log('Loading mug:', percent + '%')
      },
      (error) => {
        console.error('Error loading mug model:', error)
        console.log('Using placeholder mug instead')
      }
    )

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate)
      
      controls.update() // Update controls for damping
      
      // Update textures from canvases if available
      Object.keys(designTexturesRef.current).forEach(part => {
        if (designTexturesRef.current[part]) {
          designTexturesRef.current[part].needsUpdate = true
        }
      })

      renderer.render(scene, camera)
    }
    animate()

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current) return
      const width = mountRef.current.clientWidth
      const height = mountRef.current.clientHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      controls.dispose()
      mountRef.current?.removeChild(renderer.domElement)
    }
  }, [])

  // Update part colors
  useEffect(() => {
    if (mugRef.current && partColors && modelLoaded) {
      console.log('MugViewer: Updating part colors:', partColors)
      let updatedCount = 0
      mugRef.current.traverse((child) => {
        if (child.isMesh && child.material) {
          // Only update color for non-coffee, non-printable parts
          if (child.userData.isMug && !child.userData.isPrintable && !child.userData.isCoffee) {
            const partName = child.userData.partName || 'body'
            const color = partColors[partName] || mugColor
            console.log('MugViewer: Updating mesh:', child.name, 'part:', partName, 'color:', color)
            child.material.color.set(color)
            child.material.needsUpdate = true
            updatedCount++
          }
        }
      })
      console.log('MugViewer: Updated', updatedCount, 'meshes with new colors')
    }
  }, [mugColor, partColors, modelLoaded])

  // Update design textures from canvases
  useEffect(() => {
    if (!canvases || !mugRef.current || !modelLoaded) {
      console.log('MugViewer: Canvases not ready yet or mug not loaded')
      return
    }

    console.log('MugViewer: Setting up canvas texture sync for all parts')

    const updateTextureForPart = (partName, canvas) => {
      if (!canvas) {
        console.log('MugViewer: No canvas for part:', partName, '- skipping texture update')
        return
      }

      // Get canvas element and verify it exists
      const canvasElement = canvas.getElement()
      if (!canvasElement) {
        console.log('MugViewer: Canvas element not available for', partName)
        return
      }
      
      console.log('MugViewer: Updating texture for', partName, 'from canvas', canvasElement.width, 'x', canvasElement.height)
      
      // Create texture from canvas
      const texture = new THREE.CanvasTexture(canvasElement)
      texture.needsUpdate = true
      texture.flipY = true
      texture.wrapS = THREE.RepeatWrapping
      texture.wrapT = THREE.ClampToEdgeWrapping
      texture.repeat.set(-1, 1)  // Flip horizontally by using negative repeat
      texture.offset.set(0.5, 0)  // Move seam to the back/side (less visible)
      
      // Store the texture reference
      if (designTexturesRef.current[partName]) {
        designTexturesRef.current[partName].dispose()
      }
      designTexturesRef.current[partName] = texture
      
      // Apply texture to the specific part
      let meshCount = 0
      mugRef.current.traverse((child) => {
        if (child.isMesh && child.material && child.userData.partName === partName) {
          console.log('MugViewer: Applying texture to part:', partName, 'mesh:', child.name)
          
          // Update material with texture
          child.material.map = texture
          child.material.color.set(0xffffff) // White base for texture to show correctly
          child.material.needsUpdate = true
          meshCount++
        }
      })
      
      console.log('MugViewer: Applied texture to', meshCount, 'meshes for part:', partName)
    }

    const updateAllTextures = () => {
      console.log('MugViewer: updateAllTextures called, available canvases:', Object.keys(canvases).filter(k => canvases[k] !== null))
      Object.keys(canvases).forEach(partName => {
        if (canvases[partName]) {
          updateTextureForPart(partName, canvases[partName])
        } else {
          // If canvas doesn't exist for this part, clear its texture and restore color
          if (designTexturesRef.current[partName]) {
            console.log('MugViewer: Clearing texture for part:', partName, '(canvas no longer exists)')
            designTexturesRef.current[partName].dispose()
            designTexturesRef.current[partName] = null
            
            // Restore color to meshes for this part
            mugRef.current.traverse((child) => {
              if (child.isMesh && child.material && child.userData.partName === partName) {
                child.material.map = null
                const color = partColors?.[partName] || mugColor || '#ffffff'
                child.material.color.set(color)
                child.material.needsUpdate = true
                console.log('MugViewer: Restored color', color, 'to part:', partName)
              }
            })
          }
        }
      })
    }

    // Initial update with delay to ensure canvases are rendered
    setTimeout(updateAllTextures, 100)

    // Listen for canvas changes on all canvases
    const cleanupFunctions = []
    const events = ['object:modified', 'object:added', 'object:removed', 'object:scaled', 'object:rotated', 'object:moving', 'text:changed', 'after:render']
    
    Object.keys(canvases).forEach(partName => {
      const canvas = canvases[partName]
      if (canvas) {
        const updateHandler = () => updateTextureForPart(partName, canvas)
        events.forEach(event => canvas.on(event, updateHandler))
        cleanupFunctions.push(() => {
          events.forEach(event => canvas.off(event, updateHandler))
        })
      }
    })

    return () => {
      cleanupFunctions.forEach(cleanup => cleanup())
      Object.keys(designTexturesRef.current).forEach(part => {
        if (designTexturesRef.current[part]) {
          designTexturesRef.current[part].dispose()
          designTexturesRef.current[part] = null
        }
      })
    }
  }, [canvases, modelLoaded])

  // Toggle coffee visibility
  useEffect(() => {
    if (mugRef.current) {
      mugRef.current.traverse((child) => {
        if (child.isMesh && (child.userData.isCoffee || child.name.toLowerCase().includes('coffee'))) {
          child.visible = showCoffee
        }
      })
    }
  }, [showCoffee])

  // Handle clicks on mug parts
  useEffect(() => {
    if (!rendererRef.current || !cameraRef.current || !mugRef.current) return

    const handleClick = (event) => {
      const rect = rendererRef.current.domElement.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1

      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera({ x, y }, cameraRef.current)

      const intersects = raycaster.intersectObjects(mugRef.current.children, true)
      if (intersects.length > 0) {
        const clickedMesh = intersects[0].object
        if (clickedMesh.userData.partName && onPartSelect) {
          onPartSelect(clickedMesh.userData.partName)
        }
      }
    }

    rendererRef.current.domElement.addEventListener('click', handleClick)
    return () => {
      rendererRef.current?.domElement.removeEventListener('click', handleClick)
    }
  }, [onPartSelect])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '500px' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      <button
        onClick={() => setShowCoffee(!showCoffee)}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          padding: '8px 16px',
          backgroundColor: showCoffee ? '#667eea' : '#e74c3c',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 'bold',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          zIndex: 10
        }}
      >
        {showCoffee ? '☕ Hide Coffee' : '☕ Show Coffee'}
      </button>
      {selectedPart && (
        <div style={{
          position: 'absolute',
          top: '60px',
          right: '10px',
          padding: '8px 12px',
          backgroundColor: 'rgba(0,0,0,0.7)',
          color: 'white',
          borderRadius: '4px',
          fontSize: '12px',
          zIndex: 10
        }}>
          Selected: {selectedPart.charAt(0).toUpperCase() + selectedPart.slice(1)}
        </div>
      )}
    </div>
  )
}
