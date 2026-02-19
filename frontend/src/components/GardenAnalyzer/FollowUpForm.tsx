import { useState } from 'react';

interface FollowUpFormProps {
  questions: string[];
  onSubmit: (answers: string[]) => void;
  isLoading: boolean;
}

export default function FollowUpForm({ questions, onSubmit, isLoading }: FollowUpFormProps) {
  const [answers, setAnswers] = useState<string[]>(questions.map(() => ''));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(answers);
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mx-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">🤔</span>
        <h3 className="font-semibold text-amber-900">A few more details would help!</h3>
      </div>
      <p className="text-sm text-amber-800 mb-4">
        To give you the best recommendations, please answer these quick questions:
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        {questions.map((question, index) => (
          <div key={index}>
            <label className="block text-sm font-medium text-amber-900 mb-1">
              {question}
            </label>
            <input
              type="text"
              value={answers[index]}
              onChange={(e) => {
                const newAnswers = [...answers];
                newAnswers[index] = e.target.value;
                setAnswers(newAnswers);
              }}
              className="w-full rounded-lg border border-amber-300 bg-white p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              placeholder="Your answer..."
              disabled={isLoading}
            />
          </div>
        ))}
        <button
          type="submit"
          disabled={isLoading || answers.every((a) => !a.trim())}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analyzing...
            </>
          ) : (
            '✓ Get My Garden Plan'
          )}
        </button>
      </form>
    </div>
  );
}
