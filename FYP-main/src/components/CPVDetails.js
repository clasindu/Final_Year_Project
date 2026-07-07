import React from 'react';

const CPVDetails = ({ results, onBack }) => {
  if (!results) return null;

  const { batterCPV, bowlerCPV } = results;

  const formatCPV = (value) => (value * 100).toFixed(2);

  // Convert batterCPV object to sorted array
  const battersArray = Object.entries(batterCPV || {})
    .map(([name, data]) => ({
      name,
      cpv: data.cpv,
      type: data.type,
      h2hi: data.h2hi,
      ppv: data.ppv
    }))
    .sort((a, b) => b.cpv - a.cpv);

  // Convert bowlerCPV object to sorted array
  const bowlersArray = Object.entries(bowlerCPV || {})
    .map(([name, data]) => ({
      name,
      cpv: data.cpv,
      type: data.type,
      h2hi: data.h2hi,
      ppv: data.ppv
    }))
    .sort((a, b) => b.cpv - a.cpv);

  // Group batters by type
  const battersByType = {
    open_batting: battersArray.filter(p => p.type === 'open_batting'),
    middle_order: battersArray.filter(p => p.type === 'middle_order'),
    wicket_keeper: battersArray.filter(p => p.type === 'wicket_keeper'),
    all_rounder: battersArray.filter(p => p.type === 'all_rounder')
  };

  // Group bowlers by type
  const bowlersByType = {
    fast: bowlersArray.filter(p => p.type === 'fast'),
    spin: bowlersArray.filter(p => p.type === 'spin'),
    all_rounder: bowlersArray.filter(p => p.type === 'all_rounder')
  };

  const renderPlayerTable = (players, title) => {
    if (!players || players.length === 0) return null;

    return (
      <div className="mb-6">
        <h4 className="text-lg font-bold text-primary-700 mb-3 capitalize">
          {title.replace(/_/g, ' ')}
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary-600 text-white">
                <th className="px-4 py-3 text-left font-semibold">Rank</th>
                <th className="px-4 py-3 text-left font-semibold">Player Name</th>
                <th className="px-4 py-3 text-center font-semibold">CPV</th>
                <th className="px-4 py-3 text-center font-semibold">H2HI</th>
                <th className="px-4 py-3 text-center font-semibold">PPV</th>
              </tr>
            </thead>
            <tbody>
              {players.map((player, idx) => (
                <tr 
                  key={idx} 
                  className={`border-b border-primary-100 ${
                    idx % 2 === 0 ? 'bg-blue-50' : 'bg-white'
                  } hover:bg-blue-100 transition-colors`}
                >
                  <td className="px-4 py-3 font-semibold text-primary-800">
                    #{idx + 1}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {player.name}
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-primary-600">
                    {formatCPV(player.cpv)}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-700">
                    {formatCPV(player.h2hi)}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-700">
                    {formatCPV(player.ppv)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-primary-800">
          Complete CPV Analysis - All Players
        </h2>
        <button
          onClick={onBack}
          className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors shadow-md"
        >
          ← Back to Squad
        </button>
      </div>

      <div className="mb-6 p-4 bg-primary-50 rounded-lg">
        <h3 className="font-semibold text-primary-800 mb-2">Understanding the Rankings</h3>
        <p className="text-sm text-gray-700 mb-2">
          <strong>CPV (Combined Performance Value):</strong> Overall score = 50% H2HI + 50% PPV
        </p>
        <p className="text-sm text-gray-700 mb-2">
          <strong>H2HI (Head-to-Head Index):</strong> Performance against selected India squad
        </p>
        <p className="text-sm text-gray-700">
          <strong>PPV (Player Performance Value):</strong> Overall performance adjusted for ground and pitch
        </p>
      </div>

      {/* Batting Analysis */}
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-primary-800 mb-4 pb-2 border-b-2 border-primary-300">
          Batting CPV Rankings
        </h3>
        
        {renderPlayerTable(battersByType.open_batting, 'Open Batting')}
        {renderPlayerTable(battersByType.middle_order, 'Middle Order')}
        {renderPlayerTable(battersByType.wicket_keeper, 'Wicket Keeper')}
        {renderPlayerTable(battersByType.all_rounder, 'All-Rounder (Batting)')}
      </div>

      {/* Bowling Analysis */}
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-primary-800 mb-4 pb-2 border-b-2 border-primary-300">
          Bowling CPV Rankings
        </h3>
        
        {renderPlayerTable(bowlersByType.fast, 'Fast Bowlers')}
        {renderPlayerTable(bowlersByType.spin, 'Spin Bowlers')}
        {renderPlayerTable(bowlersByType.all_rounder, 'All-Rounder (Bowling)')}
      </div>

      <div className="text-center">
        <button
          onClick={onBack}
          className="px-8 py-3 bg-primary-600 text-white text-lg font-semibold rounded-lg hover:bg-primary-700 transition-colors shadow-lg"
        >
          ← Back to Selected Squad
        </button>
      </div>
    </div>
  );
};

export default CPVDetails;