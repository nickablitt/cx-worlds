export interface RecentResult {
  race: string;
  date: string;
  position: string;
  podium?: 1 | 2 | 3;
  note?: string;
}

export interface JerseyStyle {
  label: string;
  base: string;
  sleeves: string;
  band?: string;
  band2?: string;
  band3?: string;
  variant?: 'standard' | 'wc-leader' | 'tricolor' | 'full-tricolor' | 'rainbow' | 'luminous';
}

export type ChampionCode = 'WCh' | 'NCh' | 'CCh' | 'WCL';

export interface RiderProfile {
  id: string;
  bib: number;
  name: string;
  countryCode: string;
  countryName: string;
  team?: string;
  category: 'men-elite' | 'women-elite';
  status: 'confirmed' | 'provisional';
  yob: number;
  uciRank: number;
  champion?: ChampionCode;
  isU23?: boolean;
  nationalOutfit?: boolean;
  tag?: string;
  jersey: JerseyStyle;
  recentResults?: RecentResult[];
  careerSummary?: string;
  careerHighlights?: string[];
}

export const DEFENDING_CHAMPIONS_2026 = [
  { category: 'Men Elite', rider: 'Mathieu van der Poel', nation: 'NED' },
  { category: 'Women Elite', rider: 'Lucinda Brand', nation: 'NED' },
  { category: 'Men Under 23', rider: 'Aaron Dockx', nation: 'BEL' },
  { category: 'Women Under 23', rider: 'Leonie Bentveld', nation: 'NED' },
  { category: 'Men Junior', rider: 'Delano Heeren', nation: 'NED' },
  { category: 'Women Junior', rider: 'Barbora Bukovská', nation: 'CZE' },
];

export const START_LIST_META = {
  lastUpdated: 'December 2026',
  isOfficialFinal: false,
  note: 'Official UCI national team selections and final call-up grids are published in late January 2027. Below are the defending 2026 Hulst World Champions and leading Elite contenders expected in national team kits in Ostend.',
  uciEntryUrl: 'https://www.uci.org/discipline/cyclo-cross/4V16254a025',
  ostendUrl: 'https://www.ostend2027.com',
  counts: {
    'women-elite': { entries: 12, nations: 7, u23: 0 },
    'men-elite': { entries: 14, nations: 7, u23: 0 },
  },
};

// National Team & Rainbow Jersey presets (at UCI Worlds, riders race in National Kits or the Rainbow Jersey)
const JERSEYS: Record<string, JerseyStyle> = {
  rainbow: {
    label: 'UCI World Champion (Rainbow Jersey)',
    base: '#FFFFFF',
    sleeves: '#FFFFFF',
    variant: 'rainbow',
  },
  ned: {
    label: 'Netherlands National Team (Orange)',
    base: '#F36C21',
    sleeves: '#F36C21',
    band: '#1D3557',
  },
  bel: {
    label: 'Belgium National Team (Belgian Blue)',
    base: '#5BC2E7',
    sleeves: '#5BC2E7',
    band: '#111827',
    band2: '#FDDA24',
    band3: '#EF3340',
    variant: 'tricolor',
  },
  gbr: {
    label: 'Great Britain National Team (Navy / Red / White)',
    base: '#0B1F4D',
    sleeves: '#0B1F4D',
    band: '#FFFFFF',
    band2: '#C8102E',
    band3: '#FFFFFF',
    variant: 'tricolor',
  },
  ita: {
    label: 'Italy National Team (Azzurro)',
    base: '#0072CE',
    sleeves: '#0072CE',
    band: '#009246',
    band2: '#FFFFFF',
    band3: '#CE2B37',
    variant: 'tricolor',
  },
  fra: {
    label: 'France National Team (Bleu)',
    base: '#00338D',
    sleeves: '#00338D',
    band: '#002395',
    band2: '#FFFFFF',
    band3: '#ED2939',
    variant: 'tricolor',
  },
  hun: {
    label: 'Hungary National Team (Red / White / Green)',
    base: '#FFFFFF',
    sleeves: '#CE2939',
    band: '#CE2939',
    band2: '#FFFFFF',
    band3: '#477050',
    variant: 'full-tricolor',
  },
  lux: {
    label: 'Luxembourg National Team (Red / White / Sky)',
    base: '#FFFFFF',
    sleeves: '#00A1DE',
    band: '#EF3340',
    band2: '#FFFFFF',
    band3: '#00A1DE',
    variant: 'tricolor',
  },
  esp: {
    label: 'Spain National Team (Red / Yellow)',
    base: '#C60B1E',
    sleeves: '#C60B1E',
    band: '#FFC400',
  },
  sui: {
    label: 'Switzerland National Team (Red / White)',
    base: '#D52B1E',
    sleeves: '#D52B1E',
    band: '#FFFFFF',
  },
  cze: {
    label: 'Czechia National Team (White / Blue / Red)',
    base: '#FFFFFF',
    sleeves: '#11457E',
    band: '#11457E',
    band2: '#D7141A',
    band3: '#FFFFFF',
    variant: 'tricolor',
  },
};

export const RIDERS: RiderProfile[] = [
  // ================= WOMEN ELITE (Saturday 30 Jan · 15:10 CET) =================
  {
    id: 'we-brand',
    bib: 1,
    name: 'Lucinda Brand',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Baloise Glowi Lions',
    category: 'women-elite',
    status: 'provisional',
    yob: 1989,
    uciRank: 1,
    champion: 'WCh',
    tag: 'Defending World Champion',
    jersey: JERSEYS.rainbow,
    careerSummary:
      'Defending 2026 Hulst World Champion and former 2021 Ostend World Champion. Unmatched engine on heavy North Sea beach sand and steep running ramps.',
    careerHighlights: [
      '2026 UCI World Champion (Hulst)',
      '2021 UCI World Champion (Ostend)',
      'Multiple UCI World Cup & Superprestige overall winner',
    ],
  },
  {
    id: 'we-van-empel',
    bib: 2,
    name: 'Fem van Empel',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Team Visma | Lease a Bike',
    category: 'women-elite',
    status: 'provisional',
    yob: 2002,
    uciRank: 2,
    nationalOutfit: true,
    tag: '3× World Champion',
    jersey: JERSEYS.ned,
    careerSummary:
      'Three-time consecutive Elite World Champion (2023–2025) with explosive power on power-climbs and technical bridges.',
    careerHighlights: [
      '3× UCI Cyclo-cross World Champion (2023, 2024, 2025)',
      'Multiple European Champion',
    ],
  },
  {
    id: 'we-pieterse',
    bib: 3,
    name: 'Puck Pieterse',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Fenix-Deceuninck',
    category: 'women-elite',
    status: 'provisional',
    yob: 2002,
    uciRank: 3,
    nationalOutfit: true,
    tag: 'Sand & Tech Specialist',
    jersey: JERSEYS.ned,
    careerSummary:
      'Multi-discipline phenom (CX, MTB, Road) with supreme bike handling across off-camber Hippodrome banks and deep coastal sand.',
    careerHighlights: [
      'Multiple UCI World Championships Elite podiums',
      'UCI XCO Mountain Bike World Champion',
    ],
  },
  {
    id: 'we-alvarado',
    bib: 4,
    name: 'Ceylin del Carmen Alvarado',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Fenix-Deceuninck',
    category: 'women-elite',
    status: 'provisional',
    yob: 1998,
    uciRank: 4,
    nationalOutfit: true,
    tag: '2020 World Champion',
    jersey: JERSEYS.ned,
    careerSummary:
      'Former World Champion and perennial sand-course threat; thrives in fast, tactical championship duels.',
    careerHighlights: [
      '2020 UCI World Champion (Dübendorf)',
      'UCI World Cup Overall Winner',
    ],
  },
  {
    id: 'we-van-anrooij',
    bib: 5,
    name: 'Shirin van Anrooij',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Baloise Glowi Lions',
    category: 'women-elite',
    status: 'provisional',
    yob: 2002,
    uciRank: 5,
    nationalOutfit: true,
    jersey: JERSEYS.ned,
    careerSummary:
      'Former U23 World Champion and Zonhoven sand master; dangerous on the North Sea beach trenches.',
  },
  {
    id: 'we-casasola',
    bib: 6,
    name: 'Sara Casasola',
    countryCode: 'ITA',
    countryName: 'Italy',
    team: 'Crelan-Corendon',
    category: 'women-elite',
    status: 'provisional',
    yob: 1999,
    uciRank: 6,
    nationalOutfit: true,
    tag: 'Italian Contender',
    jersey: JERSEYS.ita,
    careerSummary:
      'Leading Italian Elite contender with consistent World Cup and European podiums.',
  },
  {
    id: 'we-vas',
    bib: 7,
    name: 'Blanka Vas',
    countryCode: 'HUN',
    countryName: 'Hungary',
    team: 'Team SD Worx-Protime',
    category: 'women-elite',
    status: 'provisional',
    yob: 2001,
    uciRank: 7,
    nationalOutfit: true,
    tag: 'Hungarian Champion',
    jersey: JERSEYS.hun,
    careerSummary:
      'Fast-finishing Hungarian champion who excels on fast grass straights and punchy bridge climbs.',
  },
  {
    id: 'we-backstedt',
    bib: 8,
    name: 'Zoe Bäckstedt',
    countryCode: 'GBR',
    countryName: 'Great Britain',
    team: 'Canyon//SRAM zondacrypto',
    category: 'women-elite',
    status: 'provisional',
    yob: 2004,
    uciRank: 8,
    nationalOutfit: true,
    tag: 'British Powerhouse',
    jersey: JERSEYS.gbr,
    careerSummary:
      'Former Junior & U23 World Champion with huge flat-ground and coastal-wind wattage.',
  },
  {
    id: 'we-van-der-heijden',
    bib: 9,
    name: 'Inge van der Heijden',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Crelan-Corendon',
    category: 'women-elite',
    status: 'provisional',
    yob: 1999,
    uciRank: 9,
    nationalOutfit: true,
    jersey: JERSEYS.ned,
    careerSummary:
      'Relentlessly consistent Dutch rider and former U23 World Champion.',
  },
  {
    id: 'we-schreiber',
    bib: 10,
    name: 'Marie Schreiber',
    countryCode: 'LUX',
    countryName: 'Luxembourg',
    team: 'Team SD Worx-Protime',
    category: 'women-elite',
    status: 'provisional',
    yob: 2003,
    uciRank: 10,
    nationalOutfit: true,
    tag: 'Fast Starter',
    jersey: JERSEYS.lux,
    careerSummary:
      'Explosive hole-shot specialist from Luxembourg and UCI World Cup winner.',
  },
  {
    id: 'we-norbert-riberolle',
    bib: 11,
    name: 'Marion Norbert Riberolle',
    countryCode: 'BEL',
    countryName: 'Belgium',
    team: 'Crelan-Corendon',
    category: 'women-elite',
    status: 'provisional',
    yob: 1999,
    uciRank: 11,
    nationalOutfit: true,
    tag: 'Home Favourite',
    jersey: JERSEYS.bel,
    careerSummary:
      'Belgian national team leader racing in front of passionate home Flemish crowds in Ostend.',
  },
  {
    id: 'we-fouquenet',
    bib: 12,
    name: 'Amandine Fouquenet',
    countryCode: 'FRA',
    countryName: 'France',
    team: 'Arkéa-B&B Hotels',
    category: 'women-elite',
    status: 'provisional',
    yob: 2001,
    uciRank: 12,
    nationalOutfit: true,
    jersey: JERSEYS.fra,
    careerSummary:
      'French champion and top-10 World Cup regular leading Team France.',
  },

  // ================= MEN ELITE (Sunday 31 Jan · 15:10 CET) =================
  {
    id: 'me-van-der-poel',
    bib: 1,
    name: 'Mathieu van der Poel',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Alpecin-Deceuninck',
    category: 'men-elite',
    status: 'provisional',
    yob: 1995,
    uciRank: 1,
    champion: 'WCh',
    tag: 'Defending World Champion',
    jersey: JERSEYS.rainbow,
    careerSummary:
      'Defending 2026 Hulst World Champion and winner of the iconic 2021 Ostend Worlds on this very beach-and-hippodrome course.',
    careerHighlights: [
      '8× UCI Cyclo-cross World Champion (2015, 2019, 2020, 2021 Ostend, 2023, 2024, 2025, 2026)',
      'Unrivalled power on the Ostend beach sand & 21% bridge',
    ],
  },
  {
    id: 'me-van-aert',
    bib: 2,
    name: 'Wout van Aert',
    countryCode: 'BEL',
    countryName: 'Belgium',
    team: 'Team Visma | Lease a Bike',
    category: 'men-elite',
    status: 'provisional',
    yob: 1994,
    uciRank: 2,
    nationalOutfit: true,
    tag: 'Home Favourite · 3× WCh',
    jersey: JERSEYS.bel,
    careerSummary:
      'Three-time World Champion and Belgian icon; silver medallist at the 2021 Ostend Worlds and guaranteed to draw thunderous home support.',
    careerHighlights: [
      '3× UCI Cyclo-cross World Champion (2016, 2017, 2018)',
      '2021 Ostend World Championships Silver Medallist',
    ],
  },
  {
    id: 'me-nys',
    bib: 3,
    name: 'Thibau Nys',
    countryCode: 'BEL',
    countryName: 'Belgium',
    team: 'Baloise Glowi Lions',
    category: 'men-elite',
    status: 'provisional',
    yob: 2002,
    uciRank: 3,
    nationalOutfit: true,
    tag: 'Belgian Star',
    jersey: JERSEYS.bel,
    careerSummary:
      'Explosive Belgian sensation and former European Champion; lethal on steep bridge ramps and technical Hippodrome corners.',
    careerHighlights: [
      'European Cyclo-cross Champion',
      '2023 UCI Men U23 World Champion',
    ],
  },
  {
    id: 'me-vanthourenhout',
    bib: 4,
    name: 'Michael Vanthourenhout',
    countryCode: 'BEL',
    countryName: 'Belgium',
    team: 'Pauwels Sauzen-Cibel Clementines',
    category: 'men-elite',
    status: 'provisional',
    yob: 1993,
    uciRank: 4,
    nationalOutfit: true,
    tag: 'Home Favourite',
    jersey: JERSEYS.bel,
    careerSummary:
      'Two-time European Champion and master of heavy winter Belgian championship racing.',
  },
  {
    id: 'me-sweeck',
    bib: 5,
    name: 'Laurens Sweeck',
    countryCode: 'BEL',
    countryName: 'Belgium',
    team: 'Crelan-Corendon',
    category: 'men-elite',
    status: 'provisional',
    yob: 1993,
    uciRank: 5,
    nationalOutfit: true,
    tag: 'Sand Specialist',
    jersey: JERSEYS.bel,
    careerSummary:
      'One of the purest sand riders in cyclo-cross — the North Sea beach loop in Ostend is tailor-made for his smooth cadence.',
  },
  {
    id: 'me-iserbyt',
    bib: 6,
    name: 'Eli Iserbyt',
    countryCode: 'BEL',
    countryName: 'Belgium',
    team: 'Pauwels Sauzen-Cibel Clementines',
    category: 'men-elite',
    status: 'provisional',
    yob: 1997,
    uciRank: 6,
    nationalOutfit: true,
    jersey: JERSEYS.bel,
    careerSummary:
      'Multi-time UCI World Cup overall winner and relentless tactical racer for Team Belgium.',
  },
  {
    id: 'me-nieuwenhuis',
    bib: 7,
    name: 'Joris Nieuwenhuis',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Ridley Racing Team',
    category: 'men-elite',
    status: 'provisional',
    yob: 1996,
    uciRank: 7,
    nationalOutfit: true,
    tag: 'Dutch Contender',
    jersey: JERSEYS.ned,
    careerSummary:
      'Former World Championships silver medallist with formidable power on open coastal straights.',
  },
  {
    id: 'me-van-der-haar',
    bib: 8,
    name: 'Lars van der Haar',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Baloise Glowi Lions',
    category: 'men-elite',
    status: 'provisional',
    yob: 1991,
    uciRank: 8,
    nationalOutfit: true,
    jersey: JERSEYS.ned,
    careerSummary:
      'Experienced Dutch championship specialist with multiple Worlds medals and sharp technical cornering.',
  },
  {
    id: 'me-ronhaar',
    bib: 9,
    name: 'Pim Ronhaar',
    countryCode: 'NED',
    countryName: 'Netherlands',
    team: 'Baloise Glowi Lions',
    category: 'men-elite',
    status: 'provisional',
    yob: 2001,
    uciRank: 9,
    nationalOutfit: true,
    jersey: JERSEYS.ned,
    careerSummary:
      'Former U23 World Champion (won in Ostend 2021!) who knows every centimetre of the Wellington Hippodrome & beach sand.',
    careerHighlights: ['2021 UCI Men U23 World Champion (Ostend)'],
  },
  {
    id: 'me-aerts',
    bib: 10,
    name: 'Toon Aerts',
    countryCode: 'BEL',
    countryName: 'Belgium',
    team: 'Deschacht-Hens-FSP',
    category: 'men-elite',
    status: 'provisional',
    yob: 1993,
    uciRank: 10,
    nationalOutfit: true,
    jersey: JERSEYS.bel,
    careerSummary:
      'Powerful diesel engine who took bronze at the 2021 Ostend Worlds and excels in heavy sand and wind.',
  },
  {
    id: 'me-vandeputte',
    bib: 11,
    name: 'Niels Vandeputte',
    countryCode: 'BEL',
    countryName: 'Belgium',
    team: 'Alpecin-Deceuninck',
    category: 'men-elite',
    status: 'provisional',
    yob: 2000,
    uciRank: 11,
    nationalOutfit: true,
    jersey: JERSEYS.bel,
    careerSummary:
      'Fast-improving Belgian all-rounder with top-five World Cup consistency.',
  },
  {
    id: 'me-mason',
    bib: 12,
    name: 'Cameron Mason',
    countryCode: 'GBR',
    countryName: 'Great Britain',
    team: 'Cyclocross Reds',
    category: 'men-elite',
    status: 'provisional',
    yob: 2000,
    uciRank: 12,
    nationalOutfit: true,
    tag: 'British Leader',
    jersey: JERSEYS.gbr,
    careerSummary:
      'Multiple British National Champion and European silver medallist leading Great Britain.',
  },
  {
    id: 'me-orts',
    bib: 13,
    name: 'Felipe Orts',
    countryCode: 'ESP',
    countryName: 'Spain',
    team: 'Ridley Racing Team',
    category: 'men-elite',
    status: 'provisional',
    yob: 1995,
    uciRank: 13,
    nationalOutfit: true,
    tag: 'Spanish Champion',
    jersey: JERSEYS.esp,
    careerSummary:
      'Multi-time Spanish champion and historic European Championships podium finisher.',
  },
  {
    id: 'me-kuhn',
    bib: 14,
    name: 'Kevin Kuhn',
    countryCode: 'SUI',
    countryName: 'Switzerland',
    team: 'Charles Liégeois Roastery CX',
    category: 'men-elite',
    status: 'provisional',
    yob: 1998,
    uciRank: 14,
    nationalOutfit: true,
    jersey: JERSEYS.sui,
    careerSummary:
      'Swiss national champion and top-10 championship contender.',
  },
];
