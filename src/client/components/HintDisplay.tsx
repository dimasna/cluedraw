import type { HintSuggestion } from '../../shared/types/models';

interface HintDisplayProps {
  word: string;
  sketchCount: number;
  hints: HintSuggestion[];
}

export const HintDisplay = ({ word, sketchCount, hints }: HintDisplayProps) => {
  const primaryHints = hints.filter(h => h.type === 'primary');
  const alternativeHints = hints.filter(h => h.type === 'alternative');

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">💡 Hint Suggestions</h3>
      
      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">
          Word: <span className="font-bold text-gray-900">{word}</span>
        </p>
        <p className="text-sm text-gray-600">
          Sketches: <span className="font-bold text-gray-900">{sketchCount}</span>
        </p>
      </div>

      {/* Primary Hints (No Substitutions) */}
      {primaryHints.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Primary Hints (No Substitutions)</h4>
          <div className="space-y-2">
            {primaryHints.map((hint, index) => (
              <div key={`primary-${index}`} className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex flex-wrap gap-2 mb-1">
                  {hint.breakdown.map((part, partIndex) => (
                    <span key={partIndex} className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm font-medium">
                      {part}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-2">{hint.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alternative Hints (With Substitutions) */}
      {alternativeHints.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Alternative Hints (With Substitutions)</h4>
          <div className="space-y-2">
            {alternativeHints.map((hint, index) => (
              <div key={`alt-${index}`} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex flex-wrap gap-2 mb-2">
                  {hint.breakdown.map((part, partIndex) => (
                    <span key={partIndex} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
                      {part}
                    </span>
                  ))}
                </div>
                {hint.substitutions.length > 0 && (
                  <div className="mb-2">
                    <p className="text-xs font-semibold text-gray-700 mb-1">Letter Substitutions:</p>
                    <div className="flex flex-wrap gap-2">
                      {hint.substitutions.map((sub, subIndex) => (
                        <span key={subIndex} className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-mono">
                          {sub.display}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <p className="text-xs text-gray-600">{hint.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {hints.length === 0 && (
        <div className="text-center py-4 text-gray-500">
          <p>No hints available for this word.</p>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-600">
          <span className="font-semibold">Tip:</span> Choose a hint that matches your sketch count. 
          Letter substitutions allow you to draw a different word that sounds similar or looks like the target word part.
        </p>
      </div>
    </div>
  );
};
