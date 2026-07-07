import React, { useState, useEffect } from 'react';

const ResultsDisplay = ({ results, onViewCPV, selectedPlayers, onSelectedPlayersChange, indiaSquad }) => {
  const [showConfig, setShowConfig] = useState(false);
  const [roles, setRoles] = useState({});
  const [filteredResults, setFilteredResults] = useState(null);

  useEffect(() => {
    fetchRoles();
  }, []);

  useEffect(() => {
    if (results && Object.keys(selectedPlayers).length > 0) {
      const filtered = filterResultsBySelectedPlayers(results, selectedPlayers);
      setFilteredResults(filtered);
    } else {
      setFilteredResults(results);
    }
  }, [results, selectedPlayers]);

  const fetchRoles = async () => {
    try {
      const response = await fetch('/data/roles.csv');
      const csvText = await response.text();
      const lines = csvText.trim().split('\n');
      const rolesData = {};
      
      lines.slice(1).forEach(line => {
        if (line.trim()) { // Skip empty lines
          const [player, slot] = line.split(',');
          if (player && slot) {
            const cleanPlayer = player.trim();
            const cleanSlot = slot.trim();
            if (cleanPlayer && cleanSlot) {
              if (!rolesData[cleanSlot]) rolesData[cleanSlot] = [];
              rolesData[cleanSlot].push(cleanPlayer);
            }
          }
        }
      });
      
      setRoles(rolesData);
      
      // Initialize selected players with all players selected by default if not already set
      if (!selectedPlayers || Object.keys(selectedPlayers).length === 0) {
        const allSelected = {};
        Object.keys(rolesData).forEach(role => {
          rolesData[role].forEach(player => {
            allSelected[player] = true;
          });
        });
        onSelectedPlayersChange(allSelected);
      }
    } catch (error) {
      console.error('Error loading roles:', error);
    }
  };

  const filterResultsBySelectedPlayers = (results, selected) => {
    const filterByRole = (players, targetRole) => {
      if (!players) return [];
      return players.filter(player => {
        const playerName = player.name || player;
        return selected[playerName];
      });
    };

    return {
      batters: {
        open_batting: filterByRole(results.batters?.open_batting, 'open_batting'),
        middle_order: filterByRole(results.batters?.middle_order, 'middle_order'),
        wicket_keeper: filterByRole(results.batters?.wicket_keeper, 'wicket_keeper')
      },
      bowlers: {
        fast: filterByRole(results.bowlers?.fast, 'fast'),
        spin: filterByRole(results.bowlers?.spin, 'spin')
      },
      allRounders: filterByRole(results.allRounders, 'all_rounder')
    };
  };

  const handlePlayerToggle = (player) => {
    onSelectedPlayersChange(prev => ({
      ...prev,
      [player]: !prev[player]
    }));
  };

  const handleRoleToggle = (role, selectAll) => {
    if (roles[role]) {
      const updates = {};
      roles[role].forEach(player => {
        updates[player] = selectAll;
      });
      onSelectedPlayersChange(prev => ({ ...prev, ...updates }));
    }
  };

  const handleResetSlots = () => {
    if (window.confirm('Are you sure you want to reset player selections? This will select all players again.')) {
      const allSelected = {};
      Object.keys(roles).forEach(role => {
        roles[role].forEach(player => {
          allSelected[player] = true;
        });
      });
      onSelectedPlayersChange(allSelected);
    }
  };

  if (!results) return null;

  const displayResults = filteredResults || results;
  const { batters, bowlers, allRounders } = displayResults;

  const formatCPV = (value) => (value * 100).toFixed(2);

  const roleDisplayNames = {
    open_batting: 'Opening Batsmen',
    wicket_keeper: 'Wicket Keepers',
    middle_order: 'Middle Order Batsmen',
    all_rounder: 'All Rounders',
    fast: 'Fast Bowlers',
    spin: 'Spin Bowlers'
  };

  // Helper function to get all SL players with their CPV scores
  const getSLTeamPlayers = () => {
    const players = [];

    // Add batters
    if (batters?.open_batting) {
      batters.open_batting.forEach(player => {
        players.push({ ...player, role: 'Opening Batter' });
      });
    }
    if (batters?.middle_order) {
      batters.middle_order.forEach(player => {
        players.push({ ...player, role: 'Middle Order' });
      });
    }
    if (batters?.wicket_keeper) {
      batters.wicket_keeper.forEach(player => {
        players.push({ ...player, role: 'Wicket Keeper' });
      });
    }

    // Add all-rounders
    if (allRounders) {
      allRounders.forEach(player => {
        players.push({ ...player, role: 'All Rounder' });
      });
    }

    // Add bowlers
    if (bowlers?.fast) {
      bowlers.fast.forEach(player => {
        players.push({ ...player, role: 'Fast Bowler' });
      });
    }
    if (bowlers?.spin) {
      bowlers.spin.forEach(player => {
        players.push({ ...player, role: 'Spin Bowler' });
      });
    }

    return players;
  };

  // Helper function to get India squad as flat array with roles
  const getIndiaSquadPlayers = () => {
    if (!indiaSquad) return [];

    const players = [];
    const roleMapping = {
      open_batting: 'Opening Batter',
      middle_order: 'Middle Order',
      wicket_keeper: 'Wicket Keeper',
      all_rounder: 'All Rounder',
      fast: 'Fast Bowler',
      spin: 'Spin Bowler'
    };

    Object.keys(indiaSquad).forEach(role => {
      if (indiaSquad[role]) {
        indiaSquad[role].forEach(player => {
          if (player) {
            players.push({
              name: player,
              role: roleMapping[role] || role
            });
          }
        });
      }
    });

    return players;
  };

  // Calculate total CPV sum for SL team
  const calculateTotalCPV = (players) => {
    return players.reduce((sum, player) => sum + (player.cpv || 0), 0);
  };

 // NEW
return (
  <div className="bg-white rounded-lg shadow-md p-6 mb-6">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-primary-800">Selected Sri Lanka Squad</h2>
      <div className="flex gap-3">
        <button
          onClick={() => setShowConfig(!showConfig)}
          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md"
        >
          ⚙️ Configure Squad
        </button>
        <button
          onClick={onViewCPV}
          className="px-6 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-md"
        >
          📊 View All CPV Rankings
        </button>
      </div>
    </div>

    {showConfig && (
      <div className="mb-6 p-6 bg-gray-50 rounded-lg border">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-primary-700">Configure Available Players</h3>
          <button
            onClick={handleResetSlots}
            className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold rounded-lg hover:from-red-700 hover:to-red-800 transition-all shadow-md text-sm"
          >
            🔄 Reset Slots
          </button>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Select players to include in squad selection. Only checked players will be considered for the predicted SL squad.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(roles).map(([role, players]) => {
            const selectedCount = players.filter(player => selectedPlayers[player]).length;
            const totalCount = players.length;
            
            return (
              <div key={role} className="border border-primary-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold text-primary-600">
                    {roleDisplayNames[role] || role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </h4>
                  <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
                    {selectedCount}/{totalCount}
                  </span>
                </div>
                
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={() => handleRoleToggle(role, true)}
                    className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                  >
                    Select All
                  </button>
                  <button
                    onClick={() => handleRoleToggle(role, false)}
                    className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    Deselect All
                  </button>
                </div>
                
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {players.map((player, idx) => (
                    <label key={idx} className="flex items-center text-sm cursor-pointer hover:bg-white p-1 rounded">
                      <input
                        type="checkbox"
                        checked={selectedPlayers[player] || false}
                        onChange={() => handlePlayerToggle(player)}
                        className="mr-2 text-primary-600"
                      />
                      <span className={selectedPlayers[player] ? 'text-gray-900' : 'text-gray-500'}>
                        {player}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Batting Section */}
        <div className="border border-primary-200 rounded-lg p-4">
          <h3 className="text-xl font-bold text-primary-700 mb-4 pb-2 border-b-2 border-primary-200">
            Batting Line-up
          </h3>
          
          {batters?.open_batting && batters.open_batting.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-primary-600 mb-2">Opening Batsmen</h4>
              {batters.open_batting.map((player, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded mb-2">
                  <span className="font-medium">{player.name}</span>
                  <span className="text-sm font-bold text-primary-600">
                    CPV: {formatCPV(player.cpv)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {batters?.middle_order && batters.middle_order.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-primary-600 mb-2">Middle Order</h4>
              {batters.middle_order.map((player, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded mb-2">
                  <span className="font-medium">{player.name}</span>
                  <span className="text-sm font-bold text-primary-600">
                    CPV: {formatCPV(player.cpv)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {batters?.wicket_keeper && batters.wicket_keeper.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-primary-600 mb-2">Wicket Keeper</h4>
              {batters.wicket_keeper.map((player, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded mb-2">
                  <span className="font-medium">{player.name} (WK)</span>
                  <span className="text-sm font-bold text-primary-600">
                    CPV: {formatCPV(player.cpv)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bowling Section */}
        <div className="border border-primary-200 rounded-lg p-4">
          <h3 className="text-xl font-bold text-primary-700 mb-4 pb-2 border-b-2 border-primary-200">
            Bowling Attack
          </h3>
          
          {allRounders && allRounders.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-primary-600 mb-2">
                All-Rounder{allRounders.length > 1 ? 's' : ''}
              </h4>
              {allRounders.map((player, idx) => (
                <div key={idx} className="py-2 px-3 bg-green-50 rounded mb-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{player.name}</span>
                    <span className="text-sm font-bold text-primary-600">
                      CPV: {formatCPV(player.cpv)}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1 flex justify-between">
                    <span>Batting: {formatCPV(player.battingCPV)}</span>
                    <span>Bowling: {formatCPV(player.bowlingCPV)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {bowlers?.fast && bowlers.fast.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-primary-600 mb-2">Fast Bowlers</h4>
              {bowlers.fast.map((player, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded mb-2">
                  <span className="font-medium">{player.name}</span>
                  <span className="text-sm font-bold text-primary-600">
                    CPV: {formatCPV(player.cpv)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {bowlers?.spin && bowlers.spin.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-primary-600 mb-2">Spin Bowlers</h4>
              {bowlers.spin.map((player, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded mb-2">
                  <span className="font-medium">{player.name}</span>
                  <span className="text-sm font-bold text-primary-600">
                    CPV: {formatCPV(player.cpv)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Teams Comparison Table */}
      <div className="mt-8 mb-6">
        <h2 className="text-2xl font-bold text-primary-800 mb-6">Team Composition</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Predicted SL Team */}
          <div className="border-2 border-primary-300 rounded-lg overflow-hidden">
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-4 py-3">
              <h3 className="text-xl font-bold">Predicted Sri Lanka XI</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary-800">#</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary-800">Player</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary-800">Role</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-primary-800">CPV</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {getSLTeamPlayers().map((player, idx) => (
                    <tr key={idx} className="hover:bg-primary-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-600">{idx + 1}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{player.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{player.role}</td>
                      <td className="px-4 py-3 text-sm font-bold text-primary-600 text-right">
                        {formatCPV(player.cpv)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-primary-200">
                  <tr>
                    <td colSpan="3" className="px-4 py-3 text-sm font-bold text-primary-800 text-right">
                      Total CPV:
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-primary-800 text-right">
                      {formatCPV(calculateTotalCPV(getSLTeamPlayers()))}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* India Team */}
          <div className="border-2 border-blue-300 rounded-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3">
              <h3 className="text-xl font-bold">India Playing XI</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-blue-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-blue-800">#</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-blue-800">Player</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-blue-800">Role</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {getIndiaSquadPlayers().map((player, idx) => (
                    <tr key={idx} className="hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-600">{idx + 1}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{player.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{player.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-primary-50 rounded-lg">
        <h3 className="font-semibold text-primary-800 mb-2">Legend</h3>
        <p className="text-sm text-gray-700">
          <strong>CPV (Combined Performance Value):</strong> A metric combining Head-to-Head Performance (H2HI)
          and Player Performance Value (PPV) with 50% weight each. Higher values indicate better predicted performance.
        </p>
      </div>
    </div>
  );
};

export default ResultsDisplay;