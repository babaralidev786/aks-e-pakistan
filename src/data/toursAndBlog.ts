import type { ProvinceName } from './verifiedPhotos';

export const HERO_PHOTO_IDS = [
  'pk_171', // Beautiful Hunza Valley
  'pk_001', // Badshahi Mosque, Lahore
  'pk_222', // Deosai "The Land of Giants"
  'pk_345', // Faisal Mosque, Islamabad
  'pk_099', // Mohenjo-daro, Sindh
  'pk_284', // Hingol National Park, Balochistan
  'pk_318', // Neelum Valley, Azad Kashmir
  'pk_252', // Swat Valley, KPK
];

export interface LocalTour {
  id: string;
  title: string;
  province: ProvinceName;
  baseCity: string;
  duration: string;
  pricePkr: number;
  groupSize: string;
  difficulty: 'Easy' | 'Moderate' | 'Expedition';
  bestMonths: string;
  photoId: string;
  guideName: string;
  summary: string;
  highlights: string[];
  includes: string[];
}

export const LOCAL_TOURS: LocalTour[] = [
  {
    id: 'tour_hunza_karakoram',
    title: 'Hunza Valley & Passu Golden-Hour Photo Expedition',
    province: 'Gilgit-Baltistan',
    baseCity: 'Karimabad & Passu',
    duration: '6 Days / 5 Nights',
    pricePkr: 68500,
    groupSize: 'Max 8 Travelers',
    difficulty: 'Moderate',
    bestMonths: 'April · October · November',
    photoId: 'pk_171',
    guideName: 'Karim Baig (Mountain Guide)',
    summary:
      'Timed around sunrise at Duikar Eagle’s Nest, turquoise reflections on Attabad Lake, and late-afternoon light on the Passu Cones.',
    highlights: [
      'Sunrise session at Duikar overlooking Rakaposhi & Ultar',
      'Private boat charter on Attabad Lake before tour crowds',
      'Guided architectural walk inside Baltit and Altit Forts',
    ],
    includes: ['4x4 Prado transport', 'Boutique heritage stays', 'Local photographer host', 'Breakfast & dinners'],
  },
  {
    id: 'tour_lahore_walled_city',
    title: 'Walled City Lahore & Mughal Heritage Sunrise Walk',
    province: 'Punjab',
    baseCity: 'Lahore',
    duration: 'Full Day (10 Hours)',
    pricePkr: 14500,
    groupSize: 'Max 10 Travelers',
    difficulty: 'Easy',
    bestMonths: 'October – March',
    photoId: 'pk_001',
    guideName: 'Hamza Qureshi (Architectural Historian)',
    summary:
      'Step inside the Walled City at dawn before bustling market hours to capture Wazir Khan Mosque tilework, Delhi Gate, and Badshahi Mosque.',
    highlights: [
      'Early-access courtyard timing at Wazir Khan Mosque',
      'Rooftop viewpoints along Shahi Guzargah',
      'Traditional Lahori breakfast in Food Street',
    ],
    includes: ['Heritage entrance tickets', 'Licensed WCLA guide', 'Breakfast & chai breaks', 'Portrait etiquette briefing'],
  },
  {
    id: 'tour_skardu_deosai',
    title: 'Skardu, Shigar & Deosai Plains High-Altitude Safari',
    province: 'Gilgit-Baltistan',
    baseCity: 'Skardu',
    duration: '7 Days / 6 Nights',
    pricePkr: 79000,
    groupSize: 'Max 8 Travelers',
    difficulty: 'Expedition',
    bestMonths: 'July – September',
    photoId: 'pk_222',
    guideName: 'Ali Raza Balti (Wilderness Specialist)',
    summary:
      'Traverse the 4,100-meter Deosai plateau during wildflower season alongside Shangrila Lake, Sarfaranga Cold Desert, and Khaplu Palace.',
    highlights: [
      'Golden-hour dunes shoot at Katpana & Sarfaranga Cold Desert',
      'Wildlife spotting at Sheosar Lake on the Deosai Plateau',
      'Traditional Balti dinner at Shigar Fort courtyard',
    ],
    includes: ['Dedicated 4x4 jeeps', 'National Park permits', 'Eco-lodge stays', 'Astrophotography tripod tips'],
  },
  {
    id: 'tour_hingol_makran',
    title: 'Makran Coastal Highway, Kund Malir & Hingol Canyons',
    province: 'Balochistan',
    baseCity: 'Karachi to Ormara',
    duration: '3 Days / 2 Nights',
    pricePkr: 36000,
    groupSize: 'Max 12 Travelers',
    difficulty: 'Moderate',
    bestMonths: 'November – February',
    photoId: 'pk_284',
    guideName: 'Sarmad Baloch (Coastal Expedition Lead)',
    summary:
      'Drive one of South Asia’s most dramatic coastal highways past wind-carved mud canyons, Princess of Hope, and starlit Arabian Sea camps.',
    highlights: [
      'Sunset framing at Hingol Canyon & Princess of Hope',
      'Beachfront Milky Way night-sky session at Kund Malir',
      'Buzi Pass scenic pullouts overlooking the Arabian Sea',
    ],
    includes: ['AC coastal coaster', 'Beach camp tents & bedding', 'Fresh seafood BBQ', 'Park entry permits'],
  },
  {
    id: 'tour_neelum_kashmir',
    title: 'Neelum Valley, Sharda & Ratti Gali Alpine Loop',
    province: 'AJK',
    baseCity: 'Muzaffarabad & Kel',
    duration: '5 Days / 4 Nights',
    pricePkr: 44000,
    groupSize: 'Max 10 Travelers',
    difficulty: 'Moderate',
    bestMonths: 'May – October',
    photoId: 'pk_318',
    guideName: 'Usman Kashmiri (Trail Leader)',
    summary:
      'Follow the rushing Neelum River past wooden riverside villages, ancient Sharda Peeth ruins, and glacier-fed Ratti Gali Lake.',
    highlights: [
      '4x4 ascent to Ratti Gali alpine lake meadows',
      'Morning mist photography across Arang Kel ridge',
      'Guided visit to historic Sharda Peeth stone temple ruins',
    ],
    includes: ['Transport from Islamabad', 'Riverside wooden cottages', 'Jeep transfer to Kel & Ratti Gali', 'Daily meals'],
  },
  {
    id: 'tour_indus_heritage',
    title: 'Mohenjo-daro, Makli & Kot Diji Indus Civilization Trail',
    province: 'Sindh',
    baseCity: 'Karachi · Thatta · Khairpur',
    duration: '4 Days / 3 Nights',
    pricePkr: 48500,
    groupSize: 'Max 10 Travelers',
    difficulty: 'Easy',
    bestMonths: 'November – February',
    photoId: 'pk_099',
    guideName: 'Maria Baloch (Archive Curator)',
    summary:
      'Explore 4,500 years of Sindhi heritage from the baked-brick streets of Mohenjo-daro to the sandstone carvings of Makli Necropolis and Kot Diji Fort.',
    highlights: [
      'Blue-hour reflection study at Shah Jahan Mosque, Thatta',
      'Guided architectural tour of Faiz Mahal & Kot Diji Fort',
      'Private museum walkthrough at Mohenjo-daro',
    ],
    includes: ['AC transport from Karachi', 'Heritage guesthouses', 'Site entry fees', 'Historical field notes'],
  },
];

export interface BlogArticle {
  id: string;
  title: string;
  category: 'Seasonal Timing' | 'Camera & Gear' | 'Cultural Etiquette' | 'Route Planning';
  region: string;
  readTime: string;
  publishedAt: string;
  author: string;
  photoId: string;
  excerpt: string;
  tips: string[];
  sections: { heading: string; body: string }[];
}

export const TRAVEL_BLOG_POSTS: BlogArticle[] = [
  {
    id: 'blog_seasons_north',
    title: 'When to Photograph Northern Pakistan: Blossom vs. Autumn Gold',
    category: 'Seasonal Timing',
    region: 'Gilgit-Baltistan & KPK',
    readTime: '6 min read',
    publishedAt: 'November 2026',
    author: 'Samreen Mahar',
    photoId: 'pk_171',
    excerpt:
      'Timing your trip between late March apricot blossoms and late October autumn foliage completely transforms the color palette of Hunza, Nagar, and Skardu.',
    tips: [
      'April 1–18 catches white and pink apricot blossoms across Karimabad, Altit, and Gulmit.',
      'October 15–November 5 delivers peak golden poplar and apricot foliage with crisp, haze-free skies.',
      'July–August opens Babusar Pass and Deosai Plains, though afternoon clouds build over high peaks.',
    ],
    sections: [
      {
        heading: 'Spring Blossoms (Late March to Mid-April)',
        body: 'In lower and central Hunza, apricot and almond orchards burst into bloom against snow-covered 7,000-meter ridges. Mornings stay cool around 6°C, so carry a light down layer for sunrise overlooks at Duikar or Hopper Glacier.',
      },
      {
        heading: 'Autumn Fire (Mid-October to Early November)',
        body: 'Photographers prize autumn in Gilgit-Baltistan for clear atmospheric visibility and low-angle sunlight. Poplars along the Hunza River turn bright amber and crimson, creating natural leading lines toward Rakaposhi and the Passu Cones.',
      },
    ],
  },
  {
    id: 'blog_karakoram_gear',
    title: 'Packing Camera Gear for High-Altitude Karakoram & Deosai Passes',
    category: 'Camera & Gear',
    region: 'Karakoram & Deosai',
    readTime: '5 min read',
    publishedAt: 'October 2026',
    author: 'Ali Raza Balti',
    photoId: 'pk_222',
    excerpt:
      'Fine glacial dust, sudden mountain winds, and freezing overnight temperatures demand practical battery and lens protection above 3,500 meters.',
    tips: [
      'Keep spare camera batteries inside an inner jacket pocket to prevent cold-weather voltage drop.',
      'Use a circular polarizer (CPL) to cut glare on Attabad Lake and deepen high-altitude skies.',
      'Pack microfiber cloths and a rocket blower for dusty jeep tracks toward Fairy Meadows and Ratti Gali.',
    ],
    sections: [
      {
        heading: 'Focal Lengths That Tell the Full Story',
        body: 'A versatile 24–70mm lens handles valley sweeps and roadside village stops, while a 70–200mm telephoto compresses distant icefalls on Nanga Parbat or Passu Cathedral without requiring heavy treks.',
      },
      {
        heading: 'Protecting Optics on 4x4 Jeep Tracks',
        body: 'Avoid changing lenses outdoors when jeep convoys kick up fine silt. Carry a padded sling inside a weather-sealed backpack and inspect front elements every evening before backing up memory cards.',
      },
    ],
  },
  {
    id: 'blog_heritage_etiquette',
    title: 'Heritage & Mosque Photography Etiquette in Lahore, Peshawar & Thatta',
    category: 'Cultural Etiquette',
    region: 'Punjab, KPK & Sindh',
    readTime: '4 min read',
    publishedAt: 'September 2026',
    author: 'Maria Baloch',
    photoId: 'pk_001',
    excerpt:
      'From Badshahi Mosque to Shah Jahan Mosque in Thatta, respectful timing and human connection unlock richer architectural stories.',
    tips: [
      'Visit active mosques outside Friday congregational prayer hours and dress modestly with head coverings available at entrances.',
      'Always ask warm verbal permission before photographing artisans, shopkeepers, or worshippers.',
      'Check tripod rules ahead of time—handheld low-ISO shooting is preferred inside historic prayer halls.',
    ],
    sections: [
      {
        heading: 'Chasing Soft Courtyard Light',
        body: 'Red sandstone and glazed kashi tilework come alive during the first hour after sunrise and the final 45 minutes before sunset. Harsh midday sun flattens intricate frescoes inside Wazir Khan Mosque.',
      },
      {
        heading: 'Building Trust in Historic Bazaars',
        body: 'Spend a few minutes sharing tea or chatting before raising your camera in Androon Lahore or Qissa Khwani Bazaar. Showing people their portrait on your camera screen turns a quick snapshot into a genuine exchange.',
      },
    ],
  },
  {
    id: 'blog_balochistan_coast',
    title: 'Makran Coastal Road Trip: Timing Tides & Light Along Balochistan',
    category: 'Route Planning',
    region: 'Balochistan Coast',
    readTime: '5 min read',
    publishedAt: 'August 2026',
    author: 'Mehwish Malik',
    photoId: 'pk_284',
    excerpt:
      'Practical stops, fuel planning, and sunrise/sunset positioning along the Makran Coastal Highway from Kund Malir to Gwadar.',
    tips: [
      'Carry original CNIC/passport and copies for coastal highway checkpoints.',
      'Fuel up in Karachi or Hub before entering the long stretches past Kund Malir.',
      'Arrive at Hingol Canyon 90 minutes before sunset so mud formations glow warm amber.',
    ],
    sections: [
      {
        heading: 'Navigating the Coastal Stretches',
        body: 'Mobile signal drops between Kund Malir and Ormara, so download offline maps in advance and coordinate with local Makran guides for desert canyon detours and Astola Island boat permissions.',
      },
      {
        heading: 'Night Skies & Coastal Winds',
        body: 'Winter months from November to February bring calm seas and crisp Milky Way horizons away from city light pollution. Bring a sturdy tripod weighted with a sandbag against coastal gusts.',
      },
    ],
  },
];

export interface CommunityReview {
  id: string;
  authorUid: string;
  authorName: string;
  destination: string;
  province: ProvinceName;
  rating: number;
  title: string;
  comment: string;
  visitSeason: string;
  createdAtLabel: string;
  source: 'verified_archive' | 'firestore' | 'local';
}

export const SEED_REVIEWS: CommunityReview[] = [
  {
    id: 'rev_seed_1',
    authorUid: 'seed_user_1',
    authorName: 'Ayesha Siddiqui',
    destination: 'Hunza Valley & Passu Cones',
    province: 'Gilgit-Baltistan',
    rating: 5,
    title: 'Unmatched autumn colors and crisp mountain trails',
    comment:
      'Visited in late October using the seasonal timing guide here. Sunrise above Karimabad with Rakaposhi glowing gold was unforgettable, and Karim Baig knew every quiet ridge away from tour buses.',
    visitSeason: 'Autumn (Oct)',
    createdAtLabel: 'Nov 2026',
    source: 'verified_archive',
  },
  {
    id: 'rev_seed_2',
    authorUid: 'seed_user_2',
    authorName: 'Bilal Tariq',
    destination: 'Walled City Lahore & Badshahi Mosque',
    province: 'Punjab',
    rating: 5,
    title: 'Early morning walk unlocked Wazir Khan tilework',
    comment:
      'Starting at 6:30 AM inside Delhi Gate let us photograph the geometric frescoes in soft sidelight without crowds. The attribution certificate download feature also helped me credit archival references properly.',
    visitSeason: 'Winter (Dec)',
    createdAtLabel: 'Dec 2026',
    source: 'verified_archive',
  },
  {
    id: 'rev_seed_3',
    authorUid: 'seed_user_3',
    authorName: 'Zainab Memon',
    destination: 'Mohenjo-daro & Makli Necropolis',
    province: 'Sindh',
    rating: 5,
    title: 'Deeply researched heritage route across Sindh',
    comment:
      'Too many itineraries skip Sindh, yet Makli’s carved sandstone domes and Shah Jahan Mosque’s acoustics and blue tiles in Thatta are extraordinary. Winter temperatures were comfortable all day.',
    visitSeason: 'Winter (Jan)',
    createdAtLabel: 'Oct 2026',
    source: 'verified_archive',
  },
  {
    id: 'rev_seed_4',
    authorUid: 'seed_user_4',
    authorName: 'Omar Farooq',
    destination: 'Hingol National Park & Kund Malir',
    province: 'Balochistan',
    rating: 4,
    title: 'Dramatic canyons and clear coastal night skies',
    comment:
      'The Makran Coastal Highway feels cinematic at every bend. Bring extra water and a windbreaker for night photography on the beach—our local guide handled all checkpoints smoothly.',
    visitSeason: 'Winter (Feb)',
    createdAtLabel: 'Sep 2026',
    source: 'verified_archive',
  },
  {
    id: 'rev_seed_5',
    authorUid: 'seed_user_5',
    authorName: 'Hira Javed',
    destination: 'Neelum Valley & Ratti Gali Lake',
    province: 'AJK',
    rating: 5,
    title: 'Emerald rivers and misty alpine trails',
    comment:
      'July brought lush green slopes in Arang Kel and snow patches around Ratti Gali Lake. Waterproof hiking shoes made the final ridge climb effortless.',
    visitSeason: 'Summer (Jul)',
    createdAtLabel: 'Aug 2026',
    source: 'verified_archive',
  },
];

export interface TeamMember {
  initials: string;
  name: string;
  rollNo: string;
  role: string;
  bio: string;
  avatarIconType: 'curator-lead' | 'visual-direction' | 'expeditions';
  avatarBadgeLabel: string;
  location: string;
  cameraGear: string;
  contributionsCount: string;
  fieldExpertise: string[];
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    initials: 'MB',
    name: 'Maria Baloch',
    rollNo: '4443',
    role: 'Lead Curator & Archivist',
    bio: 'Leads regional heritage documentation, Commons attribution verification, and preservation of authentic landmarks across Sindh, Balochistan, and northern Pakistan.',
    avatarIconType: 'curator-lead',
    avatarBadgeLabel: 'Lead Archivist',
    location: 'Khairpur & Karachi, Sindh',
    cameraGear: 'Canon EOS R5 · 24-70mm f/2.8L',
    contributionsCount: '180+ Archive Records',
    fieldExpertise: ['Heritage Archival', 'Mughal Architecture', 'Commons Verification'],
  },
  {
    initials: 'SM',
    name: 'Samreen Mahar',
    rollNo: '4297',
    role: 'Visual Direction & Field Notes',
    bio: 'Shapes the editorial tone, seasonal timing guides, and historical captions that connect every photographed landmark to its living culture.',
    avatarIconType: 'visual-direction',
    avatarBadgeLabel: 'Visual Director',
    location: 'Lahore, Punjab',
    cameraGear: 'Leica M11 & Medium Format Film',
    contributionsCount: '14 Field Journals',
    fieldExpertise: ['Visual Direction', 'Storytelling', 'Field Guides'],
  },
  {
    initials: 'MM',
    name: 'Mehwish Malik',
    rollNo: '3773',
    role: 'Community & Tour Outreach',
    bio: 'Coordinates local photography expeditions, verified traveler reviews, and community contributions across all provinces of Pakistan.',
    avatarIconType: 'expeditions',
    avatarBadgeLabel: 'Expedition Lead',
    location: 'Islamabad & Gilgit-Baltistan',
    cameraGear: 'Sony A7 IV · 70-200mm f/4 G',
    contributionsCount: '12 Alpine Expeditions',
    fieldExpertise: ['Expedition Planning', 'Local Tour Guides', 'Community Reviews'],
  },
];

export interface ArchiveContributor {
  id: string;
  name: string;
  handle: string;
  city: string;
  verifiedPhotosCount: number;
  primaryCategory: string;
  specialty: string;
}

export const TOP_ARCHIVE_CONTRIBUTORS: ArchiveContributor[] = [
  {
    id: 'contrib_1',
    name: 'Ibnazhar',
    handle: '@ibnazhar',
    city: 'Lahore & Jhelum, Punjab',
    verifiedPhotosCount: 52,
    primaryCategory: 'Architecture & Heritage',
    specialty: 'Badshahi Mosque, Rohtas Fort & Lahore Fort intricate stone details',
  },
  {
    id: 'contrib_2',
    name: 'DilectusPK',
    handle: '@dilectus_pk',
    city: 'Karimabad, Gilgit-Baltistan',
    verifiedPhotosCount: 44,
    primaryCategory: 'Mountains & Valleys',
    specialty: 'Hunza golden hours, Passu Cones & Ultar Glacier panoramas',
  },
  {
    id: 'contrib_3',
    name: 'Shahbaz Aslam',
    handle: '@shahbaz_6669',
    city: 'Lahore, Punjab',
    verifiedPhotosCount: 38,
    primaryCategory: 'Architecture',
    specialty: 'Kashi-kari tilework and fresco details inside Wazir Khan Mosque',
  },
  {
    id: 'contrib_4',
    name: 'Omer Wazir',
    handle: '@omerwazir',
    city: 'Lahore, Punjab',
    verifiedPhotosCount: 31,
    primaryCategory: 'Heritage',
    specialty: 'Documentary framing of Lahore Fort ramparts and Badshahi courtyard',
  },
  {
    id: 'contrib_5',
    name: 'Faran Shehryar Malik',
    handle: '@faran_shehryar',
    city: 'Lahore & Rawalpindi',
    verifiedPhotosCount: 26,
    primaryCategory: 'Urban Heritage',
    specialty: 'Historic civic facades and colonial-era architecture across Punjab',
  },
  {
    id: 'contrib_6',
    name: 'Arooj-Un-Nisa',
    handle: '@arooj_un_nisa',
    city: 'Multan & Lahore, Punjab',
    verifiedPhotosCount: 19,
    primaryCategory: 'Cultural Monuments',
    specialty: 'Mughal chhatris, sandstone filigree, and historic interior symmetry',
  },
];

