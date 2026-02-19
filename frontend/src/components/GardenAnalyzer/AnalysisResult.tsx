import type { AnalysisResult as AnalysisResultType } from '../../types';
import GardenGrid from './GardenGrid';

interface AnalysisResultProps {
  result: AnalysisResultType;
  imageDataUrl: string;
  onReset: () => void;
}

function ViabilityBadge({ score }: { score: number }) {
  const getColor = () => {
    if (score >= 7) return { bg: 'bg-green-100', text: 'text-green-800', bar: 'bg-green-500', label: 'Great Spot!' };
    if (score >= 4) return { bg: 'bg-yellow-100', text: 'text-yellow-800', bar: 'bg-yellow-500', label: 'Workable' };
    return { bg: 'bg-red-100', text: 'text-red-800', bar: 'bg-red-500', label: 'Challenging' };
  };
  const { bg, text, bar, label } = getColor();

  return (
    <div className={`${bg} rounded-2xl p-4`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`font-bold text-lg ${text}`}>Viability: {label}</span>
        <span className={`font-bold text-2xl ${text}`}>{score}/10</span>
      </div>
      <div className="bg-white/60 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full ${bar} transition-all duration-700`}
          style={{ width: `${score * 10}%` }}
        />
      </div>
    </div>
  );
}

export default function AnalysisResult({ result, imageDataUrl, onReset }: AnalysisResultProps) {
  return (
    <div className="space-y-4 p-4">
      {/* Image thumbnail */}
      <div className="flex items-center gap-3">
        <img
          src={imageDataUrl}
          alt="Analyzed garden"
          className="w-16 h-16 rounded-xl object-cover shadow"
        />
        <div className="flex-1">
          <h2 className="font-bold text-gray-800">Analysis Complete!</h2>
          <p className="text-sm text-gray-500">Here's your personalized garden plan</p>
        </div>
        <button
          onClick={onReset}
          className="text-sm text-garden-600 font-medium hover:text-garden-800"
        >
          New Analysis
        </button>
      </div>

      {/* Viability score */}
      <ViabilityBadge score={result.viabilityScore} />

      {/* Summary */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-1.5">
          📊 Assessment
        </h3>
        <p className="text-gray-600 text-sm leading-relaxed">{result.summary}</p>
      </div>

      {/* Concerns */}
      {result.concerns.length > 0 && (
        <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
          <h3 className="font-semibold text-orange-800 mb-2 flex items-center gap-1.5">
            ⚠️ Things to Consider
          </h3>
          <ul className="space-y-1.5">
            {result.concerns.map((concern, i) => (
              <li key={i} className="text-sm text-orange-700 flex gap-2">
                <span className="text-orange-400 mt-0.5 flex-shrink-0">•</span>
                <span>{concern}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Garden Grid */}
      {result.layout && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <GardenGrid layout={result.layout} />
        </div>
      )}

      {/* Companion planting notes */}
      {result.companionPlantingNotes && (
        <div className="bg-garden-50 rounded-2xl p-4 border border-garden-100">
          <h3 className="font-semibold text-garden-800 mb-2 flex items-center gap-1.5">
            🌿 Companion Planting Guide
          </h3>
          <p className="text-sm text-garden-700 leading-relaxed">{result.companionPlantingNotes}</p>
        </div>
      )}

      {/* Not viable message */}
      {!result.viable && (
        <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
          <h3 className="font-semibold text-blue-800 mb-2">💡 Alternative Suggestion</h3>
          <p className="text-sm text-blue-700">
            This location may be challenging for growing. Consider raised beds, container gardening, or looking for a sunnier spot. Don't give up — great gardens are made with creativity!
          </p>
        </div>
      )}

      {/* Start over */}
      <button
        onClick={onReset}
        className="w-full border-2 border-garden-300 text-garden-700 font-medium py-3 rounded-xl hover:bg-garden-50 transition-colors"
      >
        📸 Analyze Another Garden
      </button>
    </div>
  );
}
