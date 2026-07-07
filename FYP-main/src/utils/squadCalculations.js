import { normalizeMinMax } from './csvLoader';

export const calculateSquadSelection = (
  indiaSquad,
  selectedGround,
  selectedPitch,
  slSlots,
  battersPPV,
  battersPPVGrounds,
  battersPPVPitches,
  bowlersPPV,
  bowlersPPVGrounds,
  bowlersPPVPitches,
  slBowlerVsIndiaBatsman,
  slBatsmanVsIndiaBowler,
  selectedPlayers = {}
) => {
  // Step 1: Calculate H2HI for Bowlers (SL Bowlers vs India Batsmen)
  const bowlerH2HI = calculateBowlerH2HI(indiaSquad, slBowlerVsIndiaBatsman);
  
  // Step 2: Calculate Final Normalized PPV for Bowlers
  const bowlerFinalPPV = calculateBowlerFinalPPV(
    bowlerH2HI,
    bowlersPPV,
    bowlersPPVGrounds,
    bowlersPPVPitches,
    selectedGround,
    selectedPitch
  );
  
  // Step 3: Calculate CPV for Bowlers
  const bowlerCPV = calculateCPV(bowlerH2HI, bowlerFinalPPV, 'bowler');
  
  // Step 4: Select best bowlers (fast and spin) - filter by selected players
  const selectedBowlers = selectBowlers(bowlerCPV, slSlots, selectedPlayers);
  
  // Step 5: Calculate H2HI for Batters (SL Batsmen vs India Bowlers)
  const batterH2HI = calculateBatterH2HI(indiaSquad, slBatsmanVsIndiaBowler);
  
  // Step 6: Calculate Final Normalized PPV for Batters
  const batterFinalPPV = calculateBatterFinalPPV(
    batterH2HI,
    battersPPV,
    battersPPVGrounds,
    battersPPVPitches,
    selectedGround,
    selectedPitch
  );
  
  // Step 7: Calculate CPV for Batters
  const batterCPV = calculateCPV(batterH2HI, batterFinalPPV, 'batter');
  
  // Step 8: Select best batters (open_batting, middle_order, wicket_keeper) - filter by selected players
  const selectedBatters = selectBatters(batterCPV, slSlots, selectedPlayers);
  
  // Step 9: Select best all-rounder - filter by selected players
  const selectedAllRounders = selectAllRounder(bowlerCPV, batterCPV, slSlots, selectedPlayers);
  
  return {
    batters: selectedBatters,
    bowlers: selectedBowlers,
    allRounders: selectedAllRounders,
    batterCPV,
    bowlerCPV
  };
};

const calculateBowlerH2HI = (indiaSquad, slBowlerVsIndiaBatsman) => {
  const bowlerScores = {};
  
  indiaSquad.forEach(indianBatter => {
    const matchups = slBowlerVsIndiaBatsman.filter(
      row => row.INDIA_Batsman === indianBatter
    );
    
    matchups.forEach(matchup => {
      const bowler = matchup.SL_Bowler;
      const score = parseFloat(matchup.Final_Performance_Score) || 0;
      
      if (!bowlerScores[bowler]) {
        bowlerScores[bowler] = { total: 0, count: 0, type: matchup.Bowler_Type };
      }
      
      bowlerScores[bowler].total += score;
      bowlerScores[bowler].count += 1;
    });
  });
  
  const averages = {};
  Object.keys(bowlerScores).forEach(bowler => {
    averages[bowler] = {
      average: bowlerScores[bowler].total / bowlerScores[bowler].count,
      type: bowlerScores[bowler].type
    };
  });
  
  return averages;
};

const calculateBowlerFinalPPV = (
  bowlerH2HI,
  bowlersPPV,
  bowlersPPVGrounds,
  bowlersPPVPitches,
  selectedGround,
  selectedPitch
) => {
  const finalPPV = {};
  
  Object.keys(bowlerH2HI).forEach(bowler => {
    const bowlerTrimmed = bowler.trim().toLowerCase();
    
    // Find base PPV - check both "Player" and "Players" columns
    const basePPV = bowlersPPV.find(b => {
      const playerName = (b.Player || b.Players || '').trim().toLowerCase();
      return playerName === bowlerTrimmed;
    });
    
    // Find ground PPV
    const groundPPV = bowlersPPVGrounds.find(b => {
      const playerName = (b.Player || b.Players || '').trim().toLowerCase();
      return playerName === bowlerTrimmed && b.Ground === selectedGround;
    });
    
    // Find pitch PPV
    const pitchPPV = bowlersPPVPitches.find(b => {
      const playerName = (b.Player || b.Players || '').trim().toLowerCase();
      return playerName === bowlerTrimmed && b.Pitch === selectedPitch;
    });
    
    if (basePPV) {
      let ppvValue = parseFloat(basePPV.Normalized_PPV) * 0.9;
      
      if (groundPPV && groundPPV.Normalized_PPV !== null && groundPPV.Normalized_PPV !== undefined) {
        ppvValue += parseFloat(groundPPV.Normalized_PPV) * 0.05;
      } else {
        ppvValue = ppvValue / 0.9 * 0.95;
      }
      
      if (pitchPPV && pitchPPV.Normalized_PPV !== null && pitchPPV.Normalized_PPV !== undefined) {
        ppvValue += parseFloat(pitchPPV.Normalized_PPV) * 0.05;
      } else if (!groundPPV) {
        ppvValue = ppvValue / 0.95 * 1.0;
      }
      
      finalPPV[bowler] = ppvValue;
    }
  });
  
  return finalPPV;
};

const calculateBatterH2HI = (indiaSquad, slBatsmanVsIndiaBowler) => {
  const batterScores = {};
  
  indiaSquad.forEach(indianBowler => {
    const matchups = slBatsmanVsIndiaBowler.filter(
      row => row.INDIA_Bowler === indianBowler
    );
    
    matchups.forEach(matchup => {
      const batter = matchup.SL_Batsman;
      const score = parseFloat(matchup.Final_Performance_Score) || 0;
      
      if (!batterScores[batter]) {
        batterScores[batter] = { total: 0, count: 0, type: matchup.Batsman_Type };
      }
      
      batterScores[batter].total += score;
      batterScores[batter].count += 1;
    });
  });
  
  const averages = {};
  Object.keys(batterScores).forEach(batter => {
    averages[batter] = {
      average: batterScores[batter].total / batterScores[batter].count,
      type: batterScores[batter].type
    };
  });
  
  return averages;
};

const calculateBatterFinalPPV = (
  batterH2HI,
  battersPPV,
  battersPPVGrounds,
  battersPPVPitches,
  selectedGround,
  selectedPitch
) => {
  const finalPPV = {};
  
  Object.keys(batterH2HI).forEach(batter => {
    const batterTrimmed = batter.trim().toLowerCase();
    
    // Find base PPV
    const basePPV = battersPPV.find(b => {
      const playerName = (b.Player || b.Players || '').trim().toLowerCase();
      return playerName === batterTrimmed;
    });
    
    // Find ground PPV
    const groundPPV = battersPPVGrounds.find(b => {
      const playerName = (b.Player || b.Players || '').trim().toLowerCase();
      return playerName === batterTrimmed && b.Ground === selectedGround;
    });
    
    // Find pitch PPV
    const pitchPPV = battersPPVPitches.find(b => {
      const playerName = (b.Player || b.Players || '').trim().toLowerCase();
      return playerName === batterTrimmed && b.Pitch === selectedPitch;
    });
    
    if (basePPV) {
      let ppvValue = parseFloat(basePPV.Normalized_PPV) * 0.9;
      
      if (groundPPV && groundPPV.Normalized_PPV !== null && groundPPV.Normalized_PPV !== undefined) {
        ppvValue += parseFloat(groundPPV.Normalized_PPV) * 0.05;
      } else {
        ppvValue = ppvValue / 0.9 * 0.95;
      }
      
      if (pitchPPV && pitchPPV.Normalized_PPV !== null && pitchPPV.Normalized_PPV !== undefined) {
        ppvValue += parseFloat(pitchPPV.Normalized_PPV) * 0.05;
      } else if (!groundPPV) {
        ppvValue = ppvValue / 0.95 * 1.0;
      }
      
      finalPPV[batter] = ppvValue;
    }
  });
  
  return finalPPV;
};

const calculateCPV = (h2hi, finalPPV, type) => {
  const players = Object.keys(h2hi);
  const h2hiValues = players.map(p => h2hi[p].average);
  const normalizedH2HI = normalizeMinMax(h2hiValues);
  
  const cpv = {};
  players.forEach((player, idx) => {
    const h2hiNorm = normalizedH2HI[idx];
    const ppv = finalPPV[player] || 0;
    cpv[player] = {
      cpv: (h2hiNorm * 0.5) + (ppv * 0.5),
      type: h2hi[player].type,
      h2hi: h2hiNorm,
      ppv: ppv
    };
  });
  
  return cpv;
};

const selectBowlers = (bowlerCPV, slSlots, selectedPlayers = {}) => {
  // Filter bowlers by selected players - only include if player is selected (or no filter is set)
  const isPlayerSelected = (playerName) => {
    return Object.keys(selectedPlayers).length === 0 || selectedPlayers[playerName];
  };
  const fastBowlers = Object.entries(bowlerCPV)
    .filter(([name, data]) => data.type === 'fast' && isPlayerSelected(name))
    .sort((a, b) => b[1].cpv - a[1].cpv);
  
  const spinBowlers = Object.entries(bowlerCPV)
    .filter(([name, data]) => data.type === 'spin' && isPlayerSelected(name))
    .sort((a, b) => b[1].cpv - a[1].cpv);
  
  return {
    fast: fastBowlers.slice(0, slSlots.fast).map(([name, data]) => ({ name, ...data })),
    spin: spinBowlers.slice(0, slSlots.spin).map(([name, data]) => ({ name, ...data }))
  };
};

const selectBatters = (batterCPV, slSlots, selectedPlayers = {}) => {
  // Filter batters by selected players - only include if player is selected (or no filter is set)
  const isPlayerSelected = (playerName) => {
    return Object.keys(selectedPlayers).length === 0 || selectedPlayers[playerName];
  };
  const openBatters = Object.entries(batterCPV)
    .filter(([name, data]) => data.type === 'open_batting' && isPlayerSelected(name))
    .sort((a, b) => b[1].cpv - a[1].cpv);
  
  const middleOrder = Object.entries(batterCPV)
    .filter(([name, data]) => data.type === 'middle_order' && isPlayerSelected(name))
    .sort((a, b) => b[1].cpv - a[1].cpv);
  
  const wicketKeepers = Object.entries(batterCPV)
    .filter(([name, data]) => data.type === 'wicket_keeper' && isPlayerSelected(name))
    .sort((a, b) => b[1].cpv - a[1].cpv);
  
  return {
    open_batting: openBatters.slice(0, slSlots.open_batting).map(([name, data]) => ({ name, ...data })),
    middle_order: middleOrder.slice(0, slSlots.middle_order).map(([name, data]) => ({ name, ...data })),
    wicket_keeper: wicketKeepers.slice(0, slSlots.wicket_keeper).map(([name, data]) => ({ name, ...data }))
  };
};

const selectAllRounder = (bowlerCPV, batterCPV, slSlots, selectedPlayers = {}) => {
  // Filter all-rounders by selected players - only include if player is selected (or no filter is set)
  const isPlayerSelected = (playerName) => {
    return Object.keys(selectedPlayers).length === 0 || selectedPlayers[playerName];
  };
  if (slSlots.all_rounder === 0) return [];
  
  const allRounderCPV = {};
  
  // Get all unique all-rounder names from both bowling and batting data
  const allRounderNames = new Set();
  
  Object.entries(bowlerCPV).forEach(([name, data]) => {
    if (data.type === 'all_rounder' && isPlayerSelected(name)) {
      allRounderNames.add(name);
    }
  });
  
  Object.entries(batterCPV).forEach(([name, data]) => {
    if (data.type === 'all_rounder' && isPlayerSelected(name)) {
      allRounderNames.add(name);
    }
  });
  
  // Calculate combined CPV for each all-rounder
  allRounderNames.forEach(name => {
    const bowlData = bowlerCPV[name];
    const batData = batterCPV[name];
    
    // If player has both bowling and batting CPV, average them
    if (bowlData && batData) {
      allRounderCPV[name] = {
        cpv: (bowlData.cpv + batData.cpv) / 2,
        bowlingCPV: bowlData.cpv,
        battingCPV: batData.cpv
      };
    }
    // If player has only bowling CPV, use that
    else if (bowlData) {
      allRounderCPV[name] = {
        cpv: bowlData.cpv,
        bowlingCPV: bowlData.cpv,
        battingCPV: 0
      };
    }
    // If player has only batting CPV, use that
    else if (batData) {
      allRounderCPV[name] = {
        cpv: batData.cpv,
        bowlingCPV: 0,
        battingCPV: batData.cpv
      };
    }
  });
  
  // Sort by combined CPV and select top N
  const sortedAllRounders = Object.entries(allRounderCPV)
    .sort((a, b) => b[1].cpv - a[1].cpv);
  
  return sortedAllRounders
    .slice(0, slSlots.all_rounder)
    .map(([name, data]) => ({
      name,
      cpv: data.cpv,
      bowlingCPV: data.bowlingCPV,
      battingCPV: data.battingCPV
    }));
};