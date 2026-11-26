// Default customization data for Sorry Garden

export const defaultGardenData = (gender = 0) => ({
  // 0 = Boy, 1 = Girl
  g: gender,

  // Theme: 0 = Sunny, 1 = Mint, 2 = Peach
  th: 0,

  name: gender === 1 ? 'Babu' : 'Jaan',

  me: gender === 1
    ? 'Tumhari apni'
    : 'Tumhara apna',

  mis: [
    'Maine tumhari baat nahi suni',
    'Maine late reply kiya',
    'Maine tumhe hurt kiya',
  ],

  pro: gender === 1
    ? [
        'Tumhari baat dhyan se sunungi',
        'Time par reply karungi',
        'Gussa aaye toh pehle baat karungi',
        'Dobara aisa mauka nahi dungi',
      ]
    : [
        'Tumhari baat dhyan se sunuga',
        'Time par reply karunga',
        'Gussa aaye toh pehle baat karunga',
        'Dobara aisa mauka nahi dunga',
      ],

  opt: gender === 1
    ? [
        {
          emoji: '🍕',
          name: 'Pizza',
          message: 'Pizza party pakki!',
        },
        {
          emoji: '🎮',
          name: 'Game night',
          message: 'Poori raat game, main haar jaungi!',
        },
        {
          emoji: '🍫',
          name: 'Chocolate',
          message: 'Ek poora dabba, pakka!',
        },
        {
          emoji: '🎬',
          name: 'Movie',
          message: 'Movie night pakki, popcorn meri taraf se!',
        },
        {
          emoji: '🤗',
          name: 'Hug',
          message: 'Ek bahut tight hug!',
        },
        {
          emoji: '🍦',
          name: 'Ice cream',
          message: 'Ice cream date pakki!',
        },
      ]
    : [
        {
          emoji: '🍫',
          name: 'Chocolate',
          message: 'Chocolate pakki. Ek poora dabba!',
        },
        {
          emoji: '🌹',
          name: 'Phool',
          message: 'Tumhare favourite phool, pakka!',
        },
        {
          emoji: '🍽️',
          name: 'Dinner',
          message: 'Dinner date pakki!',
        },
        {
          emoji: '🎬',
          name: 'Movie',
          message: 'Movie night pakki, popcorn meri taraf se!',
        },
        {
          emoji: '🤗',
          name: 'Hug',
          message: 'Ek bahut tight hug!',
        },
        {
          emoji: '🍦',
          name: 'Ice cream',
          message: 'Ice cream date pakki!',
        },
      ],

  bm: 'Phool khil gaya! Meri maafi bhi aise hi khilti rahe',

  ph: 'MAAF KAR DO',

  q: 'Maaf kar do na?',

  ty: gender === 1
    ? 'Ab kabhi nahi rulaungi. Promise.'
    : 'Ab kabhi nahi rulaunga. Promise.',
})

// Original HTML theme colors
export const gardenThemes = [
  {
    name: 'Sunny',
    accent: '#f2680c',
    background: '#ffe9a8',
    colors: [
      ['#ffe9a8', '#ffd27a'],
      ['#c9f3d8', '#9fe3b9'],
      ['#ffd4b2', '#ffb985'],
      ['#e4f5a8', '#c6e66f'],
      ['#ffddb0', '#ffc27a'],
      ['#d2f5c8', '#a8e6a0'],
    ],
  },
  {
    name: 'Mint',
    accent: '#12945b',
    background: '#c8f2e0',
    colors: [
      ['#c8f2e0', '#8fe3c0'],
      ['#e6f7b0', '#c5ea74'],
      ['#fff0b8', '#ffe07a'],
      ['#d4f5d0', '#a3e4a0'],
      ['#ffe6c0', '#ffcf8a'],
      ['#c0f0d8', '#86dcb2'],
    ],
  },
  {
    name: 'Peach',
    accent: '#e8542a',
    background: '#ffd4b2',
    colors: [
      ['#ffdcc2', '#ffbf94'],
      ['#fff1b8', '#ffe27d'],
      ['#d8f4d2', '#b0e5a6'],
      ['#ffd0b8', '#ff9f78'],
      ['#ffeabf', '#ffd57f'],
      ['#e3f6b9', '#c3e87c'],
    ],
  },
]