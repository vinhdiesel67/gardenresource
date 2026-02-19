import { useGardenAnalysis } from '../../hooks/useGardenAnalysis';
import ImageUploader from './ImageUploader';
import AnalysisResult from './AnalysisResult';
import FollowUpForm from './FollowUpForm';

export default function GardenAnalyzer() {
  const { status, result, error, imageDataUrl, setImage, analyze, answerFollowUp, reset } =
    useGardenAnalysis();

  return (
    <div>
      {/* Intro header */}
      {status === 'idle' && (
        <div className="px-4 pt-4 pb-2">
          <h2 className="text-xl font-bold text-gray-800">Garden Analysis</h2>
          <p className="text-gray-500 text-sm mt-1">
            Upload a photo of your space and get an AI-powered planting plan with companion planting recommendations.
          </p>
        </div>
      )}

      {/* Loading state */}
      {status === 'loading' && (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="text-6xl mb-4 animate-bounce">🌱</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Analyzing your garden...
          </h3>
          <p className="text-gray-500 text-sm max-w-xs">
            Our AI is studying your space, sunlight conditions, and planning the perfect crop layout for you.
          </p>
        </div>
      )}

      {/* Error state */}
      {status === 'error' && (
        <div className="m-4 bg-red-50 border border-red-200 rounded-2xl p-4">
          <h3 className="font-semibold text-red-800 mb-1">Analysis Failed</h3>
          <p className="text-sm text-red-600 mb-3">{error}</p>
          <button
            onClick={reset}
            className="text-sm font-medium text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Image uploader (idle or error) */}
      {(status === 'idle' || status === 'error') && (
        <ImageUploader
          onImageSelected={setImage}
          imageDataUrl={imageDataUrl}
          onAnalyze={(details) => void analyze(details)}
          isLoading={false}
          onReset={reset}
        />
      )}

      {/* Follow-up questions */}
      {status === 'needsMoreInfo' && result && (
        <>
          {imageDataUrl && (
            <div className="px-4 pt-4">
              <img
                src={imageDataUrl}
                alt="Garden"
                className="w-full max-h-48 object-cover rounded-2xl shadow"
              />
            </div>
          )}
          <div className="px-0 pt-4">
            <FollowUpForm
              questions={result.questions}
              onSubmit={answerFollowUp}
              isLoading={false}
            />
          </div>
        </>
      )}

      {/* Results */}
      {status === 'done' && result && imageDataUrl && (
        <AnalysisResult result={result} imageDataUrl={imageDataUrl} onReset={reset} />
      )}
    </div>
  );
}
