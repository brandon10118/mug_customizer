import React, { useState, useEffect } from 'react'
import { fabric } from 'fabric'
import MugViewer from './components/MugViewer'
import DesignCanvas from './components/DesignCanvas'
import Controls from './components/Controls'
import './App.css'

export default function App() {
  const [mugColor, setMugColor] = useState('#ffffff')
  const [designImage, setDesignImage] = useState(null)
  const [canvases, setCanvases] = useState({
    body: null,
    handle: null,
    front: null,
    bottom: null
  })
  const [partColors, setPartColors] = useState({
    body: '#ffffff',
    handle: '#ffffff',
    front: '#ffffff',
    bottom: '#ffffff'
  })
  const [selectedPart, setSelectedPart] = useState('body')
  
  // Store saved canvas designs for each part
  const [savedDesigns, setSavedDesigns] = useState({
    body: null,
    handle: null,
    front: null,
    bottom: null
  })

  // Log when selectedPart changes
  useEffect(() => {
    console.log('App: selectedPart changed to:', selectedPart)
  }, [selectedPart])

  // Log when partColors changes
  useEffect(() => {
    console.log('App: partColors updated:', partColors)
  }, [partColors])

  // Log when canvases change
  useEffect(() => {
    console.log('App: canvases state:', Object.keys(canvases).filter(k => canvases[k] !== null))
  }, [canvases])

  const handleImageUpload = (file) => {
    console.log('App: Image upload started for:', file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const currentCanvas = canvases[selectedPart]
      console.log('App: Current canvas for part', selectedPart, ':', currentCanvas ? 'exists' : 'null')
      
      if (currentCanvas) {
        fabric.Image.fromURL(e.target.result, (fabricImg) => {
          console.log('App: Image loaded, adding to canvas')
          
          // Scale image to fit canvas nicely (50% of canvas size max)
          const canvasWidth = currentCanvas.width
          const canvasHeight = currentCanvas.height
          const maxWidth = canvasWidth * 0.5
          const maxHeight = canvasHeight * 0.5
          
          const scale = Math.min(maxWidth / fabricImg.width, maxHeight / fabricImg.height)
          
          fabricImg.scale(scale)
          fabricImg.set({
            left: (canvasWidth - fabricImg.width * scale) / 2,
            top: (canvasHeight - fabricImg.height * scale) / 2,
            selectable: true,
            hasControls: true,
            hasBorders: true
          })
          
          currentCanvas.add(fabricImg)
          currentCanvas.setActiveObject(fabricImg)
          currentCanvas.renderAll()
          console.log('App: Image added to canvas successfully')
        }, { crossOrigin: 'anonymous' })
      } else {
        console.error('App: No canvas available for part:', selectedPart)
        alert('Please wait for the canvas to load before uploading an image.')
      }
    }
    reader.onerror = () => {
      console.error('App: Failed to read file')
      alert('Failed to read the image file.')
    }
    reader.readAsDataURL(file)
  }

  const setCanvasForPart = (part) => (canvas) => {
    console.log('App: Setting canvas for part:', part, 'Canvas object:', canvas ? 'exists' : 'null')
    setCanvases(prev => {
      const updated = { ...prev, [part]: canvas }
      console.log('App: Updated canvases state:', Object.keys(updated).filter(k => updated[k] !== null))
      return updated
    })
  }

  const saveDesignForPart = (part, designData) => {
    console.log('App: Saving design for part:', part)
    setSavedDesigns(prev => ({
      ...prev,
      [part]: designData
    }))
  }

  const handlePartSelect = (part) => {
    console.log('App: handlePartSelect called with:', part)
    setSelectedPart(part)
  }

  // Sync all part colors when main mug color changes
  const handleMugColorChange = (color) => {
    console.log('App: Setting mug color to', color)
    setMugColor(color)
    // Update the current selected part's color
    const newPartColors = { ...partColors, [selectedPart]: color }
    console.log('App: Setting partColor for', selectedPart, 'to', color)
    setPartColors(newPartColors)
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>🎨 Mug Customizer</h1>
        <p>Design your perfect mug with Three.js & Fabric.js</p>
      </header>

      <div className="main-content">
        <div className="viewer-section">
          <MugViewer 
            mugColor={mugColor} 
            designImage={designImage} 
            canvases={canvases}
            partColors={partColors}
            selectedPart={selectedPart}
            onPartSelect={handlePartSelect}
          />
        </div>

        <div className="design-section">
          <div className="canvas-wrapper">
            <h2>Design Canvas - {selectedPart.charAt(0).toUpperCase() + selectedPart.slice(1)}</h2>
            <div className="canvas-tabs">
              {['body', 'handle', 'front', 'bottom'].map(part => (
                <button
                  key={part}
                  className={`canvas-tab ${selectedPart === part ? 'active' : ''}`}
                  onClick={() => {
                    console.log('App: Tab clicked, switching to:', part)
                    handlePartSelect(part)
                  }}
                >
                  {part.charAt(0).toUpperCase() + part.slice(1)}
                </button>
              ))}
            </div>
            {['body', 'handle', 'front', 'bottom'].map(part => (
              <div 
                key={part}
                style={{ 
                  display: part === selectedPart ? 'block' : 'none'
                }}
              >
                <DesignCanvas 
                  setCanvas={setCanvasForPart(part)} 
                  partName={part}
                  savedDesign={savedDesigns[part]}
                  saveDesign={(designData) => saveDesignForPart(part, designData)}
                />
              </div>
            ))}
          </div>

          <div className="controls-wrapper">
            <Controls
              mugColor={mugColor}
              setMugColor={handleMugColorChange}
              onImageUpload={handleImageUpload}
              partColors={partColors}
              setPartColors={setPartColors}
              selectedPart={selectedPart}
              setSelectedPart={handlePartSelect}
            />
          </div>
        </div>
      </div>

      <footer className="footer">
        <p>Created with Vite, React, Three.js, and Fabric.js</p>
      </footer>
    </div>
  )
}
