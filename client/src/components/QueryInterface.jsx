import React, { useState } from 'react';
import { Send, Loader2, MapPin, DollarSign } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

function QueryInterface() {
  const [query, setQuery] = useState('');
  const [jurisdiction, setJurisdiction] = useState('United States');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const jurisdictions = [
    'United States',
    'California',
    'New York',
    'Texas',
    'Florida',
    'Illinois',
    'Pennsylvania',
    'Ohio',
    'Georgia',
    'North Carolina',
    'Michigan'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await axios.post(`${API_BASE_URL}/queries`, {
        queryString: query,
        jurisdiction,
        farcasterId: 'demo-user',
        walletAddress: '0x0000000000000000000000000000000000000000'
      });

      setResponse(result.data.query);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get legal advice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Query Form */}
      <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="jurisdiction" className="block text-sm font-medium text-white mb-2">
              <MapPin className="inline h-4 w-4 mr-1" />
              Your Location/Jurisdiction
            </label>
            <select
              id="jurisdiction"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
            >
              {jurisdictions.map((j) => (
                <option key={j} value={j} className="bg-gray-800 text-white">
                  {j}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="query" className="block text-sm font-medium text-white mb-2">
              Describe Your Legal Situation
            </label>
            <textarea
              id="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Example: My landlord is trying to evict me without proper notice. What are my rights?"
              rows={4}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 resize-none"
              maxLength={1000}
            />
            <div className="text-right text-white/60 text-sm mt-1">
              {query.length}/1000 characters
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center text-white/80 text-sm">
              <DollarSign className="h-4 w-4 mr-1" />
              <span>Cost: $0.01 per query</span>
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="flex items-center space-x-2 px-6 py-2 bg-white text-gray-900 rounded-md font-medium hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{loading ? 'Getting Advice...' : 'Get Legal Advice'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 mb-8">
          <p className="text-red-200">{error}</p>
        </div>
      )}

      {/* Response Display */}
      {response && (
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
          <div className="mb-4">
            <h3 className="text-xl font-semibold text-white mb-2">Legal Guidance</h3>
            <div className="flex items-center space-x-4 text-white/60 text-sm">
              <span>Jurisdiction: {response.jurisdiction}</span>
              <span>•</span>
              <span>Generated: {new Date(response.timestamp).toLocaleString()}</span>
            </div>
          </div>

          {response.response && (
            <div className="space-y-6">
              {/* Summary */}
              {response.response.summary && (
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Summary</h4>
                  <p className="text-white/90 leading-relaxed">{response.response.summary}</p>
                </div>
              )}

              {/* Detailed Information */}
              {response.response.detailedInfo && (
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Detailed Information</h4>
                  <div className="text-white/90 leading-relaxed whitespace-pre-wrap">
                    {response.response.detailedInfo}
                  </div>
                </div>
              )}

              {/* Actionable Steps */}
              {response.response.actionableSteps && response.response.actionableSteps.length > 0 && (
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Next Steps</h4>
                  <ul className="space-y-2">
                    {response.response.actionableSteps.map((step, index) => (
                      <li key={index} className="flex items-start space-x-2 text-white/90">
                        <span className="flex-shrink-0 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-medium">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Resources */}
              {response.response.resources && response.response.resources.length > 0 && (
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Helpful Resources</h4>
                  <div className="space-y-2">
                    {response.response.resources.map((resource, index) => (
                      <div key={index} className="flex items-center space-x-2 text-white/90">
                        <span className="w-2 h-2 bg-white/60 rounded-full"></span>
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-white underline"
                        >
                          {resource.title}
                        </a>
                        <span className="text-white/60 text-sm">({resource.type})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Disclaimer */}
          <div className="mt-6 pt-4 border-t border-white/20">
            <p className="text-white/60 text-sm">
              <strong>Disclaimer:</strong> This is general legal information, not legal advice. 
              Consult with a qualified attorney for specific legal matters.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default QueryInterface;
