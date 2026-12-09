(() => {
  "use strict";

  const WIDTH = 1280;
  const HEIGHT = 720;

  const ROVER_PAINTS = [
    { name: "CYAN", accent: "#f59e0b", trim: "#0ea5e9" },
    { name: "ORANGE", accent: "#fb923c", trim: "#f97316" },
    { name: "EMERALD", accent: "#34d399", trim: "#10b981" },
    { name: "VIOLET", accent: "#c4b5fd", trim: "#8b5cf6" }
  ];

  const CONFIG = {
    gravity: 300,           // Low lunar gravity (px/s^2) for long, floaty arcs
    maxForwardSpeed: 275,   // Top rover speed (px/s)
    maxReverseSpeed: 105,   // Reverse speed (px/s)
    groundAccel: 390,       // Smooth acceleration on surface (px/s^2)
    groundBrake: 540,       // Braking / reverse acceleration (px/s^2)
    groundDrag: 150,        // Rolling resistance when coasting (px/s^2)
    airAccel: 265,          // Mid-air thruster horizontal control (px/s^2)
    airDrag: 22,            // Minimal vacuum-like air drag (px/s^2)
    jumpVelocity: -232,     // Forgiving lunar hop velocity (px/s)
    coyoteTime: 0.11,       // Seconds after leaving ground where jump still works
    jumpBuffer: 0.13,       // Seconds before landing that jump input is remembered
    rampBoost: 30,          // Subtle upward suspension pop at ramp lip (px/s)
    restartCooldown: 0.42   // Prevent accidental instant restart on held jump key
  };

  const LEVELS = [
    {
      id: 1,
      name: "Level 1: First Launch",
      gravityLabel: "0.16g LUNAR GRAVITY",
      readyHint: "Hold → or D to Launch!",
      completeSubtitle: "Smooth low-gravity launch and clean landing!",
      startX: 88,
      startY: 510,
      leftBoundX: 28,
      rightBoundX: 1248,
      finishX: 1185,
      finishY: 500,
      flats: [
        { startX: 0, endX: 285, y: 510 },
        { startX: 600, endX: 1280, y: 500 }
      ],
      ramps: [
        {
          startX: 285,
          endX: 435,
          startY: 510,
          topY: 450,
          label: "LAUNCH RAMP",
          accent: "#fbbf24",
          stripe: "rgba(245, 158, 11, 0.36)"
        }
      ],
      gaps: [
        {
          startX: 435,
          endX: 600,
          leftTopY: 450,
          rightTopY: 500,
          crashY: 604,
          label: "WIDE GAP",
          crashReason: "Fell into the lunar chasm! Accelerate smoothly up the ramp to clear the gap."
        }
      ],
      landingZones: [
        {
          startX: 600,
          endX: 900,
          y: 500,
          label: "SAFE LANDING PLATFORM",
          accent: "#34d399",
          glow: "rgba(52, 211, 153, 0.16)",
          textColor: "#6ee7b7"
        }
      ],
      obstacle: {
        x: 992,
        y: 464,
        width: 42,
        height: 36,
        label: "BOULDER (JUMP!)"
      },
      checkpoint: null,
      theme: {
        skyTop: "#050814",
        skyMid: "#0c1428",
        skyBottom: "#16213a",
        mountainFill: "#161f33",
        regolithTop: "#64748b",
        regolithMid: "#475569",
        regolithBottom: "#1e293b",
        crustLine: "#cbd5e1",
        hudAccent: "#38bdf8",
        celestialType: "earth",
        craterMarkers: false,
        speedMarkers: false
      }
    },
    {
      id: 2,
      name: "Level 2: Clear the Crater",
      gravityLabel: "0.16g LUNAR GRAVITY  •  STAGE 2",
      readyHint: "Build speed before the crater.",
      completeSubtitle: "Crater cleared! Mastered lunar speed and distance.",
      startX: 76,
      startY: 515,
      leftBoundX: 28,
      rightBoundX: 1248,
      finishX: 1190,
      finishY: 505,
      flats: [
        { startX: 0, endX: 250, y: 515 },
        { startX: 630, endX: 1280, y: 505 }
      ],
      ramps: [
        {
          startX: 250,
          endX: 405,
          startY: 515,
          topY: 445,
          label: "LAUNCH RAMP",
          accent: "#fb923c",
          stripe: "rgba(251, 146, 60, 0.38)"
        }
      ],
      gaps: [
        {
          startX: 405,
          endX: 630,
          leftTopY: 445,
          rightTopY: 505,
          crashY: 612,
          label: "DEEP CRATER",
          crashReason: "Fell short into the crater! Build full speed before the ramp."
        }
      ],
      landingZones: [
        {
          startX: 630,
          endX: 915,
          y: 505,
          label: "SAFE LANDING PLATFORM",
          accent: "#2dd4bf",
          glow: "rgba(45, 212, 191, 0.18)",
          textColor: "#5eead4"
        }
      ],
      obstacle: {
        x: 1005,
        y: 467,
        width: 44,
        height: 38,
        label: "CRATER SPIRE (JUMP!)"
      },
      checkpoint: null,
      theme: {
        skyTop: "#070716",
        skyMid: "#131330",
        skyBottom: "#221e3f",
        mountainFill: "#1b1936",
        regolithTop: "#5c6078",
        regolithMid: "#3c4057",
        regolithBottom: "#191b2b",
        crustLine: "#b8c0dc",
        hudAccent: "#fb923c",
        celestialType: "ringed",
        craterMarkers: true,
        speedMarkers: false
      }
    },
    {
      id: 3,
      name: "Level 3: Brake and Boost",
      gravityLabel: "0.16g LUNAR GRAVITY  •  STAGE 3",
      readyHint: "Control your speed for each jump.",
      completeSubtitle: "Great throttle control! Both lunar jumps mastered.",
      startX: 72,
      startY: 510,
      leftBoundX: 28,
      rightBoundX: 1255,
      finishX: 1218,
      finishY: 504,
      flats: [
        { startX: 0, endX: 195, y: 510 },
        { startX: 405, endX: 720, y: 504 },
        { startX: 1060, endX: 1280, y: 504 }
      ],
      ramps: [
        {
          startX: 195,
          endX: 295,
          startY: 510,
          topY: 468,
          label: "BRAKE / CONTROL",
          speedCue: "MODEST SPEED",
          accent: "#38bdf8",
          stripe: "rgba(56, 189, 248, 0.34)"
        },
        {
          startX: 720,
          endX: 845,
          startY: 504,
          topY: 458,
          label: "BOOST RAMP",
          speedCue: "FULL SPEED!",
          accent: "#f59e0b",
          stripe: "rgba(245, 158, 11, 0.42)"
        }
      ],
      gaps: [
        {
          startX: 295,
          endX: 405,
          leftTopY: 468,
          rightTopY: 504,
          crashY: 604,
          label: "SHORT GAP",
          crashReason: "Fell into the first gap! Use controlled speed up the blue ramp."
        },
        {
          startX: 845,
          endX: 1060,
          leftTopY: 458,
          rightTopY: 504,
          crashY: 612,
          label: "LONG GAP",
          crashReason: "Fell short on the long gap! Hold → / D for full boost off the orange ramp."
        }
      ],
      landingZones: [
        {
          startX: 405,
          endX: 565,
          y: 504,
          label: "LANDING ZONE 1",
          accent: "#38bdf8",
          glow: "rgba(56, 189, 248, 0.16)",
          textColor: "#7dd3fc"
        },
        {
          startX: 1060,
          endX: 1200,
          y: 504,
          label: "LANDING ZONE 2",
          accent: "#34d399",
          glow: "rgba(52, 211, 153, 0.16)",
          textColor: "#6ee7b7"
        }
      ],
      obstacle: null,
      checkpoint: {
        x: 585,
        y: 504,
        label: "CHECKPOINT"
      },
      theme: {
        skyTop: "#040c14",
        skyMid: "#091d2c",
        skyBottom: "#112a3d",
        mountainFill: "#102233",
        regolithTop: "#5b6f82",
        regolithMid: "#3c4d5e",
        regolithBottom: "#16202b",
        crustLine: "#cbd5e1",
        hudAccent: "#facc15",
        celestialType: "sunlit",
        craterMarkers: false,
        speedMarkers: true
      }
    },
    {
      id: 4,
      name: "Level 4: Narrow Landing",
      gravityLabel: "0.16g LUNAR GRAVITY  •  STAGE 4",
      readyHint: "Steer gently to line up your landing.",
      completeSubtitle: "Precision touchdown! Air steering mastered.",
      startX: 76,
      startY: 510,
      leftBoundX: 28,
      rightBoundX: 1255,
      finishX: 1185,
      finishY: 506,
      flats: [
        { startX: 0, endX: 270, y: 510 },
        { startX: 615, endX: 795, y: 496 },
        { startX: 905, endX: 1280, y: 506 }
      ],
      ramps: [
        {
          startX: 270,
          endX: 410,
          startY: 510,
          topY: 446,
          label: "LAUNCH RAMP",
          speedCue: "STEER IN MID-AIR",
          accent: "#facc15",
          stripe: "rgba(250, 204, 21, 0.36)"
        }
      ],
      gaps: [
        {
          startX: 410,
          endX: 615,
          leftTopY: 446,
          rightTopY: 496,
          crashY: 608,
          label: "LUNAR CHASM",
          crashReason: "Missed the landing pad! Use ← / → or A / D in mid-air to line up."
        },
        {
          startX: 795,
          endX: 905,
          leftTopY: 496,
          rightTopY: 506,
          crashY: 608,
          label: "FINAL GAP (JUMP!)",
          crashReason: "Overshot or dropped into the final gap! Brake in air or jump with Space."
        }
      ],
      landingZones: [
        {
          startX: 615,
          endX: 795,
          y: 496,
          label: "NARROW LANDING PAD",
          accent: "#22d3ee",
          glow: "rgba(34, 211, 238, 0.24)",
          textColor: "#67e8f9",
          targetBrackets: true
        },
        {
          startX: 905,
          endX: 1150,
          y: 506,
          label: "FINISH RUNWAY",
          accent: "#34d399",
          glow: "rgba(52, 211, 153, 0.14)",
          textColor: "#6ee7b7"
        }
      ],
      obstacle: null,
      checkpoint: {
        x: 185,
        y: 510,
        label: "CHECKPOINT"
      },
      theme: {
        skyTop: "#040d11",
        skyMid: "#0a1f24",
        skyBottom: "#123034",
        mountainFill: "#10282c",
        regolithTop: "#566d73",
        regolithMid: "#394b50",
        regolithBottom: "#162024",
        crustLine: "#cbd5e1",
        hudAccent: "#22d3ee",
        celestialType: "earth",
        craterMarkers: false,
        speedMarkers: false
      }
    },
    {
      id: 5,
      name: "Level 5: Crater Run",
      gravityLabel: "0.16g LUNAR GRAVITY  •  FINAL STAGE",
      readyHint: "Keep your pace through the crater run.",
      completeSubtitle: "Crater run conquered! You've finished all current levels.",
      startX: 68,
      startY: 510,
      leftBoundX: 28,
      rightBoundX: 1258,
      finishX: 1225,
      finishY: 504,
      flats: [
        { startX: 0, endX: 130, y: 510 },
        { startX: 335, endX: 795, y: 504 },
        { startX: 1080, endX: 1280, y: 504 }
      ],
      ramps: [
        {
          startX: 130,
          endX: 215,
          startY: 510,
          topY: 486,
          label: "RAMP 1",
          speedCue: "STEADY PACE",
          accent: "#38bdf8",
          stripe: "rgba(56, 189, 248, 0.36)"
        },
        {
          startX: 795,
          endX: 895,
          startY: 504,
          topY: 472,
          label: "RAMP 2",
          speedCue: "FULL PACE!",
          accent: "#fb923c",
          stripe: "rgba(251, 146, 60, 0.4)"
        }
      ],
      gaps: [
        {
          startX: 215,
          endX: 335,
          leftTopY: 486,
          rightTopY: 504,
          crashY: 604,
          label: "CRATER 1",
          crashReason: "Fell into Crater 1! Keep steady speed off the first ramp."
        },
        {
          startX: 895,
          endX: 1080,
          leftTopY: 472,
          rightTopY: 504,
          crashY: 612,
          label: "CRATER 2 (LONG)",
          crashReason: "Fell short into Crater 2! Build full speed after the checkpoint."
        }
      ],
      landingZones: [
        {
          startX: 335,
          endX: 495,
          y: 504,
          label: "LANDING ZONE 1",
          accent: "#38bdf8",
          glow: "rgba(56, 189, 248, 0.16)",
          textColor: "#7dd3fc"
        },
        {
          startX: 1080,
          endX: 1215,
          y: 504,
          label: "LANDING ZONE 2",
          accent: "#34d399",
          glow: "rgba(52, 211, 153, 0.18)",
          textColor: "#6ee7b7"
        }
      ],
      obstacle: {
        x: 540,
        y: 470,
        width: 40,
        height: 34,
        label: "CRATER ROCK (JUMP!)"
      },
      checkpoint: {
        x: 715,
        y: 504,
        label: "CHECKPOINT"
      },
      theme: {
        skyTop: "#0a0510",
        skyMid: "#1b0e24",
        skyBottom: "#2b1630",
        mountainFill: "#241328",
        regolithTop: "#735a68",
        regolithMid: "#4e3c47",
        regolithBottom: "#21171e",
        crustLine: "#e2c8d6",
        hudAccent: "#f472b6",
        celestialType: "ringed",
        craterMarkers: false,
        speedMarkers: false
      }
    },
    {
      id: 6,
      name: "Level 6: Moving Threats",
      gravityLabel: "0.16g LUNAR GRAVITY  •  FINAL STAGE",
      readyHint: "Watch the hazard, then make your move.",
      completeSubtitle: "All 6 lunar stages cleared! Precision and timing mastered.",
      startX: 76,
      startY: 510,
      leftBoundX: 28,
      rightBoundX: 1255,
      finishX: 1205,
      finishY: 502,
      flats: [
        { startX: 0, endX: 235, y: 510 },
        { startX: 520, endX: 1280, y: 502 }
      ],
      ramps: [
        {
          startX: 235,
          endX: 365,
          startY: 510,
          topY: 454,
          label: "LAUNCH RAMP",
          accent: "#facc15",
          stripe: "rgba(250, 204, 21, 0.36)"
        }
      ],
      gaps: [
        {
          startX: 365,
          endX: 520,
          leftTopY: 454,
          rightTopY: 502,
          crashY: 606,
          label: "LUNAR GAP",
          crashReason: "Fell into the gap! Build steady speed up the launch ramp."
        }
      ],
      landingZones: [
        {
          startX: 520,
          endX: 755,
          y: 502,
          label: "SAFE LANDING ZONE",
          accent: "#34d399",
          glow: "rgba(52, 211, 153, 0.16)",
          textColor: "#6ee7b7"
        }
      ],
      obstacle: null,
      movingHazard: {
        centerX: 990,
        amplitude: 95,
        speed: 1.75,
        y: 464,
        width: 40,
        height: 38,
        minX: 875,
        maxX: 1105,
        groundY: 502,
        label: "PATROL HAZARD"
      },
      checkpoint: {
        x: 785,
        y: 502,
        label: "CHECKPOINT"
      },
      theme: {
        skyTop: "#06070f",
        skyMid: "#121826",
        skyBottom: "#1f2430",
        mountainFill: "#1a1f29",
        regolithTop: "#786c5a",
        regolithMid: "#52483b",
        regolithBottom: "#241f19",
        crustLine: "#e2d5c1",
        hudAccent: "#f43f5e",
        celestialType: "sunlit",
        craterMarkers: false,
        speedMarkers: false
      }
    },
    {
      id: 7,
      name: "Level 7: Split Route",
      gravityLabel: "0.16g LUNAR GRAVITY  •  FINAL STAGE",
      readyHint: "Choose your route: safer or faster.",
      completeSubtitle: "All 7 stages complete! Both lunar routes mastered.",
      startX: 72,
      startY: 515,
      leftBoundX: 28,
      rightBoundX: 1255,
      finishX: 1215,
      finishY: 505,
      flats: [
        { startX: 0, endX: 235, y: 515 },
        { startX: 385, endX: 635, y: 505 },
        { startX: 830, endX: 1280, y: 505 },
        // Elevated Fast Upper Route (one-way platforms)
        { startX: 505, endX: 740, y: 432, oneWay: true },
        { startX: 975, endX: 1105, y: 438, oneWay: true }
      ],
      ramps: [
        {
          startX: 235,
          endX: 295,
          startY: 515,
          topY: 505,
          label: "ENTRY RAMP",
          accent: "#94a3b8",
          stripe: "rgba(148, 163, 184, 0.3)"
        },
        {
          startX: 635,
          endX: 710,
          startY: 505,
          topY: 487,
          label: "SAFE RAMP",
          accent: "#34d399",
          stripe: "rgba(52, 211, 153, 0.36)"
        },
        {
          startX: 740,
          endX: 815,
          startY: 432,
          topY: 412,
          oneWay: true,
          label: "FAST RAMP",
          speedCue: "UPPER ROUTE",
          accent: "#22d3ee",
          stripe: "rgba(34, 211, 238, 0.36)"
        }
      ],
      gaps: [
        {
          startX: 295,
          endX: 385,
          leftTopY: 505,
          rightTopY: 505,
          crashY: 604,
          label: "ENTRY GAP",
          crashReason: "Fell into the entry gap! Keep moving up the first ramp."
        },
        {
          startX: 710,
          endX: 830,
          leftTopY: 487,
          rightTopY: 505,
          crashY: 608,
          label: "LOWER GAP",
          crashReason: "Fell into the lower gap! Retry from the split checkpoint."
        }
      ],
      landingZones: [
        {
          startX: 505,
          endX: 740,
          y: 432,
          label: "FAST ROUTE (UPPER)",
          accent: "#22d3ee",
          glow: "rgba(34, 211, 238, 0.18)",
          textColor: "#67e8f9"
        },
        {
          startX: 975,
          endX: 1105,
          y: 438,
          label: "NARROW UPPER PAD",
          accent: "#22d3ee",
          glow: "rgba(34, 211, 238, 0.22)",
          textColor: "#67e8f9",
          targetBrackets: true
        },
        {
          startX: 830,
          endX: 980,
          y: 505,
          label: "SAFE ROUTE (LOWER)",
          accent: "#34d399",
          glow: "rgba(52, 211, 153, 0.14)",
          textColor: "#6ee7b7"
        }
      ],
      obstacle: {
        x: 995,
        y: 473,
        width: 40,
        height: 32,
        label: "ROCK (JUMP!)"
      },
      movingHazard: null,
      checkpoint: {
        x: 425,
        y: 505,
        label: "SPLIT CHECKPOINT"
      },
      splitSign: {
        x: 475,
        y: 505,
        rejoinX: 1095
      },
      theme: {
        skyTop: "#040817",
        skyMid: "#0c1733",
        skyBottom: "#162647",
        mountainFill: "#12203b",
        regolithTop: "#5d6e87",
        regolithMid: "#3d4b61",
        regolithBottom: "#19212e",
        crustLine: "#cbd5e1",
        hudAccent: "#22d3ee",
        celestialType: "earth",
        craterMarkers: false,
        speedMarkers: false
      }
    },
    {
      id: 8,
      name: "Level 8: Double Target",
      gravityLabel: "0.16g LUNAR GRAVITY  •  FINAL STAGE",
      readyHint: "Collect both beacons, then reach the finish.",
      completeSubtitle: "All 8 stages complete! Both target beacons secured.",
      startX: 72,
      startY: 510,
      leftBoundX: 28,
      rightBoundX: 1255,
      finishX: 1200,
      finishY: 502,
      flats: [
        { startX: 0, endX: 255, y: 510 },
        { startX: 545, endX: 1280, y: 502 }
      ],
      ramps: [
        {
          startX: 255,
          endX: 385,
          startY: 510,
          topY: 454,
          label: "LAUNCH RAMP",
          accent: "#38bdf8",
          stripe: "rgba(56, 189, 248, 0.36)"
        }
      ],
      gaps: [
        {
          startX: 385,
          endX: 545,
          leftTopY: 454,
          rightTopY: 502,
          crashY: 606,
          label: "LUNAR GAP",
          crashReason: "Fell into the gap! Build speed up the ramp to grab Target 1."
        }
      ],
      landingZones: [
        {
          startX: 545,
          endX: 775,
          y: 502,
          label: "SAFE LANDING ZONE",
          accent: "#34d399",
          glow: "rgba(52, 211, 153, 0.16)",
          textColor: "#6ee7b7"
        }
      ],
      obstacle: null,
      movingHazard: {
        centerX: 960,
        amplitude: 95,
        speed: 1.75,
        y: 464,
        width: 40,
        height: 38,
        minX: 845,
        maxX: 1075,
        groundY: 502,
        label: "PATROL HAZARD"
      },
      targets: [
        { id: 1, x: 485, y: 418, radius: 34, label: "BEACON 1" },
        { id: 2, x: 960, y: 422, radius: 34, label: "BEACON 2" }
      ],
      checkpoint: {
        x: 185,
        y: 510,
        label: "CHECKPOINT"
      },
      theme: {
        skyTop: "#040914",
        skyMid: "#0c192b",
        skyBottom: "#152b3d",
        mountainFill: "#122436",
        regolithTop: "#62697d",
        regolithMid: "#424859",
        regolithBottom: "#1c2029",
        crustLine: "#d4d8e8",
        hudAccent: "#facc15",
        celestialType: "ringed",
        craterMarkers: false,
        speedMarkers: false
      }
    },
    {
      id: 9,
      name: "Level 9: Precision Circuit",
      gravityLabel: "0.16g LUNAR GRAVITY  •  FINAL STAGE",
      readyHint: "Time your jumps and line up each landing.",
      completeSubtitle: "All 9 stages complete! Precision circuit mastered.",
      startX: 68,
      startY: 510,
      leftBoundX: 28,
      rightBoundX: 1258,
      finishX: 1225,
      finishY: 500,
      flats: [
        { startX: 0, endX: 145, y: 510 },
        { startX: 345, endX: 765, y: 504 },
        { startX: 1035, endX: 1280, y: 500 }
      ],
      ramps: [
        {
          startX: 145,
          endX: 230,
          startY: 510,
          topY: 482,
          label: "WARM-UP RAMP",
          accent: "#38bdf8",
          stripe: "rgba(56, 189, 248, 0.36)"
        },
        {
          startX: 765,
          endX: 865,
          startY: 504,
          topY: 458,
          label: "PRECISION RAMP",
          speedCue: "CONTROL & STEER",
          accent: "#facc15",
          stripe: "rgba(250, 204, 21, 0.38)"
        }
      ],
      gaps: [
        {
          startX: 230,
          endX: 345,
          leftTopY: 482,
          rightTopY: 504,
          crashY: 604,
          label: "GAP 1",
          crashReason: "Fell into Gap 1! Build steady speed up the warm-up ramp."
        },
        {
          startX: 865,
          endX: 1035,
          leftTopY: 458,
          rightTopY: 500,
          crashY: 612,
          label: "PRECISION GAP",
          crashReason: "Missed the precision pad! Control speed and steer in mid-air."
        }
      ],
      landingZones: [
        {
          startX: 345,
          endX: 520,
          y: 504,
          label: "LANDING ZONE 1",
          accent: "#38bdf8",
          glow: "rgba(56, 189, 248, 0.16)",
          textColor: "#7dd3fc"
        },
        {
          startX: 1035,
          endX: 1185,
          y: 500,
          label: "PRECISION PAD",
          accent: "#34d399",
          glow: "rgba(52, 211, 153, 0.2)",
          textColor: "#6ee7b7",
          targetBrackets: true
        }
      ],
      obstacle: null,
      movingHazard: {
        centerX: 620,
        amplitude: 36,
        speed: 2.0,
        y: 466,
        width: 38,
        height: 38,
        minX: 565,
        maxX: 675,
        groundY: 504,
        label: "PATROL HAZARD"
      },
      targets: [
        { id: 1, x: 300, y: 448, radius: 34, label: "BEACON 1" },
        { id: 2, x: 965, y: 418, radius: 34, label: "BEACON 2" }
      ],
      checkpoint: {
        x: 520,
        y: 504,
        label: "CHECKPOINT"
      },
      theme: {
        skyTop: "#07070c",
        skyMid: "#141322",
        skyBottom: "#242033",
        mountainFill: "#1c192b",
        regolithTop: "#676c7d",
        regolithMid: "#464959",
        regolithBottom: "#1d1e28",
        crustLine: "#dcdce6",
        hudAccent: "#34d399",
        celestialType: "sunlit",
        craterMarkers: false,
        speedMarkers: false
      }
    },
    {
      id: 10,
      name: "Level 10: Lunar Championship",
      gravityLabel: "0.16g LUNAR GRAVITY  •  CHAMPIONSHIP",
      readyHint: "Master the course and claim the championship.",
      completeSubtitle: "You conquered all 10 stages and claimed the Lunar Championship!",
      startX: 64,
      startY: 510,
      leftBoundX: 28,
      rightBoundX: 1258,
      finishX: 1225,
      finishY: 504,
      flats: [
        { startX: 0, endX: 120, y: 510 },
        { startX: 300, endX: 735, y: 504 },
        { startX: 1025, endX: 1280, y: 504 }
      ],
      ramps: [
        {
          startX: 120,
          endX: 195,
          startY: 510,
          topY: 486,
          label: "WARM-UP",
          accent: "#38bdf8",
          stripe: "rgba(56, 189, 248, 0.36)"
        },
        {
          startX: 735,
          endX: 835,
          startY: 504,
          topY: 464,
          label: "CHAMPION RAMP",
          speedCue: "FINAL LAUNCH!",
          accent: "#facc15",
          stripe: "rgba(250, 204, 21, 0.42)"
        }
      ],
      gaps: [
        {
          startX: 195,
          endX: 300,
          leftTopY: 486,
          rightTopY: 504,
          crashY: 604,
          label: "GAP 1",
          crashReason: "Fell into Gap 1! Keep steady speed up the warm-up ramp."
        },
        {
          startX: 835,
          endX: 1025,
          leftTopY: 464,
          rightTopY: 504,
          crashY: 612,
          label: "CHAMPION CHASM",
          crashReason: "Fell short of the Championship Deck! Build full speed off the ramp."
        }
      ],
      landingZones: [
        {
          startX: 300,
          endX: 460,
          y: 504,
          label: "LANDING ZONE 1",
          accent: "#38bdf8",
          glow: "rgba(56, 189, 248, 0.16)",
          textColor: "#7dd3fc"
        },
        {
          startX: 1025,
          endX: 1200,
          y: 504,
          label: "CHAMPION DECK",
          accent: "#facc15",
          glow: "rgba(250, 204, 21, 0.2)",
          textColor: "#fef08a",
          targetBrackets: true
        }
      ],
      obstacle: null,
      movingHazard: {
        centerX: 560,
        amplitude: 40,
        speed: 2.1,
        y: 466,
        width: 38,
        height: 38,
        minX: 501,
        maxX: 619,
        groundY: 504,
        label: "PATROL HAZARD"
      },
      targets: [
        { id: 1, x: 560, y: 422, radius: 34, label: "BEACON 1" },
        { id: 2, x: 935, y: 424, radius: 34, label: "BEACON 2" }
      ],
      checkpoint: {
        x: 675,
        y: 504,
        label: "CHECKPOINT"
      },
      theme: {
        skyTop: "#090514",
        skyMid: "#1a1033",
        skyBottom: "#2d1b4e",
        mountainFill: "#22153d",
        regolithTop: "#7d6e5d",
        regolithMid: "#574b3e",
        regolithBottom: "#241e18",
        crustLine: "#fef08a",
        hudAccent: "#facc15",
        celestialType: "ringed",
        craterMarkers: false,
        speedMarkers: false
      }
    }
  ];

  const STORAGE_KEY = "lunarRacerProgress_v1";

  class ProgressStore {
    constructor(totalLevels) {
      this.totalLevels = totalLevels;
      this.unlockedLevel = 1;
      this.bestTimes = {};
      this.bestMedals = {};
      this.bestTopSpeeds = {};
      this.crashCounts = {};
      this.muted = false;
      this.reducedMotion = false;
      this.volume = 0.7;
      this.roverPaint = 0;
      this.load();
    }

    load() {
      this.unlockedLevel = 1;
      this.bestTimes = {};
      this.bestMedals = {};
      this.bestTopSpeeds = {};
      this.crashCounts = {};
      this.muted = false;
      this.reducedMotion = false;
      this.volume = 0.7;
      this.roverPaint = 0;
      try {
        if (typeof window === "undefined" || !window.localStorage) return;
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return;

        if (Number.isInteger(parsed.unlockedLevel)) {
          this.unlockedLevel = Math.max(1, Math.min(this.totalLevels, parsed.unlockedLevel));
        }
        if (typeof parsed.muted === "boolean") this.muted = parsed.muted;
        if (typeof parsed.reducedMotion === "boolean") this.reducedMotion = parsed.reducedMotion;
        if (typeof parsed.volume === "number" && Number.isFinite(parsed.volume)) {
          this.volume = Math.max(0, Math.min(1, parsed.volume));
        }
        if (Number.isInteger(parsed.roverPaint) && parsed.roverPaint >= 0 && parsed.roverPaint < ROVER_PAINTS.length) {
          this.roverPaint = parsed.roverPaint;
        }

        if (parsed.bestTimes && typeof parsed.bestTimes === "object" && !Array.isArray(parsed.bestTimes)) {
          for (let id = 1; id <= this.totalLevels; id++) {
            const val = parsed.bestTimes[String(id)];
            if (typeof val === "number" && Number.isFinite(val) && val > 0) {
              this.bestTimes[String(id)] = val;
            }
          }
        }

        if (parsed.bestMedals && typeof parsed.bestMedals === "object" && !Array.isArray(parsed.bestMedals)) {
          for (let id = 1; id <= this.totalLevels; id++) {
            const rank = parsed.bestMedals[String(id)];
            if (Number.isInteger(rank) && rank >= 1 && rank <= 3) {
              this.bestMedals[String(id)] = rank;
            }
          }
        }
        if (parsed.bestTopSpeeds && typeof parsed.bestTopSpeeds === "object" && !Array.isArray(parsed.bestTopSpeeds)) {
          for (let id = 1; id <= this.totalLevels; id++) {
            const speed = parsed.bestTopSpeeds[String(id)];
            if (typeof speed === "number" && Number.isFinite(speed) && speed >= 0) {
              this.bestTopSpeeds[String(id)] = speed;
            }
          }
        }
        if (parsed.crashCounts && typeof parsed.crashCounts === "object" && !Array.isArray(parsed.crashCounts)) {
          for (let id = 1; id <= this.totalLevels; id++) {
            const count = parsed.crashCounts[String(id)];
            if (Number.isInteger(count) && count >= 0) this.crashCounts[String(id)] = count;
          }
        }
        for (let id = 1; id <= this.totalLevels; id++) {
          const key = String(id);
          if (this.bestMedals[key] === undefined && this.bestTimes[key] !== undefined) {
            const best = this.bestTimes[key];
            this.bestMedals[key] = best <= 6 ? 3 : (best <= 10 ? 2 : 1);
          }
        }
      } catch (_) {
        this.unlockedLevel = 1;
        this.bestTimes = {};
        this.bestMedals = {};
        this.bestTopSpeeds = {};
        this.crashCounts = {};
        this.muted = false;
        this.reducedMotion = false;
        this.volume = 0.7;
        this.roverPaint = 0;
      }
    }

    save() {
      try {
        if (typeof window === "undefined" || !window.localStorage) return;
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            unlockedLevel: this.unlockedLevel,
            bestTimes: this.bestTimes,
            bestMedals: this.bestMedals,
            bestTopSpeeds: this.bestTopSpeeds,
            crashCounts: this.crashCounts,
            muted: this.muted,
            reducedMotion: this.reducedMotion,
            volume: this.volume,
            roverPaint: this.roverPaint
          })
        );
      } catch (_) {
        // Ignore storage errors in restricted environments
      }
    }

    recordCompletion(levelId, timeSec, topSpeed = 0) {
      const key = String(levelId);
      let newBest = false;
      if (typeof timeSec === "number" && Number.isFinite(timeSec) && timeSec > 0) {
        const medalRank = timeSec <= 6 ? 3 : (timeSec <= 10 ? 2 : 1);
        this.bestMedals[key] = Math.max(this.bestMedals[key] || 0, medalRank);
        if (this.bestTimes[key] === undefined || timeSec < this.bestTimes[key]) {
          this.bestTimes[key] = Number(timeSec.toFixed(2));
          newBest = true;
        }
      }
      if (typeof topSpeed === "number" && Number.isFinite(topSpeed) && topSpeed >= 0) {
        this.bestTopSpeeds[key] = Math.max(this.bestTopSpeeds[key] || 0, Number(topSpeed.toFixed(2)));
      }
      if (levelId >= this.unlockedLevel && levelId < this.totalLevels) {
        this.unlockedLevel = levelId + 1;
      }
      this.save();
      return newBest;
    }

    isUnlocked(levelId) {
      return levelId >= 1 && levelId <= this.unlockedLevel;
    }

    getBestTime(levelId) {
      return this.bestTimes[String(levelId)] ?? null;
    }

    getBestTopSpeed(levelId) {
      return this.bestTopSpeeds[String(levelId)] ?? null;
    }

    recordCrash(levelId) {
      const key = String(levelId);
      this.crashCounts[key] = (this.crashCounts[key] || 0) + 1;
      this.save();
      return this.crashCounts[key];
    }

    getCrashCount(levelId) {
      return this.crashCounts[String(levelId)] ?? 0;
    }

    getBestMedal(levelId) {
      return this.bestMedals[String(levelId)] ?? 0;
    }

    getMedalName(levelId) {
      return ["NO MEDAL", "BRONZE", "SILVER", "GOLD"][this.getBestMedal(levelId)];
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      this.save();
    }

    setReducedMotion(enabled) {
      this.reducedMotion = Boolean(enabled);
      this.save();
    }

    setVolume(volume) {
      this.volume = Math.max(0, Math.min(1, Number(volume) || 0));
      this.save();
    }

    setRoverPaint(index) {
      this.roverPaint = ((index % ROVER_PAINTS.length) + ROVER_PAINTS.length) % ROVER_PAINTS.length;
      this.save();
    }

    resetRecords() {
      this.unlockedLevel = 1;
      this.bestTimes = {};
      this.bestMedals = {};
      this.bestTopSpeeds = {};
      this.crashCounts = {};
      this.save();
    }
  }

  class AudioFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.volume = 0.7;
    }

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    playTone(type, startFreq, endFreq, duration, volume) {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
        gain.gain.setValueAtTime(volume * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
      } catch (_) {
        // Ignore audio errors when context is unavailable
      }
    }

    jump() {
      this.playTone("triangle", 190, 420, 0.16, 0.08);
    }

    rampLaunch() {
      this.playTone("sine", 220, 520, 0.22, 0.08);
    }

    land(impactSpeed) {
      const vol = Math.min(0.11, 0.03 + impactSpeed / 2500);
      this.playTone("sine", 130, 52, 0.12, vol);
    }

    checkpoint() {
      this.playTone("sine", 440, 660, 0.15, 0.07);
    }

    targetCollect() {
      this.playTone("triangle", 587.33, 880, 0.18, 0.08);
    }

    crash() {
      this.playTone("sawtooth", 170, 42, 0.32, 0.12);
      this.playTone("square", 95, 34, 0.28, 0.07);
    }

    win() {
      if (this.muted || !this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone("triangle", freq, freq * 1.02, 0.18, 0.08);
        }, idx * 85);
      });
    }
  }

  class InputHandler {
    constructor(canvas, callbacks) {
      this.keys = new Set();
      this.jumpPressed = false;
      this.primaryBtnRect = null;
      this.secondaryBtnRect = null;
      this.muteBtnRect = null;
      this.menuBtnRect = null;
      this.menuHitboxes = [];
      this.touchPointers = new Map();
      this.touchControlRects = [];
      this.gamepadAccelerate = false;
      this.gamepadBrake = false;
      this.gamepadJumpWasDown = false;
      this.gamepadMenuButtonsDown = new Set();
      this.touchControlsVisible = Boolean(
        (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
        (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
      );
      this.hoverPrimary = false;
      this.hoverSecondary = false;
      this.hoverMute = false;
      this.hoverMenu = false;
      this.hoverMenuItemId = null;
      this.canvas = canvas;
      this.callbacks = callbacks;

      window.addEventListener("keydown", (e) => {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
          e.preventDefault();
        }
        if (!this.keys.has(e.code)) {
          if (e.code === "KeyF") {
            this.callbacks.onToggleFullscreen();
            this.keys.add(e.code);
            return;
          }
          if (this.callbacks.onMenuKeyDown(e.code)) {
            this.keys.add(e.code);
            return;
          }
          if (e.code === "Escape") {
            this.callbacks.onPauseToggle();
          } else if (e.code === "KeyP") {
            this.callbacks.onPauseToggle();
          } else if (e.code === "KeyR") {
            this.callbacks.onRestartCurrent(true);
          } else if (e.code === "KeyM") {
            this.callbacks.onToggleMute();
          } else if ((e.code === "Enter" || e.code === "Space") && this.callbacks.onEndAction()) {
            // End-screen action handled; do not trigger a jump on the new run
          } else if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
            this.jumpPressed = true;
          }
        }
        this.keys.add(e.code);
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });

      window.addEventListener("blur", () => {
        this.keys.clear();
        this.jumpPressed = false;
        this.touchPointers.clear();
      });

      canvas.addEventListener("pointermove", (e) => {
        const pt = this.toCanvasPoint(e);
        this.hoverPrimary = Boolean(this.primaryBtnRect && this.pointInRect(pt, this.primaryBtnRect));
        this.hoverSecondary = Boolean(this.secondaryBtnRect && this.pointInRect(pt, this.secondaryBtnRect));
        this.hoverMute = Boolean(this.muteBtnRect && this.pointInRect(pt, this.muteBtnRect));
        this.hoverMenu = Boolean(this.menuBtnRect && this.pointInRect(pt, this.menuBtnRect));

        this.hoverMenuItemId = null;
        for (const box of this.menuHitboxes) {
          if (this.pointInRect(pt, box.rect)) {
            this.hoverMenuItemId = box.id;
            if (box.onHover) box.onHover();
            break;
          }
        }

        const isInteractive =
          this.hoverPrimary ||
          this.hoverSecondary ||
          this.hoverMute ||
          this.hoverMenu ||
          this.hoverMenuItemId !== null;
        canvas.style.cursor = isInteractive ? "pointer" : "default";
      });

      canvas.addEventListener("pointerdown", (e) => {
        const pt = this.toCanvasPoint(e);
        for (const box of this.menuHitboxes) {
          if (this.pointInRect(pt, box.rect)) {
            box.onClick();
            return;
          }
        }
        if (this.primaryBtnRect && this.pointInRect(pt, this.primaryBtnRect)) {
          this.callbacks.onPrimaryButton();
          return;
        }
        if (this.secondaryBtnRect && this.pointInRect(pt, this.secondaryBtnRect)) {
          this.callbacks.onSecondaryButton();
          return;
        }
        if (this.menuBtnRect && this.pointInRect(pt, this.menuBtnRect)) {
          this.callbacks.onPauseToggle();
          return;
        }
        if (this.muteBtnRect && this.pointInRect(pt, this.muteBtnRect)) {
          this.callbacks.onToggleMute();
          return;
        }
        for (const control of this.touchControlRects) {
          if (this.pointInRect(pt, control.rect)) {
            this.touchPointers.set(e.pointerId, control.action);
            if (control.action === "jump") this.jumpPressed = true;
            if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
            e.preventDefault();
            return;
          }
        }
      });

      const releasePointer = (e) => {
        this.touchPointers.delete(e.pointerId);
      };
      canvas.addEventListener("pointerup", releasePointer);
      canvas.addEventListener("pointercancel", releasePointer);
      canvas.addEventListener("lostpointercapture", releasePointer);
    }

    clearOverlayButtons() {
      this.primaryBtnRect = null;
      this.secondaryBtnRect = null;
      this.menuHitboxes = [];
      this.touchPointers.clear();
      this.hoverPrimary = false;
      this.hoverSecondary = false;
      this.hoverMenuItemId = null;
      this.canvas.style.cursor = (this.hoverMute || this.hoverMenu) ? "pointer" : "default";
    }

    toCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * WIDTH,
        y: ((e.clientY - rect.top) / rect.height) * HEIGHT
      };
    }

    pointInRect(pt, rect) {
      return pt.x >= rect.x && pt.x <= rect.x + rect.w && pt.y >= rect.y && pt.y <= rect.y + rect.h;
    }

    isAccelerating() {
      return this.keys.has("ArrowRight") || this.keys.has("KeyD") || this.gamepadAccelerate || [...this.touchPointers.values()].includes("accelerate");
    }

    isBraking() {
      return this.keys.has("ArrowLeft") || this.keys.has("KeyA") || this.gamepadBrake || [...this.touchPointers.values()].includes("brake");
    }

    updateGamepad() {
      if (!navigator.getGamepads) return;
      let pad = null;
      try {
        pad = Array.from(navigator.getGamepads()).find((item) => item && item.connected);
      } catch (_) {
        return;
      }
      if (!pad) {
        this.gamepadAccelerate = false;
        this.gamepadBrake = false;
        this.gamepadJumpWasDown = false;
        this.gamepadMenuButtonsDown.clear();
        return;
      }

      const axis = pad.axes && Number.isFinite(pad.axes[0]) ? pad.axes[0] : 0;
      const buttons = pad.buttons || [];
      const pressed = (index) => Boolean(buttons[index] && buttons[index].pressed);
      const value = (index) => buttons[index] && Number.isFinite(buttons[index].value) ? buttons[index].value : 0;
      this.gamepadAccelerate = axis > 0.25 || pressed(7) || value(7) > 0.2;
      this.gamepadBrake = axis < -0.25 || pressed(6) || value(6) > 0.2;

      const vertical = pad.axes && Number.isFinite(pad.axes[1]) ? pad.axes[1] : 0;
      const horizontal = pad.axes && Number.isFinite(pad.axes[0]) ? pad.axes[0] : 0;
      const nav = [
        [vertical < -0.55 || pressed(12), "ArrowUp"],
        [vertical > 0.55 || pressed(13), "ArrowDown"],
        [horizontal < -0.55 || pressed(14), "ArrowLeft"],
        [horizontal > 0.55 || pressed(15), "ArrowRight"]
      ];
      const currentNav = new Set();
      for (const [isDown, code] of nav) {
        if (!isDown) continue;
        currentNav.add(code);
        if (!this.gamepadMenuButtonsDown.has(code)) this.callbacks.onMenuKeyDown(code);
      }

      const jumpDown = pressed(0);
      if (jumpDown && !this.gamepadJumpWasDown) {
        if (!this.callbacks.onMenuKeyDown("Space")) this.jumpPressed = true;
      }
      const startDown = pressed(9);
      if (startDown && !this.gamepadMenuButtonsDown.has("Start")) {
        if (!this.callbacks.onMenuKeyDown("Escape")) this.callbacks.onPauseToggle();
      }
      this.gamepadJumpWasDown = jumpDown;
      if (startDown) currentNav.add("Start");
      this.gamepadMenuButtonsDown = currentNav;
    }

    consumeJumpPressed() {
      const val = this.jumpPressed;
      this.jumpPressed = false;
      return val;
    }
  }

  class ParticleSystem {
    constructor() {
      this.particles = [];
    }

    clear() {
      this.particles.length = 0;
    }

    spawn(x, y, vx, vy, size, life, color, gravityScale = 0.45) {
      this.particles.push({
        x,
        y,
        vx,
        vy,
        size,
        life,
        maxLife: life,
        color,
        gravityScale
      });
    }

    emitDust(x, y, dirX, count = 2) {
      for (let i = 0; i < count; i++) {
        this.spawn(
          x + (Math.random() - 0.5) * 10,
          y - 2 - Math.random() * 4,
          dirX * (25 + Math.random() * 45) + (Math.random() - 0.5) * 20,
          -15 - Math.random() * 35,
          2.5 + Math.random() * 3.5,
          0.35 + Math.random() * 0.25,
          "rgba(182, 196, 220, 0.72)",
          0.35
        );
      }
    }

    emitThruster(x, y, count = 4) {
      for (let i = 0; i < count; i++) {
        this.spawn(
          x + (Math.random() - 0.5) * 14,
          y,
          (Math.random() - 0.5) * 38,
          45 + Math.random() * 65,
          2.5 + Math.random() * 3,
          0.22 + Math.random() * 0.16,
          Math.random() > 0.35 ? "rgba(56, 189, 248, 0.9)" : "rgba(224, 242, 254, 0.9)",
          0.1
        );
      }
    }

    emitCheckpoint(x, y) {
      for (let i = 0; i < 16; i++) {
        const angle = -Math.PI + Math.random() * Math.PI;
        const speed = 40 + Math.random() * 110;
        this.spawn(
          x,
          y - 16,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 20,
          2.5 + Math.random() * 2.5,
          0.45 + Math.random() * 0.35,
          i % 2 === 0 ? "#34d399" : "#38bdf8",
          0.35
        );
      }
    }

    emitCrash(x, y) {
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 55 + Math.random() * 210;
        const palette = ["#fb923c", "#facc15", "#f87171", "#cbd5e1"];
        this.spawn(
          x,
          y - 12,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 60,
          2.5 + Math.random() * 4,
          0.45 + Math.random() * 0.55,
          palette[i % palette.length],
          0.9
        );
      }
    }

    emitCelebration(x, y) {
      for (let i = 0; i < 36; i++) {
        const angle = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8;
        const speed = 90 + Math.random() * 210;
        const palette = ["#34d399", "#38bdf8", "#facc15", "#f472b6", "#ffffff"];
        this.spawn(
          x,
          y - 26,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 40,
          3 + Math.random() * 3.5,
          0.85 + Math.random() * 0.7,
          palette[i % palette.length],
          0.55
        );
      }
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += CONFIG.gravity * p.gravityScale * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }

    draw(ctx) {
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.45 + 0.55 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function getMovingHazardPos(level, time) {
    const h = level.movingHazard;
    if (!h) return null;
    const cx = h.centerX + Math.sin(time * h.speed) * h.amplitude;
    return {
      x: cx - h.width / 2,
      y: h.y,
      width: h.width,
      height: h.height,
      cx
    };
  }

  function getGroundCandidates(level, x) {
    const results = [];
    const inGap = level.gaps.some((gap) => x > gap.startX && x < gap.endX);
    for (const ramp of level.ramps) {
      if (x >= ramp.startX && x <= ramp.endX) {
        const t = (x - ramp.startX) / (ramp.endX - ramp.startX);
        results.push({
          y: ramp.startY + (ramp.topY - ramp.startY) * t,
          angle: Math.atan2(ramp.topY - ramp.startY, ramp.endX - ramp.startX),
          oneWay: Boolean(ramp.oneWay)
        });
      }
    }
    for (const flat of level.flats) {
      if (x >= flat.startX && x <= flat.endX && (flat.oneWay || !inGap)) {
        results.push({
          y: flat.y,
          angle: 0,
          oneWay: Boolean(flat.oneWay)
        });
      }
    }
    return results;
  }

  function getGroundY(level, x, nearY = null) {
    const candidates = getGroundCandidates(level, x);
    if (candidates.length === 0) return null;
    if (nearY === null) {
      // Default to lowest (main) ground surface for backdrop/craters
      return candidates.reduce((best, c) => (c.y > best ? c.y : best), candidates[0].y);
    }
    let best = null;
    let bestDist = Infinity;
    for (const c of candidates) {
      const d = Math.abs(c.y - nearY);
      if (d < bestDist) {
        bestDist = d;
        best = c.y;
      }
    }
    return bestDist <= 18 ? best : null;
  }

  function getGroundSlopeAngle(level, x, nearY = null) {
    const candidates = getGroundCandidates(level, x);
    if (candidates.length === 0) return 0;
    if (nearY === null) return candidates[0].angle;
    let best = candidates[0];
    let bestDist = Infinity;
    for (const c of candidates) {
      const d = Math.abs(c.y - nearY);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best.angle;
  }

  function createBackdropData(seedInit) {
    let seed = seedInit;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const stars = [];
    for (let i = 0; i < 140; i++) {
      stars.push({
        x: rand() * WIDTH,
        y: rand() * 440,
        r: 0.7 + rand() * 1.6,
        alpha: 0.35 + rand() * 0.65,
        phase: rand() * Math.PI * 2,
        speed: 0.8 + rand() * 2.2
      });
    }

    const farMountains = [];
    for (let x = 0; x <= WIDTH + 60; x += 64) {
      const h = 395 + Math.sin(x * 0.008 + seedInit) * 28 + Math.cos(x * 0.021) * 18 + (rand() - 0.5) * 12;
      farMountains.push({ x, y: h });
    }

    const surfaceCraters = [
      { x: 95, y: 556, rx: 22, ry: 6 },
      { x: 185, y: 582, rx: 30, ry: 7.5 },
      { x: 485, y: 565, rx: 24, ry: 6 },
      { x: 655, y: 550, rx: 22, ry: 5.5 },
      { x: 775, y: 580, rx: 28, ry: 7 },
      { x: 1125, y: 558, rx: 24, ry: 6 },
      { x: 1215, y: 590, rx: 26, ry: 7 }
    ];

    return { stars, farMountains, surfaceCraters };
  }

  class Rover {
    constructor(level) {
      this.reset(level.startX, level.startY);
    }

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.angle = 0;
      this.wheelAngle = 0;
      this.grounded = true;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      this.suspensionOffset = 0;
      this.dustCooldown = 0;
      this.thrusterTimer = 0;
      this.topSpeedReached = 0;
    }

    update(dt, level, input, particles, audio, callbacks, globalTime = 0) {
      const prevX = this.x;
      const prevY = this.y;
      const prevVx = this.vx;

      const accelInput = input.isAccelerating();
      const brakeInput = input.isBraking();

      if (input.consumeJumpPressed()) {
        this.jumpBuffer = CONFIG.jumpBuffer;
      } else if (this.jumpBuffer > 0) {
        this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
      }

      if (this.grounded) {
        this.coyoteTimer = CONFIG.coyoteTime;
      } else if (this.coyoteTimer > 0) {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      if (this.grounded) {
        if (accelInput && !brakeInput) {
          this.vx += CONFIG.groundAccel * dt;
        } else if (brakeInput && !accelInput) {
          if (this.vx > 0) {
            this.vx -= CONFIG.groundBrake * dt;
          } else {
            this.vx -= CONFIG.groundAccel * 0.72 * dt;
          }
        } else {
          if (Math.abs(this.vx) <= CONFIG.groundDrag * dt) {
            this.vx = 0;
          } else {
            this.vx -= Math.sign(this.vx) * CONFIG.groundDrag * dt;
          }
        }
      } else {
        if (accelInput && !brakeInput) {
          this.vx += CONFIG.airAccel * dt;
          this.thrusterTimer = 0.08;
        } else if (brakeInput && !accelInput) {
          this.vx -= CONFIG.airAccel * dt;
          this.thrusterTimer = 0.08;
        } else if (Math.abs(this.vx) > CONFIG.airDrag * dt) {
          this.vx -= Math.sign(this.vx) * CONFIG.airDrag * dt;
        }
      }

      this.vx = Math.max(-CONFIG.maxReverseSpeed, Math.min(CONFIG.maxForwardSpeed, this.vx));
      this.topSpeedReached = Math.max(this.topSpeedReached, Math.abs(this.vx));

      if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
        this.vy = Math.min(this.vy, CONFIG.jumpVelocity);
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBuffer = 0;
        this.thrusterTimer = 0.18;
        particles.emitThruster(this.x, this.y - 4, 6);
        audio.jump();
      }

      this.x += this.vx * dt;

      if (this.x < level.leftBoundX) {
        this.x = level.leftBoundX;
        if (this.vx < 0) this.vx = 0;
      }

      if (this.grounded) {
        const launchedRamp = level.ramps.find(
          (r) => prevX <= r.endX && this.x > r.endX && this.vx > 20 && Math.abs(this.y - r.topY) <= 18
        );
        const groundY = getGroundY(level, this.x, this.y);

        if (launchedRamp) {
          const slopeRatio = (launchedRamp.topY - launchedRamp.startY) / (launchedRamp.endX - launchedRamp.startX);
          this.vy = Math.min(this.vy, this.vx * slopeRatio - CONFIG.rampBoost);
          this.grounded = false;
          this.coyoteTimer = 0;
          particles.emitDust(this.x - 10, launchedRamp.topY, -1, 5);
          audio.rampLaunch();
        } else if (groundY !== null) {
          this.y = groundY;
          this.vy = 0;
          const targetAngle = getGroundSlopeAngle(level, this.x, this.y);
          this.angle += (targetAngle - this.angle) * Math.min(1, dt * 16);
        } else {
          this.grounded = false;
        }
      } else {
        this.vy += CONFIG.gravity * dt;
        this.y += this.vy * dt;

        const targetAirAngle = Math.max(-0.36, Math.min(0.28, this.vy * 0.0011));
        this.angle += (targetAirAngle - this.angle) * Math.min(1, dt * 6);

        if (this.vy >= 0) {
          const onAnyRampLip = level.ramps.some(
            (r) => this.x > r.endX && this.x - 14 <= r.endX && Math.abs(this.y - r.topY) <= 20
          );
          const sampleXs = [this.x, this.x + 14];
          if (!onAnyRampLip) {
            sampleXs.push(this.x - 14);
          }

          let landingY = null;
          for (const sampleX of sampleXs) {
            const cands = getGroundCandidates(level, sampleX);
            for (const c of cands) {
              if (prevY <= c.y + 14 && this.y >= c.y) {
                if (landingY === null || c.y < landingY) {
                  landingY = c.y;
                }
              }
            }
          }

          if (landingY !== null) {
            const impactVy = this.vy;
            this.y = landingY;
            this.vy = 0;
            this.grounded = true;
            this.suspensionOffset = Math.min(5.5, impactVy * 0.018);

            if (impactVy > 65) {
              particles.emitDust(this.x - 12, this.y, -1, 4);
              particles.emitDust(this.x + 12, this.y, 1, 4);
              audio.land(impactVy);
            }
          }
        }
      }

      // Chasm / gap walls and crash floors
      if (!this.grounded) {
        for (const gap of level.gaps) {
          if (this.x > gap.startX - 24 && this.x < gap.endX + 24) {
            if (this.y > gap.leftTopY + 12 && prevX - 20 >= gap.startX && this.x - 20 < gap.startX) {
              this.x = gap.startX + 20;
              this.vx = Math.max(0, -prevVx * 0.2);
            }

            if (this.y > gap.rightTopY + 10 && prevX + 20 <= gap.endX && this.x + 20 > gap.endX) {
              this.x = gap.endX - 20;
              this.vx = Math.min(0, -prevVx * 0.25);
              if (prevVx > 135) {
                particles.emitCrash(this.x + 16, this.y - 8);
                callbacks.onCrash("Clipped the landing cliff! Build more speed on the ramp.");
                return;
              }
            }

            if (this.y >= gap.crashY) {
              this.y = gap.crashY;
              this.vy = 0;
              this.vx *= 0.25;
              particles.emitCrash(this.x, this.y);
              callbacks.onCrash(gap.crashReason);
              return;
            }
          }
        }
      }

      // Static obstacle collision (if present in this level)
      if (level.obstacle) {
        const obs = level.obstacle;
        const ox1 = obs.x + 5;
        const ox2 = obs.x + obs.width - 5;
        const oy1 = obs.y + 4;
        const oy2 = obs.y + obs.height;

        const rx1 = this.x - 20;
        const rx2 = this.x + 20;
        const ry1 = this.y - 25;
        const ry2 = this.y - 2;

        if (rx2 > ox1 && rx1 < ox2 && ry2 > oy1 && ry1 < oy2) {
          particles.emitCrash(this.x + 12, this.y - 14);
          this.vx = -prevVx * 0.25;
          this.vy = -85;
          this.grounded = false;
          callbacks.onCrash("Hit the obstacle! Press Space, W, or ↑ to jump over it.");
          return;
        }
      }

      // Moving hazard collision (if present in this level)
      if (level.movingHazard) {
        const mh = getMovingHazardPos(level, globalTime);
        const hx1 = mh.x + 5;
        const hx2 = mh.x + mh.width - 5;
        const hy1 = mh.y + 4;
        const hy2 = mh.y + mh.height;

        const rx1 = this.x - 20;
        const rx2 = this.x + 20;
        const ry1 = this.y - 25;
        const ry2 = this.y - 2;

        if (rx2 > hx1 && rx1 < hx2 && ry2 > hy1 && ry1 < hy2) {
          particles.emitCrash(this.x + 8, this.y - 14);
          this.vx = -prevVx * 0.25;
          this.vy = -85;
          this.grounded = false;
          callbacks.onCrash("Struck the patrol hazard! Watch its pattern and jump over it.");
          return;
        }
      }

      // Target beacon collection (if present in this level)
      if (level.targets) {
        const roverCx = this.x;
        const roverCy = this.y - 14;
        for (const t of level.targets) {
          const dx = roverCx - t.x;
          const dy = roverCy - t.y;
          if (dx * dx + dy * dy <= t.radius * t.radius) {
            callbacks.onTargetCollect(t);
          }
        }
      }

      // Checkpoint trigger (allows passing over checkpoint slightly airborne after jumping an obstacle)
      if (level.checkpoint && this.x >= level.checkpoint.x && this.y <= level.checkpoint.y + 10) {
        callbacks.onCheckpoint(level.checkpoint);
      }

      // Finish line check (gate stays locked until all targets are collected)
      if (this.x + 20 >= level.finishX) {
        if (callbacks.canFinish()) {
          particles.emitCelebration(level.finishX, level.finishY);
          callbacks.onWin();
          return;
        }
        this.x = level.finishX - 22;
        if (this.vx > 0) this.vx = 0;
        callbacks.onFinishLocked();
      }

      this.wheelAngle += (this.vx * dt) / 9;
      this.suspensionOffset *= Math.pow(0.001, dt);

      if (this.grounded && Math.abs(this.vx) > 40) {
        this.dustCooldown -= dt;
        if (this.dustCooldown <= 0) {
          this.dustCooldown = 0.08;
          particles.emitDust(this.x - Math.sign(this.vx) * 16, this.y, -Math.sign(this.vx), 1);
        }
      }

      if (!this.grounded && this.thrusterTimer > 0) {
        this.thrusterTimer = Math.max(0, this.thrusterTimer - dt);
        if (Math.random() < 0.65) {
          particles.emitThruster(this.x, this.y - 4, 1);
        }
      }
    }
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.backdrops = [
        createBackdropData(4219),
        createBackdropData(8831),
        createBackdropData(1357),
        createBackdropData(6423),
        createBackdropData(9173),
        createBackdropData(3141),
        createBackdropData(7741),
        createBackdropData(5519),
        createBackdropData(2468),
        createBackdropData(9999)
      ];
      this.dpr = 1;
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(WIDTH * this.dpr);
      const targetH = Math.round(HEIGHT * this.dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
    }

    render(game, input) {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      input.menuHitboxes = [];
      input.touchControlRects = [];

      if (game.state === "title") {
        input.muteBtnRect = null;
        input.menuBtnRect = null;
        input.clearOverlayButtons();
        this.drawTitleScreen(ctx, game, input);
        return;
      }

      if (game.state === "levelSelect") {
        input.muteBtnRect = null;
        input.menuBtnRect = null;
        input.clearOverlayButtons();
        this.drawLevelSelectScreen(ctx, game, input);
        return;
      }

      if (game.state === "stats") {
        input.muteBtnRect = null;
        input.menuBtnRect = null;
        input.clearOverlayButtons();
        this.drawStatsScreen(ctx, game, input);
        return;
      }

      if (game.state === "resetConfirm") {
        input.muteBtnRect = null;
        input.menuBtnRect = null;
        input.clearOverlayButtons();
        this.drawResetConfirmScreen(ctx, game, input);
        return;
      }

      if (game.state === "about") {
        input.muteBtnRect = null;
        input.menuBtnRect = null;
        input.clearOverlayButtons();
        this.drawAboutScreen(ctx, game, input);
        return;
      }

      const level = game.currentLevel;
      const backdrop = this.backdrops[game.levelIndex] || this.backdrops[0];

      ctx.save();
      if (game.shakeTime > 0 && !game.progress.reducedMotion) {
        const mag = 7 * (game.shakeTime / 0.32);
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      this.drawSpaceSky(ctx, level.theme, backdrop, game.globalTime);
      this.drawDistantMountains(ctx, level.theme, backdrop);
      this.drawTerrainAndTrack(ctx, level, backdrop, game.globalTime);
      if (level.splitSign) {
        this.drawSplitSign(ctx, level.splitSign, game.globalTime);
      }
      if (level.checkpoint) {
        this.drawCheckpoint(ctx, level.checkpoint, game.checkpointReached, game.globalTime);
      }
      if (level.obstacle) {
        this.drawObstacle(ctx, level, game.globalTime);
      }
      if (level.movingHazard) {
        this.drawMovingHazard(ctx, level, game.globalTime);
      }
      if (level.targets) {
        this.drawTargets(ctx, level, game.collectedTargets, game.globalTime);
      }
      this.drawFinishLine(ctx, level, game.globalTime, !game.areAllTargetsCollected());
      this.drawRover(ctx, game.rover, game.state, ROVER_PAINTS[game.progress.roverPaint]);
      if (!game.progress.reducedMotion) game.particles.draw(ctx);

      ctx.restore();

      this.drawHUD(ctx, game, input);

      if (input.touchControlsVisible && (game.state === "ready" || game.state === "playing")) {
        this.drawTouchControls(ctx, input);
      }

      if (game.bannerTimer > 0) {
        this.drawStatusBanner(ctx, game.bannerText, game.bannerColor, game.bannerTimer);
      }

      if (game.state === "ready") {
        this.drawReadyHint(ctx, level, game.globalTime);
      } else if (game.state === "countdown") {
        this.drawCountdown(ctx, game.countdownRemaining);
      } else if (game.state === "crashed" || game.state === "complete") {
        this.drawEndOverlay(ctx, game, input);
      } else if (game.state === "paused") {
        this.drawPauseOverlay(ctx, game, input);
      }
    }

    drawSpaceSky(ctx, theme, backdrop, time) {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      skyGrad.addColorStop(0, theme.skyTop);
      skyGrad.addColorStop(0.58, theme.skyMid);
      skyGrad.addColorStop(1, theme.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      for (const s of backdrop.stars) {
        const twinkle = 0.65 + 0.35 * Math.sin(time * s.speed + s.phase);
        ctx.fillStyle = `rgba(226, 238, 255, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (theme.celestialType === "earth") {
        this.drawEarth(ctx, 1045, 148, 44);
      } else if (theme.celestialType === "ringed") {
        this.drawRingedPlanet(ctx, 1020, 152, 34);
      } else {
        this.drawSunlitMoon(ctx, 1070, 142, 36);
      }
    }

    drawEarth(ctx, ex, ey, er) {
      const glow = ctx.createRadialGradient(ex, ey, er * 0.7, ex, ey, er * 2.1);
      glow.addColorStop(0, "rgba(56, 189, 248, 0.22)");
      glow.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ex, ey, er * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.clip();

      const earthGrad = ctx.createLinearGradient(ex - er, ey - er, ex + er, ey + er);
      earthGrad.addColorStop(0, "#60a5fa");
      earthGrad.addColorStop(0.6, "#1d4ed8");
      earthGrad.addColorStop(1, "#081229");
      ctx.fillStyle = earthGrad;
      ctx.fillRect(ex - er, ey - er, er * 2, er * 2);

      ctx.fillStyle = "rgba(134, 239, 172, 0.48)";
      ctx.beginPath();
      ctx.ellipse(ex - 12, ey - 8, 16, 9, -0.4, 0, Math.PI * 2);
      ctx.ellipse(ex + 6, ey + 14, 14, 8, 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.ellipse(ex - 6, ey - 18, 20, 4.5, 0.1, 0, Math.PI * 2);
      ctx.ellipse(ex - 16, ey + 6, 18, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(5, 8, 20, 0.72)";
      ctx.beginPath();
      ctx.arc(ex + 18, ey + 12, er * 1.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }


    drawRingedPlanet(ctx, px, py, pr) {
      const glow = ctx.createRadialGradient(px, py, pr * 0.7, px, py, pr * 2.3);
      glow.addColorStop(0, "rgba(192, 132, 252, 0.2)");
      glow.addColorStop(1, "rgba(192, 132, 252, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, pr * 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.clip();

      const grad = ctx.createLinearGradient(px - pr, py - pr, px + pr, py + pr);
      grad.addColorStop(0, "#f5d0fe");
      grad.addColorStop(0.55, "#a855f7");
      grad.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = grad;
      ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);

      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.fillRect(px - pr, py - 8, pr * 2, 5);
      ctx.fillRect(px - pr, py + 6, pr * 2, 4);
      ctx.restore();

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.28);
      ctx.strokeStyle = "rgba(233, 213, 255, 0.55)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, pr * 1.75, pr * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }


    drawSunlitMoon(ctx, mx, my, mr) {
      const glow = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 2.4);
      glow.addColorStop(0, "rgba(250, 204, 21, 0.2)");
      glow.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mx, my, mr * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.clip();

      const grad = ctx.createLinearGradient(mx - mr, my - mr, mx + mr, my + mr);
      grad.addColorStop(0, "#fef08a");
      grad.addColorStop(0.55, "#f59e0b");
      grad.addColorStop(1, "#451a03");
      ctx.fillStyle = grad;
      ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);

      ctx.fillStyle = "rgba(120, 53, 15, 0.25)";
      ctx.beginPath();
      ctx.arc(mx - 10, my - 6, 8, 0, Math.PI * 2);
      ctx.arc(mx + 12, my + 8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }


    drawDistantMountains(ctx, theme, backdrop) {
      const pts = backdrop.farMountains;
      ctx.fillStyle = theme.mountainFill;
      ctx.beginPath();
      ctx.moveTo(0, HEIGHT);
      for (const pt of pts) {
        ctx.lineTo(pt.x, pt.y);
      }
      ctx.lineTo(WIDTH, HEIGHT);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }

    drawTerrainAndTrack(ctx, level, backdrop, time) {
      const theme = level.theme;

      // Gaps / chasms background
      for (const gap of level.gaps) {
        const topY = Math.min(gap.leftTopY, gap.rightTopY);
        const chasmGrad = ctx.createLinearGradient(0, topY, 0, HEIGHT);
        chasmGrad.addColorStop(0, "#090d1a");
        chasmGrad.addColorStop(1, "#03050b");
        ctx.fillStyle = chasmGrad;
        ctx.fillRect(gap.startX - 6, topY, (gap.endX - gap.startX) + 12, HEIGHT - topY);

        const dangerGlow = ctx.createLinearGradient(0, 585, 0, HEIGHT);
        dangerGlow.addColorStop(0, "rgba(239, 68, 68, 0)");
        dangerGlow.addColorStop(1, "rgba(239, 68, 68, 0.28)");
        ctx.fillStyle = dangerGlow;
        ctx.fillRect(gap.startX, 585, gap.endX - gap.startX, HEIGHT - 585);
      }

      // Build solid landmass polygons for each contiguous stretch of flats + attached ramp
      const regolithGrad = ctx.createLinearGradient(0, 450, 0, HEIGHT);
      regolithGrad.addColorStop(0, theme.regolithTop);
      regolithGrad.addColorStop(0.18, theme.regolithMid);
      regolithGrad.addColorStop(1, theme.regolithBottom);
      ctx.fillStyle = regolithGrad;

      for (const flat of level.flats) {
        if (flat.oneWay) continue;
        const attachedRamp = level.ramps.find((r) => !r.oneWay && r.startX === flat.endX);
        ctx.beginPath();
        ctx.moveTo(flat.startX, HEIGHT);
        ctx.lineTo(flat.startX, flat.y);
        ctx.lineTo(flat.endX, flat.y);
        if (attachedRamp) {
          ctx.lineTo(attachedRamp.endX, attachedRamp.topY);
          ctx.lineTo(attachedRamp.endX, HEIGHT);
        } else {
          ctx.lineTo(flat.endX, HEIGHT);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Elevated one-way platforms (e.g. Level 7 upper route)
      for (const flat of level.flats) {
        if (!flat.oneWay) continue;
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.fillRect(flat.startX, flat.y, flat.endX - flat.startX, 12);
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(flat.startX, flat.y);
        ctx.lineTo(flat.endX, flat.y);
        ctx.stroke();
      }

      // Surface craters (only draw inside landmass)
      for (const c of backdrop.surfaceCraters) {
        if (getGroundY(level, c.x) === null) continue;
        ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(203, 213, 225, 0.16)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 1, c.rx, c.ry, 0, 0.1, Math.PI - 0.1);
        ctx.stroke();
      }

      // Level 2 crater rim markings
      if (theme.craterMarkers) {
        const g = level.gaps[0];
        ctx.save();
        ctx.fillStyle = "rgba(251, 146, 60, 0.18)";
        for (let mx = 140; mx < level.ramps[0].startX - 18; mx += 36) {
          ctx.beginPath();
          ctx.moveTo(mx, level.flats[0].y + 6);
          ctx.lineTo(mx + 14, level.flats[0].y + 6);
          ctx.lineTo(mx + 22, level.flats[0].y + 13);
          ctx.lineTo(mx + 8, level.flats[0].y + 13);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
        for (let wy = g.leftTopY + 18; wy < HEIGHT - 20; wy += 24) {
          ctx.fillRect(g.startX - 6, wy, 6, 10);
        }
        for (let wy = g.rightTopY + 18; wy < HEIGHT - 20; wy += 24) {
          ctx.fillRect(g.endX, wy, 6, 10);
        }
        ctx.restore();
      }

      // Level 3 speed cues on the two approach sections
      if (theme.speedMarkers) {
        ctx.save();
        // Blue brake/control dots before Jump 1
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        for (let mx = 128; mx < level.ramps[0].startX - 10; mx += 22) {
          ctx.fillRect(mx, level.flats[0].y + 6, 10, 5);
        }
        // Amber boost chevrons before Jump 2
        ctx.fillStyle = "rgba(245, 158, 11, 0.34)";
        for (let mx = 615; mx < level.ramps[1].startX - 14; mx += 28) {
          ctx.beginPath();
          ctx.moveTo(mx, level.flats[1].y + 6);
          ctx.lineTo(mx + 12, level.flats[1].y + 6);
          ctx.lineTo(mx + 18, level.flats[1].y + 12);
          ctx.lineTo(mx + 6, level.flats[1].y + 12);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Top bright lunar crust lines for flats
      ctx.strokeStyle = theme.crustLine;
      ctx.lineWidth = 4;
      for (const flat of level.flats) {
        ctx.beginPath();
        ctx.moveTo(flat.startX, flat.y);
        ctx.lineTo(flat.endX, flat.y);
        ctx.stroke();
      }

      // Start Pad marker
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(level.startX - 40, level.startY - 3, 78, 5);
      ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("START PAD", level.startX - 1, level.startY + 20);

      // Ramps
      for (const ramp of level.ramps) {
        this.drawRamp(ctx, ramp, time);
      }

      // Gap beacons & labels
      for (const gap of level.gaps) {
        this.drawBeacon(ctx, gap.startX - 4, gap.leftTopY, "#ef4444", time);
        if (theme.craterMarkers) {
          this.drawBeacon(ctx, gap.startX - 18, gap.leftTopY + 7, "#fb923c", time + 0.6);
        }
        this.drawBeacon(ctx, gap.endX + 4, gap.rightTopY, "#34d399", time + 1.2);

        ctx.fillStyle = "rgba(248, 113, 113, 0.88)";
        ctx.font = "bold 11px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(gap.label, (gap.startX + gap.endX) / 2, 560);
      }

      // Landing zones
      for (const lz of level.landingZones) {
        const platW = lz.endX - lz.startX;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(lz.startX, lz.y, platW, 14);

        ctx.strokeStyle = lz.accent;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(lz.startX, lz.y);
        ctx.lineTo(lz.endX, lz.y);
        ctx.stroke();

        ctx.fillStyle = lz.glow;
        ctx.fillRect(lz.startX + 10, lz.y + 3, platW - 20, 9);
        if (lz.targetBrackets) {
          const pulse = 0.65 + 0.35 * Math.sin(time * 5);
          ctx.strokeStyle = `rgba(34, 211, 238, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(lz.startX + 4, lz.y - 16);
          ctx.lineTo(lz.startX + 4, lz.y);
          ctx.moveTo(lz.endX - 4, lz.y - 16);
          ctx.lineTo(lz.endX - 4, lz.y);
          ctx.stroke();
        }
        ctx.fillStyle = lz.textColor;
        ctx.font = "bold 11px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(lz.label, lz.startX + platW / 2, lz.y + 30);
      }
    }

    drawRamp(ctx, ramp, time) {
      ctx.save();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.moveTo(ramp.startX, ramp.startY);
      ctx.lineTo(ramp.endX, ramp.topY);
      ctx.lineTo(ramp.endX, ramp.startY + 8);
      ctx.lineTo(ramp.startX, ramp.startY + 8);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.strokeStyle = ramp.stripe;
      ctx.lineWidth = 8;
      for (let sx = ramp.startX - 20; sx < ramp.endX + 40; sx += 22) {
        ctx.beginPath();
        ctx.moveTo(sx, ramp.startY + 12);
        ctx.lineTo(sx + 24, ramp.topY - 10);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = ramp.accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ramp.startX, ramp.startY);
      ctx.lineTo(ramp.endX, ramp.topY);
      ctx.stroke();

      const pulse = 0.55 + 0.45 * Math.sin(time * 4.5);
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      const steps = ramp.endX - ramp.startX >= 140 ? 3 : 2;
      for (let i = 0; i < steps; i++) {
        const cx = ramp.startX + 35 + i * 36;
        const t = (cx - ramp.startX) / (ramp.endX - ramp.startX);
        const cy = ramp.startY + (ramp.topY - ramp.startY) * t - 12;
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy + 5);
        ctx.lineTo(cx + 3, cy - 2);
        ctx.lineTo(cx - 3, cy - 8);
        ctx.stroke();
      }

      const midX = (ramp.startX + ramp.endX) / 2;
      ctx.fillStyle = ramp.accent;
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ramp.label, midX, ramp.startY + 26);

      if (ramp.speedCue) {
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 10px 'Segoe UI', sans-serif";
        ctx.fillText(ramp.speedCue, midX, ramp.topY - 26);
      }

      ctx.restore();
    }


    drawSplitSign(ctx, sign, time) {
      ctx.save();
      const pulse = 0.75 + 0.25 * Math.sin(time * 4);
      ctx.globalAlpha = pulse;

      // Split choice badge
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(sign.x - 62, sign.y - 108, 134, 42, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#67e8f9";
      ctx.font = "bold 10px 'Segoe UI', sans-serif";
      ctx.fillText("↑ JUMP: FAST UPPER", sign.x + 5, sign.y - 90);
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText("→ STAY: SAFE LOWER", sign.x + 5, sign.y - 75);

      // Rejoin marker
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.fillRect(sign.rejoinX - 18, sign.y - 3, 36, 6);
      ctx.fillStyle = "#93c5fd";
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.fillText("REJOIN", sign.rejoinX, sign.y + 22);

      ctx.restore();
    }


    drawCheckpoint(ctx, cp, reached, time) {
      const color = reached ? "#34d399" : "#94a3b8";
      ctx.save();

      // Pad strip
      ctx.fillStyle = reached ? "rgba(52, 211, 153, 0.32)" : "rgba(148, 163, 184, 0.22)";
      ctx.fillRect(cp.x - 16, cp.y - 3, 32, 6);

      // Post
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(cp.x - 2, cp.y - 54, 4, 54);

      // Flag
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cp.x + 2, cp.y - 52);
      ctx.lineTo(cp.x + 26, cp.y - 44);
      ctx.lineTo(cp.x + 2, cp.y - 36);
      ctx.closePath();
      ctx.fill();

      // Beacon
      const pulse = reached ? 0.7 + 0.3 * Math.sin(time * 6) : 0.45;
      ctx.fillStyle = color;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 58, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = reached ? "#6ee7b7" : "#cbd5e1";
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(reached ? "CHECKPOINT ✓" : cp.label, cp.x, cp.y + 22);

      ctx.restore();
    }


    drawBeacon(ctx, x, groundY, color, time) {
      const blink = 0.45 + 0.55 * Math.sin(time * 5);
      ctx.fillStyle = "#334155";
      ctx.fillRect(x - 2, groundY - 12, 4, 12);
      ctx.fillStyle = color;
      ctx.globalAlpha = blink;
      ctx.beginPath();
      ctx.arc(x, groundY - 14, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    drawObstacle(ctx, level, time) {
      const o = level.obstacle;
      const baseY = o.y + o.height;

      const pulse = 0.2 + 0.12 * Math.sin(time * 4);
      const glow = ctx.createRadialGradient(
        o.x + o.width / 2,
        o.y + o.height / 2,
        6,
        o.x + o.width / 2,
        o.y + o.height / 2,
        36
      );
      glow.addColorStop(0, `rgba(248, 113, 113, ${pulse.toFixed(2)})`);
      glow.addColorStop(1, "rgba(248, 113, 113, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(o.x + o.width / 2, o.y + o.height / 2, 36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = level.id === 2 ? "#3b2f4a" : "#334155";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x + 2, baseY);
      ctx.lineTo(o.x + 6, o.y + 14);
      ctx.lineTo(o.x + 17, o.y + 2);
      ctx.lineTo(o.x + 29, o.y + 6);
      ctx.lineTo(o.x + o.width - 3, o.y + 17);
      ctx.lineTo(o.x + o.width, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = level.id === 2 ? "#7c3aed" : "#64748b";
      ctx.beginPath();
      ctx.moveTo(o.x + 17, o.y + 4);
      ctx.lineTo(o.x + 27, o.y + 7);
      ctx.lineTo(o.x + 22, o.y + 22);
      ctx.lineTo(o.x + 9, o.y + 16);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#fca5a5";
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(o.label, o.x + o.width / 2, baseY + 20);
    }

    drawMovingHazard(ctx, level, time) {
      const h = level.movingHazard;
      const pos = getMovingHazardPos(level, time);

      ctx.save();
      // Patrol range rail & warning markings on the track
      ctx.fillStyle = "rgba(244, 63, 94, 0.2)";
      ctx.fillRect(h.minX, h.groundY - 2, h.maxX - h.minX, 6);

      ctx.strokeStyle = "rgba(251, 113, 133, 0.7)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(h.minX, h.groundY + 1);
      ctx.lineTo(h.maxX, h.groundY + 1);
      ctx.stroke();
      ctx.setLineDash([]);

      // End warning lights
      this.drawBeacon(ctx, h.minX, h.groundY, "#f43f5e", time);
      this.drawBeacon(ctx, h.maxX, h.groundY, "#f43f5e", time + 1.5);

      ctx.fillStyle = "#fda4af";
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(h.label, h.centerX, h.groundY + 22);

      // Glowing patrol drone body
      const cx = pos.cx;
      const cy = pos.y + pos.height / 2;
      const hoverY = cy + Math.sin(time * 7) * 2;

      const glow = ctx.createRadialGradient(cx, hoverY, 4, cx, hoverY, 34);
      glow.addColorStop(0, "rgba(244, 63, 94, 0.48)");
      glow.addColorStop(1, "rgba(244, 63, 94, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, hoverY, 34, 0, Math.PI * 2);
      ctx.fill();

      // Dark octagonal/diamond drone shell
      ctx.fillStyle = "#1f1224";
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, hoverY - 17);
      ctx.lineTo(cx + 19, hoverY - 5);
      ctx.lineTo(cx + 15, hoverY + 15);
      ctx.lineTo(cx - 15, hoverY + 15);
      ctx.lineTo(cx - 19, hoverY - 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pulsing energy core
      const corePulse = 5.5 + Math.sin(time * 9) * 1.3;
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(cx, hoverY + 1, corePulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffe4e6";
      ctx.beginPath();
      ctx.arc(cx, hoverY + 1, 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }


    drawTargets(ctx, level, collectedTargets, time) {
      for (const t of level.targets) {
        const collected = collectedTargets.has(t.id);
        const bobY = t.y + Math.sin(time * 3.8 + t.id) * 4;

        ctx.save();
        if (collected) {
          ctx.globalAlpha = 0.32;
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(t.x, bobY, 14, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = "#6ee7b7";
          ctx.font = "bold 11px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("✓", t.x, bobY + 4);
        } else {
          const glow = ctx.createRadialGradient(t.x, bobY, 4, t.x, bobY, 32);
          glow.addColorStop(0, "rgba(250, 204, 21, 0.55)");
          glow.addColorStop(0.6, "rgba(56, 189, 248, 0.22)");
          glow.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(t.x, bobY, 32, 0, Math.PI * 2);
          ctx.fill();

          // Outer pulsing ring
          const ringR = 17 + Math.sin(time * 5 + t.id) * 2.5;
          ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(t.x, bobY, ringR, 0, Math.PI * 2);
          ctx.stroke();

          // Rotating diamond core
          ctx.save();
          ctx.translate(t.x, bobY);
          ctx.rotate(time * 1.8 + t.id);
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#fef9c3";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -11);
          ctx.lineTo(11, 0);
          ctx.lineTo(0, 11);
          ctx.lineTo(-11, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = "#fef08a";
          ctx.font = "bold 10px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(t.label, t.x, bobY - 22);
        }
        ctx.restore();
      }
    }

    drawFinishLine(ctx, level, time, isLocked = false) {
      const fx = level.finishX;
      const fy = level.finishY;
      const poleH = 86;

      ctx.fillStyle = isLocked ? "rgba(245, 158, 11, 0.28)" : "rgba(56, 189, 248, 0.25)";
      ctx.fillRect(fx - 12, fy - 3, 24, 6);

      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(fx - 3, fy - poleH, 6, poleH);

      const flagW = 46;
      const flagH = 26;
      const cols = 6;
      const rows = 3;
      const cw = flagW / cols;
      const ch = flagH / rows;
      const wave = Math.sin(time * 5) * 1.5;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#ffffff" : "#0f172a";
          ctx.fillRect(
            fx + 3 + c * cw,
            fy - poleH + 3 + r * ch + Math.sin(c * 0.7 + time * 5) * 1.2,
            cw + 0.5,
            ch + 0.5
          );
        }
      }

      const beaconPulse = 0.65 + 0.35 * Math.sin(time * 6);
      ctx.fillStyle = isLocked
        ? `rgba(245, 158, 11, ${beaconPulse.toFixed(2)})`
        : `rgba(52, 211, 153, ${beaconPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fx, fy - poleH - 5 + wave * 0.1, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isLocked ? "#fbbf24" : "#38bdf8";
      ctx.font = "bold 12px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(isLocked ? "LOCKED" : "FINISH", fx + 12, fy + 22);
    }

    drawRover(ctx, rover, state, paint = ROVER_PAINTS[0]) {
      ctx.save();
      ctx.translate(rover.x, rover.y - 8 + rover.suspensionOffset);
      ctx.rotate(rover.angle);

      if (state !== "crashed") {
        const lightGrad = ctx.createLinearGradient(20, -10, 115, -4);
        lightGrad.addColorStop(0, "rgba(254, 240, 138, 0.28)");
        lightGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = lightGrad;
        ctx.beginPath();
        ctx.moveTo(22, -11);
        ctx.lineTo(115, -26);
        ctx.lineTo(115, 10);
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, -15);
      ctx.lineTo(-22, -28);
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(-22, -29, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-15, -4);
      ctx.lineTo(-10, -11);
      ctx.moveTo(15, -4);
      ctx.lineTo(10, -11);
      ctx.stroke();

      ctx.fillStyle = paint.accent;
      ctx.fillRect(-20, -12, 40, 5);

      ctx.fillStyle = state === "crashed" ? "#cbd5e1" : "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(-22, -19, 44, 11, 4);
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = paint.trim;
      ctx.fillRect(-19, -15, 34, 3);

      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.strokeStyle = "#93c5fd";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(3, -19, 9.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(4, -22, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(5.5, -22, 2.6, -0.7, 0.8);
      ctx.fill();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(21, -12, 2.5, 0, Math.PI * 2);
      ctx.fill();

      this.drawWheel(ctx, -15, 0, 8.5, rover.wheelAngle);
      this.drawWheel(ctx, 15, 0, 8.5, rover.wheelAngle);

      ctx.restore();
    }


    drawWheel(ctx, wx, wy, radius, angle) {
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(angle);

      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -radius * 0.75, Math.sin(a) * -radius * 0.75);
        ctx.lineTo(Math.cos(a) * radius * 0.75, Math.sin(a) * radius * 0.75);
        ctx.stroke();
      }

      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }


    drawHUD(ctx, game, input) {
      const level = game.currentLevel;

      ctx.save();
      ctx.fillStyle = "rgba(8, 13, 26, 0.76)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(18, 14, WIDTH - 36, 56, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 17px 'Segoe UI', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(level.name, 32, 39);

      ctx.fillStyle = level.theme.hudAccent;
      ctx.font = "600 11px 'Segoe UI', sans-serif";
      ctx.fillText(level.gravityLabel, 32, 57);

      const personalBest = game.progress.getBestTime(level.id);
      if (personalBest !== null) {
        ctx.fillStyle = "#86efac";
        ctx.font = "700 11px 'Segoe UI', sans-serif";
        ctx.fillText(`BEST ${personalBest.toFixed(2)}s`, 250, 57);
      }

      const hasTargets = Boolean(level.targets);
      const pillX = hasTargets ? 318 : 356;
      const pillW = hasTargets ? 420 : 488;
      const pillText = hasTargets
        ? "←/→ or A/D: Drive & Air  •  Space/W/↑: Jump  •  R: Restart"
        : "←/→ or A/D: Drive & Air Control   •   Space / W / ↑: Jump   •   R: Restart";

      ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
      ctx.beginPath();
      ctx.roundRect(pillX, 25, pillW, 34, 8);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 13px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(pillText, pillX + pillW / 2, 47);

      if (hasTargets) {
        const count = game.collectedTargets.size;
        const total = level.targets.length;
        ctx.textAlign = "right";
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 11px 'Segoe UI', sans-serif";
        ctx.fillText("TARGETS", 856, 33);

        ctx.fillStyle = count >= total ? "#34d399" : "#facc15";
        ctx.font = "700 19px 'Segoe UI', sans-serif";
        ctx.fillText(`${count}/${total}`, 856, 56);
      }

      const speedKmh = Math.round(Math.abs(game.rover.vx) * 0.18);
      const timeText = `${game.elapsedTime.toFixed(1)}s`;

      ctx.textAlign = "right";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 11px 'Segoe UI', sans-serif";
      ctx.fillText("SPEED", 960, 33);
      ctx.fillText("TIME", 1062, 33);

      ctx.fillStyle = speedKmh >= 40 ? "#34d399" : "#f8fafc";
      ctx.font = "700 19px 'Segoe UI', sans-serif";
      ctx.fillText(`${speedKmh} km/h`, 960, 56);

      ctx.fillStyle = "#f8fafc";
      ctx.fillText(timeText, 1062, 56);

      // Mute toggle button
      const muteRect = { x: 1082, y: 25, w: 80, h: 34 };
      input.muteBtnRect = muteRect;
      ctx.fillStyle = input.hoverMute ? "rgba(56, 189, 248, 0.22)" : "rgba(30, 41, 59, 0.85)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
      ctx.beginPath();
      ctx.roundRect(muteRect.x, muteRect.y, muteRect.w, muteRect.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 12px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(game.audio.muted ? "SFX: OFF" : "SFX: ON", muteRect.x + muteRect.w / 2, 46);

      // Menu / Level Select button
      const menuRect = { x: 1170, y: 25, w: 76, h: 34 };
      input.menuBtnRect = menuRect;
      ctx.fillStyle = input.hoverMenu ? "rgba(56, 189, 248, 0.22)" : "rgba(30, 41, 59, 0.85)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
      ctx.beginPath();
      ctx.roundRect(menuRect.x, menuRect.y, menuRect.w, menuRect.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      const menuLabel = game.state === "paused"
        ? "RESUME"
        : ((game.state === "ready" || game.state === "playing") ? "PAUSE" : "MENU");
      ctx.fillText(menuLabel, menuRect.x + menuRect.w / 2, 46);

      ctx.restore();
    }

    drawTouchControls(ctx, input) {
      const controls = [
        { action: "brake", label: "BRAKE", rect: { x: 24, y: 620, w: 106, h: 72 } },
        { action: "accelerate", label: "DRIVE", rect: { x: 142, y: 620, w: 106, h: 72 } },
        { action: "jump", label: "JUMP", rect: { x: 1115, y: 620, w: 140, h: 72 } }
      ];
      input.touchControlRects = controls;

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const control of controls) {
        const pressed = [...input.touchPointers.values()].includes(control.action);
        ctx.fillStyle = pressed ? "rgba(14, 165, 233, 0.72)" : "rgba(15, 23, 42, 0.58)";
        ctx.strokeStyle = pressed ? "rgba(125, 211, 252, 0.95)" : "rgba(226, 232, 240, 0.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(control.rect.x, control.rect.y, control.rect.w, control.rect.h, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f8fafc";
        ctx.font = "800 14px 'Segoe UI', sans-serif";
        ctx.fillText(control.label, control.rect.x + control.rect.w / 2, control.rect.y + control.rect.h / 2);
      }
      ctx.restore();
    }

    drawCountdown(ctx, remaining) {
      const label = remaining > 3 ? "3" : remaining > 2 ? "2" : remaining > 1 ? "1" : "GO!";
      ctx.save();
      ctx.fillStyle = "rgba(3, 7, 18, 0.48)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(WIDTH / 2 - 112, HEIGHT / 2 - 104, 224, 208, 22);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#bae6fd";
      ctx.font = "700 14px 'Segoe UI', sans-serif";
      ctx.fillText("GET READY", WIDTH / 2, HEIGHT / 2 - 48);
      ctx.fillStyle = label === "GO!" ? "#4ade80" : "#f8fafc";
      ctx.font = "900 86px 'Segoe UI', sans-serif";
      ctx.fillText(label, WIDTH / 2, HEIGHT / 2 + 43);
      ctx.restore();
    }


    drawStatusBanner(ctx, text, color, timer) {
      const alpha = Math.min(1, timer * 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(WIDTH / 2 - 165, 84, 330, 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 13px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, WIDTH / 2, 106);
      ctx.restore();
    }


    drawReadyHint(ctx, level, time) {
      const alpha = 0.72 + 0.28 * Math.sin(time * 3.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
      ctx.strokeStyle = level.theme.hudAccent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(36, 382, 276, 46, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e0f2fe";
      ctx.font = "700 14px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(level.readyHint, 174, 410);
      ctx.restore();
    }


    drawEndOverlay(ctx, game, input) {
      const isWin = game.state === "complete";
      const hasNextLevel = game.levelIndex < LEVELS.length - 1;
      const canRetryCheckpoint = !isWin && game.checkpointReached && Boolean(game.currentLevel.checkpoint);
      const isFinalChampion = isWin && !hasNextLevel;
      const accent = isFinalChampion ? "#facc15" : (isWin ? "#34d399" : "#f87171");

      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 15, 0.56)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const cardW = 540;
      const cardH = 264;
      const cardX = (WIDTH - cardW) / 2;
      const cardY = 166;

      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = accent;
      ctx.font = "800 30px 'Segoe UI', sans-serif";
      const heading = isWin
        ? (hasNextLevel ? "LEVEL COMPLETE!" : "LUNAR CHAMPION!")
        : "CRASHED!";
      ctx.fillText(heading, WIDTH / 2, cardY + 54);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 14px 'Segoe UI', sans-serif";
      const subtitle = isWin ? game.currentLevel.completeSubtitle : game.crashReason;
      ctx.fillText(subtitle, WIDTH / 2, cardY + 90);

      const topSpeedKmh = Math.round(game.rover.topSpeedReached * 0.18);
      ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
      ctx.beginPath();
      ctx.roundRect(cardX + 42, cardY + 112, cardW - 84, 48, 10);
      ctx.fill();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 12px 'Segoe UI', sans-serif";
      if (isWin) {
        const medalName = game.progress.getMedalName(game.currentLevel.id);
        const medalColor = medalName === "GOLD" ? "#facc15" : (medalName === "SILVER" ? "#cbd5e1" : "#fb923c");
        ctx.fillStyle = medalColor;
        ctx.font = "800 12px 'Segoe UI', sans-serif";
        const recordLabel = game.newBestTime ? " • NEW RECORD!" : "";
        ctx.fillText(`${medalName} MEDAL${recordLabel}  •  GOLD ≤ 6s  •  SILVER ≤ 10s`, WIDTH / 2, cardY + 128);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 12px 'Segoe UI', sans-serif";
        ctx.fillText(`TIME: ${game.elapsedTime.toFixed(2)}s     •     RUN TOP: ${topSpeedKmh} km/h`, WIDTH / 2, cardY + 143);
        const bestSpeedKmh = Math.round((game.progress.getBestTopSpeed(game.currentLevel.id) || 0) * 0.18);
        ctx.fillText(`PERSONAL BEST SPEED: ${bestSpeedKmh} km/h`, WIDTH / 2, cardY + 158);
      } else {
        ctx.fillText(`CRASH #${game.progress.getCrashCount(game.currentLevel.id)}  •  TIME: ${game.elapsedTime.toFixed(2)}s  •  TOP: ${topSpeedKmh} km/h`, WIDTH / 2, cardY + 141);
      }

      if (isWin || canRetryCheckpoint) {
        const btnW = 216;
        const btnH = 44;
        const gap = 16;
        const startX = WIDTH / 2 - btnW - gap / 2;

        const primaryBtn = { x: startX, y: cardY + 182, w: btnW, h: btnH };
        const secondaryBtn = { x: startX + btnW + gap, y: cardY + 182, w: btnW, h: btnH };
        input.primaryBtnRect = primaryBtn;
        input.secondaryBtnRect = secondaryBtn;

        const primaryLabel = isWin
          ? (hasNextLevel ? `Start Level ${game.currentLevel.id + 1} (Enter)` : "Play from Level 1 (Enter)")
          : "Retry Checkpoint (Space)";

        ctx.fillStyle = input.hoverPrimary
          ? (isWin ? "#10b981" : "#0ea5e9")
          : (isWin ? "#059669" : "#0284c7");
        ctx.beginPath();
        ctx.roundRect(primaryBtn.x, primaryBtn.y, primaryBtn.w, primaryBtn.h, 10);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 14px 'Segoe UI', sans-serif";
        ctx.fillText(primaryLabel, primaryBtn.x + primaryBtn.w / 2, primaryBtn.y + 27);

        ctx.fillStyle = input.hoverSecondary ? "#475569" : "#334155";
        ctx.beginPath();
        ctx.roundRect(secondaryBtn.x, secondaryBtn.y, secondaryBtn.w, secondaryBtn.h, 10);
        ctx.fill();

        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(
          `Restart Level ${game.currentLevel.id} (R)`,
          secondaryBtn.x + secondaryBtn.w / 2,
          secondaryBtn.y + 27
        );
      } else {
        const primaryBtn = {
          x: WIDTH / 2 - 125,
          y: cardY + 182,
          w: 250,
          h: 44
        };
        input.primaryBtnRect = primaryBtn;
        input.secondaryBtnRect = null;

        ctx.fillStyle = input.hoverPrimary ? "#ef4444" : "#dc2626";
        ctx.beginPath();
        ctx.roundRect(primaryBtn.x, primaryBtn.y, primaryBtn.w, primaryBtn.h, 10);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 15px 'Segoe UI', sans-serif";
        ctx.fillText("Restart Level (R / Space)", WIDTH / 2, primaryBtn.y + 27);
      }

      ctx.restore();
    }

    drawPauseOverlay(ctx, game, input) {
      ctx.save();
      ctx.fillStyle = "rgba(3, 7, 18, 0.72)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const card = { x: WIDTH / 2 - 245, y: 94, w: 490, h: 532 };
      ctx.fillStyle = "rgba(15, 23, 42, 0.97)";
      ctx.strokeStyle = game.currentLevel.theme.hudAccent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(card.x, card.y, card.w, card.h, 18);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 30px 'Segoe UI', sans-serif";
      ctx.fillText("GAME PAUSED", WIDTH / 2, card.y + 54);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 14px 'Segoe UI', sans-serif";
      ctx.fillText("Your race is paused. Choose what to do next.", WIDTH / 2, card.y + 82);

      const options = [
        { label: "Resume Race", action: () => game.resumeFromPause() },
        { label: `Restart Level ${game.currentLevel.id}`, action: () => game.restartLevel(game.levelIndex) },
        { label: `Reduced Motion: ${game.progress.reducedMotion ? "ON" : "OFF"}`, action: () => game.toggleReducedMotion() },
        { label: `SFX Volume: ${Math.round(game.progress.volume * 100)}%`, action: () => game.adjustVolume(0.1) },
        { label: `Rover Paint: ${ROVER_PAINTS[game.progress.roverPaint].name}`, action: () => game.cycleRoverPaint(1) },
        { label: "Return to Title", action: () => game.openTitle() }
      ];
      options.forEach((option, idx) => {
        const rect = { x: WIDTH / 2 - 165, y: card.y + 112 + idx * 58, w: 330, h: 46 };
        const hoverVolume = idx === 3 && input.hoverMenuItemId && input.hoverMenuItemId.startsWith("pause-3-");
        const selected = game.pauseSelection === idx || input.hoverMenuItemId === `pause-${idx}` || hoverVolume;
        if (idx === 3) {
          const minusRect = { x: rect.x + 12, y: rect.y + 5, w: 36, h: 36 };
          const plusRect = { x: rect.x + rect.w - 48, y: rect.y + 5, w: 36, h: 36 };
          input.menuHitboxes.push(
            { id: "pause-3-minus", rect: minusRect, onClick: () => game.adjustVolume(-0.1), onHover: () => { game.pauseSelection = 3; } },
            { id: "pause-3-plus", rect: plusRect, onClick: () => game.adjustVolume(0.1), onHover: () => { game.pauseSelection = 3; } }
          );
        } else {
          input.menuHitboxes.push({
            id: `pause-${idx}`,
            rect,
            onClick: option.action,
            onHover: () => { game.pauseSelection = idx; }
          });
        }

        ctx.fillStyle = selected ? "#0369a1" : "rgba(30, 41, 59, 0.92)";
        ctx.strokeStyle = selected ? "#38bdf8" : "rgba(148, 163, 184, 0.32)";
        ctx.lineWidth = selected ? 2 : 1;
        ctx.beginPath();
        ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
        ctx.fill();
        ctx.stroke();

        if (idx === 3) {
          for (const [buttonRect, label] of [[{ x: rect.x + 12, y: rect.y + 5, w: 36, h: 36 }, "−"], [{ x: rect.x + rect.w - 48, y: rect.y + 5, w: 36, h: 36 }, "+"]]) {
            ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
            ctx.beginPath();
            ctx.roundRect(buttonRect.x, buttonRect.y, buttonRect.w, buttonRect.h, 8);
            ctx.fill();
            ctx.fillStyle = "#f8fafc";
            ctx.font = "800 19px 'Segoe UI', sans-serif";
            ctx.fillText(label, buttonRect.x + buttonRect.w / 2, buttonRect.y + 25);
          }
        }

        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 15px 'Segoe UI', sans-serif";
        ctx.fillText(option.label, WIDTH / 2, rect.y + 30);
      });

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 12px 'Segoe UI', sans-serif";
      ctx.fillText("↑ / ↓: Select   •   ← / →: Adjust setting   •   Esc: Resume", WIDTH / 2, card.y + card.h - 18);
      ctx.restore();
    }

    drawTitleScreen(ctx, game, input) {
      const theme = LEVELS[0].theme;
      const backdrop = this.backdrops[0];
      this.drawSpaceSky(ctx, theme, backdrop, game.globalTime);
      this.drawDistantMountains(ctx, theme, backdrop);

      // Decorative lunar ground + parked rover
      const regGrad = ctx.createLinearGradient(0, 520, 0, HEIGHT);
      regGrad.addColorStop(0, "#64748b");
      regGrad.addColorStop(0.25, "#334155");
      regGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = regGrad;
      ctx.fillRect(0, 540, WIDTH, HEIGHT - 540);

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 540);
      ctx.lineTo(WIDTH, 540);
      ctx.stroke();

      this.drawRover(
        ctx,
        { x: 240, y: 540, angle: -0.03, wheelAngle: game.globalTime * 0.4, suspensionOffset: 0 },
        "ready",
        ROVER_PAINTS[game.progress.roverPaint]
      );

      // Center Title Card
      ctx.save();
      const cardW = 540;
      const cardH = 480;
      const cardX = (WIDTH - cardW) / 2;
      const cardY = 82;

      ctx.fillStyle = "rgba(10, 16, 32, 0.88)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 18);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#38bdf8";
      ctx.font = "700 13px 'Segoe UI', sans-serif";
      ctx.fillText("LOW-GRAVITY 2D ROVER CHALLENGE", WIDTH / 2, cardY + 46);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 48px 'Segoe UI', sans-serif";
      ctx.fillText("LUNAR RACER", WIDTH / 2, cardY + 102);

      const completedCount = Object.keys(game.progress.bestTimes).length;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 13px 'Segoe UI', sans-serif";
      ctx.fillText(
        `Unlocked: ${game.progress.unlockedLevel}/${LEVELS.length} Stages   •   Completed: ${completedCount}/${LEVELS.length}`,
        WIDTH / 2,
        cardY + 136
      );

      const progressBar = { x: WIDTH / 2 - 130, y: cardY + 143, w: 260, h: 7 };
      ctx.fillStyle = "rgba(30, 41, 59, 0.95)";
      ctx.beginPath();
      ctx.roundRect(progressBar.x, progressBar.y, progressBar.w, progressBar.h, 4);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.roundRect(
        progressBar.x,
        progressBar.y,
        progressBar.w * (completedCount / LEVELS.length),
        progressBar.h,
        4
      );
      ctx.fill();

      const startLabel = game.progress.unlockedLevel > 1
        ? `Continue (Level ${game.progress.unlockedLevel})`
        : "Start Game";

      const buttons = [
        {
          id: "title-start",
          label: startLabel,
          y: cardY + 152,
          onClick: () => game.startFromTitle(),
          onHover: () => { game.titleSelection = 0; }
        },
        {
          id: "title-select",
          label: "Level Select",
          y: cardY + 210,
          onClick: () => game.openLevelSelect(),
          onHover: () => { game.titleSelection = 1; }
        },
        {
          id: "title-stats",
          label: "Career Stats",
          y: cardY + 268,
          onClick: () => game.openStats(),
          onHover: () => { game.titleSelection = 2; }
        },
        {
          id: "title-reset",
          label: "Reset Saved Progress",
          y: cardY + 326,
          onClick: () => game.openResetConfirm(),
          onHover: () => { game.titleSelection = 3; }
        },
        {
          id: "title-about",
          label: "About Lunar Racer",
          y: cardY + 384,
          onClick: () => game.openAbout(),
          onHover: () => { game.titleSelection = 4; }
        }
      ];

      buttons.forEach((btn, idx) => {
        const rect = { x: WIDTH / 2 - 155, y: btn.y, w: 310, h: 46 };
        const selected = game.titleSelection === idx;
        input.menuHitboxes.push({ id: btn.id, rect, onClick: btn.onClick, onHover: btn.onHover });

        ctx.fillStyle = selected
          ? (idx === 0 ? "#0284c7" : "#334155")
          : "rgba(30, 41, 59, 0.85)";
        ctx.strokeStyle = selected ? "#38bdf8" : "rgba(148, 163, 184, 0.28)";
        ctx.lineWidth = selected ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = selected ? "#ffffff" : "#cbd5e1";
        ctx.font = "700 16px 'Segoe UI', sans-serif";
        ctx.fillText(btn.label, WIDTH / 2, rect.y + 29);
      });

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 12px 'Segoe UI', sans-serif";
      ctx.fillText("↑/↓: Select   •   Enter/Space: Confirm   •   F: Fullscreen", WIDTH / 2, cardY + 454);
      ctx.restore();
    }

    drawAboutScreen(ctx, game, input) {
      const theme = LEVELS[0].theme;
      this.drawSpaceSky(ctx, theme, this.backdrops[0], game.globalTime);
      this.drawDistantMountains(ctx, theme, this.backdrops[0]);
      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 15, 0.5)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const panel = { x: WIDTH / 2 - 310, y: 110, w: 620, h: 500 };
      ctx.fillStyle = "rgba(10, 16, 32, 0.95)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 18);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#38bdf8";
      ctx.font = "900 38px 'Segoe UI', sans-serif";
      ctx.fillText("LUNAR RACER", WIDTH / 2, panel.y + 62);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 15px 'Segoe UI', sans-serif";
      ctx.fillText("A low-gravity rover racing game built with Canvas and JavaScript.", WIDTH / 2, panel.y + 96);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 17px 'Segoe UI', sans-serif";
      ctx.fillText("10 handcrafted lunar courses", WIDTH / 2, panel.y + 147);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 13px 'Segoe UI', sans-serif";
      ctx.fillText("Race crater gaps, collect beacons, and dodge moving hazards.", WIDTH / 2, panel.y + 176);
      ctx.fillText("Keyboard: ← / → or A / D drive  •  Space / W / ↑ jump  •  Esc or P pause", WIDTH / 2, panel.y + 224);
      ctx.fillText("Touch controls and gamepads are also supported.", WIDTH / 2, panel.y + 252);
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "700 14px 'Segoe UI', sans-serif";
      ctx.fillText("Created by Harshini-M16", WIDTH / 2, panel.y + 310);

      const backRect = { x: WIDTH / 2 - 130, y: panel.y + panel.h - 64, w: 260, h: 42 };
      input.menuHitboxes.push({ id: "about-back", rect: backRect, onClick: () => game.openTitle() });
      ctx.fillStyle = input.hoverMenuItemId === "about-back" ? "#0369a1" : "rgba(30, 41, 59, 0.92)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.beginPath();
      ctx.roundRect(backRect.x, backRect.y, backRect.w, backRect.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 14px 'Segoe UI', sans-serif";
      ctx.fillText("Back to Title (Esc)", WIDTH / 2, backRect.y + 26);
      ctx.restore();
    }

    drawResetConfirmScreen(ctx, game, input) {
      const theme = LEVELS[0].theme;
      this.drawSpaceSky(ctx, theme, this.backdrops[0], game.globalTime);
      this.drawDistantMountains(ctx, theme, this.backdrops[0]);
      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 15, 0.62)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const card = { x: WIDTH / 2 - 270, y: 190, w: 540, h: 340 };
      ctx.fillStyle = "rgba(15, 23, 42, 0.97)";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(card.x, card.y, card.w, card.h, 18);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#fca5a5";
      ctx.font = "800 27px 'Segoe UI', sans-serif";
      ctx.fillText("RESET SAVED PROGRESS?", WIDTH / 2, card.y + 58);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 14px 'Segoe UI', sans-serif";
      ctx.fillText("Level unlocks, medals, and records will be cleared.", WIDTH / 2, card.y + 94);

      const buttons = [
        { id: "reset-yes", label: "Yes, Reset Progress", x: WIDTH / 2 - 216, action: () => game.resetProgress() },
        { id: "reset-no", label: "Cancel", x: WIDTH / 2 + 16, action: () => game.openTitle() }
      ];
      buttons.forEach((button, idx) => {
        const rect = { x: button.x, y: card.y + 154, w: 200, h: 48 };
        input.menuHitboxes.push({ id: button.id, rect, onClick: button.action, onHover: () => { game.resetSelection = idx; } });
        const selected = game.resetSelection === idx || input.hoverMenuItemId === button.id;
        ctx.fillStyle = idx === 0
          ? (selected ? "#b91c1c" : "#7f1d1d")
          : (selected ? "#0369a1" : "#334155");
        ctx.strokeStyle = selected ? "#f8fafc" : "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = selected ? 2 : 1;
        ctx.beginPath();
        ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 14px 'Segoe UI', sans-serif";
        ctx.fillText(button.label, rect.x + rect.w / 2, rect.y + 29);
      });

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 12px 'Segoe UI', sans-serif";
      ctx.fillText("← / →: Choose   •   Enter: Confirm   •   Esc: Cancel", WIDTH / 2, card.y + 270);
      ctx.restore();
    }

    drawStatsScreen(ctx, game, input) {
      const theme = LEVELS[0].theme;
      this.drawSpaceSky(ctx, theme, this.backdrops[0], game.globalTime);
      this.drawDistantMountains(ctx, theme, this.backdrops[0]);
      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 15, 0.48)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const panel = { x: WIDTH / 2 - 310, y: 60, w: 620, h: 600 };
      ctx.fillStyle = "rgba(10, 16, 32, 0.94)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 18);
      ctx.fill();
      ctx.stroke();

      const completed = Object.keys(game.progress.bestTimes).length;
      const crashes = Object.values(game.progress.crashCounts).reduce((sum, count) => sum + count, 0);
      const golds = Object.values(game.progress.bestMedals).filter((rank) => rank === 3).length;
      const silvers = Object.values(game.progress.bestMedals).filter((rank) => rank === 2).length;
      const bestTimes = Object.values(game.progress.bestTimes);
      const bestSpeeds = Object.values(game.progress.bestTopSpeeds);
      const fastest = bestTimes.length
        ? Math.min(...bestTimes)
        : null;
      const combined = bestTimes.length ? bestTimes.reduce((sum, time) => sum + time, 0) : null;
      const fastestSpeed = bestSpeeds.length ? Math.max(...bestSpeeds) : null;
      const rows = [
        ["LEVELS COMPLETED", `${completed} / ${LEVELS.length}`],
        ["GOLD MEDALS", `${golds}`],
        ["SILVER MEDALS", `${silvers}`],
        ["TOTAL CRASHES", `${crashes}`],
        ["FASTEST LEVEL TIME", fastest === null ? "—" : `${fastest.toFixed(2)}s`],
        ["COMBINED COMPLETED PBs", combined === null ? "—" : `${combined.toFixed(2)}s`],
        ["FASTEST RECORDED SPEED", fastestSpeed === null ? "—" : `${Math.round(fastestSpeed * 0.18)} km/h`]
      ];

      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 30px 'Segoe UI', sans-serif";
      ctx.fillText("CAREER STATS", WIDTH / 2, panel.y + 48);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 13px 'Segoe UI', sans-serif";
      ctx.fillText(completed ? "Your saved Lunar Racer records" : "Complete a race to start your record book", WIDTH / 2, panel.y + 74);

      rows.forEach(([label, value], idx) => {
        const rowY = panel.y + 112 + idx * 58;
        ctx.fillStyle = "rgba(30, 41, 59, 0.82)";
        ctx.beginPath();
        ctx.roundRect(panel.x + 54, rowY, panel.w - 108, 44, 9);
        ctx.fill();
        ctx.textAlign = "left";
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 13px 'Segoe UI', sans-serif";
        ctx.fillText(label, panel.x + 72, rowY + 27);
        ctx.textAlign = "right";
        ctx.fillStyle = "#f8fafc";
        ctx.font = "800 15px 'Segoe UI', sans-serif";
        ctx.fillText(value, panel.x + panel.w - 72, rowY + 28);
      });

      const backRect = { x: WIDTH / 2 - 130, y: panel.y + panel.h - 62, w: 260, h: 42 };
      input.menuHitboxes.push({ id: "stats-back", rect: backRect, onClick: () => game.openTitle() });
      ctx.fillStyle = input.hoverMenuItemId === "stats-back" ? "#0369a1" : "rgba(30, 41, 59, 0.92)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.beginPath();
      ctx.roundRect(backRect.x, backRect.y, backRect.w, backRect.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 14px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Back to Title (Esc)", WIDTH / 2, backRect.y + 26);
      ctx.restore();
    }

    drawLevelSelectScreen(ctx, game, input) {
      const theme = LEVELS[1].theme;
      const backdrop = this.backdrops[1];
      this.drawSpaceSky(ctx, theme, backdrop, game.globalTime);
      this.drawDistantMountains(ctx, theme, backdrop);

      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 15, 0.45)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const panelW = 980;
      const panelH = 560;
      const panelX = (WIDTH - panelW) / 2;
      const panelY = 76;

      ctx.fillStyle = "rgba(10, 16, 32, 0.92)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(panelX, panelY, panelW, panelH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 28px 'Segoe UI', sans-serif";
      ctx.fillText("SELECT STAGE", WIDTH / 2, panelY + 46);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 13px 'Segoe UI', sans-serif";
      ctx.fillText("Complete stages in order to unlock new lunar courses", WIDTH / 2, panelY + 72);

      // 2 columns x 5 rows grid
      const cols = 2;
      const colW = 436;
      const rowH = 68;
      const gapX = 24;
      const gapY = 12;
      const gridStartX = WIDTH / 2 - colW - gapX / 2;
      const gridStartY = panelY + 94;

      LEVELS.forEach((lvl, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const rx = gridStartX + col * (colW + gapX);
        const ry = gridStartY + row * (rowH + gapY);
        const rect = { x: rx, y: ry, w: colW, h: rowH };

        const unlocked = game.progress.isUnlocked(lvl.id);
        const bestTime = game.progress.getBestTime(lvl.id);
        const selected = game.levelSelectIndex === idx;

        if (unlocked) {
          input.menuHitboxes.push({
            id: `level-${lvl.id}`,
            rect,
            onClick: () => game.restartLevel(idx),
            onHover: () => { game.levelSelectIndex = idx; }
          });
        }

        ctx.fillStyle = unlocked
          ? (selected ? "rgba(14, 116, 144, 0.45)" : "rgba(30, 41, 59, 0.85)")
          : "rgba(15, 23, 42, 0.65)";
        ctx.strokeStyle = selected
          ? (unlocked ? "#38bdf8" : "#64748b")
          : (unlocked ? "rgba(148, 163, 184, 0.28)" : "rgba(71, 85, 105, 0.25)");
        ctx.lineWidth = selected ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.roundRect(rx, ry, colW, rowH, 10);
        ctx.fill();
        ctx.stroke();

        // Level title
        ctx.textAlign = "left";
        ctx.fillStyle = unlocked ? "#f8fafc" : "#64748b";
        ctx.font = "700 15px 'Segoe UI', sans-serif";
        ctx.fillText(lvl.name, rx + 18, ry + 29);

        // Subtitle / status
        ctx.font = "600 12px 'Segoe UI', sans-serif";
        if (!unlocked) {
          ctx.fillStyle = "#64748b";
          ctx.fillText("LOCKED — Complete previous stage", rx + 18, ry + 50);
          ctx.textAlign = "right";
          ctx.fillText("LOCKED", rx + colW - 18, ry + 40);
        } else if (bestTime !== null) {
          const medalRank = game.progress.getBestMedal(lvl.id);
          const medalName = game.progress.getMedalName(lvl.id);
          ctx.fillStyle = medalRank === 3 ? "#facc15" : (medalRank === 2 ? "#cbd5e1" : "#fb923c");
          ctx.fillText(`${medalName} MEDAL`, rx + 18, ry + 50);
          ctx.textAlign = "right";
          ctx.fillStyle = "#fef08a";
          ctx.font = "700 14px 'Segoe UI', sans-serif";
          ctx.fillText(`BEST ${bestTime.toFixed(2)}s`, rx + colW - 18, ry + 40);
          const bestSpeed = game.progress.getBestTopSpeed(lvl.id);
          if (bestSpeed !== null) {
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "600 11px 'Segoe UI', sans-serif";
            ctx.fillText(`TOP ${Math.round(bestSpeed * 0.18)} km/h`, rx + colW - 18, ry + 56);
          }
        } else {
          ctx.fillStyle = "#38bdf8";
          ctx.fillText("UNLOCKED — Ready to launch", rx + 18, ry + 50);
          ctx.textAlign = "right";
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "700 13px 'Segoe UI', sans-serif";
          ctx.fillText("PLAY →", rx + colW - 18, ry + 40);
        }
      });

      // Back to Title button (index 10)
      const backRect = { x: WIDTH / 2 - 130, y: panelY + panelH - 64, w: 260, h: 40 };
      const backSelected = game.levelSelectIndex === LEVELS.length;
      input.menuHitboxes.push({
        id: "back-to-title",
        rect: backRect,
        onClick: () => game.openTitle(),
        onHover: () => { game.levelSelectIndex = LEVELS.length; }
      });

      ctx.fillStyle = backSelected ? "#334155" : "rgba(30, 41, 59, 0.85)";
      ctx.strokeStyle = backSelected ? "#38bdf8" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = backSelected ? 2 : 1.2;
      ctx.beginPath();
      ctx.roundRect(backRect.x, backRect.y, backRect.w, backRect.h, 9);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = backSelected ? "#ffffff" : "#cbd5e1";
      ctx.font = "700 14px 'Segoe UI', sans-serif";
      ctx.fillText("Back to Title (Esc)", WIDTH / 2, backRect.y + 25);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 12px 'Segoe UI', sans-serif";
      ctx.fillText("Arrows / WASD: Navigate   •   Enter / Space: Launch   •   F: Fullscreen", WIDTH / 2, panelY + panelH - 8);
      ctx.restore();
    }
  }

  class Game {
    constructor(canvas) {
      this.levelIndex = 0;
      this.progress = new ProgressStore(LEVELS.length);
      this.audio = new AudioFX();
      this.audio.muted = this.progress.muted;
      this.audio.volume = this.progress.volume;
      this.particles = new ParticleSystem();
      this.rover = new Rover(this.currentLevel);
      this.renderer = new Renderer(canvas);
      this.input = new InputHandler(canvas, {
        onMenuKeyDown: (code) => this.handleMenuKeyDown(code),
        onPauseToggle: () => this.togglePause(),
        onRestartCurrent: (immediate) => this.handleRestartCurrent(immediate),
        onEndAction: () => this.handleEndKeyboardAction(),
        onPrimaryButton: () => this.handlePrimaryButton(),
        onToggleFullscreen: () => this.toggleFullscreen(),
        onSecondaryButton: () => {
          this.audio.unlock();
          this.restartLevel(this.levelIndex);
        },
        onToggleMute: () => this.toggleMute()
      });

      this.state = "title"; // "title" | "levelSelect" | "stats" | "resetConfirm" | "about" | "ready" | "countdown" | "playing" | "paused" | "crashed" | "complete"
      this.titleSelection = 0;
      this.resetSelection = 1;
      this.levelSelectIndex = Math.max(0, this.progress.unlockedLevel - 1);
      this.pauseSelection = 0;
      this.pauseReturnState = "playing";
      this.countdownRemaining = 0;
      this.elapsedTime = 0;
      this.globalTime = 0;
      this.endTimer = 0;
      this.shakeTime = 0;
      this.crashReason = "";
      this.checkpointReached = false;
      this.collectedTargets = new Set();
      this.bannerTimer = 0;
      this.bannerText = "";
      this.bannerColor = "#34d399";
      this.newBestTime = false;
      this.lastFrameTime = performance.now();

      document.addEventListener("visibilitychange", () => {
        if (document.hidden && (this.state === "playing" || this.state === "countdown")) {
          this.pauseReturnState = this.state;
          this.pauseSelection = 0;
          this.input.jumpPressed = false;
          this.input.clearOverlayButtons();
          this.state = "paused";
        }
      });

      requestAnimationFrame((ts) => this.loop(ts));
    }

    get currentLevel() {
      return LEVELS[this.levelIndex];
    }

    toggleMute() {
      const muted = this.audio.toggleMute();
      this.progress.setMuted(muted);
    }

    toggleReducedMotion() {
      this.progress.setReducedMotion(!this.progress.reducedMotion);
    }

    adjustVolume(delta) {
      this.progress.setVolume(Math.round((this.progress.volume + delta) * 10) / 10);
      this.audio.volume = this.progress.volume;
    }

    cycleRoverPaint(direction) {
      this.progress.setRoverPaint(this.progress.roverPaint + direction);
    }

    toggleFullscreen() {
      const shell = this.input.canvas.closest(".game-shell") || this.input.canvas;
      if (document.fullscreenElement) {
        document.exitFullscreen()?.catch(() => {});
      } else if (shell.requestFullscreen) {
        shell.requestFullscreen()?.catch(() => {});
      }
    }

    areAllTargetsCollected() {
      const targets = this.currentLevel.targets;
      if (!targets || targets.length === 0) return true;
      return this.collectedTargets.size >= targets.length;
    }

    showBanner(text, color = "#34d399", duration = 1.6) {
      this.bannerText = text;
      this.bannerColor = color;
      this.bannerTimer = duration;
    }

    openTitle() {
      this.audio.unlock();
      this.input.clearOverlayButtons();
      this.titleSelection = 0;
      this.state = "title";
    }

    openLevelSelect() {
      this.audio.unlock();
      this.input.clearOverlayButtons();
      this.levelSelectIndex = Math.min(LEVELS.length - 1, Math.max(0, this.progress.unlockedLevel - 1));
      this.state = "levelSelect";
    }

    openStats() {
      this.input.clearOverlayButtons();
      this.state = "stats";
    }

    openAbout() {
      this.input.clearOverlayButtons();
      this.state = "about";
    }

    openResetConfirm() {
      this.input.clearOverlayButtons();
      this.resetSelection = 1;
      this.state = "resetConfirm";
    }

    resetProgress() {
      this.progress.resetRecords();
      this.levelSelectIndex = 0;
      this.openTitle();
    }

    startFromTitle() {
      this.audio.unlock();
      const targetIdx = Math.min(LEVELS.length - 1, Math.max(0, this.progress.unlockedLevel - 1));
      this.restartLevel(targetIdx);
    }

    handleMenuKeyDown(code) {
      if (this.state === "paused") {
        if (code === "Escape" || code === "KeyP") {
          this.resumeFromPause();
        } else if (code === "ArrowUp" || code === "KeyW" || code === "ArrowDown" || code === "KeyS" || code === "Tab") {
          this.pauseSelection = (this.pauseSelection + 1) % 6;
        } else if (this.pauseSelection === 3 && (code === "ArrowLeft" || code === "KeyA")) {
          this.adjustVolume(-0.1);
        } else if (this.pauseSelection === 3 && (code === "ArrowRight" || code === "KeyD")) {
          this.adjustVolume(0.1);
        } else if (this.pauseSelection === 4 && (code === "ArrowLeft" || code === "KeyA")) {
          this.cycleRoverPaint(-1);
        } else if (this.pauseSelection === 4 && (code === "ArrowRight" || code === "KeyD")) {
          this.cycleRoverPaint(1);
        } else if (code === "Enter" || code === "Space") {
          if (this.pauseSelection === 0) this.resumeFromPause();
          else if (this.pauseSelection === 1) this.restartLevel(this.levelIndex);
          else if (this.pauseSelection === 2) this.toggleReducedMotion();
          else if (this.pauseSelection === 3) this.adjustVolume(0.1);
          else if (this.pauseSelection === 4) this.cycleRoverPaint(1);
          else this.openTitle();
        } else if (code === "KeyM") {
          this.toggleMute();
        }
        return true;
      }

      if (this.state === "title") {
        if (code === "ArrowUp" || code === "KeyW" || code === "ArrowDown" || code === "KeyS" || code === "Tab") {
          this.titleSelection = (this.titleSelection + 1) % 5;
        } else if (code === "Enter" || code === "Space") {
          if (this.titleSelection === 0) this.startFromTitle();
          else if (this.titleSelection === 1) this.openLevelSelect();
          else if (this.titleSelection === 2) this.openStats();
          else if (this.titleSelection === 3) this.openResetConfirm();
          else this.openAbout();
        } else if (code === "KeyM") {
          this.toggleMute();
        }
        return true;
      }

      if (this.state === "stats") {
        if (code === "Escape" || code === "Backspace" || code === "KeyB" || code === "Enter" || code === "Space") {
          this.openTitle();
        }
        return true;
      }

      if (this.state === "about") {
        if (code === "Escape" || code === "Backspace" || code === "KeyB" || code === "Enter" || code === "Space") {
          this.openTitle();
        }
        return true;
      }

      if (this.state === "resetConfirm") {
        if (code === "Escape" || code === "Backspace" || code === "KeyB") {
          this.openTitle();
        } else if (code === "ArrowLeft" || code === "KeyA" || code === "ArrowRight" || code === "KeyD") {
          this.resetSelection = this.resetSelection === 0 ? 1 : 0;
        } else if (code === "Enter" || code === "Space") {
          if (this.resetSelection === 0) this.resetProgress();
          else this.openTitle();
        }
        return true;
      }

      if (this.state === "levelSelect") {
        const backIdx = LEVELS.length;
        if (code === "Escape" || code === "Backspace" || code === "KeyB") {
          this.openTitle();
        } else if (code === "KeyM") {
          this.toggleMute();
        } else if (code === "ArrowLeft" || code === "KeyA" || code === "ArrowRight" || code === "KeyD") {
          if (this.levelSelectIndex < backIdx) {
            this.levelSelectIndex = this.levelSelectIndex % 2 === 0
              ? this.levelSelectIndex + 1
              : this.levelSelectIndex - 1;
          }
        } else if (code === "ArrowUp" || code === "KeyW") {
          if (this.levelSelectIndex === backIdx) {
            this.levelSelectIndex = LEVELS.length - 2;
          } else if (this.levelSelectIndex >= 2) {
            this.levelSelectIndex -= 2;
          } else {
            this.levelSelectIndex = backIdx;
          }
        } else if (code === "ArrowDown" || code === "KeyS") {
          if (this.levelSelectIndex === backIdx) {
            this.levelSelectIndex = 0;
          } else if (this.levelSelectIndex + 2 < LEVELS.length) {
            this.levelSelectIndex += 2;
          } else {
            this.levelSelectIndex = backIdx;
          }
        } else if (code === "Enter" || code === "Space") {
          if (this.levelSelectIndex === backIdx) {
            this.openTitle();
          } else {
            const lvl = LEVELS[this.levelSelectIndex];
            if (lvl && this.progress.isUnlocked(lvl.id)) {
              this.restartLevel(this.levelSelectIndex);
            }
          }
        }
        return true;
      }

      return false;
    }

    togglePause() {
      if (this.state === "paused") {
        this.resumeFromPause();
      } else if (this.state === "ready" || this.state === "countdown" || this.state === "playing") {
        this.pauseReturnState = this.state;
        this.pauseSelection = 0;
        this.input.jumpPressed = false;
        this.input.clearOverlayButtons();
        this.state = "paused";
      } else {
        this.openLevelSelect();
      }
    }

    resumeFromPause() {
      if (this.state !== "paused") return;
      this.state = this.pauseReturnState === "ready" || this.pauseReturnState === "countdown"
        ? this.pauseReturnState
        : "playing";
      this.input.keys.clear();
      this.input.jumpPressed = false;
      this.input.clearOverlayButtons();
    }

    handleRestartCurrent(immediate) {
      this.audio.unlock();
      if (this.state === "crashed" || this.state === "complete") {
        if (immediate || this.endTimer >= CONFIG.restartCooldown) {
          this.restartLevel(this.levelIndex);
          return true;
        }
        return true;
      } else if (immediate) {
        this.restartLevel(this.levelIndex);
        return true;
      }
      return false;
    }

    handleEndKeyboardAction() {
      if (this.state !== "crashed" && this.state !== "complete") {
        return false;
      }
      this.audio.unlock();
      if (this.endTimer < CONFIG.restartCooldown) {
        return true;
      }
      if (this.state === "crashed") {
        if (this.checkpointReached && this.currentLevel.checkpoint) {
          this.respawnAtCheckpoint();
        } else {
          this.restartLevel(this.levelIndex);
        }
      } else {
        this.advanceOrLoop();
      }
      return true;
    }

    handlePrimaryButton() {
      this.audio.unlock();
      if (this.state === "crashed") {
        if (this.checkpointReached && this.currentLevel.checkpoint) {
          this.respawnAtCheckpoint();
        } else {
          this.restartLevel(this.levelIndex);
        }
      } else if (this.state === "complete") {
        this.advanceOrLoop();
      }
    }

    advanceOrLoop() {
      if (this.levelIndex < LEVELS.length - 1) {
        this.restartLevel(this.levelIndex + 1);
      } else {
        this.restartLevel(0);
      }
    }

    respawnAtCheckpoint() {
      const cp = this.currentLevel.checkpoint;
      if (!cp) {
        this.restartLevel(this.levelIndex);
        return;
      }
      this.rover.reset(cp.x, cp.y);
      this.particles.clear();
      this.input.clearOverlayButtons();
      this.input.jumpPressed = false;
      // Preserve targets collected before the checkpoint; reset targets after it
      if (this.currentLevel.targets) {
        for (const t of this.currentLevel.targets) {
          if (t.x >= cp.x) {
            this.collectedTargets.delete(t.id);
          }
        }
      }
      this.state = "playing";
      this.endTimer = 0;
      this.shakeTime = 0;
      this.crashReason = "";
      this.bannerTimer = 0;
    }

    restartLevel(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.currentLevel;
      this.rover.reset(lvl.startX, lvl.startY);
      this.particles.clear();
      this.input.clearOverlayButtons();
      this.input.jumpPressed = false;
      this.state = "ready";
      this.countdownRemaining = 0;
      this.newBestTime = false;
      this.elapsedTime = 0;
      this.endTimer = 0;
      this.shakeTime = 0;
      this.crashReason = "";
      this.checkpointReached = false;
      this.collectedTargets.clear();
      this.bannerTimer = 0;
    }

    update(dt) {
      this.input.updateGamepad();
      if (this.state === "paused") return;

      this.globalTime += dt;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }
      if (this.bannerTimer > 0) {
        this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      }

      if (this.state === "ready") {
        const started =
          this.input.isAccelerating() ||
          this.input.isBraking() ||
          this.input.jumpPressed;
        if (started) {
          this.audio.unlock();
          this.state = "countdown";
          this.countdownRemaining = 3.5;
          this.input.jumpPressed = false;
        }
      }

      if (this.state === "countdown") {
        this.countdownRemaining = Math.max(0, this.countdownRemaining - dt);
        if (this.countdownRemaining <= 0) this.state = "playing";
      }

      if (this.state === "playing") {
        this.elapsedTime += dt;
        this.rover.update(dt, this.currentLevel, this.input, this.particles, this.audio, {
          onTargetCollect: (target) => {
            if (!this.collectedTargets.has(target.id)) {
              this.collectedTargets.add(target.id);
              this.particles.emitCheckpoint(target.x, target.y);
              this.audio.targetCollect();
              const total = this.currentLevel.targets.length;
              this.showBanner(
                `${target.label} COLLECTED! (${this.collectedTargets.size}/${total})`,
                "#facc15",
                1.5
              );
            }
          },
          onCheckpoint: (cp) => {
            if (!this.checkpointReached) {
              this.checkpointReached = true;
              this.showBanner("CHECKPOINT REACHED!", "#34d399", 1.6);
              this.particles.emitCheckpoint(cp.x, cp.y);
              this.audio.checkpoint();
            }
          },
          canFinish: () => this.areAllTargetsCollected(),
          onFinishLocked: () => {
            const total = this.currentLevel.targets.length;
            this.showBanner(
              `COLLECT ALL TARGETS FIRST! (${this.collectedTargets.size}/${total})`,
              "#fbbf24",
              1.4
            );
          },
          onCrash: (reason) => {
            this.progress.recordCrash(this.currentLevel.id);
            this.state = "crashed";
            this.crashReason = reason;
            this.endTimer = 0;
            this.shakeTime = 0.32;
            this.audio.crash();
          },
          onWin: () => {
            this.newBestTime = this.progress.recordCompletion(
              this.currentLevel.id,
              this.elapsedTime,
              this.rover.topSpeedReached
            );
            this.state = "complete";
            this.endTimer = 0;
            this.audio.win();
          }
        }, this.globalTime);
      } else if (this.state === "complete") {
        this.endTimer += dt;
        this.rover.vx *= Math.pow(0.03, dt);
        this.rover.x = Math.min(this.currentLevel.rightBoundX, this.rover.x + this.rover.vx * dt);
        this.rover.wheelAngle += (this.rover.vx * dt) / 9;
        if (!this.rover.grounded) {
          this.rover.vy += CONFIG.gravity * dt;
          this.rover.y += this.rover.vy * dt;
          if (this.rover.y >= this.currentLevel.finishY) {
            this.rover.y = this.currentLevel.finishY;
            this.rover.vy = 0;
            this.rover.grounded = true;
            this.rover.angle = 0;
          }
        }
      } else if (this.state === "crashed") {
        this.endTimer += dt;
        if (!this.rover.grounded) {
          this.rover.vy += CONFIG.gravity * dt;
          this.rover.x = Math.max(
            this.currentLevel.leftBoundX,
            Math.min(this.currentLevel.rightBoundX, this.rover.x + this.rover.vx * dt)
          );
          this.rover.y += this.rover.vy * dt;
          this.rover.angle += (this.rover.vx * 0.004) * dt;
          const gy = getGroundY(this.currentLevel, this.rover.x);
          const fallbackCrashY = this.currentLevel.gaps[0]?.crashY ?? 604;
          const settleY = gy !== null ? gy : fallbackCrashY;
          if (this.rover.y >= settleY) {
            this.rover.y = settleY;
            this.rover.vy = 0;
            this.rover.vx *= 0.2;
            this.rover.grounded = true;
          }
        }
      }

      this.particles.update(dt);
    }

    loop(timestamp) {
      const rawDt = (timestamp - this.lastFrameTime) / 1000;
      this.lastFrameTime = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.renderer.render(this, this.input);

      requestAnimationFrame((ts) => this.loop(ts));
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    if (canvas) {
      window.lunarRacerGame = new Game(canvas);
    }
  });
})();
