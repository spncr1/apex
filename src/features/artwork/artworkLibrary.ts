import type { Filters } from 'react-native-svg/filter-image';

export type ArtworkEntry = {
  hero: string;
  source: number;
  filters: Filters;
  opacity?: number;
};

export type CardArtworkFraming = {
  focusX: number;
  focusY: number;
  zoom?: number;
  filters?: Filters;
  opacity?: number;
};

const ironManTone: Filters = [
  {
    name: 'feColorMatrix',
    type: 'matrix',
    values:
      '0.234 0.114 0.012 0 0 0.065 0.417 0.022 0 0 0.105 0.355 0.236 0 0 0 1 0',
  },
];
const spiderTone: Filters = [
  { name: 'feColorMatrix', type: 'saturate', values: 0.55 },
];
const astroTone: Filters = [
  { name: 'feColorMatrix', type: 'saturate', values: 0.38 },
];
const pantherTone: Filters = [
  { name: 'feColorMatrix', type: 'saturate', values: 0.42 },
];
const coolBackground: Filters = [
  { name: 'feColorMatrix', type: 'saturate', values: 0.34 },
];
const darkBackground: Filters = [
  { name: 'feColorMatrix', type: 'saturate', values: 0.22 },
];
// Original screenshots with light backgrounds need a navy tint before card fades.
const whiteBackdrop: Filters = [
  {
    name: 'feColorMatrix',
    type: 'matrix',
    values:
      '0.10 0.02 0.01 0 0 0.015 0.12 0.02 0 0 0.01 0.025 0.18 0 0 0 0 0 1 0',
  },
];

// Light, nearly white backgrounds can be made transparent for standalone figures.
const lightCutout: Filters = [
  {
    name: 'feColorMatrix',
    type: 'matrix',
    values: '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -5 -5 -5 11.6 0',
  },
];

// Keep white-backed figures visible in cards without a bright rectangle.
const lightFigureCard: Filters = [
  ...lightCutout,
  { name: 'feColorMatrix', type: 'saturate', values: 0.5 },
];

const artwork = (
  hero: string,
  source: number,
  filters: Filters,
  opacity: number,
): ArtworkEntry => ({ hero, source, filters, opacity });

const blackPantherCutout = artwork(
  'black-panther',
  require('../../../assets/heroes/home (main)/black-panther-stance-cutout.png'),
  lightCutout,
  0.82,
);
const blackPantherWhite = artwork(
  'black-panther',
  require('../../../assets/heroes/home (main)/black-panther-stance-cutout.png'),
  lightCutout,
  0.6,
);
const spider2099Cutout = artwork(
  'spider-man',
  require('../../../assets/heroes/home (main)/spider-man-2099-lunging-cutout.png'),
  spiderTone,
  0.8,
);
const astroOriginal = artwork(
  'astro-boy',
  require('../../../assets/heroes/plan (weekly goal)/astro-boy-scene.webp'),
  coolBackground,
  0.54,
);
const batmanCapeOriginal = artwork(
  'batman',
  require('../../../assets/heroes/home (workout card)/batman-cape-moon-scene.png'),
  darkBackground,
  0.63,
);
const supermanFlyingOriginal = artwork(
  'superman',
  require('../../../assets/heroes/home (workout card)/superman-flying-scene.png'),
  coolBackground,
  0.59,
);
const batmanCrouchOriginal = artwork(
  'batman',
  require('../../../assets/heroes/progress (new records)/batman-crouching-scene.png'),
  darkBackground,
  0.62,
);
const batmanShadowOriginal = artwork(
  'batman',
  require('../../../assets/heroes/home (workout card)/batman-shadow-scene.png'),
  darkBackground,
  0.67,
);
const supermanActionOriginal = artwork(
  'superman',
  require('../../../assets/heroes/home (workout card)/superman-action-scene.png'),
  coolBackground,
  0.57,
);
const ironManHologramOriginal = artwork(
  'iron-man',
  require('../../../assets/heroes/plan (weekly goal)/iron-man-hologram-scene.png'),
  coolBackground,
  0.57,
);
const ironManArmorOriginal = artwork(
  'iron-man',
  require('../../../assets/heroes/plan (weekly goal)/iron-man-armor-scene.png'),
  darkBackground,
  0.62,
);
const ironManBlueOriginal = artwork(
  'iron-man',
  require('../../../assets/heroes/plan (weekly goal)/iron-man-blue-armor-scene.png'),
  coolBackground,
  0.62,
);
const flashStandingOriginal = artwork(
  'flash',
  require('../../../assets/heroes/plan (weekly goal)/flash-standing-scene.png'),
  whiteBackdrop,
  0.4,
);
const flashRunningOriginal = artwork(
  'flash',
  require('../../../assets/heroes/progress (new records)/flash-running-scene.png'),
  whiteBackdrop,
  0.4,
);
const invinciblePose = artwork(
  'invincible',
  require('../../../assets/heroes/home (workout card)/invincible-hero-pose.png'),
  whiteBackdrop,
  0.42,
);
const invincibleFlight = artwork(
  'invincible',
  require('../../../assets/heroes/home (workout card)/invincible-flight.png'),
  whiteBackdrop,
  0.42,
);
const omniManPunch = artwork(
  'omni-man',
  require('../../../assets/heroes/plan (weekly goal)/omni-man-punch-scene.png'),
  whiteBackdrop,
  0.42,
);
const omniManStanding = artwork(
  'omni-man',
  require('../../../assets/heroes/plan (weekly goal)/omni-man-standing-scene.png'),
  whiteBackdrop,
  0.42,
);
const omniManFlight = artwork(
  'omni-man',
  require('../../../assets/heroes/plan (weekly goal)/omni-man-flight-scene.png'),
  coolBackground,
  0.53,
);
const omniManFlightAlt = artwork(
  'omni-man',
  require('../../../assets/heroes/plan (weekly goal)/omni-man-flight-alt-scene.png'),
  darkBackground,
  0.55,
);
const spider2099Scene = artwork(
  'spider-man',
  require('../../../assets/heroes/progress (new records)/spider-man-2099-scene.png'),
  darkBackground,
  0.58,
);
const blackPantherScene = artwork(
  'black-panther',
  require('../../../assets/heroes/progress (new records)/black-panther-scene.png'),
  darkBackground,
  0.59,
);
const astroScene = artwork(
  'astro-boy',
  require('../../../assets/heroes/progress (new records)/astro-boy-scene.png'),
  coolBackground,
  0.54,
);
const spider2099Processed = artwork(
  'spider-man',
  require('../../../assets/heroes/session (completed)/spider-man-2099-lunging-cutout.png'),
  spiderTone,
  0.82,
);
const ironMan = artwork(
  'iron-man',
  require('../../../assets/heroes/home (main)/iron-man-repulsor-cutout.png'),
  ironManTone,
  0.86,
);
const astro = artwork(
  'astro-boy',
  require('../../../assets/heroes/home (main)/astro-boy-cutout.png'),
  astroTone,
  0.78,
);
const batmanCape = artwork(
  'batman',
  require('../../../assets/heroes/home (workout card)/batman-cape-scene.jpg'),
  darkBackground,
  0.62,
);
const batmanCity = artwork(
  'batman',
  require('../../../assets/heroes/plan (weekly goal)/batman-city-scene.jpg'),
  darkBackground,
  0.61,
);
const batmanCrouch = artwork(
  'batman',
  require('../../../assets/heroes/progress (new records)/batman-crouching-scene.jpg'),
  darkBackground,
  0.62,
);
const ironManArmor = artwork(
  'iron-man',
  require('../../../assets/heroes/plan (weekly goal)/iron-man-armor-scene.jpg'),
  darkBackground,
  0.61,
);
const ironManHologram = artwork(
  'iron-man',
  require('../../../assets/heroes/plan (weekly goal)/iron-man-hologram-scene.jpg'),
  coolBackground,
  0.6,
);
const spider = artwork(
  'spider-man',
  require('../../../assets/heroes/home (main)/spider-man-cutout.png'),
  spiderTone,
  0.86,
);
const superman = artwork(
  'superman',
  require('../../../assets/heroes/home (workout card)/superman-action-scene.jpg'),
  coolBackground,
  0.6,
);
const blackPantherOriginalCutout = artwork(
  'black-panther',
  require('../../../assets/heroes/home (main)/black-panther-wakanda-cutout.png'),
  lightCutout,
  0.84,
);
const blackPantherOriginal = artwork(
  'black-panther',
  require('../../../assets/heroes/home (main)/black-panther-wakanda-cutout.png'),
  lightCutout,
  0.6,
);
const batmanWorkout = artwork(
  'batman',
  require('../../../assets/heroes/home (workout card)/batman-workout-scene.jpg'),
  pantherTone,
  0.6,
);

// Full scenes stay in cards; standalone placements use transparent figures or a light-background cutout filter.
export const artworkPools = {
  homeHero: [
    ironMan,
    spider,
    astro,
    blackPantherCutout,
    spider2099Cutout,
    blackPantherOriginalCutout,
  ],
  homeWorkout: [
    batmanWorkout,
    superman,
    batmanCapeOriginal,
    supermanFlyingOriginal,
    batmanShadowOriginal,
    supermanActionOriginal,
    invinciblePose,
    invincibleFlight,
    batmanCape,
  ],
  completedSession: [
    blackPantherCutout,
    spider,
    ironMan,
    astro,
    spider2099Processed,
    blackPantherOriginalCutout,
  ],
  planHeader: [
    spider,
    blackPantherOriginalCutout,
    astro,
    ironMan,
    spider2099Cutout,
    blackPantherCutout,
  ],
  planGoal: [
    ironManHologram,
    batmanCity,
    ironManArmor,
    astroOriginal,
    ironManHologramOriginal,
    ironManArmorOriginal,
    ironManBlueOriginal,
    flashStandingOriginal,
    omniManPunch,
    omniManStanding,
    omniManFlight,
    omniManFlightAlt,
  ],
  exercisesHeader: [
    blackPantherCutout,
    spider,
    astro,
    ironMan,
    spider2099Cutout,
    blackPantherOriginalCutout,
  ],
  muscleGroupHeader: [
    spider,
    blackPantherCutout,
    ironMan,
    astro,
    spider2099Cutout,
    blackPantherOriginalCutout,
  ],
  progressHeader: [
    blackPantherOriginalCutout,
    astro,
    spider,
    ironMan,
    spider2099Cutout,
    blackPantherCutout,
  ],
  progressRecord: [
    batmanCrouch,
    blackPantherWhite,
    batmanCrouchOriginal,
    flashRunningOriginal,
    spider2099Scene,
    blackPantherScene,
    astroScene,
    blackPantherOriginal,
  ],
  accountStandalone: [
    ironMan,
    blackPantherCutout,
    spider,
    astro,
    spider2099Cutout,
    blackPantherOriginalCutout,
  ],
} satisfies Record<string, readonly ArtworkEntry[]>;

// Extra record cards rotate through all scene art while retaining one character per page.
export const progressRecordAlternates: readonly ArtworkEntry[] = [
  ...artworkPools.progressRecord,
  ...artworkPools.planGoal,
  ...artworkPools.homeWorkout,
];

// Normalized points to keep visible in the right half of shallow cards.
// Every image that can appear in Weekly Goal or New records is listed here.
export const cardArtworkFraming: ReadonlyMap<number, CardArtworkFraming> =
  new Map([
    [ironManHologram.source, { focusX: 0.53, focusY: 0.4, zoom: 1.18 }],
    [batmanCity.source, { focusX: 0.42, focusY: 0.32 }],
    [ironManArmor.source, { focusX: 0.5, focusY: 0.42 }],
    [astroOriginal.source, { focusX: 0.5, focusY: 0.28 }],
    [
      ironManHologramOriginal.source,
      { focusX: 0.53, focusY: 0.31, zoom: 1.12 },
    ],
    [ironManArmorOriginal.source, { focusX: 0.5, focusY: 0.42 }],
    [ironManBlueOriginal.source, { focusX: 0.53, focusY: 0.4, zoom: 1.12 }],
    [
      flashStandingOriginal.source,
      { focusX: 0.55, focusY: 0.23, filters: lightFigureCard, opacity: 0.82 },
    ],
    [
      omniManPunch.source,
      { focusX: 0.5, focusY: 0.38, filters: lightFigureCard, opacity: 0.82 },
    ],
    [
      omniManStanding.source,
      { focusX: 0.5, focusY: 0.18, filters: lightFigureCard, opacity: 0.82 },
    ],
    [omniManFlight.source, { focusX: 0.54, focusY: 0.46 }],
    [omniManFlightAlt.source, { focusX: 0.53, focusY: 0.43 }],
    [batmanCrouch.source, { focusX: 0.54, focusY: 0.32 }],
    [blackPantherWhite.source, { focusX: 0.5, focusY: 0.17, opacity: 0.85 }],
    [batmanCrouchOriginal.source, { focusX: 0.54, focusY: 0.32 }],
    [
      flashRunningOriginal.source,
      { focusX: 0.52, focusY: 0.3, filters: lightFigureCard, opacity: 0.82 },
    ],
    [spider2099Scene.source, { focusX: 0.52, focusY: 0.28 }],
    [
      blackPantherScene.source,
      { focusX: 0.55, focusY: 0.38, filters: lightFigureCard, opacity: 0.82 },
    ],
    [astroScene.source, { focusX: 0.42, focusY: 0.32 }],
    [blackPantherOriginal.source, { focusX: 0.5, focusY: 0.15, opacity: 0.85 }],
    [batmanWorkout.source, { focusX: 0.63, focusY: 0.26 }],
    [superman.source, { focusX: 0.57, focusY: 0.24 }],
    [batmanCapeOriginal.source, { focusX: 0.7, focusY: 0.36 }],
    [supermanFlyingOriginal.source, { focusX: 0.55, focusY: 0.25 }],
    [batmanShadowOriginal.source, { focusX: 0.87, focusY: 0.4 }],
    [supermanActionOriginal.source, { focusX: 0.57, focusY: 0.24 }],
    [
      invinciblePose.source,
      { focusX: 0.5, focusY: 0.25, filters: lightFigureCard, opacity: 0.82 },
    ],
    [
      invincibleFlight.source,
      { focusX: 0.49, focusY: 0.42, filters: lightFigureCard, opacity: 0.82 },
    ],
    [batmanCape.source, { focusX: 0.7, focusY: 0.36 }],
  ]);

export type ArtworkPlacement = keyof typeof artworkPools;
