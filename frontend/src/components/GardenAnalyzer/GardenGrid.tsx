import { useState } from 'react';
import type { GardenLayout, CropCell } from '../../types';

interface GardenGridProps {
  layout: GardenLayout;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function GardenGrid({ layout }: GardenGridProps) {
  const [selectedCell, setSelectedCell] = useState<CropCell | null>(null);

  // Build a lookup map: "row-col" -> CropCell
  const cellMap = new Map<string, CropCell>();
  layout.zones.forEach((zone) => {
    zone.cells.forEach((cell) => {
      cellMap.set(`${cell.row}-${cell.col}`, cell);
    });
  });

  const { rows, cols } = layout.gridSize;

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className="text-base font-semibold text-gray-800">Your Garden Layout</span>
        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
          Tap a cell for details
        </span>
      </div>

      {/* Grid */}
      <div
        className="grid gap-1 w-full"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: rows }, (_, row) =>
          Array.from({ length: cols }, (_, col) => {
            const cell = cellMap.get(`${row}-${col}`);
            if (!cell) {
              return (
                <div
                  key={`${row}-${col}`}
                  className="aspect-square rounded-lg bg-gray-100 border border-gray-200"
                />
              );
            }
            const isSelected = selectedCell?.row === row && selectedCell?.col === col;
            return (
              <button
                key={`${row}-${col}`}
                onClick={() => setSelectedCell(isSelected ? null : cell)}
                className={`
                  aspect-square rounded-lg border-2 flex flex-col items-center justify-center
                  transition-transform active:scale-95 cursor-pointer
                  ${isSelected ? 'scale-105 shadow-lg' : 'hover:scale-102'}
                `}
                style={{
                  backgroundColor: hexToRgba(cell.color, 0.25),
                  borderColor: isSelected ? cell.color : hexToRgba(cell.color, 0.5),
                }}
              >
                <span className="text-lg leading-none">{cell.emoji}</span>
                <span
                  className="text-[9px] font-semibold mt-0.5 leading-tight text-center px-0.5 truncate w-full text-center"
                  style={{ color: cell.color }}
                >
                  {cell.crop.split(' ')[0]}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Selected cell detail */}
      {selectedCell && (
        <div
          className="mt-3 rounded-xl p-3 border-2"
          style={{
            backgroundColor: hexToRgba(selectedCell.color, 0.08),
            borderColor: hexToRgba(selectedCell.color, 0.4),
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">{selectedCell.emoji}</span>
            <span className="font-semibold text-gray-800">{selectedCell.crop}</span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{selectedCell.notes}</p>
        </div>
      )}

      {/* Zone legend */}
      {layout.zones.length > 1 && (
        <div className="mt-4">
          <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Zones</p>
          <div className="flex flex-wrap gap-2">
            {layout.zones.map((zone) => (
              <span
                key={zone.name}
                className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full"
              >
                {zone.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
