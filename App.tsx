import React, { useRef, useEffect, useState } from 'react';
import Toolbar from './components/Toolbar';

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const [color, setColor] = useState('#FF0000'); // Default to red
  const [brushSize, setBrushSize] = useState(10);
  const [isErasing, setIsErasing] = useState(false);

  // This ref stores the latest settings to be accessible inside non-React callbacks like ResizeObserver
  const settingsRef = useRef({ color, brushSize, isErasing });
  useEffect(() => {
    settingsRef.current = { color, brushSize, isErasing };
  });


  // Effect for canvas setup and resizing, runs only once on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvasContainerRef.current;
    if (!canvas || !container) return;

    const context = canvas.getContext('2d');
    if (!context) return;
    contextRef.current = context;

    const resizeCanvas = () => {
      const currentSettings = settingsRef.current; // Get latest settings from ref
      const { width, height } = container.getBoundingClientRect();
      const scale = window.devicePixelRatio;
      
      // Preserve drawing when resizing
      const savedDrawing = context.getImageData(0, 0, context.canvas.width, context.canvas.height);

      canvas.width = width * scale;
      canvas.height = height * scale;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.scale(scale, scale);
      
      // When resizing to a new dimension, `putImageData` can distort.
      // A cleaner approach for a simple app is to start fresh.
      // We'll fill with white and then restore the saved image at the top-left.
      context.fillStyle = 'white';
      context.fillRect(0, 0, width, height);
      context.putImageData(savedDrawing, 0, 0);

      // Re-apply styles because the context is reset on resize
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = currentSettings.color;
      context.lineWidth = currentSettings.brushSize;
      context.globalCompositeOperation = currentSettings.isErasing ? 'destination-out' : 'source-over';
    };

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(container);

    // Initial sizing
    const { width, height } = container.getBoundingClientRect();
    const scale = window.devicePixelRatio;
    canvas.width = width * scale;
    canvas.height = height * scale;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.scale(scale, scale);
    context.fillStyle = 'white';
    context.fillRect(0, 0, width, height);


    return () => {
      observer.disconnect();
    };
  }, []);

  // Effect for updating drawing context styles when state changes
  useEffect(() => {
    const context = contextRef.current;
    if (!context) return;

    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = color;
    context.lineWidth = brushSize;
    context.globalCompositeOperation = isErasing ? 'destination-out' : 'source-over';
  }, [color, brushSize, isErasing]);

  const getEventCoordinates = (e: MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (e instanceof MouseEvent) {
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return null;
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const coords = getEventCoordinates(e.nativeEvent);
    if (!coords || !contextRef.current) return;

    contextRef.current.beginPath();
    contextRef.current.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const stopDrawing = () => {
    if (!contextRef.current) return;
    contextRef.current.closePath();
    setIsDrawing(false);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !contextRef.current) return;

    const coords = getEventCoordinates(e.nativeEvent);
    if (!coords) return;

    contextRef.current.lineTo(coords.x, coords.y);
    contextRef.current.stroke();
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (canvas && context) {
      context.fillStyle = 'white';
      // Use clientWidth/Height because the context is already scaled
      context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = 'رسمتي-الجميلة.png';
      link.click();
    }
  };


  return (
    <div className="flex flex-col w-screen h-screen overflow-hidden">
      <div ref={canvasContainerRef} className="flex-grow relative bg-white">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseUp={stopDrawing}
          onMouseMove={draw}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchEnd={stopDrawing}
          onTouchMove={draw}
          className="absolute top-0 left-0 w-full h-full"
          aria-label="لوحة الرسم"
        />
      </div>
      <Toolbar
        color={color}
        setColor={setColor}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        isErasing={isErasing}
        setIsErasing={setIsErasing}
        onClear={handleClearCanvas}
        onDownload={handleDownload}
      />
    </div>
  );
};

export default App;