import React, { useState } from 'react';
import { INDIA_SQUAD_POSITIONS } from '../data/groundsAndPitches';

const IndiaSquadSelector = ({ indiaSlots, setIndiaSlots, indiaSquad, setIndiaSquad }) => {
  const [availablePlayers, setAvailablePlayers] = useState({
    open_batting: INDIA_SQUAD_POSITIONS.open_batting,
    middle_order: INDIA_SQUAD_POSITIONS.middle_order,
    wicket_keeper: INDIA_SQUAD_POSITIONS.wicket_keeper,
    all_rounder: INDIA_SQUAD_POSITIONS.all_rounder,
    fast: INDIA_SQUAD_POSITIONS.fast,
    spin: INDIA_SQUAD_POSITIONS.spin
  });

  const totalPlayers = Object.values(indiaSlots).reduce((a, b) => a + b, 0);

  // Count actually selected players (not empty)
  const getSelectedCount = (position) => {
    const selectedInPosition = indiaSquad[position] || [];
    return selectedInPosition.filter(p => p && p.trim() !== '').length;
  };

  const totalSelectedPlayers = Object.keys(indiaSlots).reduce((total, position) => {
    return total + getSelectedCount(position);
  }, 0);

  const handleSlotChange = (position, value) => {
    const newValue = parseInt(value) || 0;
    setIndiaSlots({ ...indiaSlots, [position]: newValue });

    // Initialize or resize the squad array for this position
    const newSquad = { ...indiaSquad };
    const currentArray = newSquad[position] || [];

    // Resize array to match new slot count
    if (newValue > currentArray.length) {
      // Add empty strings for new slots
      newSquad[position] = [...currentArray, ...Array(newValue - currentArray.length).fill('')];
    } else if (newValue < currentArray.length) {
      // Trim array if reducing slots
      newSquad[position] = currentArray.slice(0, newValue);
    }

    setIndiaSquad(newSquad);
  };

  const handlePlayerSelect = (position, index, player) => {
    const newSquad = { ...indiaSquad };
    // Ensure the position array exists and has the right length
    if (!newSquad[position]) {
      newSquad[position] = Array(indiaSlots[position]).fill('');
    }
    newSquad[position][index] = player;
    setIndiaSquad(newSquad);
  };

  const getSlotLimits = (position) => {
    const limits = {
      open_batting: { min: 0, max: 4 },
      middle_order: { min: 0, max: 7 },
      wicket_keeper: { min: 0, max: 4 },
      all_rounder: { min: 0, max: 4 },
      fast: { min: 0, max: 4 },
      spin: { min: 0, max: 4 }
    };
    return limits[position];
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-2xl font-bold text-primary-800 mb-4">India Squad Selection</h2>
      
      <div className="mb-6 p-4 bg-primary-50 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-primary-900">
            Total Players Selected:
          </span>
          <span className={`text-2xl font-bold ${totalSelectedPlayers === 11 && totalPlayers === 11 ? 'text-green-600' : 'text-red-600'}`}>
            {totalSelectedPlayers} / {totalPlayers}
          </span>
        </div>
        {totalPlayers !== 11 && (
          <p className="text-sm text-red-600 mt-2">Squad slots must total exactly 11 players</p>
        )}
        {totalPlayers === 11 && totalSelectedPlayers !== 11 && (
          <p className="text-sm text-red-600 mt-2">Please select players for all {totalPlayers} slots</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.keys(indiaSlots).map((position) => {
          const limits = getSlotLimits(position);
          const selectedCount = getSelectedCount(position);
          const slotsNeeded = indiaSlots[position];
          return (
            <div key={position} className="border border-primary-200 rounded-lg p-4">
              <div className="mb-3">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-semibold text-gray-700 capitalize">
                    {position.replace(/_/g, ' ')}
                  </label>
                  {slotsNeeded > 0 && (
                    <span className={`text-xs px-2 py-1 rounded ${selectedCount === slotsNeeded ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {selectedCount}/{slotsNeeded}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  min={limits.min}
                  max={limits.max}
                  value={indiaSlots[position]}
                  onChange={(e) => handleSlotChange(position, e.target.value)}
                  className="w-full px-3 py-2 border border-primary-300 rounded focus:ring-2 focus:ring-primary-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Range: {limits.min}-{limits.max}
                </p>
              </div>

              {indiaSlots[position] > 0 && (
                <div className="space-y-2">
                  {Array.from({ length: indiaSlots[position] }).map((_, index) => {
                    const isSelected = indiaSquad[position]?.[index] && indiaSquad[position][index].trim() !== '';
                    return (
                      <select
                        key={index}
                        value={indiaSquad[position]?.[index] || ''}
                        onChange={(e) => handlePlayerSelect(position, index, e.target.value)}
                        className={`w-full px-3 py-2 text-sm border rounded focus:ring-2 focus:ring-primary-500 ${
                          isSelected ? 'border-gray-300' : 'border-red-300 bg-red-50'
                        }`}
                      >
                        <option value="">Select Player {index + 1}</option>
                        {availablePlayers[position].map((player) => (
                          <option key={player} value={player}>
                            {player}
                          </option>
                        ))}
                      </select>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default IndiaSquadSelector;
