export type DayId = 'fri' | 'sat' | 'sun';

export interface EventDay {
  id: DayId;
  dateIso: string;
  shortLabel: string;
  fullLabel: string;
}

export interface ScheduleItem {
  id: string;
  dayId: DayId;
  dateIso: string; // YYYY-MM-DD CET
  time: string; // HH:MM CET
  endTime?: string;
  title: string;
  subtitle: string;
  category: 'venue' | 'training' | 'race';
  highlight?: boolean;
  notes?: string;
}

export interface MapPOI {
  id: string;
  name: string;
  category: 'entrance' | 'course' | 'facility' | 'transit';
  lat: number;
  lng: number;
  description: string;
  badge?: string;
}

export interface TransitOption {
  id: string;
  mode: 'subway' | 'train' | 'bus' | 'walk' | 'car';
  title: string;
  summary: string;
  details: string[];
  linkLabel?: string;
  linkUrl?: string;
}

export interface DepartureHub {
  id: string;
  name: string;
  type: 'major-rail' | 'local-rail' | 'subway';
  lat: number;
  lng: number;
  walkMinutesFromPark: number;
  recommendedRoutes: {
    label: string;
    durationMinutes: number;
    steps: string;
    tag?: string;
  }[];
  notes: string;
}

export interface CourseOverlayBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export const EVENT_DAYS: EventDay[] = [
  { id: 'fri', dateIso: '2027-01-29', shortLabel: 'Fri 29 Jan', fullLabel: 'Friday, 29 January 2027' },
  { id: 'sat', dateIso: '2027-01-30', shortLabel: 'Sat 30 Jan', fullLabel: 'Saturday, 30 January 2027' },
  { id: 'sun', dateIso: '2027-01-31', shortLabel: 'Sun 31 Jan', fullLabel: 'Sunday, 31 January 2027' },
];

export const EVENT_META = {
  title: 'Ostend Cyclo-cross Worlds',
  officialName: '2027 UCI Cyclo-cross World Championships',
  dateIso: '2027-01-29',
  endDateIso: '2027-01-31',
  dateDisplay: '29–31 January 2027',
  timezone: 'CET (UTC+1)',
  venueName: 'Wellington Hippodrome & Beach, Ostend',
  venuePostcode: '8400 Oostende',
  venueCenter: { lat: 51.2249, lng: 2.9016 },
  firstEventTime: '08:30',
  firstRaceTime: '12:35',
  lastRaceEndTime: '16:20',
  subwayHours: 'Every 10–15 min (extra Worlds trams Sat & Sun)',
  officialLinks: {
    uci: 'https://www.uci.org/discipline/cyclo-cross/4V16254a025',
    ostend: 'https://www.ostend2027.com/en',
    course: 'https://www.ostend2027.com/en/course',
    deLijn: 'https://www.delijn.be/en/routeplanner/',
    nmbs: 'https://www.belgiantrain.be/en',
    visitOstend: 'https://www.visitoostende.be/en',
  },
  contacts: {
    generalEmail: 'info@ostend2027.com',
    parkTravelEmail: 'accessibility@ostend2027.com',
  },
};

/**
 * Default georeferenced WGS84 bounds for the official 2027 Ostend Worlds course map
 * (parcourskaart-wk-oostende-2027, north-up, 1400x1980).
 * Least-squares calibrated (<5m residual) against 7 OpenStreetMap street intersections.
 */
export const DEFAULT_COURSE_BOUNDS: CourseOverlayBounds = {
  south: 51.220812,
  west: 2.897162,
  north: 51.228933,
  east: 2.906294,
};

export const SCHEDULE: ScheduleItem[] = [
  // Friday 29 January 2027
  {
    id: 'fri-doors',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '08:30',
    endTime: '09:00',
    title: 'Gates Open',
    subtitle: 'Wellington Hippodrome & Beach spectator zones open',
    category: 'venue',
    notes: 'Friday tickets €6 presale (€8 on the gate); children up to 12 enter free with a zero-cost ticket.',
  },
  {
    id: 'fri-train-am',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '09:00',
    endTime: '11:00',
    title: 'Official Training',
    subtitle: 'Course reconnaissance across the Hippodrome, bridges, and beach sand',
    category: 'training',
  },
  {
    id: 'fri-school',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '11:05',
    endTime: '12:00',
    title: 'Side Event — School Challenge',
    subtitle: 'Local Ostend & Flanders youth cyclo-cross showcase',
    category: 'training',
  },
  {
    id: 'fri-relay',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '12:35',
    endTime: '13:30',
    title: 'UCI Mixed Team Relay',
    subtitle: 'World Championship 6-rider national team relay',
    category: 'race',
    highlight: true,
    notes: 'First rainbow jerseys of the weekend! Podium ceremony follows at Wellington Hippodrome.',
  },
  {
    id: 'fri-para',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '14:15',
    endTime: '15:15',
    title: 'Belgian Championships (G-Cycling)',
    subtitle: 'Athletes with intellectual impairment and autism on the Worlds circuit',
    category: 'training',
  },
  {
    id: 'fri-train-pm',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '15:30',
    endTime: '16:30',
    title: 'Official Training',
    subtitle: 'Final Friday reconnaissance before Saturday championship races',
    category: 'training',
  },

  // Saturday 30 January 2027
  {
    id: 'sat-doors',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '08:30',
    endTime: '09:00',
    title: 'Gates Open',
    subtitle: 'Wellington Hippodrome & Beach entrances open',
    category: 'venue',
    notes: 'Allow extra time for Kusttram crowds and entrance checks. Download your digital ticket in advance.',
  },
  {
    id: 'sat-train-am',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '09:00',
    endTime: '10:45',
    title: 'Official Training',
    subtitle: 'Morning course reconnaissance and beach-sand line checks',
    category: 'training',
  },
  {
    id: 'sat-wj',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '11:05',
    endTime: '11:45',
    title: "Women's Junior World Championship",
    subtitle: 'UCI Cyclo-cross World Championships — U19 Women (~40 min)',
    category: 'race',
    highlight: true,
    notes: 'Defending 2026 champion: Barbora Bukovská (CZE).',
  },
  {
    id: 'sat-train-mid',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '11:45',
    endTime: '12:50',
    title: 'Official Training',
    subtitle: 'Course reconnaissance between Junior and U23 races',
    category: 'training',
  },
  {
    id: 'sat-mu23',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '13:10',
    endTime: '14:00',
    title: "Men's Under 23 World Championship",
    subtitle: 'UCI Cyclo-cross World Championships — U23 Men (~50 min)',
    category: 'race',
    highlight: true,
    notes: 'Defending 2026 champion: Aaron Dockx (BEL).',
  },
  {
    id: 'sat-train-pm',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '14:00',
    endTime: '14:50',
    title: 'Official Training — Elite Women',
    subtitle: 'Final warm-up and line inspection before the Women Elite race',
    category: 'training',
  },
  {
    id: 'race-women',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '15:10',
    endTime: '16:10',
    title: "Women's Elite World Championship",
    subtitle: 'UCI Cyclo-cross World Championships (~50 min)',
    category: 'race',
    highlight: true,
    notes: 'Saturday headline race! Defending 2026 champion: Lucinda Brand (NED). Podium follows at Wellington Hippodrome.',
  },

  // Sunday 31 January 2027
  {
    id: 'sun-doors',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '08:30',
    endTime: '09:00',
    title: 'Gates Open',
    subtitle: 'Peak crowd day — arrive early for bridge and beach viewing spots',
    category: 'venue',
    notes: 'Extra NMBS trains and De Lijn Kusttrams operate throughout Sunday.',
  },
  {
    id: 'sun-train-am',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '09:00',
    endTime: '10:45',
    title: 'Official Training',
    subtitle: 'Morning reconnaissance on the Sunday course',
    category: 'training',
  },
  {
    id: 'sun-mj',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '11:05',
    endTime: '11:45',
    title: "Men's Junior World Championship",
    subtitle: 'UCI Cyclo-cross World Championships — U19 Men (~40 min)',
    category: 'race',
    highlight: true,
    notes: 'Defending 2026 champion: Delano Heeren (NED).',
  },
  {
    id: 'sun-train-mid',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '11:45',
    endTime: '12:50',
    title: 'Official Training',
    subtitle: 'Midday course reconnaissance window',
    category: 'training',
  },
  {
    id: 'sun-wu23',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '13:10',
    endTime: '14:00',
    title: "Women's Under 23 World Championship",
    subtitle: 'UCI Cyclo-cross World Championships — U23 Women (~45 min)',
    category: 'race',
    highlight: true,
    notes: 'Defending 2026 champion: Leonie Bentveld (NED).',
  },
  {
    id: 'sun-train-pm',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '14:00',
    endTime: '14:50',
    title: 'Official Training — Elite Men',
    subtitle: 'Final warm-up before the Men Elite World Championship',
    category: 'training',
  },
  {
    id: 'race-men',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '15:10',
    endTime: '16:20',
    title: "Men's Elite World Championship",
    subtitle: 'UCI Cyclo-cross World Championships (~60 min)',
    category: 'race',
    highlight: true,
    notes: 'Main event! Defending 2026 champion: Mathieu van der Poel (NED). Rainbow jersey ceremony follows immediately after the finish.',
  },
];

export const MAP_POIS: MapPOI[] = [
  // Entrances
  {
    id: 'ent-astridlaan',
    name: 'Koningin Astridlaan Main Entrance',
    category: 'entrance',
    lat: 51.2252,
    lng: 2.9020,
    description: 'Primary spectator entrance near Sportstraat and the Royal Galleries.',
    badge: 'Entrance',
  },
  {
    id: 'ent-renbaan',
    name: 'Renbaan / Tram Entrance',
    category: 'entrance',
    lat: 51.2224,
    lng: 2.8986,
    description: 'Closest entrance to Oostende Renbaan Kusttram stop and Wellington Racecourse.',
    badge: 'Entrance',
  },
  {
    id: 'ent-beach',
    name: 'Beach & Thermae Palace Access',
    category: 'entrance',
    lat: 51.2261,
    lng: 2.9022,
    description: 'Seafront access along the Koning Boudewijnpromenade overlooking the beach sand loop.',
    badge: 'Beach Access',
  },

  // Course highlights
  {
    id: 'start',
    name: 'Start Line',
    category: 'course',
    lat: 51.2246,
    lng: 2.9002,
    description: 'Start straight on the northern side of Wellington Racecourse.',
    badge: 'Start',
  },
  {
    id: 'finish',
    name: 'Finish Line & Podium',
    category: 'course',
    lat: 51.2235,
    lng: 2.8993,
    description: 'Finish straight inside Wellington Racecourse with VIP Tribune and rainbow jersey podium.',
    badge: 'Finish / Podium',
  },
  {
    id: 'pits',
    name: 'Technical Pit Area',
    category: 'course',
    lat: 51.2225,
    lng: 2.8992,
    description: 'Double-sided pit lane for bike changes and pressure washers inside the Hippodrome.',
    badge: 'Pits',
  },
  {
    id: 'beach-fanzone',
    name: 'Beach Area & Fan Zone',
    category: 'course',
    lat: 51.2270,
    lng: 2.9025,
    description: 'Deep North Sea sand section and beachside spectator Fan Zone near Thermae Palace.',
    badge: 'Beach',
  },
  {
    id: 'sandhill',
    name: 'Sandhill & Royal Galleries',
    category: 'course',
    lat: 51.2276,
    lng: 2.9045,
    description: 'Steep sandhill climb at the eastern end of the beach loop before returning along the Royal Galleries.',
    badge: 'Sandhill',
  },

  // Facilities
  {
    id: 'fanzone-hippo',
    name: 'Hippodrome Fan Zone & Planks',
    category: 'facility',
    lat: 51.2229,
    lng: 2.9014,
    description: 'Infield Fan Zone beside the barriers/planks, big screen, food stalls, and beer tent.',
    badge: 'Fan Zone',
  },
  {
    id: 'vip-tribune',
    name: 'VIP Area & Tribune',
    category: 'facility',
    lat: 51.2241,
    lng: 2.8989,
    description: 'Main grandstand overlooking the start/finish and Hippodrome bridges.',
    badge: 'Grandstand',
  },

  // Nearby Transit Stations
  {
    id: 'st-koninginnelaan',
    name: 'Oostende Koninginnelaan (Kusttram)',
    category: 'transit',
    lat: 51.2262,
    lng: 2.9060,
    description: 'De Lijn Coastal Tram stop near the Royal Galleries (~5 min walk to course).',
    badge: 'Kusttram',
  },
  {
    id: 'st-renbaan',
    name: 'Oostende Renbaan (Kusttram)',
    category: 'transit',
    lat: 51.2219,
    lng: 2.8980,
    description: 'De Lijn Coastal Tram stop right beside Wellington Racecourse (~4 min walk).',
    badge: 'Kusttram',
  },
  {
    id: 'st-oostende',
    name: 'Station Oostende (NMBS)',
    category: 'transit',
    lat: 51.2282,
    lng: 2.9254,
    description: 'Main Belgian Rail terminus (IC trains to Bruges, Ghent, Brussels, Antwerp) + Kusttram Platform 1.',
    badge: 'Rail',
  },
];

export const ARRIVAL_TRANSIT_GUIDE: TransitOption[] = [
  {
    id: 'subway',
    mode: 'subway',
    title: 'De Lijn Kusttram (Coastal Tram)',
    summary: 'Fastest link from Station Oostende & coastal towns — stops right beside the course.',
    details: [
      'From Station Oostende, board at Tram Platform 1 heading toward De Panne (6–8 min ride).',
      'Oostende Koninginnelaan — ~5 min walk along the Royal Galleries to the main & beach entrances.',
      'Oostende Renbaan — ~4 min walk to the western Hippodrome entrance.',
      'Pay via contactless bank card on board, the De Lijn app, or station ticket machines.',
    ],
    linkLabel: 'De Lijn route planner',
    linkUrl: EVENT_META.officialLinks.deLijn,
  },
  {
    id: 'train',
    mode: 'train',
    title: 'NMBS / SNCB train',
    summary: 'Direct InterCity (IC) trains to Station Oostende from Bruges (15m), Ghent (40m), and Brussels (1h15).',
    details: [
      'Station Oostende sits right by the harbour with immediate Kusttram connections outside the front doors.',
      'Check NMBS Weekend Ticket (50% off return fares) for Saturday & Sunday travel.',
      'Eurostar arrivals at Brussels-Midi connect directly onto the hourly Ostend IC line.',
    ],
    linkLabel: 'NMBS / SNCB Timetables',
    linkUrl: EVENT_META.officialLinks.nmbs,
  },
  {
    id: 'bus',
    mode: 'bus',
    title: 'Local De Lijn buses & shuttles',
    summary: 'City bus lines and event Park & Ride shuttles serve the Hippodrome corridor.',
    details: [
      'Local De Lijn lines stop along Torhoutsesteenweg and Nieuwpoortsesteenweg (5–8 min walk).',
      'Dedicated Worlds Park & Ride shuttle buses operate on Saturday and Sunday.',
    ],
  },
  {
    id: 'walk-cycle',
    mode: 'walk',
    title: 'Walk the Royal Galleries or cycle',
    summary: '~25 min flat seafront walk from Station Oostende; guarded bike parking at venue.',
    details: [
      'Walk west along the Zeedijk promenade and covered Royal Galleries straight to Thermae Palace.',
      'Free guarded bicycle parking near the Wellington Hippodrome entrance.',
    ],
  },
  {
    id: 'car',
    mode: 'car',
    title: 'Park and Ride / car parks (no on-site parking)',
    summary: 'A10 motorway into Ostend; follow event P+R signs — Koningin Astridlaan is closed near the course.',
    details: [
      'No general spectator car parking at Wellington Hippodrome due to course bridges and road closures.',
      'Use peripheral Park & Ride car parks with shuttle/Kusttram connections, or city centre car parks (Parking Kursaal, Parking Zeedijk, Parking Station).',
    ],
  },
];

export const DEPARTURE_HUBS: DepartureHub[] = [
  {
    id: 'station-oostende',
    name: 'Station Oostende (NMBS Main Rail)',
    type: 'major-rail',
    lat: 51.2282,
    lng: 2.9254,
    walkMinutesFromPark: 26,
    notes: 'Direct IC trains to Bruges, Ghent Sint-Pieters, Brussels-Midi (Eurostar), Brussels Airport, and Antwerp.',
    recommendedRoutes: [
      {
        label: 'Kusttram (Koninginnelaan → Station Oostende)',
        durationMinutes: 14,
        steps: 'Walk 5 min east to Koninginnelaan tram stop → eastbound Kusttram toward Knokke (7 min).',
        tag: 'Fastest',
      },
      {
        label: 'Walk via Royal Galleries & Zeedijk',
        durationMinutes: 26,
        steps: 'Flat 2.1 km seafront walk east along the promenade — avoids post-race tram queues after the Elite finishes.',
        tag: 'Queue-Free',
      },
    ],
  },
  {
    id: 'bruges-station',
    name: 'Bruges (Brugge Station)',
    type: 'major-rail',
    lat: 51.1976,
    lng: 3.2178,
    walkMinutesFromPark: 35,
    notes: 'Popular Worlds accommodation base — 15 min direct IC train from Station Oostende (every 30 min).',
    recommendedRoutes: [
      {
        label: 'Kusttram → Station Oostende → IC Train',
        durationMinutes: 35,
        steps: 'Kusttram to Station Oostende (8 min) → direct NMBS IC train to Brugge (15 min).',
        tag: 'Direct Rail',
      },
    ],
  },
  {
    id: 'tram-koninginnelaan',
    name: 'Oostende Koninginnelaan (Kusttram East)',
    type: 'subway',
    lat: 51.2262,
    lng: 2.9060,
    walkMinutesFromPark: 5,
    notes: 'Nearest eastbound Kusttram stop for Station Oostende, Bredene, De Haan, Blankenberge, and Knokke.',
    recommendedRoutes: [
      {
        label: 'Walk east via Koningin Astridlaan',
        durationMinutes: 5,
        steps: 'Exit via the Main Entrance and walk 350m east past the Royal Galleries.',
        tag: 'Nearest Tram',
      },
    ],
  },
  {
    id: 'tram-renbaan',
    name: 'Oostende Renbaan (Kusttram West)',
    type: 'subway',
    lat: 51.2219,
    lng: 2.8980,
    walkMinutesFromPark: 4,
    notes: 'Nearest westbound Kusttram stop for Mariakerke, Middelkerke, Nieuwpoort, Koksijde, and De Panne.',
    recommendedRoutes: [
      {
        label: 'Walk via Renbaan West Exit',
        durationMinutes: 4,
        steps: 'Exit via the western Hippodrome gate directly onto the coastal tram stop.',
      },
    ],
  },
  {
    id: 'brussels-midi',
    name: 'Brussels-Midi / Zuid (Eurostar Hub)',
    type: 'major-rail',
    lat: 50.8357,
    lng: 4.3366,
    walkMinutesFromPark: 95,
    notes: 'Direct hourly IC trains from Station Oostende to Brussels-Midi for Eurostar and Brussels Airport.',
    recommendedRoutes: [
      {
        label: 'Kusttram → Station Oostende → IC Train',
        durationMinutes: 95,
        steps: 'Kusttram to Station Oostende → direct IC train via Bruges & Ghent to Brussels-Midi (~1h 15m).',
      },
    ],
  },
];

export interface FoodVendor {
  name: string;
  item: string;
  website?: string;
  placesQuery: string;
}

export const FOOD_VENDORS: {
  savoury: FoodVendor[];
  sweetAndCoffee: FoodVendor[];
  barsNote: string;
} = {
  savoury: [
    { name: 'Frituur & Stoofvlees Village', item: 'Double-fried Belgian frites & beef stew', placesQuery: 'Frituur Oostende' },
    { name: 'Ostend Shrimp Croquettes', item: 'Classic garnaalkroketten', placesQuery: 'Garnaalkroketten Oostende' },
    { name: 'Braadworst & Burger Grill', item: 'Hot cyclocross-classic sausages & burgers', placesQuery: 'Wellingtonrenbaan Oostende' },
    { name: 'Warm Soup & Sandwiches', item: 'Hot tomato soup & croque-monsieur', placesQuery: 'Koningin Astridlaan Oostende cafe' },
  ],
  sweetAndCoffee: [
    { name: 'Luikse Wafels', item: 'Warm Liège waffles & hot chocolate', placesQuery: 'Wafels Oostende' },
    { name: 'Coffee & Glühwein Bar', item: 'Espresso, spiced mulled wine & jenever', placesQuery: 'Specialty coffee Oostende' },
    { name: 'Smoutebollen Stall', item: 'Freshly fried Flemish winter doughnuts', placesQuery: 'Smoutebollen Oostende' },
  ],
  barsNote:
    'Bars and food stalls across the Fan Zone are cashless (Bancontact, Visa, Mastercard, Apple/Google Pay) with reusable cup deposits.',
};

export const PROHIBITED_ITEMS = [
  'Glass bottles, cans, and outside alcohol',
  'Pyrotechnics, flares, smoke bombs, and fireworks',
  'Air horns, megaphones, and amplified sound systems',
  'Drones and remote-controlled aircraft',
  'Weapons, knives, multi-tools, and sharp objects',
  'Large suitcases or oversized luggage',
  'Metal or hard-plastic flagpoles',
  'Laser pointers and spray paint cans',
  'Bikes and e-scooters inside spectator zones (use free bike park)',
  'Pets inside crowded enclosures (assistance dogs welcome)',
];
