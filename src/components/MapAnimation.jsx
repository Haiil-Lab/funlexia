import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';

// Import all assets from the animation folder
import boat from '../assets/animation/boat.png';
import boat2 from '../assets/animation/boat2.PNG';
import island1 from '../assets/animation/island1.png';
import island2 from '../assets/animation/island2.png';
import island3 from '../assets/animation/island3.png';
import island4 from '../assets/animation/island4.png';
import sea from '../assets/animation/sea.png';
import treasure from '../assets/animation/treasure.png';
import lexiaWaving from '../assets/animation/lexia_waving.png';
import lexiaPointing from '../assets/animation/lexia_pointing.png';
import lexiaJumping from '../assets/animation/lexia_jumping.png';
import lexiaCelebrating from '../assets/animation/lexia_celebrating.png';

const ISLAND_POSITIONS = [
  { left: "32%", top: "60%" },
  { left: "44%", top: "30%" },
  { left: "57%", top: "85%" },
  { left: "67%", top: "38%" },
];

const TreasurePath = () => {
  return (
    <svg style={styles.svgPath} viewBox="0 0 100 100" preserveAspectRatio="none">
      <polyline
        points={ISLAND_POSITIONS.map(p => `${p.left.replace('%','')},${p.top.replace('%','')}`).join(' ')}
        fill="none"
        stroke="#d32f2f"
        strokeWidth="0.5"
        strokeDasharray="1, 1.5"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
};

const GESTURES = [lexiaWaving, lexiaPointing, lexiaJumping, lexiaCelebrating];

export default function MapAnimation({ staticIslandIndex = null, moveSequence = null }) {
  const boatControls = useAnimation();
  const monkeyControls = useAnimation();
  
  const [currentIslandIndex, setCurrentIslandIndex] = useState(
    staticIslandIndex !== null ? staticIslandIndex : (moveSequence ? moveSequence.from : 0)
  );
  const [currentGesture, setCurrentGesture] = useState(GESTURES[0]);
  const [currentBoatImage, setCurrentBoatImage] = useState(boat);
  const [showTreasure, setShowTreasure] = useState(false);

  useEffect(() => {
    if (staticIslandIndex !== null) {
      // Set static positions
      boatControls.set({
        left: ISLAND_POSITIONS[staticIslandIndex].left,
        top: ISLAND_POSITIONS[staticIslandIndex].top,
      });
      monkeyControls.set({
        opacity: 1, scale: 1, y: 0
      });
      setCurrentIslandIndex(staticIslandIndex);
      return; 
    }

    if (moveSequence !== null) {
      const runMoveSequence = async () => {
        const { from, to } = moveSequence;
        
        // Initial setup
        setCurrentBoatImage(from >= 2 ? boat2 : boat);
        await boatControls.set({
          left: ISLAND_POSITIONS[from].left,
          top: ISLAND_POSITIONS[from].top,
        });
        await monkeyControls.set({ opacity: 0, scale: 0.5, y: 20 });
        
        // Move to destination
        await new Promise(resolve => setTimeout(resolve, 500));
        setCurrentBoatImage(to >= 2 ? boat2 : boat);
        await boatControls.start({
          left: ISLAND_POSITIONS[to].left,
          top: ISLAND_POSITIONS[to].top,
          transition: { duration: 3, ease: 'easeInOut' }
        });
        
        // Arrived!
        setCurrentIslandIndex(to);
        setCurrentGesture(lexiaJumping);
        if (to === 3) setShowTreasure(true);
        await monkeyControls.start({
          opacity: 1, scale: 1, y: 0,
          transition: { duration: 0.5 }
        });
      };
      runMoveSequence();
      return;
    }

    // This function orchestrates the entire animation sequence
    const runAnimationSequence = async () => {
      // Small delay before starting
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      while (true) {
        for (let i = 1; i < ISLAND_POSITIONS.length; i++) {
          // Switch to boat2 when moving from island 2 to 3 (i === 2)
          if (i === 2) {
            setCurrentBoatImage(boat2);
          } else {
            setCurrentBoatImage(boat);
          }

          // 1. Move boat to the next island
          await boatControls.start({
            left: ISLAND_POSITIONS[i].left,
            top: ISLAND_POSITIONS[i].top,
            transition: { duration: 2.5, ease: 'easeInOut' } // 2.5 seconds to travel
          });
          
          // 2. Boat arrived! Show Lexia
          setCurrentIslandIndex(i);
          
          if (i === 3) setShowTreasure(true);

          // Cycle gestures or just show one for current island
          setCurrentGesture(GESTURES[i % GESTURES.length]);
          await monkeyControls.start({
            opacity: 1, scale: 1, y: 0,
            transition: { duration: 0.5 }
          });
          
          // Wait 1.5 second on this gesture so the user can see it
          await new Promise(resolve => setTimeout(resolve, i === 3 ? 3000 : 1500));
          
          // Hide Lexia before moving to next island (or resetting)
          await monkeyControls.start({
            opacity: 0, scale: 0.5, y: 20,
            transition: { duration: 0.5 }
          });
          setShowTreasure(false);
        }
        
        // Reset boat position instantly to Island 1 to begin the loop again
        setCurrentBoatImage(boat);
        await boatControls.set({
          left: ISLAND_POSITIONS[0].left,
          top: ISLAND_POSITIONS[0].top,
        });
        setCurrentIslandIndex(0);
        // Add a small pause before repeating
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    };

    runAnimationSequence();
  }, [boatControls, monkeyControls]);

  return (
    <div style={styles.container}>
      {/* Sea Background with an organic, waving shape */}
      <motion.div 
        style={styles.seaWrapper}
        animate={{
          y: [0, -5, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <img src={sea} alt="Sea Background" style={styles.seaBackground} />
      </motion.div>

      {/* Treasure Map Path */}
      <TreasurePath />

      {/* Background Islands */}
      <img src={island1} alt="Island 1" style={{ ...styles.island, left: ISLAND_POSITIONS[0].left, top: ISLAND_POSITIONS[0].top }} />
      <img src={island2} alt="Island 2" style={{ ...styles.island, left: ISLAND_POSITIONS[1].left, top: ISLAND_POSITIONS[1].top }} />
      <img src={island3} alt="Island 3" style={{ ...styles.island, left: ISLAND_POSITIONS[2].left, top: ISLAND_POSITIONS[2].top }} />
      <img src={island4} alt="Final destination" style={{ ...styles.island, left: ISLAND_POSITIONS[3].left, top: ISLAND_POSITIONS[3].top }} />

      {/* The Boat */}
      <motion.img
        src={currentBoatImage}
        animate={boatControls}
        initial={{ left: ISLAND_POSITIONS[0].left, top: ISLAND_POSITIONS[0].top }} // Start at Island 1
        style={styles.boat}
      />

      {/* Lexia the Monkey (Hidden on final island as requested) */}
      {currentIslandIndex !== 3 && (
        <motion.img
          src={currentGesture}
          animate={monkeyControls}
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          style={{
            ...styles.monkey,
            // Follow the boat dynamically based on index
            left: `calc(${ISLAND_POSITIONS[currentIslandIndex].left} + 30px)`,
            top: `calc(${ISLAND_POSITIONS[currentIslandIndex].top} - 80px)`,
          }}
        />
      )}

      {/* Final Celebration: Opening Treasure with Shine */}
      {showTreasure && (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1.5 }}
            transition={{ duration: 1, ease: "backOut" }}
            style={{
              ...styles.treasureContainer,
              left: ISLAND_POSITIONS[3].left,
              top: ISLAND_POSITIONS[3].top,
            }}
          >
            {/* Gold Shine Glow */}
            <motion.div
              animate={{
                boxShadow: [
                  "0 0 40px rgba(255, 215, 0, 0.6)",
                  "0 0 100px rgba(255, 215, 0, 1)",
                  "0 0 40px rgba(255, 215, 0, 0.6)",
                ],
                scale: [1, 1.25, 1],
              }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={styles.treasureGlow}
            />
            
            <motion.img
              src={treasure}
              alt="Treasure Chest"
              animate={{
                rotate: [-3, 3, -3],
                scale: [1, 1.05, 1],
                y: [0, -8, 0]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              style={styles.treasureImage}
            />
          </motion.div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'relative',
    width: '100%',
    height: '228px', // Decreased 5% from 240px
    overflow: 'visible',
    marginBottom: '5px',
  },
  svgPath: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 1,
  },
  seaWrapper: {
    position: 'absolute',
    top: '2%', // Slightly higher to start
    left: '23%',
    width: '54%',
    height: '100%', // Extended significantly downwards
    zIndex: 0,
    filter: 'drop-shadow(0 15px 30px rgba(0, 50, 100, 0.4))',
  },
  seaBackground: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '25px', 
    boxShadow: 'inset 0 0 80px rgba(0, 60, 120, 0.5)',
    border: '4px solid rgba(255, 255, 255, 0.3)',
    animation: 'fluidSea 10s ease-in-out infinite alternate',
  },
  island: {
    position: 'absolute',
    width: '180px', // Scaling up from 110px
    zIndex: 1,
    transform: 'translate(-50%, -50%)',
  },
  boat: {
    position: 'absolute',
    width: '140px', // Scaling up from 90px
    zIndex: 10,
    transform: 'translate(-50%, -50%)',
  },
  monkey: {
    position: 'absolute',
    width: '90px', // Scaling up from 55px
    zIndex: 20,
    transform: 'translate(-50%, -50%)',
  },
  treasureContainer: {
    position: 'absolute',
    width: '180px',
    height: '150px',
    zIndex: 15,
    pointerEvents: 'none',
    transform: 'translate(-50%, -50%)',
  },
  treasureImage: {
    width: '100%',
    height: 'auto',
    filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.5))',
  },
  treasureGlow: {
    position: 'absolute',
    top: '0%',
    left: '20%',
    width: '120px', // Large enough to be seen behind the 180px chest
    height: '120px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,215,0,0.95) 0%, rgba(255,215,0,0) 70%)',
    transform: 'translate(-50%, -50%)', // Perfectly centered
    zIndex: -1, // Behind the chest
  }
};

// Add the CSS animation to the document head
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.innerText = `
    @keyframes fluidSea {
      0% { transform: scale(1) rotate(0deg); }
      50% { transform: scale(1.02) rotate(0.5deg); }
      100% { transform: scale(1) rotate(-0.5deg); }
    }
  `;
  document.head.appendChild(styleSheet);
}