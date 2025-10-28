import { useEffect, useRef, useState } from 'react';
import type { LetterSubstitution } from '../../shared/types/models';

interface DrawingCanvasProps {
  width: number;
  height: number;
  timeLimit: number; // seconds
  wordPart: string;
  substitution?: LetterSubstitution;
  onComplete: (svgData: string) => void;
  onTimeout: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface Path {
  points: Point[];
  tool: 'pen' | 'eraser';
}

export const DrawingCanvas = ({
  width,
  height,
  timeLimit,
  wordPart,
  substitution,
  onComplete,
  onTimeout,
}: DrawingCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState<'pen' | 'eraser'>('pen');
  const [paths, setPaths] = useState<Path[]>([]);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining <= 0) {
      onTimeout();
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, onTimeout]);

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
    }

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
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

  const clear = () => {
    setPaths([]);
    setCurrentPath([]);
  };

  const undo = () => {
    setPaths((prev) => prev.slice(0, -1));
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
    <div className="flex flex-col gap-4 max-w-full">
      {/* Instructions */}
      <div className="text-center px-2">
        <h3 className="text-lg font-bold">Draw: {wordPart}</h3>
        {substitution && (
          <p className="text-sm text-gray-600 mt-1">{substitution.display}</p>
        )}
        <p className="text-sm text-gray-500 mt-2">
          Time remaining: {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
        </p>
      </div>

      {/* Canvas Container - Responsive */}
      <div className="border-2 border-gray-300 rounded-lg overflow-hidden mx-auto w-full max-w-md" style={{ touchAction: 'none' }}>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="touch-none cursor-crosshair w-full h-auto block"
          style={{ touchAction: 'none', maxWidth: '100%', height: 'auto' }}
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

      {/* Tools - Touch-friendly buttons */}
      <div className="flex gap-2 justify-center flex-wrap px-2">
        <button
          className={`px-6 py-3 rounded-lg text-base font-medium min-w-[100px] ${
            currentTool === 'pen'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700'
          }`}
          onClick={() => setCurrentTool('pen')}
        >
          ✏️ Pen
        </button>
        <button
          className={`px-6 py-3 rounded-lg text-base font-medium min-w-[100px] ${
            currentTool === 'eraser'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700'
          }`}
          onClick={() => setCurrentTool('eraser')}
        >
          🧹 Eraser
        </button>
      </div>

      {/* Actions - Touch-friendly buttons */}
      <div className="flex gap-2 justify-center flex-wrap px-2">
        <button
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-base font-medium min-w-[90px]"
          onClick={undo}
          disabled={paths.length === 0}
        >
          Undo
        </button>
        <button
          className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 text-base font-medium min-w-[90px]"
          onClick={clear}
        >
          Clear
        </button>
        <button
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 text-base font-medium min-w-[90px]"
          onClick={handleComplete}
        >
          Done
        </button>
      </div>
    </div>
  );
};
