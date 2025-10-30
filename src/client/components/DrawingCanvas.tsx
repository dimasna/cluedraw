import { useEffect, useRef, useState } from 'react';
import type { LetterSubstitution, HintSuggestion } from '../../shared/types/models';

interface DrawingCanvasProps {
  width: number;
  height: number;
  wordPart: string;
  substitution?: LetterSubstitution;
  hints: HintSuggestion[];
  currentSketchIndex: number;
  totalSketches: number;
  initialPaths: Path[];
  onComplete: (svgData: string) => void;
  onAddSketch: () => void;
  onPrevSketch: (currentSvgData: string, paths: Path[]) => void;
  onNextSketch: (currentSvgData: string, paths: Path[]) => void;
  onDeleteSketch: () => void;
}

export interface Point {
  x: number;
  y: number;
}

export interface Path {
  points: Point[];
  tool: 'pen' | 'eraser';
}

export const DrawingCanvas = ({
  width,
  height,
  wordPart,
  substitution,
  hints,
  currentSketchIndex,
  totalSketches,
  initialPaths,
  onComplete,
  onAddSketch,
  onPrevSketch,
  onNextSketch,
  onDeleteSketch,
}: DrawingCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState<'pen' | 'eraser'>('pen');
  const [paths, setPaths] = useState<Path[]>(initialPaths);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);

  // Load initial paths when sketch changes
  useEffect(() => {
    setPaths(initialPaths);
    setCurrentPath([]);
  }, [currentSketchIndex]);

  // Redraw canvas when paths change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);

    // Draw all paths
    paths.forEach((path) => {
      if (path.points.length < 2) return;

      ctx.beginPath();
      ctx.moveTo(path.points[0]!.x, path.points[0]!.y);

      for (let i = 1; i < path.points.length; i++) {
        const point = path.points[i];
        if (point) {
          ctx.lineTo(point.x, point.y);
        }
      }

      if (path.tool === 'pen') {
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3;
      } else {
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 20;
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    });

    // Draw current path
    if (currentPath.length > 0) {
      ctx.beginPath();
      ctx.moveTo(currentPath[0]!.x, currentPath[0]!.y);

      for (let i = 1; i < currentPath.length; i++) {
        const point = currentPath[i];
        if (point) {
          ctx.lineTo(point.x, point.y);
        }
      }

      if (currentTool === 'pen') {
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3;
      } else {
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 20;
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }, [paths, currentPath, currentTool, width, height]);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;

    if ('touches' in e) {
      const touch = e.touches[0];
      if (touch) {
        return {
          x: (touch.clientX - rect.left) * scaleX,
          y: (touch.clientY - rect.top) * scaleY,
        };
      }
      return { x: 0, y: 0 };
    }

    const mouseEvent = e as React.MouseEvent;
    return {
      x: (mouseEvent.clientX - rect.left) * scaleX,
      y: (mouseEvent.clientY - rect.top) * scaleY,
    };
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    // Prevent default touch behaviors (scrolling, zooming)
    e.preventDefault();
    e.stopPropagation();
    
    setIsDrawing(true);
    const point = getCoordinates(e);
    setCurrentPath([point]);
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    // Prevent default touch behaviors (scrolling, zooming)
    e.preventDefault();
    e.stopPropagation();
    
    if (!isDrawing) return;

    const point = getCoordinates(e);
    setCurrentPath((prev) => [...prev, point]);
  };

  const handleEnd = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentPath.length > 0) {
      setPaths((prev) => [...prev, { points: currentPath, tool: currentTool }]);
      setCurrentPath([]);
    }
  };

  const exportSVG = (): string => {
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="white"/>`;

    paths.forEach((path) => {
      if (path.points.length < 2) return;

      const pathData = path.points
        .map((point, i) => {
          if (i === 0) return `M ${point.x} ${point.y}`;
          return `L ${point.x} ${point.y}`;
        })
        .join(' ');

      const strokeColor = path.tool === 'pen' ? 'black' : 'white';
      const strokeWidth = path.tool === 'pen' ? 3 : 20;

      svg += `<path d="${pathData}" stroke="${strokeColor}" stroke-width="${strokeWidth}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    });

    svg += '</svg>';
    return svg;
  };

  const handleComplete = () => {
    const svgData = exportSVG();
    onComplete(svgData);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-gradient-to-b from-[#FFF8F0] to-white">
      {/* Horizontal scrollable hints at the top */}
      <div className="flex-shrink-0 px-4 py-2 bg-white border-b border-[#EDEFF1] shadow-sm">
        <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
          {hints.map((hint, index) => (
            <div
              key={index}
              className="flex-shrink-0 px-3 py-2 bg-white border-2 border-[#EDEFF1] rounded-xl shadow-md hover:border-[#FF4500] transition-colors"
            >
              <div className="text-xs font-bold text-[#FF4500] mb-1">
                {hint.type === 'primary' ? '⭐ Primary' : '💡 Alternative'}
              </div>
              <div className="flex gap-1 text-sm font-semibold whitespace-nowrap text-gray-900">
                {hint.breakdown.map((part, partIndex) => (
                  <span key={partIndex}>
                    {part}
                    {partIndex < hint.breakdown.length - 1 && <span className="text-[#FF4500]"> + </span>}
                  </span>
                ))}
              </div>
              {hint.substitutions.length > 0 && (
                <div className="text-xs text-gray-600 mt-1">
                  {hint.substitutions.map((sub, subIndex) => (
                    <span key={subIndex}>
                      {sub.display}
                      {subIndex < hint.substitutions.length - 1 && ', '}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Canvas Container with overlays */}
      <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="relative w-full max-w-md aspect-square">
          {/* Canvas */}
          <div className="absolute inset-0 border-4 border-[#FF4500] rounded-xl overflow-hidden bg-white shadow-lg" style={{ touchAction: 'none' }}>
            <canvas
              ref={canvasRef}
              width={width}
              height={height}
              className="touch-none cursor-crosshair w-full h-full block"
              style={{ touchAction: 'none' }}
              onMouseDown={handleStart}
              onMouseMove={handleMove}
              onMouseUp={handleEnd}
              onMouseLeave={handleEnd}
              onTouchStart={handleStart}
              onTouchMove={handleMove}
              onTouchEnd={handleEnd}
              onTouchCancel={handleEnd}
            />
          </div>

          {/* Tool buttons overlay - Top Left */}
          <div className="absolute top-2 left-2 flex gap-2 pointer-events-auto z-10">
            <button
              className={`w-12 h-12 rounded-xl shadow-lg flex items-center justify-center text-xl transition-all ${
                currentTool === 'pen'
                  ? 'bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white scale-110'
                  : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-[#FF4500]'
              }`}
              onClick={() => setCurrentTool('pen')}
            >
              ✏️
            </button>
            <button
              className={`w-12 h-12 rounded-xl shadow-lg flex items-center justify-center text-xl transition-all ${
                currentTool === 'eraser'
                  ? 'bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white scale-110'
                  : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-[#FF4500]'
              }`}
              onClick={() => setCurrentTool('eraser')}
            >
              🧹
            </button>
          </div>

          {/* Sketch navigation - Above canvas */}
          <div className="absolute -top-12 left-0 right-0 flex items-center justify-between px-2">
            <button
              className="w-10 h-10 rounded-xl bg-white border-2 border-gray-300 shadow-md flex items-center justify-center text-xl disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#FF4500] hover:scale-110 transition-all"
              onClick={() => onPrevSketch(exportSVG(), paths)}
              disabled={currentSketchIndex === 0}
            >
              ←
            </button>
            <div className="text-sm font-bold text-gray-900 bg-white px-3 py-1 rounded-full shadow-md border-2 border-[#EDEFF1]">
              Sketch {currentSketchIndex + 1} of {totalSketches}
            </div>
            <button
              className="w-10 h-10 rounded-xl bg-white border-2 border-gray-300 shadow-md flex items-center justify-center text-xl disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#FF4500] hover:scale-110 transition-all"
              onClick={() => onNextSketch(exportSVG(), paths)}
              disabled={currentSketchIndex === totalSketches - 1}
            >
              →
            </button>
          </div>

          {/* Delete sketch button - Below canvas on right */}
          <div className="absolute -bottom-12 right-0">
            <button
              className="px-4 py-2 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-transform text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={onDeleteSketch}
              disabled={totalSketches <= 1}
            >
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>

      {/* Bottom action buttons */}
      <div className="flex-shrink-0 px-4 py-3 bg-white border-t border-[#EDEFF1] flex gap-3">
        <button
          className="px-6 py-3 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl font-semibold text-base shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-transform"
          onClick={onAddSketch}
          disabled={totalSketches >= 4}
        >
          ➕ Add Sketch
        </button>
        <button
          className="flex-1 px-6 py-3 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl font-semibold text-base shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-transform"
          onClick={handleComplete}
          disabled={paths.length === 0}
        >
          Done
        </button>
      </div>
    </div>
  );
};
