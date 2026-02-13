import React from 'react'

export default function Controls({ mugColor, setMugColor, onImageUpload, partColors, setPartColors, selectedPart, setSelectedPart }) {
  const colors = [
    '#ffffff', // White
    '#000000', // Black
    '#ff0000', // Red
    '#00ff00', // Green
    '#0000ff', // Blue
    '#ffff00', // Yellow
    '#ff6600', // Orange
    '#ff00ff', // Magenta
    '#00ffff', // Cyan
    '#800080'  // Purple
  ]

  const parts = ['body', 'handle', 'front', 'bottom']

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      console.log('Controls: File selected:', file.name)
      onImageUpload(file)
    }
    // Reset the input so the same file can be uploaded again
    e.target.value = ''
  }

  const handlePartColorChange = (color) => {
    console.log('Controls: Changing color to', color, 'for part:', selectedPart)
    console.log('Controls: Current partColors before change:', partColors)
    const newPartColors = { ...partColors, [selectedPart]: color }
    console.log('Controls: New partColors:', newPartColors)
    setPartColors(newPartColors)
    setMugColor(color) // Also update main mug color for consistency
    console.log('Controls: Color change complete')
  }

  const getCurrentColor = () => {
    if (partColors[selectedPart]) {
      return partColors[selectedPart]
    }
    return mugColor
  }

  return (
    <div className="controls-panel">
      <h3>Mug Customization</h3>

      <div className="control-group">
        <label>Select Mug Part:</label>
        <div className="part-selector">
          {parts.map((part) => (
            <button
              key={part}
              className={`part-button ${selectedPart === part ? 'active' : ''}`}
              onClick={() => {
                console.log('Controls: Part button clicked:', part)
                setSelectedPart(part)
              }}
            >
              {part.charAt(0).toUpperCase() + part.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="control-group">
        <label>{selectedPart.charAt(0).toUpperCase() + selectedPart.slice(1)} Color:</label>
        <div className="color-palette">
          {colors.map((color) => (
            <div
              key={color}
              className={`color-option ${getCurrentColor() === color ? 'selected' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => handlePartColorChange(color)}
              title={color}
            />
          ))}
        </div>
        <div className="color-input-group">
          <input
            type="color"
            value={getCurrentColor()}
            onChange={(e) => handlePartColorChange(e.target.value)}
          />
          <span>{getCurrentColor()}</span>
        </div>
      </div>

      <div className="control-group">
        <label htmlFor="image-upload">Upload Design Image:</label>
        <input
          id="image-upload"
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          style={{ display: 'block', marginTop: '8px', cursor: 'pointer' }}
        />
        <small style={{ color: '#666', fontSize: '0.85em', display: 'block', marginTop: '5px' }}>
          💡 Image will be added to the current {selectedPart} canvas
        </small>
      </div>

      <div className="info-box">
        <h4>Instructions:</h4>
        <ul>
          <li>Select a mug part to customize individually</li>
          <li>Click on the 3D mug to select parts</li>
          <li>Use the design canvas to add text and shapes</li>
          <li>Upload custom images as designs</li>
          <li>Rotate the 3D mug to preview</li>
        </ul>
      </div>
    </div>
  )
}
