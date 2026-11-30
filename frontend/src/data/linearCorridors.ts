export interface CorridorWaypoint {
  name: string;
  chainage: string; // e.g. "Ch. 0+000 km"
  latitude: number;
  longitude: number;
  status: 'Completed' | 'In Progress' | 'Delayed';
  notes?: string;
}

export interface LinearCorridor {
  projectId: string;
  corridorId: string;
  corridorName: string;
  type: 'Expressway' | 'Freight Rail' | 'Metro Rail' | 'Mountain Rail' | 'Strategic Highway' | 'Canal Grid' | 'Coastal Link';
  totalLengthKm: number;
  completedLengthKm: number;
  color: string;
  weight: number;
  dashArray?: string;
  opacity: number;
  coordinates: Array<[number, number]>; // [lat, lng] array
  waypoints: CorridorWaypoint[];
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  riskScore: number;
  implementingAgency: string;
  overview: string;
}

export const LINEAR_CORRIDORS: LinearCorridor[] = [
  {
    projectId: 'PRJ-NHAI-001',
    corridorId: 'CORR-DME-01',
    corridorName: 'Delhi-Mumbai Greenfield Mega Expressway Corridor',
    type: 'Expressway',
    totalLengthKm: 1350,
    completedLengthKm: 1093,
    color: '#F59E0B', // Amber (Medium Risk)
    weight: 5,
    opacity: 0.9,
    riskLevel: 'Medium',
    riskScore: 42,
    implementingAgency: 'National Highways Authority of India (NHAI)',
    overview: '8-lane access-controlled greenfield corridor connecting Delhi NCR to JNPT Port Mumbai via Haryana, Rajasthan, Madhya Pradesh, Gujarat, and Maharashtra.',
    coordinates: [
      [28.2464, 77.0674], // Sohna / Delhi NCR
      [27.6542, 76.8124], // Alwar
      [26.8928, 76.3387], // Dausa / Jaipur Spur
      [25.9928, 76.3537], // Sawai Madhopur
      [25.1825, 75.8391], // Kota Chambal River Crossing
      [24.4512, 75.3125], // Garoth MP
      [23.3341, 75.0376], // Ratlam Central
      [22.8945, 74.2412], // Dahod Gujarat Border
      [22.7758, 73.6149], // Godhra
      [22.3072, 73.1812], // Vadodara Junction (Pkg 14)
      [21.7051, 72.9959], // Bharuch Narmada Bridge
      [21.1702, 72.8311], // Surat Outer Ring
      [20.9467, 72.9520], // Navsari
      [20.5992, 72.9342], // Valsad
      [20.1845, 72.9125], // Daman Border
      [19.4564, 72.8111], // Virar / Vasai
      [18.9499, 72.9511]  // JNPT Port Navi Mumbai
    ],
    waypoints: [
      { name: 'Sohna Interchange', chainage: 'Ch. 0 km', latitude: 28.2464, longitude: 77.0674, status: 'Completed', notes: 'Connected to KMP Expressway' },
      { name: 'Dausa Jaipur Junction', chainage: 'Ch. 210 km', latitude: 26.8928, longitude: 76.3387, status: 'Completed', notes: 'Operational section' },
      { name: 'Kota Bypass', chainage: 'Ch. 415 km', latitude: 25.1825, longitude: 75.8391, status: 'Completed', notes: 'Cable stayed bridge commissioned' },
      { name: 'Vadodara Hub (Pkg 14)', chainage: 'Ch. 940 km', latitude: 22.3072, longitude: 73.1812, status: 'In Progress', notes: 'Pavement surfacing 81% done' },
      { name: 'Surat Section', chainage: 'Ch. 1120 km', latitude: 21.1702, longitude: 72.8311, status: 'In Progress', notes: 'Viaduct piers 90% completed' },
      { name: 'JNPT Port Terminal', chainage: 'Ch. 1350 km', latitude: 18.9499, longitude: 72.9511, status: 'In Progress', notes: 'Spur connection under execution' }
    ]
  },
  {
    projectId: 'PRJ-IR-002',
    corridorId: 'CORR-EDFC-02',
    corridorName: 'Eastern Dedicated Freight Corridor (EDFC - Ludhiana to Dankuni)',
    type: 'Freight Rail',
    totalLengthKm: 1500,
    completedLengthKm: 1020,
    color: '#EF4444', // Red (Critical Risk)
    weight: 5,
    opacity: 0.95,
    riskLevel: 'Critical',
    riskScore: 88,
    implementingAgency: 'DFCCIL / Indian Railways',
    overview: 'Double-line electrified heavy-haul freight railway moving coal, steel, and container cargo at 100 km/h with 25-tonne axle load standards.',
    coordinates: [
      [30.9010, 75.8573], // Ludhiana Punjab
      [30.3412, 76.8124], // Ambala
      [29.9645, 77.5421], // Saharanpur
      [28.9845, 77.7064], // Meerut
      [28.2562, 77.8540], // Khurja
      [27.8925, 78.0812], // Aligarh
      [27.1812, 78.0125], // Tundla / Agra
      [26.4499, 80.3319], // Kanpur Central Freight Yard
      [25.8912, 80.9845], // Fatehpur
      [25.4054, 81.8906], // Prayagraj Chheoki
      [25.2797, 83.1206], // Pt. Deen Dayal Upadhyaya (Mughalsarai)
      [24.9351, 84.1824], // Sonnagar Bihar
      [24.5125, 84.9812], // Gaya DFC Junction
      [23.8722, 86.1554], // Gomoh / Dhanbad Coalfield
      [23.6889, 86.9661], // Asansol / Durgapur Steel Corridor
      [23.2341, 87.8612], // Bardhaman
      [22.8963, 88.2461], // Hooghly District
      [22.6841, 88.2934]  // Dankuni Terminal (Kolkata Port hinterland)
    ],
    waypoints: [
      { name: 'Ludhiana Origin', chainage: 'Ch. 0 km', latitude: 30.9010, longitude: 75.8573, status: 'Completed', notes: 'Western feeder operational' },
      { name: 'Khurja Interchange', chainage: 'Ch. 343 km', latitude: 28.2562, longitude: 77.8540, status: 'Completed', notes: 'Junction with WDFC' },
      { name: 'Kanpur Freight Complex', chainage: 'Ch. 730 km', latitude: 26.4499, longitude: 80.3319, status: 'Completed', notes: 'Fully electrified 2x25kV' },
      { name: 'Sonnagar Hub', chainage: 'Ch. 1120 km', latitude: 24.9351, longitude: 84.1824, status: 'In Progress', notes: 'Sonnagar-Dankuni PPP stretch' },
      { name: 'Dankuni Terminal Yard', chainage: 'Ch. 1500 km', latitude: 22.6841, longitude: 88.2934, status: 'Delayed', notes: 'Land acquisition resistance in 4 districts' }
    ]
  },
  {
    projectId: 'PRJ-DMRC-003',
    corridorId: 'CORR-DMRC-03',
    corridorName: 'Delhi Metro Phase IV (Aerocity to Tughlakabad Silver Line)',
    type: 'Metro Rail',
    totalLengthKm: 23.6,
    completedLengthKm: 17.0,
    color: '#10B981', // Emerald (Low Risk)
    weight: 5,
    opacity: 0.95,
    riskLevel: 'Low',
    riskScore: 22,
    implementingAgency: 'Delhi Metro Rail Corporation (DMRC)',
    overview: 'High-density underground and elevated mass transit spine connecting Terminal 1/Aerocity to South Delhi business districts and Violet Line at Tughlakabad.',
    coordinates: [
      [28.5529, 77.1219], // Aerocity Terminal
      [28.5441, 77.1354], // Mahipalpur
      [28.5284, 77.1539], // Vasant Kunj
      [28.5192, 77.1685], // Kishangarh
      [28.5065, 77.1755], // Chhatarpur
      [28.4988, 77.1989], // IGNOU / Maidan Garhi
      [28.5152, 77.2185], // Saket G-Block
      [28.5188, 77.2345], // Ambedkar Nagar
      [28.5135, 77.2482], // Khanpur
      [28.5062, 77.2621], // Sangam Vihar
      [28.5021, 77.2798], // Tughlakabad Railway Colony
      [28.5005, 77.2941]  // Tughlakabad Interchange
    ],
    waypoints: [
      { name: 'Delhi Aerocity Station', chainage: 'Km 0.0', latitude: 28.5529, longitude: 77.1219, status: 'Completed', notes: 'Interchange with Airport Express' },
      { name: 'Chhatarpur Underground', chainage: 'Km 7.4', latitude: 28.5065, longitude: 77.1755, status: 'Completed', notes: 'Interchange with Yellow Line' },
      { name: 'Saket G-Block', chainage: 'Km 13.2', latitude: 28.5152, longitude: 77.2185, status: 'In Progress', notes: 'Track laying in progress' },
      { name: 'Tughlakabad Terminal', chainage: 'Km 23.6', latitude: 28.5005, longitude: 77.2941, status: 'In Progress', notes: 'Violet Line interchange structure' }
    ]
  },
  {
    projectId: 'PRJ-MSRDC-005',
    corridorId: 'CORR-MCR-04',
    corridorName: 'Mumbai Coastal Road & Western Freeway (Versova to Dahisar Link)',
    type: 'Coastal Link',
    totalLengthKm: 29.2,
    completedLengthKm: 17.2,
    color: '#F97316', // Orange (High Risk)
    weight: 5,
    opacity: 0.95,
    riskLevel: 'High',
    riskScore: 66,
    implementingAgency: 'BMC & MSRDC',
    overview: 'High-speed marine viaduct and subsea tunnels along Arabian Sea coastline providing signal-free travel from South Mumbai to Dahisar border.',
    coordinates: [
      [18.9438, 72.8234], // Marine Drive Flyover
      [18.9582, 72.8021], // Priyadarshini Park (Twin Tunnel South)
      [18.9774, 72.8105], // Haji Ali Promenade
      [19.0125, 72.8164], // Worli Sea Face
      [19.0368, 72.8172], // Bandra-Worli Sea Link
      [19.0544, 72.8276], // Bandra Reclamation
      [19.0988, 72.8267], // Juhu Beach Offshore Viaduct
      [19.1363, 72.8122], // Versova Creek Connector
      [19.1872, 72.8315], // Malad Marve Link
      [19.2245, 72.8452], // Kandivali West
      [19.2574, 72.8596]  // Dahisar Toll Plaza
    ],
    waypoints: [
      { name: 'Marine Drive Start', chainage: 'Km 0.0', latitude: 18.9438, longitude: 72.8234, status: 'Completed', notes: 'Operational Phase 1' },
      { name: 'Worli Connector', chainage: 'Km 10.5', latitude: 19.0125, longitude: 72.8164, status: 'Completed', notes: 'Bow-string bridge open' },
      { name: 'Versova Inter-tidal Zone', chainage: 'Km 18.5', latitude: 19.1363, longitude: 72.8122, status: 'Delayed', notes: 'CRZ reclamation approvals pending' },
      { name: 'Dahisar Terminal', chainage: 'Km 29.2', latitude: 19.2574, longitude: 72.8596, status: 'In Progress', notes: 'Geotechnical pile testing' }
    ]
  },
  {
    projectId: 'PRJ-RVNL-006',
    corridorId: 'CORR-RVNL-05',
    corridorName: 'Rishikesh-Karanprayag Himalayan Mountain Broad Gauge Rail Corridor',
    type: 'Mountain Rail',
    totalLengthKm: 125,
    completedLengthKm: 98.7,
    color: '#F59E0B', // Amber (Medium Risk)
    weight: 5,
    opacity: 0.9,
    riskLevel: 'Medium',
    riskScore: 48,
    implementingAgency: 'Rail Vikas Nigam Limited (RVNL)',
    overview: 'Strategic all-weather electrified broad-gauge mountain railway through fragile Himalayan Main Central Thrust, featuring 17 deep tunnels totaling 105 km.',
    coordinates: [
      [30.0982, 78.2974], // Yog Nagari Rishikesh
      [30.0612, 78.2891], // Virbhadra
      [30.1345, 78.3892], // Shivpuri Tunnel Portal
      [30.0945, 78.4721], // Byasi Station
      [30.1458, 78.5989], // Devprayag (Alaknanda Confluence)
      [30.1874, 78.6845], // Kirtinagar
      [30.2225, 78.7842], // Srinagar Garhwal
      [30.2458, 78.8542], // Dhari Devi Shrine Tunnel
      [30.2844, 78.9811], // Rudraprayag Junction
      [30.2912, 79.1542], // Gauchar Valley
      [30.2612, 79.2185]  // Karanprayag Station Terminal
    ],
    waypoints: [
      { name: 'Yog Nagari Rishikesh', chainage: 'Km 0.0', latitude: 30.0982, longitude: 78.2974, status: 'Completed', notes: 'Terminal station commissioned' },
      { name: 'Devprayag Tunnel Complex', chainage: 'Km 52.0', latitude: 30.1458, longitude: 78.5989, status: 'Completed', notes: 'TBM breakout achieved' },
      { name: 'Srinagar Garhwal', chainage: 'Km 78.5', latitude: 30.2225, longitude: 78.7842, status: 'In Progress', notes: 'Alaknanda major river bridge' },
      { name: 'Rudraprayag Station', chainage: 'Km 102.0', latitude: 30.2844, longitude: 78.9811, status: 'In Progress', notes: 'Deep underground station cavern' },
      { name: 'Karanprayag Terminal', chainage: 'Km 125.0', latitude: 30.2612, longitude: 79.2185, status: 'In Progress', notes: 'Station yard track laying' }
    ]
  },
  {
    projectId: 'PRJ-NHAI-007',
    corridorId: 'CORR-ZOJILA-06',
    corridorName: 'Zojila Strategic Trans-Himalayan Tunnel Corridor (NH-1)',
    type: 'Strategic Highway',
    totalLengthKm: 33.5,
    completedLengthKm: 22.1,
    color: '#F59E0B',
    weight: 5,
    opacity: 0.9,
    riskLevel: 'Medium',
    riskScore: 38,
    implementingAgency: 'NHIDCL / MoRTH',
    overview: 'Strategic 14.15 km bi-directional single-tube horseshoe tunnel beneath the treacherous Zojila Pass (11,575 ft) ensuring year-round access between Kashmir and Ladakh.',
    coordinates: [
      [34.2541, 75.3125], // Sonamarg West Base
      [34.2715, 75.3852], // Nilgrath Approach Viaduct
      [34.2882, 75.4856], // Zojila West Tunnel Portal
      [34.3124, 75.5421], // Deep Mountain Heading
      [34.3412, 75.6124], // Minamarg East Portal
      [34.3645, 75.6985], // Gumri Approach Snow Shed
      [34.4258, 75.7541]  // Drass Valley NH-1
    ],
    waypoints: [
      { name: 'Sonamarg Base Portal', chainage: 'Km 0.0', latitude: 34.2541, longitude: 75.3125, status: 'Completed', notes: 'Z-Morh tunnel connected' },
      { name: 'West Portal (Nilgrath)', chainage: 'Km 8.5', latitude: 34.2882, longitude: 75.4856, status: 'In Progress', notes: 'Tunnel excavation 70% completed' },
      { name: 'East Portal (Minamarg)', chainage: 'Km 22.6', latitude: 34.3412, longitude: 75.6124, status: 'In Progress', notes: 'Avalanche galleries erected' },
      { name: 'Drass Defense Lifeline', chainage: 'Km 33.5', latitude: 34.4258, longitude: 75.7541, status: 'Completed', notes: 'Connected to Kargil-Leh highway' }
    ]
  },
  {
    projectId: 'PRJ-BMRCL-008',
    corridorId: 'CORR-BLR-07',
    corridorName: 'Bengaluru Metro Phase 2A & 2B (Outer Ring Road - Airport Blue Line)',
    type: 'Metro Rail',
    totalLengthKm: 58.2,
    completedLengthKm: 30.2,
    color: '#EF4444', // Red (High/Critical Delay)
    weight: 5,
    opacity: 0.95,
    riskLevel: 'High',
    riskScore: 68,
    implementingAgency: 'Bangalore Metro Rail Corporation (BMRCL)',
    overview: '58.2 km elevated metro rail artery along Bengaluru IT Corridor (ORR) from Silk Board to Kempegowda International Airport with 30 stations.',
    coordinates: [
      [12.9172, 77.6228], // Central Silk Board
      [12.9115, 77.6387], // HSR Layout
      [12.9252, 77.6612], // Agara Lake
      [12.9352, 77.6781], // Bellandur Tech Park
      [12.9558, 77.7011], // Marathahalli Bridge
      [12.9782, 77.7025], // Mahadevapura
      [12.9982, 77.6954], // KR Puram Station
      [13.0112, 77.6625], // Kasturi Nagar
      [13.0254, 77.6341], // Nagawara Interchange
      [13.0358, 77.5971], // Hebbal Flyover Multimodal Hub
      [13.0645, 77.5962], // Jakkur Plantation
      [13.1007, 77.5963], // Yelahanka Bypass
      [13.1542, 77.6312], // Bagalur Cross
      [13.1782, 77.6685], // Chikkajala
      [13.1986, 77.7066]  // KIA Airport Terminal 2
    ],
    waypoints: [
      { name: 'Central Silk Board Junction', chainage: 'Km 0.0', latitude: 12.9172, longitude: 77.6228, status: 'In Progress', notes: 'Multi-level road cum rail flyover' },
      { name: 'Bellandur Tech Zone', chainage: 'Km 8.5', latitude: 12.9352, longitude: 77.6781, status: 'Delayed', notes: 'Underground gas pipeline shifting' },
      { name: 'KR Puram Interchange', chainage: 'Km 18.2', latitude: 12.9982, longitude: 77.6954, status: 'Completed', notes: 'Purple Line integration hub' },
      { name: 'Hebbal Interchange Hub', chainage: 'Km 29.5', latitude: 13.0358, longitude: 77.5971, status: 'In Progress', notes: 'Pier caps 65% launched' },
      { name: 'Kempegowda Airport T2', chainage: 'Km 58.2', latitude: 13.1986, longitude: 77.7066, status: 'In Progress', notes: 'Airport underground terminal box' }
    ]
  },
  {
    projectId: 'PRJ-NHAI-013',
    corridorId: 'CORR-CHARDHAM-08',
    corridorName: 'Char Dham All-Weather Strategic Border Highway (Rishikesh to Badrinath)',
    type: 'Strategic Highway',
    totalLengthKm: 295,
    completedLengthKm: 250,
    color: '#F59E0B',
    weight: 5,
    opacity: 0.9,
    riskLevel: 'Medium',
    riskScore: 54,
    implementingAgency: 'Border Roads Organisation (BRO) & MoRTH',
    overview: 'Widening of strategic northern frontier highway into 2-lane geometric standards with reinforced slopes, bypasses, and avalanche protection sheds.',
    coordinates: [
      [30.0869, 78.2676], // Rishikesh
      [30.1458, 78.5989], // Devprayag
      [30.2225, 78.7842], // Srinagar Garhwal
      [30.2844, 78.9811], // Rudraprayag
      [30.2612, 79.2185], // Karnaprayag
      [30.3312, 79.3245], // Nandaprayag
      [30.4082, 79.3512], // Chamoli Gopeshwar
      [30.5564, 79.5674], // Joshimath
      [30.6845, 79.5124], // Govindghat
      [30.7346, 79.4938]  // Badrinath Dham
    ],
    waypoints: [
      { name: 'Rishikesh Gateway', chainage: 'Km 0.0', latitude: 30.0869, longitude: 78.2676, status: 'Completed', notes: 'NH-58 start point' },
      { name: 'Devprayag Bypass', chainage: 'Km 71.0', latitude: 30.1458, longitude: 78.5989, status: 'Completed', notes: 'Slope hydro-seeding done' },
      { name: 'Chamoli Landslide Zone', chainage: 'Km 205.0', latitude: 30.4082, longitude: 79.3512, status: 'Delayed', notes: '14 active geological slips' },
      { name: 'Badrinath Terminal', chainage: 'Km 295.0', latitude: 30.7346, longitude: 79.4938, status: 'Completed', notes: 'High-altitude cold weather concrete' }
    ]
  },
  {
    projectId: 'PRJ-POL-012',
    corridorId: 'CORR-POL-09',
    corridorName: 'Polavaram Inter-Basin Major Irrigation & Hydel Canal Grid',
    type: 'Canal Grid',
    totalLengthKm: 174,
    completedLengthKm: 106,
    color: '#EF4444',
    weight: 5,
    opacity: 0.95,
    riskLevel: 'Critical',
    riskScore: 92,
    implementingAgency: 'Polavaram Project Authority (PPA) / AP Water Resources',
    overview: 'Inter-basin water transfer grid transferring flood waters from Godavari River to Krishna River basin to irrigate 7.2 lakh acres and supply Vizag industrial hub.',
    coordinates: [
      [17.2589, 81.6548], // Polavaram Dam Axis
      [17.0845, 81.5912], // Kovvur Head Works
      [16.8152, 81.5284], // Tadepalligudem Aqueduct
      [16.7107, 81.0952], // Eluru Canal Crossing
      [16.6214, 80.8541], // Nuzvid Agricultural Spur
      [16.5062, 80.6480]  // Vijayawada Prakasam Barrage (Krishna Confluence)
    ],
    waypoints: [
      { name: 'Polavaram Dam Head Regulator', chainage: 'Km 0.0', latitude: 17.2589, longitude: 81.6548, status: 'Delayed', notes: 'Diaphragm wall vibro-stone columns' },
      { name: 'Tadepalligudem Super Passage', chainage: 'Km 62.0', latitude: 16.8152, longitude: 81.5284, status: 'Completed', notes: 'Heavy prestressed concrete viaduct' },
      { name: 'Krishna Inter-Basin Confluence', chainage: 'Km 174.0', latitude: 16.5062, longitude: 80.6480, status: 'In Progress', notes: 'Connecting to Prakasam Barrage' }
    ]
  }
];
