import React from 'react';

const SLSlotSelector = ({ slSlots, setSlSlots }) => {
  const totalPlayers = Object.values(slSlots).reduce((a, b) => a + b, 0);

  const handleSlotChange = (position, value) => {
    const newValue = parseInt(value) || 0;
    setSlSlots({ ...slSlots, [position]: newValue });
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
      <h2 className="text-2xl font-bold text-primary-800 mb-4">Sri Lanka Squad Configuration</h2>
      
      <div className="mb-6 p-4 bg-primary-50 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-primary-900">
            Total Squad Size:
          </span>
          <span className={`text-2xl font-bold ${totalPlayers === 11 ? 'text-green-600' : 'text-red-600'}`}>
            {totalPlayers} / 11
          </span>
        </div>
        {totalPlayers !== 11 && (
          <p className="text-sm text-red-600 mt-2">Squad configuration must total 11 players</p>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Object.keys(slSlots).map((position) => {
          const limits = getSlotLimits(position);
          return (
            <div key={position} className="border border-primary-200 rounded-lg p-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2 capitalize">
                {position.replace(/_/g, ' ')}
              </label>
              <input
                type="number"
                min={limits.min}
                max={limits.max}
                value={slSlots[position]}
                onChange={(e) => handleSlotChange(position, e.target.value)}
                className="w-full px-3 py-2 border border-primary-300 rounded focus:ring-2 focus:ring-primary-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Range: {limits.min}-{limits.max}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SLSlotSelector;
