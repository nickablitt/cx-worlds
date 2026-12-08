export type DayId = 'fri' | 'sat' | 'sun';

export interface EventDay {
  id: DayId;
  dateIso: string;
  shortLabel: string;
  fullLabel: string;
  summary: string;
}

export interface ScheduleItem {
  id: string;
  dayId: DayId;
  dateIso: string; // YYYY-MM-DD
  time: string; // HH:MM CET (UTC+1)
  endTime?: string;
  title: string;
  subtitle: string;
  category: 'venue' | 'training' | 'race' | 'side-event';
  highlight?: boolean;
  notes?: string;
  startListCategory?: 'women-elite' | 'men-elite';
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
  mode: 'tram' | 'train' | 'bus' | 'walk' | 'car';
  title: string;
  summary: string;
  details: string[];
  linkLabel?: string;
  linkUrl?: string;
}

export interface DepartureHub {
  id: string;
  name: string;
  type: 'major-rail' | 'local-rail' | 'tram';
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

export interface FoodVendor {
  name: string;
  item: string;
  website?: string;
  placesQuery: string;
}

export const EVENT_DAYS: EventDay[] = [
  {
    id: 'fri',
    dateIso: '2027-01-29',
    shortLabel: 'Fri 29 Jan',
    fullLabel: 'Friday, 29 January 2027',
    summary: 'Mixed Team Relay & Official Training',
  },
  {
    id: 'sat',
    dateIso: '2027-01-30',
    shortLabel: 'Sat 30 Jan',
    fullLabel: 'Saturday, 30 January 2027',
    summary: 'Women Junior, Men U23 & Women Elite',
  },
  {
    id: 'sun',
    dateIso: '2027-01-31',
    shortLabel: 'Sun 31 Jan',
    fullLabel: 'Sunday, 31 January 2027',
    summary: 'Men Junior, Women U23 & Men Elite',
  },
];

export const EVENT_META = {
  title: 'Ostend Cyclo-cross Worlds',
  officialName: '2027 UCI Cyclo-cross World Championships',
  startDateIso: '2027-01-29',
  endDateIso: '2027-01-31',
  dateDisplay: '29–31 January 2027',
  timezone: 'CET (UTC+1)',
  ianaTimezone: 'Europe/Brussels',
  venueName: 'Wellington Hippodrome & Beach, Ostend',
  venueShortName: 'Wellington Hippodrome',
  venueAddress: 'Koningin Astridlaan 10, 8400 Oostende',
  venueCenter: { lat: 51.2244, lng: 2.9032 },
  kusttramHours: 'Every 10–15 min (extra Worlds trams Sat & Sun)',
  officialLinks: {
    website: 'https://www.ostend2027.com',
    uci: 'https://www.uci.org/discipline/cyclo-cross/4V16254a025',
    deLijn: 'https://www.delijn.be/en/routeplanner/',
    nmbs: 'https://www.belgiantrain.be/en',
    visitOstend: 'https://www.visitoostende.be/en',
    flandersClassics: 'https://www.flandersclassics.be/en',
  },
  contacts: {
    generalEmail: 'info@ostend2027.com',
    accessibilityEmail: 'accessibility@ostend2027.com',
  },
};

/**
 * Default georeferenced WGS84 bounds for the official 2027 Ostend Worlds course map
 * (parcourskaart-wk-oostende-2027, north-up, 1400x1980).
 * Least-squares calibrated (<5m residual) against 7 OpenStreetMap street intersections:
 * Sportstraat x Koningin Astridlaan, Sportstraat x Wellingtonstraat,
 * Maria Theresiastraat x Wellingtonstraat, Velodroomstraat x Maria Theresiastraat,
 * Sportstraat x Velodroomstraat, Nieuwpoortsesteenweg x Heilig-Hartlaan,
 * and Sportstraat x Nieuwpoortsesteenweg.
 */
export const DEFAULT_COURSE_BOUNDS: CourseOverlayBounds = {
  south: 51.220812,
  west: 2.897162,
  north: 51.228933,
  east: 2.906294,
};

export const COURSE_TRACK_BOUNDS: [[number, number], [number, number]] = [
  [51.2215, 2.8976],
  [51.2283, 2.9056],
];

export const COURSE_TRACK_CENTER: [number, number] = [51.2249, 2.9016];

export const SCHEDULE: ScheduleItem[] = [
  // FRIDAY 29 JANUARY 2027
  {
    id: 'fri-doors',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '08:30',
    endTime: '09:00',
    title: 'Venue Gates Open',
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
    title: 'Official Course Training',
    subtitle: 'All nations test the Hippodrome turf, bridges, and North Sea beach sand',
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
    category: 'side-event',
  },
  {
    id: 'fri-relay',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '12:35',
    endTime: '13:30',
    title: 'UCI Mixed Team Relay',
    subtitle: 'World Championship 6-rider national relay (Junior, U23 & Elite)',
    category: 'race',
    highlight: true,
    notes: 'First rainbow jerseys of the weekend! Fast, tactical one-lap-per-rider format followed by podium.',
  },
  {
    id: 'fri-belgian-para',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '14:15',
    endTime: '15:15',
    title: 'Belgian Championships (G-Cycling)',
    subtitle: 'Athletes with intellectual impairment and autism on the Worlds circuit',
    category: 'side-event',
  },
  {
    id: 'fri-train-pm',
    dayId: 'fri',
    dateIso: '2027-01-29',
    time: '15:30',
    endTime: '16:30',
    title: 'Official Afternoon Training',
    subtitle: 'Final Friday reconnaissance before Saturday championship races',
    category: 'training',
  },

  // SATURDAY 30 JANUARY 2027
  {
    id: 'sat-doors',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '08:30',
    endTime: '09:00',
    title: 'Venue Gates Open',
    subtitle: 'Allow extra time for Kusttram crowds and entrance security checks',
    category: 'venue',
    notes: 'Download your digital ticket in advance. Re-entry rules apply at main gates.',
  },
  {
    id: 'sat-train-am',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '09:00',
    endTime: '10:45',
    title: 'Official Training',
    subtitle: 'Morning course warm-up and beach-sand line checks',
    category: 'training',
  },
  {
    id: 'sat-wj',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '11:05',
    endTime: '11:45',
    title: 'Women Junior World Championship',
    subtitle: 'UCI Rainbow Jersey race — U19 Women (~40 min)',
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
    subtitle: 'Course open between Women Junior and Men U23 races',
    category: 'training',
  },
  {
    id: 'sat-mu23',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '13:10',
    endTime: '14:00',
    title: 'Men Under 23 World Championship',
    subtitle: 'UCI Rainbow Jersey race — U23 Men (~50 min)',
    category: 'race',
    highlight: true,
    notes: 'Defending 2026 champion: Aaron Dockx (BEL). Expect fierce Belgian-Dutch duels on the beach.',
  },
  {
    id: 'sat-train-pm',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '14:00',
    endTime: '14:50',
    title: 'Official Training — Elite Women',
    subtitle: 'Final line inspection as tide and wind shift along the North Sea beach',
    category: 'training',
  },
  {
    id: 'sat-we',
    dayId: 'sat',
    dateIso: '2027-01-30',
    time: '15:10',
    endTime: '16:10',
    title: 'Women Elite World Championship',
    subtitle: 'UCI Rainbow Jersey main event (~50 min)',
    category: 'race',
    highlight: true,
    startListCategory: 'women-elite',
    notes: 'Saturday headline race! Defending 2026 champion: Lucinda Brand (NED). Podium ceremony follows at Wellington Hippodrome.',
  },

  // SUNDAY 31 JANUARY 2027
  {
    id: 'sun-doors',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '08:30',
    endTime: '09:00',
    title: 'Venue Gates Open',
    subtitle: 'Peak crowd day — arrive early for prime bridge and beach viewing spots',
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
    subtitle: 'Morning reconnaissance on the chewed-up Sunday sand and turf',
    category: 'training',
  },
  {
    id: 'sun-mj',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '11:05',
    endTime: '11:45',
    title: 'Men Junior World Championship',
    subtitle: 'UCI Rainbow Jersey race — U19 Men (~40 min)',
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
    title: 'Women Under 23 World Championship',
    subtitle: 'UCI Rainbow Jersey race — U23 Women (~45 min)',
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
    id: 'sun-me',
    dayId: 'sun',
    dateIso: '2027-01-31',
    time: '15:10',
    endTime: '16:20',
    title: 'Men Elite World Championship',
    subtitle: 'UCI Rainbow Jersey finale (~60 min)',
    category: 'race',
    highlight: true,
    startListCategory: 'men-elite',
    notes: 'Championship finale! Defending 2026 champion: Mathieu van der Poel (NED). Rainbow jersey ceremony immediately after the finish.',
  },
];

export const MAP_POIS: MapPOI[] = [
  // Entrances
  {
    id: 'ent-astridlaan',
    name: 'Koningin Astridlaan Main Entrance',
    category: 'entrance',
    lat: 51.2248,
    lng: 2.9056,
    description: 'Primary spectator entrance beside the Royal Galleries. Best access for the Grandstand, Finish, and Fan Zone.',
    badge: 'Main Entrance',
  },
  {
    id: 'ent-renbaan',
    name: 'Renbaan / Tram Entrance (West)',
    category: 'entrance',
    lat: 51.2224,
    lng: 2.8994,
    description: 'Closest entrance to Oostende Renbaan Kusttram stop and western Hippodrome viewing banks.',
    badge: 'Entrance',
  },
  {
    id: 'ent-beach',
    name: 'Beach & Thermae Palace Access',
    category: 'entrance',
    lat: 51.2261,
    lng: 2.9021,
    description: 'Direct seafront access along the Zeedijk promenade overlooking the North Sea sand loop and bridge.',
    badge: 'Beach Access',
  },
  {
    id: 'ent-accessible',
    name: 'Accessible Entrance & Viewing',
    category: 'entrance',
    lat: 51.2239,
    lng: 2.9061,
    description: 'Step-free entrance near Wellington Hippodrome main pavilion with dedicated elevated viewing platform.',
    badge: 'Accessible',
  },

  // Course highlights
  {
    id: 'start-finish',
    name: 'Start / Finish Straight & Podium',
    category: 'course',
    lat: 51.2237,
    lng: 2.9044,
    description: 'Wide tarmac/grass finish straight in front of the Wellington Hippodrome grandstand and rainbow jersey podium.',
    badge: 'Finish / Podium',
  },
  {
    id: 'iconic-bridge',
    name: 'Koningin Astridlaan Crossing Bridge',
    category: 'course',
    lat: 51.2252,
    lng: 2.9016,
    description: 'Steep 21% elevated wooden bridge carrying riders over the coastal boulevard and tram tracks onto the beach.',
    badge: 'Iconic Bridge',
  },
  {
    id: 'beach-sand',
    name: 'North Sea Beach Sand Section',
    category: 'course',
    lat: 51.2267,
    lng: 2.8988,
    description: 'Signature deep-sand coastal loop along the North Sea waterline — decisive running and riding trenches.',
    badge: 'Beach Sand',
  },
  {
    id: 'pits',
    name: 'Double-Sided Technical Pits',
    category: 'course',
    lat: 51.2229,
    lng: 2.9022,
    description: 'High-speed bike changes and pressure washers inside the Hippodrome infield to clear coastal sand.',
    badge: 'Pits',
  },
  {
    id: 'infield-banks',
    name: 'Hippodrome Infield & Big Screen',
    category: 'course',
    lat: 51.2227,
    lng: 2.9049,
    description: 'Technical off-camber turns and sweeping grass straights with panoramic big-screen coverage.',
    badge: 'Big Screen',
  },

  // Facilities
  {
    id: 'fan-zone',
    name: 'Worlds Fan Zone, Expo & Beer Tent',
    category: 'facility',
    lat: 51.2233,
    lng: 2.9062,
    description: 'Official merchandise, Belgian food & beer village, giant screens, live DJs, and spectator toilets.',
    badge: 'Fan Zone',
  },
  {
    id: 'box-office',
    name: 'Box Office & Free Bike Parking',
    category: 'facility',
    lat: 51.2244,
    lng: 2.9067,
    description: 'On-site ticket office, accreditation pickup, and guarded spectator bicycle parking.',
    badge: 'Box Office',
  },
  {
    id: 'first-aid',
    name: 'First Aid & Medical Post',
    category: 'facility',
    lat: 51.2242,
    lng: 2.9036,
    description: 'Belgian Red Cross (Rode Kruis) medical station near the main grandstand.',
    badge: 'First Aid',
  },

  // Nearby Transit
  {
    id: 'tram-renbaan',
    name: 'Oostende Renbaan (Kusttram)',
    category: 'transit',
    lat: 51.2219,
    lng: 2.8980,
    description: 'De Lijn Coastal Tram stop right beside the Hippodrome (~4 min walk to west entrance).',
    badge: 'Kusttram',
  },
  {
    id: 'tram-koninginnelaan',
    name: 'Oostende Koninginnelaan (Kusttram)',
    category: 'transit',
    lat: 51.2267,
    lng: 2.9072,
    description: 'Coastal Tram stop near the Royal Galleries & Thermae Palace (~5 min walk to main & beach entrances).',
    badge: 'Kusttram',
  },
  {
    id: 'station-oostende',
    name: 'Station Oostende (NMBS / Rail)',
    category: 'transit',
    lat: 51.2282,
    lng: 2.9254,
    description: 'Main Belgian railway terminus (IC trains to Bruges, Ghent, Brussels, Antwerp) + Kusttram Platform 1.',
    badge: 'Rail Hub',
  },
];

export const ARRIVAL_TRANSIT_GUIDE: TransitOption[] = [
  {
    id: 'kusttram',
    mode: 'tram',
    title: 'De Lijn Kusttram (Coastal Tram)',
    summary: 'Fastest link from Station Oostende & coastal towns — stops right at the course.',
    details: [
      'From Station Oostende, board at Tram Platform 1 heading toward De Panne (6–8 min ride).',
      'Oostende Koninginnelaan — ~5 min walk along the covered Royal Galleries to Main & Beach entrances.',
      'Oostende Renbaan — ~4 min walk to the western Hippodrome entrance.',
      'Pay via contactless bank card on board, the De Lijn app, or station ticket machines.',
    ],
    linkLabel: 'De Lijn Route Planner',
    linkUrl: EVENT_META.officialLinks.deLijn,
  },
  {
    id: 'nmbs-train',
    mode: 'train',
    title: 'NMBS / SNCB Train to Station Oostende',
    summary: 'Direct InterCity (IC) trains from Bruges (15m), Ghent (40m), Brussels (1h15), and Antwerp (1h45).',
    details: [
      'Station Oostende sits right by the harbour with immediate Kusttram connections outside the main doors.',
      'Check NMBS Weekend Ticket (50% off return fares Fri evening–Sun) or Event Train offers.',
      'International visitors via Eurostar to Brussels-Midi connect directly onto the Ostend IC line.',
    ],
    linkLabel: 'NMBS / SNCB Timetables',
    linkUrl: EVENT_META.officialLinks.nmbs,
  },
  {
    id: 'walk-cycle',
    mode: 'walk',
    title: 'Walk the Royal Galleries or Cycle',
    summary: 'Scenic 25 min flat seafront walk from Station Oostende; guarded bike parking at venue.',
    details: [
      'Walk west along the Zeedijk promenade and sheltered Royal Galleries (Koninklijke Gaanderijen) straight to Thermae Palace.',
      'Free guarded spectator bicycle parking near the Wellington Hippodrome entrance.',
      'Blue-bike rental stations are located at Station Oostende.',
    ],
  },
  {
    id: 'bus',
    mode: 'bus',
    title: 'Local De Lijn Buses & Event Shuttles',
    summary: 'Local Ostend city buses and dedicated Worlds Park & Ride shuttles.',
    details: [
      'De Lijn city lines serve Koningin Astridlaan and Torhoutsesteenweg with stops 5–8 min from the Hippodrome.',
      'Dedicated Worlds shuttle buses connect peripheral Park & Ride car parks on Saturday and Sunday.',
    ],
  },
  {
    id: 'car',
    mode: 'car',
    title: 'Driving & Park and Ride (No On-Site Parking)',
    summary: 'A10 motorway into Ostend; follow event P+R signage — Koningin Astridlaan is closed near the venue.',
    details: [
      'No general spectator car parking at Wellington Hippodrome due to course bridges and road closures.',
      'Use designated Park & Ride zones on the outskirts of Ostend (e.g. Oosteroever / Maria Hendrikapark / Airport corridor) with shuttle or Kusttram transfer.',
      'City centre underground car parks (Parking Kursaal, Parking Zeedijk, Parking Station) are a 15–25 min walk or short tram ride away.',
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
        steps: 'Exit via Main or Beach gate → 5 min walk to Koninginnelaan tram stop → eastbound tram toward Knokke (7 min).',
        tag: 'Fastest',
      },
      {
        label: 'Walk via Royal Galleries & Zeedijk',
        durationMinutes: 26,
        steps: 'Flat 2.1 km coastal walk east along the promenade and harbour — beats post-race tram queues after the Elite finishes.',
        tag: 'Queue-Free',
      },
    ],
  },
  {
    id: 'tram-koninginnelaan',
    name: 'Oostende Koninginnelaan (Kusttram East)',
    type: 'tram',
    lat: 51.2267,
    lng: 2.9072,
    walkMinutesFromPark: 5,
    notes: 'Best Kusttram stop for heading east toward Ostend city centre, Station Oostende, Bredene, De Haan, and Knokke.',
    recommendedRoutes: [
      {
        label: 'Walk east along Koningin Astridlaan',
        durationMinutes: 5,
        steps: 'Exit via Main Entrance and walk 350m east past the Royal Galleries.',
        tag: 'Nearest Tram',
      },
    ],
  },
  {
    id: 'tram-renbaan',
    name: 'Oostende Renbaan (Kusttram West)',
    type: 'tram',
    lat: 51.2219,
    lng: 2.8980,
    walkMinutesFromPark: 4,
    notes: 'Best Kusttram stop for heading west toward Mariakerke, Middelkerke, Nieuwpoort, Koksijde, and De Panne.',
    recommendedRoutes: [
      {
        label: 'Walk via Renbaan West Exit',
        durationMinutes: 4,
        steps: 'Exit via the western Hippodrome gate directly onto the coastal tram stop.',
        tag: 'Westbound',
      },
    ],
  },
  {
    id: 'bruges-station',
    name: 'Bruges (Brugge Station)',
    type: 'major-rail',
    lat: 51.1976,
    lng: 3.2178,
    walkMinutesFromPark: 15,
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
    id: 'brussels-midi',
    name: 'Brussels-Midi / Zuid (Eurostar Hub)',
    type: 'major-rail',
    lat: 50.8357,
    lng: 4.3366,
    walkMinutesFromPark: 75,
    notes: 'Direct hourly IC trains from Station Oostende to Brussels-Midi for Eurostar (London/Paris) and Brussels Airport.',
    recommendedRoutes: [
      {
        label: 'Kusttram → Station Oostende → IC Train',
        durationMinutes: 95,
        steps: 'Kusttram to Station Oostende → direct IC train via Bruges & Ghent to Brussels-Midi (~1h 15m).',
        tag: 'International',
      },
    ],
  },
];

export const FOOD_VENDORS: {
  savoury: FoodVendor[];
  sweetAndCoffee: FoodVendor[];
  barsNote: string;
} = {
  savoury: [
    {
      name: 'Frituur & Stoofvlees Village',
      item: 'Double-fried Belgian frites, beef stew & mayo',
      placesQuery: 'Frituur Oostende Zeedijk',
    },
    {
      name: 'Ostend Shrimp Croquettes',
      item: 'Classic garnaalkroketten with fried parsley',
      placesQuery: 'Garnaalkroketten Oostende',
    },
    {
      name: 'Braadworst & Currywurst Grill',
      item: 'Hot cyclocross-classic sausages & burgers',
      placesQuery: 'Wellingtonrenbaan Oostende',
    },
    {
      name: 'Warm Soup & Artisan Sandwiches',
      item: 'Hot tomato soup, croque-monsieur & wraps',
      placesQuery: 'Koningin Astridlaan Oostende cafe',
    },
    {
      name: 'Wood-Fired Flatbreads & Pasta',
      item: 'Hot pasta cups and stone-baked pizzas',
      placesQuery: 'Italian restaurant Oostende',
    },
  ],
  sweetAndCoffee: [
    {
      name: 'Luikse Wafels (Liège Waffles)',
      item: 'Warm caramelised sugar waffles & hot chocolate',
      placesQuery: 'Wafels Oostende',
    },
    {
      name: 'Barista Coffee & Glühwein Bar',
      item: 'Espresso, flat whites, spiced mulled wine & jenever',
      placesQuery: 'Specialty coffee Oostende',
    },
    {
      name: 'Oliebollen & Smoutebollen Stall',
      item: 'Freshly fried Flemish winter doughnuts',
      placesQuery: 'Smoutebollen Oostende',
    },
  ],
  barsNote:
    'Cashless payment (Bancontact / Visa / Mastercard / Apple Pay) is standard across the Worlds Fan Zone, Belgian beer tents, and reusable-cup bars.',
};

export const TICKET_PRICES = [
  { label: 'Friday (Team Relay)', presale: '€6', raceDay: '€8', note: 'Ages 0–12 free (zero-cost ticket required)' },
  { label: 'Weekend Combi (Sat + Sun)', presale: '€51', raceDay: '€70', note: 'Best value for all 6 individual championship races' },
  { label: 'Child Combi (Ages 7–12)', presale: '€21', raceDay: '€28', note: 'Ages 0–6 free (zero-cost ticket required)' },
];

export const PROHIBITED_ITEMS = [
  'Glass bottles, cans, and outside alcohol',
  'Pyrotechnics, flares, smoke bombs, and fireworks',
  'Air horns, megaphones, and amplified sound systems',
  'Drones and remote-controlled aircraft',
  'Weapons, knives, multi-tools, and sharp objects',
  'Large suitcases or oversized luggage',
  'Flagpoles made of metal or hard plastic (flexible poles within limits only)',
  'Laser pointers and spray paint cans',
  'Bikes, e-scooters, and skateboards inside spectator zones (use free bike park)',
  'Pets inside crowded event enclosures (assistance dogs welcome)',
];
