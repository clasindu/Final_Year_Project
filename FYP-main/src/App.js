import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import GroundPitchSelector from './components/GroundPitchSelector';
import IndiaSquadSelector from './components/IndiaSquadSelector';
import SLSlotSelector from './components/SLSlotSelector';
import ResultsDisplay from './components/ResultsDisplay';
import CPVDetails from './components/CPVDetails';
import PPVDataDisplay from './components/PPVDataDisplay';
import { loadCSV } from './utils/csvLoader';
import { calculateSquadSelection } from './utils/squadCalculations';
import './App.css';

function App() {
  // State for match conditions with localStorage
  const [venue, setVenue] = useState(() => {
    const saved = localStorage.getItem('venue');
    return saved || 'Home';
  });
  const [ground, setGround] = useState(() => {
    return localStorage.getItem('ground') || '';
  });
  const [pitch, setPitch] = useState(() => {
    return localStorage.getItem('pitch') || '';
  });

  // State for India squad with localStorage
  const [indiaSlots, setIndiaSlots] = useState(() => {
    const saved = localStorage.getItem('indiaSlots');
    return saved ? JSON.parse(saved) : {
      open_batting: 2,
      middle_order: 3,
      wicket_keeper: 1,
      all_rounder: 1,
      fast: 3,
      spin: 1
    };
  });
  
  const [indiaSquad, setIndiaSquad] = useState(() => {
    const saved = localStorage.getItem('indiaSquad');
    return saved ? JSON.parse(saved) : {
      open_batting: [],
      middle_order: [],
      wicket_keeper: [],
      all_rounder: [],
      fast: [],
      spin: []
    };
  });

  // State for SL squad configuration with localStorage
  const [slSlots, setSlSlots] = useState(() => {
    const saved = localStorage.getItem('slSlots');
    return saved ? JSON.parse(saved) : {
      open_batting: 2,
      middle_order: 3,
      wicket_keeper: 1,
      all_rounder: 1,
      fast: 3,
      spin: 1
    };
  });

  // State for data
  const [data, setData] = useState({
    battersPPV: [],
    battersPPVGrounds: [],
    battersPPVPitches: [],
    bowlersPPV: [],
    bowlersPPVGrounds: [],
    bowlersPPVPitches: [],
    slBowlerVsIndiaBatsman: [],
    slBatsmanVsIndiaBowler: []
  });

  // State for results and view with localStorage
  const [results, setResults] = useState(() => {
    const saved = localStorage.getItem('results');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [showCPVDetails, setShowCPVDetails] = useState(false);
  const [showPPVData, setShowPPVData] = useState(false);
  const [selectedPlayers, setSelectedPlayers] = useState(() => {
    const saved = localStorage.getItem('selectedPlayers');
    return saved ? JSON.parse(saved) : {};
  });

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('venue', venue);
  }, [venue]);

  useEffect(() => {
    localStorage.setItem('ground', ground);
  }, [ground]);

  useEffect(() => {
    localStorage.setItem('pitch', pitch);
  }, [pitch]);

  useEffect(() => {
    localStorage.setItem('indiaSlots', JSON.stringify(indiaSlots));
  }, [indiaSlots]);

  useEffect(() => {
    localStorage.setItem('indiaSquad', JSON.stringify(indiaSquad));
  }, [indiaSquad]);

  useEffect(() => {
    localStorage.setItem('slSlots', JSON.stringify(slSlots));
  }, [slSlots]);

  useEffect(() => {
    if (results) {
      localStorage.setItem('results', JSON.stringify(results));
    }
  }, [results]);

  useEffect(() => {
    if (selectedPlayers && Object.keys(selectedPlayers).length > 0) {
      localStorage.setItem('selectedPlayers', JSON.stringify(selectedPlayers));
    }
  }, [selectedPlayers]);

  // Recalculate results when selectedPlayers changes and we have existing results
  useEffect(() => {
    if (results && selectedPlayers && Object.keys(selectedPlayers).length > 0 && !calculating) {
      const selectedSquad = getSelectedIndiaSquad();
      if (selectedSquad.length === 11 && ground && pitch) {
        try {
          const calculatedResults = calculateSquadSelection(
            selectedSquad,
            ground,
            pitch,
            slSlots,
            data.battersPPV,
            data.battersPPVGrounds,
            data.battersPPVPitches,
            data.bowlersPPV,
            data.bowlersPPVGrounds,
            data.bowlersPPVPitches,
            data.slBowlerVsIndiaBatsman,
            data.slBatsmanVsIndiaBowler,
            selectedPlayers
          );
          setResults(calculatedResults);
        } catch (error) {
          console.error('Auto-recalculation error:', error);
        }
      }
    }
  }, [selectedPlayers]); // Only depend on selectedPlayers to avoid infinite loops

  // Load CSV data on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [
          battersPPV,
          battersPPVGrounds,
          battersPPVPitches,
          bowlersPPV,
          bowlersPPVGrounds,
          bowlersPPVPitches,
          slBowlerVsIndiaBatsman,
          slBatsmanVsIndiaBowler
        ] = await Promise.all([
          loadCSV('Batters_PPV.csv'),
          loadCSV('Batters_PPV_Grounds.csv'),
          loadCSV('Batters_PPV_Pitches.csv'),
          loadCSV('Bowlers_PPV.csv'),
          loadCSV('Bowlers_PPV_Grounds.csv'),
          loadCSV('Bowlers_PPV_Pitches.csv'),
          loadCSV('SL_Bowler_vs_INDIA_Batsman.csv'),
          loadCSV('SL_Batsman_vs_INDIA_Bowler.csv')
        ]);

        setData({
          battersPPV,
          battersPPVGrounds,
          battersPPVPitches,
          bowlersPPV,
          bowlersPPVGrounds,
          bowlersPPVPitches,
          slBowlerVsIndiaBatsman,
          slBatsmanVsIndiaBowler
        });
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Get selected India squad as flat array
  const getSelectedIndiaSquad = () => {
    const squad = [];
    Object.keys(indiaSquad).forEach(position => {
      if (indiaSquad[position]) {
        squad.push(...indiaSquad[position].filter(p => p));
      }
    });
    return squad;
  };

  // Calculate squad
  const handleCalculate = () => {
    if (!ground || !pitch) {
      alert('Please select ground and pitch type');
      return;
    }

    const indiaTotal = Object.values(indiaSlots).reduce((a, b) => a + b, 0);
    const slTotal = Object.values(slSlots).reduce((a, b) => a + b, 0);

    if (indiaTotal !== 11 || slTotal !== 11) {
      alert('Both India and SL squads must have exactly 11 players');
      return;
    }

    // Check if all India squad positions are filled
    const missingPlayers = [];
    Object.keys(indiaSlots).forEach(position => {
      const slotsNeeded = indiaSlots[position];
      const selectedInPosition = indiaSquad[position] || [];
      const filledSlots = selectedInPosition.filter(p => p && p.trim() !== '').length;

      if (filledSlots < slotsNeeded) {
        const positionName = position.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        missingPlayers.push(`${positionName}: ${filledSlots}/${slotsNeeded} selected`);
      }
    });

    if (missingPlayers.length > 0) {
      alert('Please select all India players:\n\n' + missingPlayers.join('\n'));
      return;
    }

    const selectedSquad = getSelectedIndiaSquad();
    if (selectedSquad.length !== 11) {
      alert('Please select all 11 India players');
      return;
    }

    setCalculating(true);
    
    setTimeout(() => {
      try {
        const calculatedResults = calculateSquadSelection(
          selectedSquad,
          ground,
          pitch,
          slSlots,
          data.battersPPV,
          data.battersPPVGrounds,
          data.battersPPVPitches,
          data.bowlersPPV,
          data.bowlersPPVGrounds,
          data.bowlersPPVPitches,
          data.slBowlerVsIndiaBatsman,
          data.slBatsmanVsIndiaBowler,
          selectedPlayers
        );
        
        setResults(calculatedResults);
        setShowCPVDetails(false);
      } catch (error) {
        console.error('Calculation error:', error);
        alert('Error calculating squad. Please check your selections.');
      } finally {
        setCalculating(false);
      }
    }, 500);
  };

  // Toggle CPV Details view
  const handleViewCPV = () => {
    setShowCPVDetails(true);
    setShowPPVData(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToSquad = () => {
    setShowCPVDetails(false);
    setShowPPVData(false);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  // Toggle PPV Data view
  const handleViewPPVData = () => {
    setShowPPVData(true);
    setShowCPVDetails(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromPPVData = () => {
    setShowPPVData(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset all selections
  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all selections and results?')) {
      // Clear state
      setVenue('Home');
      setGround('');
      setPitch('');
      setIndiaSlots({
        open_batting: 2,
        middle_order: 3,
        wicket_keeper: 1,
        all_rounder: 1,
        fast: 3,
        spin: 1
      });
      setIndiaSquad({
        open_batting: [],
        middle_order: [],
        wicket_keeper: [],
        all_rounder: [],
        fast: [],
        spin: []
      });
      setSlSlots({
        open_batting: 2,
        middle_order: 3,
        wicket_keeper: 1,
        all_rounder: 1,
        fast: 3,
        spin: 1
      });
      setResults(null);
      setShowCPVDetails(false);
      setSelectedPlayers({});

      // Clear localStorage
      localStorage.removeItem('venue');
      localStorage.removeItem('ground');
      localStorage.removeItem('pitch');
      localStorage.removeItem('indiaSlots');
      localStorage.removeItem('indiaSquad');
      localStorage.removeItem('slSlots');
      localStorage.removeItem('results');
      localStorage.removeItem('selectedPlayers');
      
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
          <p className="text-xl text-primary-800 font-semibold">Loading Data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {!showCPVDetails && !showPPVData ? (
          <>
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={handleViewPPVData}
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all shadow-md"
              >
                📊 View PPV Data
              </button>
              <button
                onClick={handleReset}
                className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-md"
              >
                🔄 Reset All
              </button>
            </div>

            <GroundPitchSelector
              venue={venue}
              setVenue={setVenue}
              ground={ground}
              setGround={setGround}
              pitch={pitch}
              setPitch={setPitch}
            />

            <IndiaSquadSelector
              indiaSlots={indiaSlots}
              setIndiaSlots={setIndiaSlots}
              indiaSquad={indiaSquad}
              setIndiaSquad={setIndiaSquad}
            />

            <SLSlotSelector
              slSlots={slSlots}
              setSlSlots={setSlSlots}
            />

            <div className="text-center mb-6">
              <button
                onClick={handleCalculate}
                disabled={calculating}
                className="px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white text-lg font-bold rounded-lg shadow-lg hover:from-primary-700 hover:to-primary-800 transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {calculating ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Calculating...
                  </span>
                ) : (
                  'Calculate Best SL Squad'
                )}
              </button>
            </div>

            {results && (
              <ResultsDisplay
                results={results}
                onViewCPV={handleViewCPV}
                selectedPlayers={selectedPlayers}
                onSelectedPlayersChange={setSelectedPlayers}
                indiaSquad={indiaSquad}
              />
            )}
          </>
        ) : showCPVDetails ? (
          <CPVDetails results={results} onBack={handleBackToSquad} />
        ) : showPPVData ? (
          <PPVDataDisplay data={data} onBack={handleBackFromPPVData} />
        ) : null}
      </div>

      <footer className="bg-primary-800 text-white py-4 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>© 2024 Cricket Analytics System - Powered by Advanced ML Algorithms</p>
        </div>
      </footer>
    </div>
  );
}

export default App;