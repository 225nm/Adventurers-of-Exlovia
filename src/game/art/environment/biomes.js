import { ramp } from './canvas'

// The environment of each mood (Fx.mood): the colors everything is drawn in, from dark to light, and
// what grows there. The mood's light falls on top of these, so they are daylight colors

const rock = ramp('#2a2838 #474658 #68687a #8c8c98 #b2b0b0 #d8d2c4')
const stone = ramp('#33303e #57526a #7c768a #a29ca6 #c8c0bc #ece4d4')
const bark = ramp('#2a1a22 #4a2e2c #6e4636 #94643e')
const greyBark = ramp('#221e2c #3e3844 #625a62 #8c8280')
const dirt = ramp('#4a3436 #6c4c40 #8e6c4e #ac8a60 #c8aa7a')
const water = ramp('#1c3c60 #265c82 #34809c #54a4b0 #98d4cc #e8fcf0')

export const BIOMES = {
  // green meadows below grey cliffs
  day: {
    grass: ramp('#20443a #2f5f3e #427844 #588c48 #7ca650 #aac668'),
    dirt,
    rock,
    stone,
    water,
    litter: ramp('#5a4a2c #8a7038'),
    flowers: ['#ffffff', '#ffe066', '#ff9cb4', '#b8b0ff'].map(
      (c) => ramp(c)[0]
    ),
    sky: {
      colors: ramp('#2a5cb4 #3a74c8 #5490d8 #78aee4 #a0cbec #c8e2ee #ecf0e0'),
      clouds: ramp('#8ea6cc #b8cce4 #e4ecf4 #fffcf0'),
      hills: ramp('#5a7ca4 #7496b8 #94b0c8 #b8cad8'),
    },
    trees: {
      round: {
        kind: 'broadleaf',
        leaves: ramp('#14302e #1e4a34 #2f6a3a #4a8a3e #78ac48 #b0cc62'),
        bark,
        fruit: ramp('#7a2020 #d04030 #ff9070'),
      },
      dark: {
        kind: 'broadleaf',
        leaves: ramp('#122a38 #1a4244 #26604e #3c8058 #66a264 #a0c47c'),
        bark,
      },
      pine: {
        kind: 'conifer',
        leaves: ramp('#10262e #183c3c #225448 #347054 #569064 #8cb47c'),
        bark,
      },
    },
  },
  // golden woods in autumn
  afternoon: {
    grass: ramp('#3c4030 #586036 #78783c #968e44 #b8a852 #dcc878'),
    dirt: ramp('#4a302c #704a38 #966846 #b68a5a #d4b07a'),
    rock: ramp('#2e2632 #4e444e #746668 #9a8a82 #beac98 #e2d2b4'),
    stone,
    water,
    litter: ramp('#a04a28 #d88838'),
    flowers: ['#ffe0a0', '#ff9a50', '#ffffff', '#e06a4a'].map(
      (c) => ramp(c)[0]
    ),
    sky: {
      colors: ramp('#4a78b0 #7094b8 #98aeb8 #c4c4ac #e8d098 #f8d888 #ffe8a8'),
      clouds: ramp('#a08c94 #d0ac94 #f4d4a0 #fff4d0'),
      hills: ramp('#847c88 #a4948c #c4ac90 #e0c898'),
    },
    trees: {
      round: {
        kind: 'broadleaf',
        leaves: ramp('#4a2028 #7a3028 #b04e28 #d88032 #f0b04c #fce088'),
        bark,
      },
      dark: {
        kind: 'broadleaf',
        leaves: ramp('#3c1a2a #62202c #94302c #c04c32 #e07c44 #f4b068'),
        bark,
      },
      pine: {
        kind: 'conifer',
        leaves: ramp('#202a28 #2e4030 #465a38 #647842 #8c9850 #b8ba6c'),
        bark,
      },
    },
  },
  // blossoming trees on a heath, at sunset
  dusk: {
    grass: ramp('#2c3a46 #40544e #587056 #748a5e #98a66c #c2c488'),
    dirt: ramp('#443240 #644a50 #866a62 #a88c78 #c8b094'),
    rock: ramp('#2c2640 #48405c #6a6078 #8e8492 #b4a8ac #dcd0c8'),
    stone,
    water: ramp('#241e4a #3a3470 #5a5494 #8a80b0 #c8b4cc #fff0e4'),
    litter: ramp('#c86a90 #f4b0c4'),
    flowers: ['#f0b0d8', '#c890f0', '#ffffff', '#ff90a8'].map(
      (c) => ramp(c)[0]
    ),
    sky: {
      colors: ramp('#3a2c68 #5c3c7c #8a4c86 #bc6084 #e88078 #fca878 #ffd494'),
      clouds: ramp('#5c3c78 #9c5484 #e08080 #ffc898'),
      hills: ramp('#4c3868 #6c4878 #905c84 #b87888'),
      sun: { x: 128, y: 40, r: 13, colors: ramp('#ffc078 #fff0c0') },
    },
    trees: {
      round: {
        kind: 'broadleaf',
        leaves: ramp('#1e2a42 #2c4450 #42625c #608066 #88a074 #bcc48c'),
        bark: greyBark,
      },
      dark: {
        kind: 'broadleaf',
        leaves: ramp('#54284e #843e68 #b85e84 #dc8aa4 #f4b8c4 #fff0ec'),
        bark: greyBark,
      },
      pine: {
        kind: 'conifer',
        leaves: ramp('#1c2440 #28384e #3a505a #547066 #7c9074 #acb48c'),
        bark: greyBark,
      },
    },
  },
  // snow under the moon
  night: {
    grass: ramp('#4c6090 #7088b4 #94accc #b4c8de #d0e0ec #f2f8fc'),
    dirt: ramp('#3c3a54 #585672 #78788e #9a9cac #bcc2cc'),
    rock: ramp('#20243c #384058 #566078 #7c869c #a8b4c4 #e4eef6'),
    stone: ramp('#2c3048 #4a5070 #6e7690 #969eb2 #c0c8d4 #f0f6fa'),
    water: ramp('#101c3c #182c58 #26467c #4474a4 #88bcdc #f0fcff'),
    litter: ramp('#94accc #b4c8de'),
    flowers: ['#f4fcff', '#c8e4ff', '#a8c8ff'].map((c) => ramp(c)[0]),
    snow: ramp('#8098c4 #b8cce4 #f4faff'),
    sky: {
      colors: ramp('#141c44 #1c2858 #28386c #384c82 #4c6498 #6880ac #8ca0c0'),
      clouds: ramp('#2c3c6c #40548a #6078a8 #94aacc'),
      hills: ramp('#34487c #4c6294 #7c94bc #c4d4e8'),
      sun: { x: 128, y: 22, r: 9, colors: ramp('#dce4f0 #fffcf0') },
      stars: 90,
    },
    trees: {
      round: {
        kind: 'conifer',
        leaves: ramp('#10223a #18344a #24505c #38706c #5c9080 #90b49c'),
        bark: greyBark,
        snow: ramp('#8098c4 #b8cce4 #f4faff'),
      },
      dark: { kind: 'bareTree', bark: greyBark },
      pine: {
        kind: 'conifer',
        leaves: ramp('#0e1c34 #162c44 #204454 #306064 #508078 #84a894'),
        bark: greyBark,
        snow: ramp('#8098c4 #b8cce4 #f4faff'),
      },
    },
  },
  // the violet depths, lit by crystals
  abyss: {
    grass: ramp('#2a1e48 #3c2c62 #524080 #6a589c #8a7ab8 #b4a8d8'),
    dirt: ramp('#2a1c38 #40304e #5a4868 #786484 #9a88a4'),
    rock: ramp('#1c1430 #30264c #4c4068 #6e6088 #9688ac #c8bcdc'),
    stone: ramp('#241c3c #40365c #62567e #8a7ea2 #b4aac8 #e4dcf4'),
    water: ramp('#0c2844 #104464 #186c84 #30a4a4 #78e4c8 #e4fff0'),
    litter: ramp('#8a4ab0 #c880e0'),
    flowers: ['#90ffe8', '#e0a0ff', '#ff90e0'].map((c) => ramp(c)[0]),
    crystal: ramp('#1c5a7c #2c94ac #60d8d4 #b4fff0 #ffffff'),
    sky: {
      colors: ramp('#180c30 #24123e #361a52 #4c2468 #68347e #884a94 #a868a8'),
      clouds: ramp('#341c50 #4c2868 #70408a #a068ac'),
      hills: ramp('#2c1a4a #40265e #5c3a78 #805898'),
      sun: { x: 128, y: 24, r: 10, colors: ramp('#78e4c8 #e4fff0') },
      stars: 70,
    },
    trees: {
      round: {
        kind: 'broadleaf',
        leaves: ramp('#2a1244 #46205e #6c327e #9850a0 #c880c4 #f0bce8'),
        bark: greyBark,
      },
      dark: { kind: 'bareTree', bark: greyBark },
      pine: {
        kind: 'conifer',
        leaves: ramp('#161238 #22204e #343668 #4e5488 #7880ac #acb4d4'),
        bark: greyBark,
      },
    },
  },
}

// The sky when it rains
export const STORM = {
  colors: ramp('#3c4658 #4a5568 #5c6878 #707c8a #848f9a #9aa4aa #b0b8ba'),
  clouds: ramp('#4c586a #64707e #7e8a96 #9ca6ae'),
  hills: ramp('#56646e #6a7882 #808c94 #98a2a8'),
}
