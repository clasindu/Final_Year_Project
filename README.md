# Cricket Analytics System - Sri Lanka Squad Selection

A comprehensive React-based web application for selecting the optimal Sri Lanka cricket squad against India using advanced machine learning algorithms and performance analytics.

## Features

- **Match Condition Selection**: Choose venue type (Home/Away), ground, and pitch type
- **India Squad Selection**: Configure and select India's playing XI
- **SL Squad Configuration**: Set desired squad composition for Sri Lanka
- **Automated Squad Selection**: Algorithm calculates the best SL squad based on:
  - Head-to-Head Performance Index (H2HI)
  - Player Performance Value (PPV)
  - Ground-specific performance
  - Pitch-specific performance
  - Combined Performance Value (CPV)

## Technology Stack

- **Frontend**: React 18.2
- **Styling**: Tailwind CSS 3.3
- **Data Processing**: PapaParse for CSV parsing
- **Color Scheme**: Dark+Light mixed blue theme

## Installation Instructions

### Prerequisites

- Node.js (version 14 or higher)
- npm (version 6 or higher)

### Step 1: Extract the ZIP file

Extract the downloaded ZIP file to your desired location.

### Step 2: Navigate to the project directory

```bash
cd cricket-analytics-app
```

### Step 3: Install dependencies

```bash
npm install
```

This will install all required dependencies including:
- React and React-DOM
- Tailwind CSS
- PapaParse
- Other development dependencies

### Step 4: Start the development server

```bash
npm start
```

The application will automatically open in your default browser at `http://localhost:3000`

If it doesn't open automatically, manually navigate to `http://localhost:3000` in your browser.

## How to Use

### 1. Select Match Conditions

- **Venue Type**: Choose between Home or Away
- **Ground**: Select from the filtered list of grounds
- **Pitch Type**: Choose from Green, Flat, Dusty, or Hard/Dry

### 2. Configure India Squad

- Set the number of players for each position (must total 11):
  - Open Batting (0-4 slots)
  - Middle Order (0-7 slots)
  - Wicket Keeper (0-4 slots)
  - All-Rounder (0-4 slots)
  - Fast Bowlers (0-4 slots)
  - Spin Bowlers (0-4 slots)

- Select specific players for each position from the dropdown menus

### 3. Configure SL Squad Slots

- Set the desired squad composition for Sri Lanka (must total 11)
- Use the same position categories as India squad

### 4. Calculate Best Squad

- Click the "Calculate Best SL Squad" button
- The system will process the data and display the optimal Sri Lanka squad

### 5. View Results

The results will show:
- Selected batters (Opening, Middle Order, Wicket Keeper)
- Selected bowlers (Fast, Spin)
- Selected all-rounder
- CPV (Combined Performance Value) for each player

## Methodology

The squad selection uses a sophisticated algorithm that combines:

1. **H2HI (Head-to-Head Index)**: Performance against specific opposition players
2. **PPV (Player Performance Value)**: Overall player performance normalized
3. **Ground PPV**: Performance at specific grounds
4. **Pitch PPV**: Performance on specific pitch types
5. **CPV (Combined Performance Value)**: Final metric combining H2HI (50%) and PPV (50%)

Formula:
```
Final_PPV = (Base_PPV × 0.9) + (Ground_PPV × 0.05) + (Pitch_PPV × 0.05)
CPV = (Normalized_H2HI × 0.5) + (Final_PPV × 0.5)
```

## Project Structure

```
cricket-analytics-app/
├── public/
│   ├── index.html
│   └── data/
│       ├── Batters_PPV.csv
│       ├── Batters_PPV_Grounds.csv
│       ├── Batters_PPV_Pitches.csv
│       ├── Bowlers_PPV.csv
│       ├── Bowlers_PPV_Grounds.csv
│       ├── Bowlers_PPV_Pitches.csv
│       ├── SL_Bowler_vs_INDIA_Batsman.csv
│       └── SL_Batsman_vs_INDIA_Bowler.csv
├── src/
│   ├── components/
│   │   ├── Header.js
│   │   ├── GroundPitchSelector.js
│   │   ├── IndiaSquadSelector.js
│   │   ├── SLSlotSelector.js
│   │   └── ResultsDisplay.js
│   ├── data/
│   │   └── groundsAndPitches.js
│   ├── utils/
│   │   ├── csvLoader.js
│   │   └── squadCalculations.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── package.json
├── tailwind.config.js
└── postcss.config.js
```

## Building for Production

To create a production build:

```bash
npm run build
```

This will create an optimized production build in the `build` folder.

## Troubleshooting

### Issue: Dependencies not installing
**Solution**: Delete `node_modules` folder and `package-lock.json`, then run `npm install` again

### Issue: Port 3000 already in use
**Solution**: Either stop the process using port 3000, or set a different port:
```bash
PORT=3001 npm start
```

### Issue: CSV data not loading
**Solution**: Ensure all CSV files are in the `public/data/` directory

## Data Files

The application uses 8 CSV files containing:
- Player performance values (PPV) for batters and bowlers
- Ground-specific performance data
- Pitch-specific performance data
- Head-to-head matchup data between SL and India players

All data is stored locally in the application - no database required.

## Performance Notes

- Initial load time: ~2-3 seconds (loading CSV data)
- Squad calculation time: ~0.5 seconds
- Recommended browser: Chrome, Firefox, Safari (latest versions)

## Support

For issues or questions, please check:
1. All dependencies are installed correctly
2. CSV files are in the correct location
3. Node.js and npm are up to date

## License

This project is created for analytical and educational purposes.

---

**Developed with React, Tailwind CSS, and Advanced Cricket Analytics**
