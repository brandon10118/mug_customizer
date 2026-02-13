import React, { useEffect, useRef } from 'react'
import { fabric } from 'fabric'

export default function DesignCanvas({ setCanvas, partName = 'body', savedDesign, saveDesign }) {
  const canvasRef = useRef(null)
  const fabricCanvasRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current) {
      console.log('DesignCanvas: canvasRef.current is null')
      return
    }

    // Don't initialize if already initialized
    if (fabricCanvasRef.current) {
      console.log('DesignCanvas: Canvas already initialized for part:', partName)
      return
    }

    console.log('DesignCanvas: Initializing canvas for part:', partName)

    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      const fabricCanvas = new fabric.Canvas(canvasRef.current, {
        width: 600,
        height: 400,
        backgroundColor: '#ffffff',
        selection: true,
        enableRetinaScaling: true
      })

      fabricCanvasRef.current = fabricCanvas
      setCanvas(fabricCanvas)
      console.log('DesignCanvas: Canvas initialized and set for part:', partName)

      // Load saved design if available
      if (savedDesign) {
        console.log('DesignCanvas: Loading saved design for part:', partName)
        fabricCanvas.loadFromJSON(savedDesign, () => {
          fabricCanvas.renderAll()
          console.log('DesignCanvas: Saved design restored for part:', partName)
        })
      } else {
        // Add default text only if no saved design
        const text = new fabric.IText(`${partName.charAt(0).toUpperCase() + partName.slice(1)} Design`, {
          left: 100,
          top: 180,
          fontSize: 28,
          fill: '#000000',
          fontFamily: 'Arial',
          editable: true,
          selectable: true
        })
        fabricCanvas.add(text)
        fabricCanvas.setActiveObject(text)
        fabricCanvas.renderAll()
        console.log('DesignCanvas: Initial text added')
      }
    }, 50)

    return () => {
      clearTimeout(timer)
      // Don't dispose canvas when component is hidden, only on unmount
      // Canvas stays alive to keep textures available for MugViewer
    }
  }, [])
  
  // Save design when leaving this canvas
  useEffect(() => {
    return () => {
      if (fabricCanvasRef.current && saveDesign) {
        console.log('DesignCanvas: Saving design for part:', partName)
        const designData = fabricCanvasRef.current.toJSON()
        saveDesign(designData)
      }
    }
  }, [saveDesign, partName])

  const addText = () => {
    console.log('DesignCanvas: addText clicked')
    if (!fabricCanvasRef.current) {
      console.error('DesignCanvas: No canvas available!')
      return
    }
    const text = new fabric.IText('Click to edit', {
      left: 50,
      top: 50,
      fontSize: 24,
      fill: '#000000',
      fontFamily: 'Arial'
    })
    fabricCanvasRef.current.add(text)
    fabricCanvasRef.current.setActiveObject(text)
    text.enterEditing()
    text.selectAll()
    fabricCanvasRef.current.renderAll()
  }

  const addCircle = () => {
    if (!fabricCanvasRef.current) return
    const circle = new fabric.Circle({
      radius: 30,
      fill: 'rgba(255, 100, 100, 0.5)',
      left: 100,
      top: 100
    })
    fabricCanvasRef.current.add(circle)
    fabricCanvasRef.current.renderAll()
  }

  const addRectangle = () => {
    if (!fabricCanvasRef.current) return
    const rect = new fabric.Rect({
      width: 100,
      height: 50,
      fill: 'rgba(100, 100, 255, 0.5)',
      left: 100,
      top: 100
    })
    fabricCanvasRef.current.add(rect)
    fabricCanvasRef.current.renderAll()
  }

  const clearCanvas = () => {
    console.log('DesignCanvas: clearCanvas clicked')
    if (!fabricCanvasRef.current) {
      console.error('DesignCanvas: No canvas available!')
      return
    }
    fabricCanvasRef.current.clear()
    fabricCanvasRef.current.backgroundColor = '#ffffff'
    fabricCanvasRef.current.renderAll()
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    console.log('DesignCanvas: Image file selected:', file.name)
    
    if (!fabricCanvasRef.current) {
      console.error('DesignCanvas: No canvas available!')
      alert('Canvas not ready. Please try again.')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const imgUrl = event.target.result
      console.log('DesignCanvas: Image loaded, creating fabric image')
      
      fabric.Image.fromURL(imgUrl, (img) => {
        console.log('DesignCanvas: Fabric image created')
        
        // Scale image to fit nicely on canvas
        const canvasWidth = fabricCanvasRef.current.width
        const canvasHeight = fabricCanvasRef.current.height
        const maxSize = Math.min(canvasWidth, canvasHeight) * 0.4
        
        const scale = Math.min(maxSize / img.width, maxSize / img.height)
        
        img.scale(scale)
        img.set({
          left: canvasWidth / 2,
          top: canvasHeight / 2,
          originX: 'center',
          originY: 'center',
          selectable: true,
          hasControls: true,
          hasBorders: true
        })
        
        fabricCanvasRef.current.add(img)
        fabricCanvasRef.current.setActiveObject(img)
        fabricCanvasRef.current.renderAll()
        console.log('DesignCanvas: Image added to canvas successfully')
      })
    }
    
    reader.onerror = () => {
      console.error('DesignCanvas: Failed to read image file')
      alert('Failed to read image file')
    }
    
    reader.readAsDataURL(file)
    e.target.value = '' // Reset input
  }

  return (
    <div className="design-canvas-container">
      <canvas ref={canvasRef}></canvas>
      <div className="canvas-controls">
        <button onClick={addText}>➕ Text</button>
        <button onClick={addCircle}>⭕ Circle</button>
        <button onClick={addRectangle}>⬜ Shape</button>
        <label htmlFor={`image-upload-${partName}`} className="upload-button">
          🖼️ Image
        </label>
        <input
          id={`image-upload-${partName}`}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          style={{ display: 'none' }}
        />
        <button onClick={clearCanvas} className="btn-clear">🗑️ Clear</button>
      </div>
      <small style={{ color: '#999', fontSize: '0.75em', marginTop: '3px', display: 'block' }}>💡 Double-click text to edit, drag to move</small>
    </div>
  )
}
