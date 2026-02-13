# 🎨 Mug Customizer

A modern web application for customizing mugs with a 3D viewer and 2D design canvas. Built with **Vite**, **React**, **Three.js**, and **Fabric.js**.

## Features

- **3D Mug Viewer**: Real-time 3D visualization of the mug model using Three.js
- **Color Customization**: Choose from preset colors or pick any custom color
- **Design Canvas**: Create custom designs with text, shapes, and images using Fabric.js
- **Responsive Design**: Works seamlessly on different screen sizes
- **Real-time Preview**: See changes instantly as you customize

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
   ```bash
   cd mug-customizer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. **Important**: Copy your mug model file to the public directory:
   ```bash
   mkdir -p public/models
   cp ../models/MUG.glb public/models/
   ```

### Running the Development Server

Start the development server:
```bash
npm run dev
```

The application will automatically open in your browser at `http://localhost:3000`

### Building for Production

Create an optimized production build:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Usage

1. **Change Mug Color**:
   - Click on a preset color in the color palette
   - Or use the color picker for custom colors

2. **Design Canvas**:
   - Click "Add Text" to add editable text
   - Click "Add Circle" to add circular shapes
   - Click "Add Shape" to add rectangles
   - Drag and modify elements on the canvas
   - Click "Clear" to start over

3. **Upload Images**:
   - Use the "Upload Design Image" input to add custom designs

4. **Preview**:
   - The 3D mug rotates automatically
   - All color changes are reflected in real-time

## File Structure

```
mug-customizer/
├── src/
│   ├── components/
│   │   ├── MugViewer.jsx      # 3D mug viewer with Three.js
│   │   ├── DesignCanvas.jsx   # 2D design editor with Fabric.js
│   │   └── Controls.jsx       # Color and upload controls
│   ├── App.jsx                # Main application component
│   ├── App.css                # Application styles
│   ├── main.jsx               # React entry point
│   └── index.css              # Global styles
├── public/
│   └── models/
│       └── MUG.glb            # 3D mug model (place your model here)
├── index.html                 # HTML template
├── package.json               # Project dependencies
├── vite.config.js             # Vite configuration
└── README.md                  # This file
```

## Technologies Used

- **Vite**: Next-generation build tool
- **React**: UI framework
- **Three.js**: 3D graphics library
- **Fabric.js**: 2D canvas library
- **CSS3**: Modern styling

## Troubleshooting

### Model not loading?
- Ensure the MUG.glb file is in `public/models/`
- Check the file path in MugViewer.jsx matches your setup

### Canvas not rendering?
- Ensure browser supports WebGL
- Check browser console for errors

### Build errors?
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`

## Future Enhancements

- [ ] Export customized mug as 3D file
- [ ] Multiple mug styles
- [ ] Pattern library
- [ ] Undo/redo functionality
- [ ] Save designs to library
- [ ] AR preview

## License

MIT License

## Support

For issues or questions, check the console logs and ensure all files are properly placed.
