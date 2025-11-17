import React from 'react';
import { BrushIcon, EraserIcon, TrashIcon, DownloadIcon } from './Icons';

interface ToolbarProps {
  color: string;
  setColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  isErasing: boolean;
  setIsErasing: (isErasing: boolean) => void;
  onClear: () => void;
  onDownload: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  color,
  setColor,
  brushSize,
  setBrushSize,
  isErasing,
  setIsErasing,
  onClear,
  onDownload,
}) => {
  return (
    <div className="h-[5vh] min-h-[55px] w-full bg-white/80 backdrop-blur-sm shadow-[0_-4px_12px_rgba(0,0,0,0.08)] px-3 py-2 flex items-center justify-center gap-3 md:gap-4">
      
      {/* Tools */}
      <button
        onClick={() => setIsErasing(false)}
        className={`p-2 rounded-full transition-colors ${!isErasing ? 'bg-blue-200 ring-2 ring-blue-500' : 'bg-gray-100 hover:bg-gray-200'}`}
        aria-label="أداة الرسم"
      >
        <BrushIcon className="w-5 h-5 md:w-6 md:h-6 text-gray-700" />
      </button>
      <button
        onClick={() => setIsErasing(true)}
        className={`p-2 rounded-full transition-colors ${isErasing ? 'bg-blue-200 ring-2 ring-blue-500' : 'bg-gray-100 hover:bg-gray-200'}`}
        aria-label="ممحاة"
      >
        <EraserIcon className="w-5 h-5 md:w-6 md:h-6 text-gray-700" />
      </button>

      {/* Separator */}
      <div className="h-full w-[2px] bg-gray-200 rounded-full"></div>

      {/* Color Picker */}
      <div className="relative w-8 h-8 md:w-9 md:h-9" aria-label="اختر لونا">
        <div 
          className="w-full h-full rounded-full cursor-pointer transition-transform transform hover:scale-110 border-2 border-gray-300 pointer-events-none"
          style={{ backgroundColor: color }}
        />
        <input
          type="color"
          value={color}
          onChange={(e) => {
            setColor(e.target.value);
            setIsErasing(false);
          }}
          className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
          aria-label="منتقي الألوان"
        />
      </div>


      {/* Brush Size */}
      <div className="flex items-center gap-2">
         <div className="w-1 h-1 rounded-full bg-gray-400"></div>
        <input
          type="range"
          min="2"
          max="50"
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-24 md:w-32 cursor-pointer"
          aria-label="حجم الفرشاة"
        />
        <div className="w-4 h-4 rounded-full bg-gray-400"></div>
      </div>
      
      {/* Separator */}
      <div className="h-full w-[2px] bg-gray-200 rounded-full"></div>

      {/* Actions */}
      <button onClick={onClear} className="p-2 bg-red-100 hover:bg-red-200 rounded-full transition-transform transform hover:scale-110" aria-label="مسح الكل">
        <TrashIcon className="w-5 h-5 md:w-6 md:h-6 text-red-600" />
      </button>
      <button onClick={onDownload} className="p-2 bg-green-100 hover:bg-green-200 rounded-full transition-transform transform hover:scale-110" aria-label="تحميل الرسمة">
        <DownloadIcon className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
      </button>
    </div>
  );
};

export default Toolbar;
