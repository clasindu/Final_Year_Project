import React, { useState, useEffect } from 'react';

const PPVDataDisplay = ({ onBack, data }) => {
  const [battersPPV, setBattersPPV] = useState([]);
  const [bowlersPPV, setBowlersPPV] = useState([]);
  const [battersPPVGrounds, setBattersPPVGrounds] = useState([]);
  const [battersPPVPitches, setBattersPPVPitches] = useState([]);
  const [bowlersPPVGrounds, setBowlersPPVGrounds] = useState([]);
  const [bowlersPPVPitches, setBowlersPPVPitches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Use the data passed from App.js and normalize the Player/Players column
    if (data) {
      const normalizeData = (arr) => {
        return arr.map(item => ({
          ...item,
          Player: item.Player || item.Players
        }));
      };

      setBattersPPV(normalizeData(data.battersPPV || []));
      setBowlersPPV(normalizeData(data.bowlersPPV || []));
      setBattersPPVGrounds(normalizeData(data.battersPPVGrounds || []));
      setBattersPPVPitches(normalizeData(data.battersPPVPitches || []));
      setBowlersPPVGrounds(normalizeData(data.bowlersPPVGrounds || []));
      setBowlersPPVPitches(normalizeData(data.bowlersPPVPitches || []));
      setLoading(false);
    }
  }, [data]);

  const formatPPV = (value) => {
    if (value === null || value === undefined || value === '') return 'N/A';
    return (parseFloat(value) * 100).toFixed(2);
  };

  const getColorClasses = (colorScheme) => {
    const schemes = {
      green: {
        title: 'text-green-700',
        border: 'border-green-300',
        headerBg: 'bg-gradient-to-r from-green-600 to-green-700',
        hoverBg: 'hover:bg-green-50'
      },
      blue: {
        title: 'text-blue-700',
        border: 'border-blue-300',
        headerBg: 'bg-gradient-to-r from-blue-600 to-blue-700',
        hoverBg: 'hover:bg-blue-50'
      },
      primary: {
        title: 'text-primary-700',
        border: 'border-primary-300',
        headerBg: 'bg-gradient-to-r from-primary-600 to-primary-700',
        hoverBg: 'hover:bg-primary-50'
      }
    };
    return schemes[colorScheme] || schemes.primary;
  };

  const renderTable = (title, data, columns, colorScheme = 'primary') => {
    const colors = getColorClasses(colorScheme);

    if (!data || data.length === 0) {
      return (
        <div className="mb-8">
          <h3 className={`text-xl font-bold ${colors.title} mb-4`}>{title}</h3>
          <p className="text-gray-500">No data available</p>
        </div>
      );
    }

    return (
      <div className="mb-8">
        <h3 className={`text-xl font-bold ${colors.title} mb-4`}>{title}</h3>
        <div className={`overflow-x-auto rounded-lg border-2 ${colors.border}`}>
          <table className="w-full">
            <thead className={`${colors.headerBg} text-white`}>
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">#</th>
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-3 text-left text-sm font-semibold">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map((row, idx) => (
                <tr key={idx} className={`${colors.hoverBg} transition-colors`}>
                  <td className="px-4 py-3 text-sm text-gray-600">{idx + 1}</td>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-sm text-gray-900">
                      {col.format ? col.format(row[col.key]) : row[col.key] || 'N/A'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading PPV data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-primary-800">Player Performance Values (PPV)</h2>
        <button
          onClick={onBack}
          className="px-6 py-2 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all shadow-md"
        >
          ← Back to Results
        </button>
      </div>

      <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-gray-700">
          <strong>Note:</strong> All Normalized PPV values are displayed as percentages (multiplied by 100).
          Higher values indicate better predicted performance.
        </p>
      </div>

      {/* Top Section: Batters and Bowlers PPV */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div>
          {renderTable(
            'Batters PPV',
            battersPPV,
            [
              { key: 'Player', label: 'Player Name' },
              { key: 'Normalized_PPV', label: 'PPV (%)', format: formatPPV }
            ],
            'green'
          )}
        </div>
        <div>
          {renderTable(
            'Bowlers PPV',
            bowlersPPV,
            [
              { key: 'Player', label: 'Player Name' },
              { key: 'Normalized_PPV', label: 'PPV (%)', format: formatPPV }
            ],
            'blue'
          )}
        </div>
      </div>

      {/* Bottom Section: Ground and Pitch PPVs */}
      <h2 className="text-2xl font-bold text-primary-800 mb-6 mt-12">Ground-Specific PPV</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div>
          {renderTable(
            'Batters PPV by Ground',
            battersPPVGrounds,
            [
              { key: 'Player', label: 'Player Name' },
              { key: 'Ground', label: 'Ground' },
              { key: 'Normalized_PPV', label: 'PPV (%)', format: formatPPV }
            ],
            'green'
          )}
        </div>
        <div>
          {renderTable(
            'Bowlers PPV by Ground',
            bowlersPPVGrounds,
            [
              { key: 'Player', label: 'Player Name' },
              { key: 'Ground', label: 'Ground' },
              { key: 'Normalized_PPV', label: 'PPV (%)', format: formatPPV }
            ],
            'blue'
          )}
        </div>
      </div>

      <h2 className="text-2xl font-bold text-primary-800 mb-6 mt-12">Pitch-Specific PPV</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          {renderTable(
            'Batters PPV by Pitch',
            battersPPVPitches,
            [
              { key: 'Player', label: 'Player Name' },
              { key: 'Pitch', label: 'Pitch Type' },
              { key: 'Normalized_PPV', label: 'PPV (%)', format: formatPPV }
            ],
            'green'
          )}
        </div>
        <div>
          {renderTable(
            'Bowlers PPV by Pitch',
            bowlersPPVPitches,
            [
              { key: 'Player', label: 'Player Name' },
              { key: 'Pitch', label: 'Pitch Type' },
              { key: 'Normalized_PPV', label: 'PPV (%)', format: formatPPV }
            ],
            'blue'
          )}
        </div>
      </div>
    </div>
  );
};

export default PPVDataDisplay;
