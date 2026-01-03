
import { Company } from './types';

export const COMPANIES: Company[] = [
  // --- GLOBAL GIANTS ---
  { id: '1', name: 'Starbucks', domain: 'starbucks.com', industry: 'Food & Beverage', description: 'Global coffeehouse giant with heavy focus on mobile ordering.' },
  { id: '11', name: 'McDonald\'s', domain: 'mcdonalds.com', industry: 'Food & Beverage', description: 'Quick service restaurant utilizing geofencing for order pickup.' },
  { id: '26', name: 'Pepsi', domain: 'pepsi.com', industry: 'Food & Beverage', description: 'Global beverage and snack leader with massive vending machine networks.' },
  { id: '27', name: 'Coca-Cola', domain: 'cocacola.com', industry: 'Food & Beverage', description: 'Iconic beverage brand focusing on smart coolers and localized events.' },
  { id: '28', name: 'Hilton Hotels', domain: 'hilton.com', industry: 'Hospitality', description: 'Luxury hotel group pioneer in digital keys and guest personalization.' },
  { id: '29', name: 'Bauhaus', domain: 'bauhaus.info', industry: 'Retail / DIY', description: 'Major European DIY store chain focusing on massive warehouse navigation.' },
  { id: '30', name: 'Hornbach', domain: 'hornbach.cz', industry: 'Retail / DIY', description: 'DIY retail leader with focus on professional and hobby builders.' },

  // --- CZECH MARKET LEADERS ---
  { id: 'c1', name: 'Alza.cz', domain: 'alza.cz', industry: 'Retail / E-commerce', description: 'The "Green Alien" leader of Czech e-commerce with advanced pick-up boxes.' },
  { id: 'c2', name: 'Škoda Auto', domain: 'skoda-auto.cz', industry: 'Automotive', description: 'Czech national pride, now a global carmaker with "Simply Clever" tech.' },
  { id: 'c3', name: 'Kofola', domain: 'kofola.cz', industry: 'Food & Beverage', description: 'Iconic local beverage brand with massive distribution in V4 region.' },
  { id: 'c4', name: 'Rohlik.cz', domain: 'rohlik.cz', industry: 'Retail / Logistics', description: 'Hyper-growth online grocer with extreme focus on last-mile speed.' },
  { id: 'c5', name: 'Seznam.cz', domain: 'seznam.cz', industry: 'Tech / Media', description: 'The Czech gateway to the internet with dominant local maps and search.' },
  { id: 'c6', name: 'ČEZ', domain: 'cez.cz', industry: 'Energy', description: 'Energy giant managing massive infrastructure and EV charging networks.' },

  // --- PREVIOUS GIANTS ---
  { id: '4', name: 'IKEA', domain: 'ikea.com', industry: 'Retail / Home Furnishing', description: 'Furniture giant using AR and indoor mapping for large warehouses.' },
  { id: '7', name: 'Nike', domain: 'nike.com', industry: 'Apparel / Sports', description: 'Sportswear leader using LBS for exclusive "SNKRS" drops.' },
  { id: '8', name: 'Walmart', domain: 'walmart.com', industry: 'Retail / Hypermarkets', description: 'World\'s largest retailer using indoor positioning for item finding.' },
  { id: '2', name: 'FedEx', domain: 'fedex.com', industry: 'Logistics', description: 'Global courier with massive sensor networks for cargo tracking.' },
  { id: '5', name: 'Uber', domain: 'uber.com', industry: 'Transportation', description: 'Ride-sharing pioneer built entirely on real-time location data.' },
  { id: '6', name: 'Marriott International', domain: 'marriott.com', industry: 'Hospitality', description: 'Hotel chain using mobile keys and geofenced check-ins.' },
  { id: '19', name: 'Revolut', domain: 'revolut.com', industry: 'Finance / Fintech', description: 'Digital bank using location-based security to prevent fraud.' },
  { id: '10', name: 'Tesla', domain: 'tesla.com', industry: 'Automotive / Energy', description: 'EV maker with live charging networks and autonomous navigation.' },
  { id: '25', name: 'CVS Health', domain: 'cvs.com', industry: 'Healthcare / Retail', description: 'Pharmacy giant using proximity alerts for prescription pickups.' }
];

export const LBS_CONCEPTS = [
  'Geofencing',
  'Proximity Marketing',
  'Asset Tracking',
  'Geo-conquesting',
  'Indoor Positioning (IPS)',
  'BLE Beacons',
  'Ultra-Wideband (UWB)',
  'Geo-fenced Payments',
  'Dynamic Pricing by Location',
  'Hyper-local SEO',
  'Last-mile Optimization',
  'Proximity Security',
  'Heatmapping',
  'Predictive Logistics'
];
