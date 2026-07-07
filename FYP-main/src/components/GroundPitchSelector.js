import React from 'react';
import { HOME_GROUNDS, AWAY_GROUNDS, PITCH_TYPES } from '../data/groundsAndPitches';

const GroundPitchSelector = ({ 
  venue, 
  setVenue, 
  ground, 
  setGround, 
  pitch, 
  setPitch 
}) => {
  const grounds = venue === 'Home' ? HOME_GROUNDS : AWAY_GROUNDS;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-2xl font-bold text-primary-800 mb-4">Match Conditions</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Venue Type
          </label>
          <select
            value={venue}
            onChange={(e) => {
              setVenue(e.target.value);
              setGround('');
            }}
            className="w-full px-4 py-2 border border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="Home">Home</option>
            <option value="Away">Away</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Ground
          </label>
          <select
            value={ground}
            onChange={(e) => setGround(e.target.value)}
            className="w-full px-4 py-2 border border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select Ground</option>
            {grounds.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Pitch Type
          </label>
          <select
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            className="w-full px-4 py-2 border border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select Pitch Type</option>
            {PITCH_TYPES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default GroundPitchSelector;
