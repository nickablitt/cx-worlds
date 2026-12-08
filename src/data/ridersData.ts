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
  status: 'confirmed' | 'substitute';
  yob: number;
  wcs?: number;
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

export const START_LIST_META = {
  lastUpdated: 'December 2026',
  reportTimestamp: 'Provisional · Dec 2026',
  isOfficialFinal: false,
  note: 'Official UCI national team selections and final call-up grids are published in late January 2027. Below are the defending 2026 Hulst World Champions and leading Elite contenders expected in national team kits in Ostend.',
  menPdfUrl: 'https://www.uci.org/discipline/cyclo-cross/4V16254a025',
  womenPdfUrl: 'https://www.ostend2027.com/en',
  counts: {
    'men-elite': { entries: 14, nations: 7, u23: 0 },
    'women-elite': { entries: 12, nations: 7, u23: 0 },
  },
};

const JERSEYS: Record<string, JerseyStyle> = {
  rainbow: { label: 'UCI World Champion (Rainbow Jersey)', base: '#FFFFFF', sleeves: '#FFFFFF', variant: 'rainbow' },
  ned: { label: 'Netherlands National Team', base: '#F36C21', sleeves: '#F36C21', band: '#1D3557' },
  bel: { label: 'Belgium National Team', base: '#5BC2E7', sleeves: '#5BC2E7', band: '#111827', band2: '#FDDA24', band3: '#EF3340', variant: 'tricolor' },
  gbr: { label: 'Great Britain National Team', base: '#0B1F4D', sleeves: '#0B1F4D', band: '#FFFFFF', band2: '#C8102E', band3: '#FFFFFF', variant: 'tricolor' },
  ita: { label: 'Italy National Team', base: '#0072CE', sleeves: '#0072CE', band: '#009246', band2: '#FFFFFF', band3: '#CE2B37', variant: 'tricolor' },
  fra: { label: 'France National Team', base: '#00338D', sleeves: '#00338D', band: '#002395', band2: '#FFFFFF', band3: '#ED2939', variant: 'tricolor' },
  hun: { label: 'Hungary National Team', base: '#FFFFFF', sleeves: '#CE2939', band: '#CE2939', band2: '#FFFFFF', band3: '#477050', variant: 'full-tricolor' },
  lux: { label: 'Luxembourg National Team', base: '#FFFFFF', sleeves: '#00A1DE', band: '#EF3340', band2: '#FFFFFF', band3: '#00A1DE', variant: 'tricolor' },
  esp: { label: 'Spain National Team', base: '#C60B1E', sleeves: '#C60B1E', band: '#FFC400' },
  sui: { label: 'Switzerland National Team', base: '#D52B1E', sleeves: '#D52B1E', band: '#FFFFFF' },
};

export const RIDERS: RiderProfile[] = [
  // Women Elite (Saturday 30 Jan · 15:10 CET)
  { id: 'we-brand', bib: 1, name: 'Lucinda Brand', countryCode: 'NED', countryName: 'Netherlands', team: 'Baloise Glowi Lions', category: 'women-elite', status: 'confirmed', yob: 1989, uciRank: 1, champion: 'WCh', tag: 'Defending World Champion', jersey: JERSEYS.rainbow, careerSummary: 'Defending 2026 Hulst World Champion and winner of the 2021 Ostend Worlds on this beach-and-hippodrome course.', careerHighlights: ['2026 UCI World Champion (Hulst)', '2021 UCI World Champion (Ostend)'] },
  { id: 'we-van-empel', bib: 2, name: 'Fem van Empel', countryCode: 'NED', countryName: 'Netherlands', team: 'Team Visma | Lease a Bike', category: 'women-elite', status: 'confirmed', yob: 2002, uciRank: 2, nationalOutfit: true, tag: '3× World Champion', jersey: JERSEYS.ned, careerSummary: 'Three-time Elite World Champion (2023–2025) with explosive power on bridges and sand.' },
  { id: 'we-pieterse', bib: 3, name: 'Puck Pieterse', countryCode: 'NED', countryName: 'Netherlands', team: 'Fenix-Deceuninck', category: 'women-elite', status: 'confirmed', yob: 2002, uciRank: 3, nationalOutfit: true, jersey: JERSEYS.ned, careerSummary: 'Multi-discipline star with supreme bike handling in deep coastal sand.' },
  { id: 'we-alvarado', bib: 4, name: 'Ceylin del Carmen Alvarado', countryCode: 'NED', countryName: 'Netherlands', team: 'Fenix-Deceuninck', category: 'women-elite', status: 'confirmed', yob: 1998, uciRank: 4, nationalOutfit: true, jersey: JERSEYS.ned, careerSummary: '2020 World Champion and perennial sand-course threat.' },
  { id: 'we-van-anrooij', bib: 5, name: 'Shirin van Anrooij', countryCode: 'NED', countryName: 'Netherlands', team: 'Baloise Glowi Lions', category: 'women-elite', status: 'confirmed', yob: 2002, uciRank: 5, nationalOutfit: true, jersey: JERSEYS.ned },
  { id: 'we-casasola', bib: 6, name: 'Sara Casasola', countryCode: 'ITA', countryName: 'Italy', team: 'Crelan-Corendon', category: 'women-elite', status: 'confirmed', yob: 1999, uciRank: 6, nationalOutfit: true, jersey: JERSEYS.ita },
  { id: 'we-vas', bib: 7, name: 'Blanka Vas', countryCode: 'HUN', countryName: 'Hungary', team: 'Team SD Worx-Protime', category: 'women-elite', status: 'confirmed', yob: 2001, uciRank: 7, nationalOutfit: true, jersey: JERSEYS.hun },
  { id: 'we-backstedt', bib: 8, name: 'Zoe Bäckstedt', countryCode: 'GBR', countryName: 'Great Britain', team: 'Canyon//SRAM zondacrypto', category: 'women-elite', status: 'confirmed', yob: 2004, uciRank: 8, nationalOutfit: true, jersey: JERSEYS.gbr },
  { id: 'we-van-der-heijden', bib: 9, name: 'Inge van der Heijden', countryCode: 'NED', countryName: 'Netherlands', team: 'Crelan-Corendon', category: 'women-elite', status: 'confirmed', yob: 1999, uciRank: 9, nationalOutfit: true, jersey: JERSEYS.ned },
  { id: 'we-schreiber', bib: 10, name: 'Marie Schreiber', countryCode: 'LUX', countryName: 'Luxembourg', team: 'Team SD Worx-Protime', category: 'women-elite', status: 'confirmed', yob: 2003, uciRank: 10, nationalOutfit: true, jersey: JERSEYS.lux },
  { id: 'we-norbert-riberolle', bib: 11, name: 'Marion Norbert Riberolle', countryCode: 'BEL', countryName: 'Belgium', team: 'Crelan-Corendon', category: 'women-elite', status: 'confirmed', yob: 1999, uciRank: 11, nationalOutfit: true, tag: 'Home Favourite', jersey: JERSEYS.bel },
  { id: 'we-fouquenet', bib: 12, name: 'Amandine Fouquenet', countryCode: 'FRA', countryName: 'France', team: 'Arkéa-B&B Hotels', category: 'women-elite', status: 'confirmed', yob: 2001, uciRank: 12, nationalOutfit: true, jersey: JERSEYS.fra },

  // Men Elite (Sunday 31 Jan · 15:10 CET)
  { id: 'me-van-der-poel', bib: 1, name: 'Mathieu van der Poel', countryCode: 'NED', countryName: 'Netherlands', team: 'Alpecin-Deceuninck', category: 'men-elite', status: 'confirmed', yob: 1995, uciRank: 1, champion: 'WCh', tag: 'Defending World Champion', jersey: JERSEYS.rainbow, careerSummary: 'Defending 2026 Hulst World Champion and winner of the 2021 Ostend Worlds on this very beach-and-hippodrome course.', careerHighlights: ['8× UCI Cyclo-cross World Champion (incl. 2021 Ostend & 2026 Hulst)'] },
  { id: 'me-van-aert', bib: 2, name: 'Wout van Aert', countryCode: 'BEL', countryName: 'Belgium', team: 'Team Visma | Lease a Bike', category: 'men-elite', status: 'confirmed', yob: 1994, uciRank: 2, nationalOutfit: true, tag: 'Home Favourite', jersey: JERSEYS.bel, careerSummary: 'Three-time World Champion and 2021 Ostend Worlds silver medallist.' },
  { id: 'me-nys', bib: 3, name: 'Thibau Nys', countryCode: 'BEL', countryName: 'Belgium', team: 'Baloise Glowi Lions', category: 'men-elite', status: 'confirmed', yob: 2002, uciRank: 3, nationalOutfit: true, tag: 'Home Favourite', jersey: JERSEYS.bel },
  { id: 'me-vanthourenhout', bib: 4, name: 'Michael Vanthourenhout', countryCode: 'BEL', countryName: 'Belgium', team: 'Pauwels Sauzen-Cibel Clementines', category: 'men-elite', status: 'confirmed', yob: 1993, uciRank: 4, nationalOutfit: true, jersey: JERSEYS.bel },
  { id: 'me-sweeck', bib: 5, name: 'Laurens Sweeck', countryCode: 'BEL', countryName: 'Belgium', team: 'Crelan-Corendon', category: 'men-elite', status: 'confirmed', yob: 1993, uciRank: 5, nationalOutfit: true, tag: 'Sand Specialist', jersey: JERSEYS.bel },
  { id: 'me-iserbyt', bib: 6, name: 'Eli Iserbyt', countryCode: 'BEL', countryName: 'Belgium', team: 'Pauwels Sauzen-Cibel Clementines', category: 'men-elite', status: 'confirmed', yob: 1997, uciRank: 6, nationalOutfit: true, jersey: JERSEYS.bel },
  { id: 'me-nieuwenhuis', bib: 7, name: 'Joris Nieuwenhuis', countryCode: 'NED', countryName: 'Netherlands', team: 'Ridley Racing Team', category: 'men-elite', status: 'confirmed', yob: 1996, uciRank: 7, nationalOutfit: true, jersey: JERSEYS.ned },
  { id: 'me-van-der-haar', bib: 8, name: 'Lars van der Haar', countryCode: 'NED', countryName: 'Netherlands', team: 'Baloise Glowi Lions', category: 'men-elite', status: 'confirmed', yob: 1991, uciRank: 8, nationalOutfit: true, jersey: JERSEYS.ned },
  { id: 'me-ronhaar', bib: 9, name: 'Pim Ronhaar', countryCode: 'NED', countryName: 'Netherlands', team: 'Baloise Glowi Lions', category: 'men-elite', status: 'confirmed', yob: 2001, uciRank: 9, nationalOutfit: true, jersey: JERSEYS.ned },
  { id: 'me-aerts', bib: 10, name: 'Toon Aerts', countryCode: 'BEL', countryName: 'Belgium', team: 'Deschacht-Hens-FSP', category: 'men-elite', status: 'confirmed', yob: 1993, uciRank: 10, nationalOutfit: true, jersey: JERSEYS.bel },
  { id: 'me-vandeputte', bib: 11, name: 'Niels Vandeputte', countryCode: 'BEL', countryName: 'Belgium', team: 'Alpecin-Deceuninck', category: 'men-elite', status: 'confirmed', yob: 2000, uciRank: 11, nationalOutfit: true, jersey: JERSEYS.bel },
  { id: 'me-mason', bib: 12, name: 'Cameron Mason', countryCode: 'GBR', countryName: 'Great Britain', team: 'Cyclocross Reds', category: 'men-elite', status: 'confirmed', yob: 2000, uciRank: 12, nationalOutfit: true, jersey: JERSEYS.gbr },
  { id: 'me-orts', bib: 13, name: 'Felipe Orts', countryCode: 'ESP', countryName: 'Spain', team: 'Ridley Racing Team', category: 'men-elite', status: 'confirmed', yob: 1995, uciRank: 13, nationalOutfit: true, jersey: JERSEYS.esp },
  { id: 'me-kuhn', bib: 14, name: 'Kevin Kuhn', countryCode: 'SUI', countryName: 'Switzerland', team: 'Charles Liégeois Roastery CX', category: 'men-elite', status: 'confirmed', yob: 1998, uciRank: 14, nationalOutfit: true, jersey: JERSEYS.sui },
];
