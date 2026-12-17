import bcrypt from 'bcryptjs';
import { PARTS_CATALOG } from './partsCatalog.js';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export const DEMO_FACTORIES = [
  {
    id: 'fac-bhosale',
    name: 'Bhosale Auto Components · Plant 2',
    area: 'Bhosari MIDC, Pune',
    sector: 'Automotive Machining',
    lat: 18.6298,
    lon: 73.8476,
    contactName: 'Vikram Bhosale',
    phone: '+91 98220 41201',
    hourlyDowntimeCostInr: 18500,
  },
  {
    id: 'fac-chakan-gears',
    name: 'Chakan Precision Gears Pvt Ltd',
    area: 'Chakan MIDC Phase II, Pune',
    sector: 'Gearbox & Transmission',
    lat: 18.7606,
    lon: 73.8636,
    contactName: 'Sneha Kulkarni',
    phone: '+91 98231 55012',
    hourlyDowntimeCostInr: 24000,
  },
  {
    id: 'fac-talegaon-stamp',
    name: 'Talegaon Stamping Works',
    area: 'Talegaon MIDC, Pune',
    sector: 'Sheet Metal Press',
    lat: 18.7351,
    lon: 73.6758,
    contactName: 'Rajesh Deshmukh',
    phone: '+91 98500 77834',
    hourlyDowntimeCostInr: 21000,
  },
  {
    id: 'fac-pimpri-poly',
    name: 'Pimpri Polymer Moulders',
    area: 'Pimpri Industrial Estate, Pune',
    sector: 'Injection Moulding',
    lat: 18.6279,
    lon: 73.8009,
    contactName: 'Anil Joshi',
    phone: '+91 97654 31908',
    hourlyDowntimeCostInr: 14500,
  },
  {
    id: 'fac-mihan-agro',
    name: 'MIHAN Agro & Cold Packaging',
    area: 'MIHAN SEZ, Nagpur (Cluster Pilot)',
    sector: 'Automated Packaging',
    lat: 21.0596,
    lon: 79.0432,
    contactName: 'Prakash Sawant',
    phone: '+91 94221 88210',
    hourlyDowntimeCostInr: 16000,
  },
];

export const DEMO_SUPPLIERS = [
  {
    id: 'sup-kulkarni',
    name: 'Kulkarni Bearing House',
    area: 'Sector 7, Bhosari MIDC',
    type: 'Authorized Dealer',
    lat: 18.6415,
    lon: 73.8732, // ~3.0 km from Bhosale Plant 2 (Ring 1)
    contactName: 'Suresh Kulkarni',
    phone: '+91 98223 11409',
    whatsappNumber: '+91 98223 11409',
    medianReplyMinutes: 3,
    confirmedDeliveries: 24,
    accurateDeliveries: 23,
    isNew: false,
  },
  {
    id: 'sup-sahyadri',
    name: 'Sahyadri Mill & Pneumatic Stores',
    area: 'Telco Road, Bhosari MIDC',
    type: 'Industrial Dealer',
    lat: 18.6485,
    lon: 73.8295, // ~2.8 km (Ring 1)
    contactName: 'Mahesh Patil',
    phone: '+91 98220 99311',
    whatsappNumber: '+91 98220 99311',
    medianReplyMinutes: 5,
    confirmedDeliveries: 15,
    accurateDeliveries: 14,
    isNew: false,
  },
  {
    id: 'sup-indrayani',
    name: 'Indrayani Automation & Sensors',
    area: 'Spine Road, Chikhali',
    type: 'Factory Surplus',
    lat: 18.6652,
    lon: 73.8240, // ~4.6 km (Ring 1)
    contactName: 'Nitin Pawar',
    phone: '+91 99210 66234',
    whatsappNumber: '+91 99210 66234',
    medianReplyMinutes: 4,
    confirmedDeliveries: 0,
    accurateDeliveries: 0,
    isNew: true, // New supplier starts at neutral 50
  },
  {
    id: 'sup-ganesh',
    name: 'Shree Ganesh Spares & Bearings',
    area: 'KSB Chowk, Pimpri',
    type: 'Wholesale Stockist',
    lat: 18.6225,
    lon: 73.7920, // ~5.9 km (Ring 2 — deliberately stale 31-day exact match)
    contactName: 'Ramesh Agarwal',
    phone: '+91 98230 77412',
    whatsappNumber: '+91 98230 77412',
    medianReplyMinutes: 18,
    confirmedDeliveries: 18,
    accurateDeliveries: 14,
    isNew: false,
  },
  {
    id: 'sup-apex',
    name: 'Apex Industrial Mart',
    area: 'Moshi MIDC Spine',
    type: 'Dealer & Surplus',
    lat: 18.6890,
    lon: 73.9020, // ~8.7 km (Ring 2)
    contactName: 'Deepak Shinde',
    phone: '+91 97632 45120',
    whatsappNumber: '+91 97632 45120',
    medianReplyMinutes: 12,
    confirmedDeliveries: 10,
    accurateDeliveries: 7,
    isNew: false,
  },
  {
    id: 'sup-deccan',
    name: 'Deccan Valves & Hydraulics',
    area: 'Nigdi Pradhikaran, Pune',
    type: 'Valve Specialist',
    lat: 18.6540,
    lon: 73.7650, // ~9.1 km (Ring 2)
    contactName: 'Pravin Gokhale',
    phone: '+91 98901 23480',
    whatsappNumber: '+91 98901 23480',
    medianReplyMinutes: 6,
    confirmedDeliveries: 20,
    accurateDeliveries: 19,
    isNew: false,
  },
  {
    id: 'sup-chakan-hub',
    name: 'Chakan Drive & Belt Centre',
    area: 'Chakan MIDC Phase I',
    type: 'Authorized Dealer',
    lat: 18.7580,
    lon: 73.8540, // ~14.3 km (Ring 2) / or 16+ km
    contactName: 'Amol Jadhav',
    phone: '+91 98229 34890',
    whatsappNumber: '+91 98229 34890',
    medianReplyMinutes: 8,
    confirmedDeliveries: 12,
    accurateDeliveries: 11,
    isNew: false,
  },
  {
    id: 'sup-talegaon-tools',
    name: 'Talegaon Machine & Spare Depot',
    area: 'Talegaon Dabhade MIDC',
    type: 'Repair & Stockist',
    lat: 18.7320,
    lon: 73.6810, // ~20.9 km (Ring 3)
    contactName: 'Santosh Kale',
    phone: '+91 98501 11298',
    whatsappNumber: '+91 98501 11298',
    medianReplyMinutes: 14,
    confirmedDeliveries: 9,
    accurateDeliveries: 8,
    isNew: false,
  },
];

export const FALLBACK_OPTIONS = [
  {
    id: 'fb-repair',
    kind: 'Repair / Rebuild Shop',
    name: 'Maratha Precision Bearing & Spindle Rebuild',
    area: 'Bhosari MIDC Sector 10 · 2.4 km away',
    etaText: '3 h 30 m turnaround',
    detail: 'Can re-sleeve housing or press-fit rebuilt 6204 carrier assembly on-site.',
    phone: '+91 98224 55102',
  },
  {
    id: 'fb-fabricate',
    kind: 'Machine Shop (Fabricate)',
    name: 'Omkar CNC & Turning Works',
    area: 'Telco Road, Pimpri · 4.1 km away',
    etaText: '4 h 15 m custom turn',
    detail: 'Can machine stepped spacer sleeve (42 -> 47 mm OD) so 6004-2RS fits safely.',
    phone: '+91 98233 78901',
  },
  {
    id: 'fb-cannibalize',
    kind: 'Idle Machine Nearby',
    name: 'Pimpri Polymer Moulders · Standby Line B',
    area: 'Pimpri Industrial Estate · 4.9 km away',
    etaText: '1 h 50 m temporary loan',
    detail: 'Conveyor unit B is idle for scheduled maintenance until Monday; identical 6204-2RS pillow cartridge.',
    phone: '+91 97654 31908',
  },
];

export function buildSeedListings(now = Date.now()) {
  const baseListings = [
    // Flagship demo scenario:
    // 1. Kulkarni Bearing House (3.0 km, Ring 1): NBC 6204 ZZ (Safe equivalent, Refurbished, confirmed 12m ago)
    {
      id: 'lst-101',
      supplierId: 'sup-kulkarni',
      partNumber: '6204-ZZ',
      displayName: 'NBC 6204 ZZ',
      quantity: 6,
      condition: 'Refurbished',
      priceInr: 210,
      lastVerifiedAt: new Date(now - 12 * MINUTE_MS).toISOString(),
    },
    // 2. Shree Ganesh Spares (5.9 km, Ring 2): SKF 6204-2RS (Exact match, New, STALE 31 days ago)
    {
      id: 'lst-102',
      supplierId: 'sup-ganesh',
      partNumber: '6204-2RS',
      displayName: 'SKF 6204-2RS',
      quantity: 10,
      condition: 'New',
      priceInr: 340,
      lastVerifiedAt: new Date(now - 31 * DAY_MS).toISOString(),
    },
    // 3. Apex Industrial Mart (8.7 km, Ring 2): 6004-2RS (Risky substitute, Used, 2 days ago)
    {
      id: 'lst-103',
      supplierId: 'sup-apex',
      partNumber: '6004-2RS',
      displayName: '6004-2RS',
      quantity: 8,
      condition: 'Used',
      priceInr: 140,
      lastVerifiedAt: new Date(now - 2 * DAY_MS).toISOString(),
    },
    // 4. Sahyadri Mill (2.8 km, Ring 1): Belts, Seals, Pneumatics
    {
      id: 'lst-104',
      supplierId: 'sup-sahyadri',
      partNumber: 'B-52',
      displayName: 'Fenner B-52 V-Belt',
      quantity: 6,
      condition: 'New',
      priceInr: 420,
      lastVerifiedAt: new Date(now - 45 * MINUTE_MS).toISOString(),
    },
    {
      id: 'lst-105',
      supplierId: 'sup-sahyadri',
      partNumber: 'TC-20x47x7',
      displayName: 'Oil Seal TC 20x47x7',
      quantity: 12,
      condition: 'New',
      priceInr: 95,
      lastVerifiedAt: new Date(now - 3 * HOUR_MS).toISOString(),
    },
    {
      id: 'lst-106',
      supplierId: 'sup-sahyadri',
      partNumber: '5/2-SOL-24V',
      displayName: '5/2 Solenoid Valve 24V DC',
      quantity: 3,
      condition: 'New',
      priceInr: 1650,
      lastVerifiedAt: new Date(now - 5 * HOUR_MS).toISOString(),
    },
    // 5. Indrayani Automation (4.6 km, Ring 1, New supplier -> Trust 50)
    {
      id: 'lst-107',
      supplierId: 'sup-indrayani',
      partNumber: 'M12-PNP-NO',
      displayName: 'M12 Inductive Sensor PNP NO',
      quantity: 4,
      condition: 'New',
      priceInr: 890,
      lastVerifiedAt: new Date(now - 2 * HOUR_MS).toISOString(),
    },
    {
      id: 'lst-108',
      supplierId: 'sup-indrayani',
      partNumber: 'LC1D18-24V',
      displayName: 'Schneider LC1D18 24V',
      quantity: 2,
      condition: 'New',
      priceInr: 1450,
      lastVerifiedAt: new Date(now - 1 * DAY_MS).toISOString(),
    },
    // 6. Deccan Valves (9.1 km, Ring 2)
    {
      id: 'lst-109',
      supplierId: 'sup-deccan',
      partNumber: 'GV-2IN-SS',
      displayName: 'Gate Valve 2 in SS316',
      quantity: 2,
      condition: 'New',
      priceInr: 6800,
      lastVerifiedAt: new Date(now - 30 * MINUTE_MS).toISOString(),
    },
    {
      id: 'lst-110',
      supplierId: 'sup-deccan',
      partNumber: 'BV-2IN-SS',
      displayName: 'Ball Valve 2 in SS316',
      quantity: 5,
      condition: 'Refurbished',
      priceInr: 4900,
      lastVerifiedAt: new Date(now - 4 * HOUR_MS).toISOString(),
    },
    // 7. Chakan Drive & Belt Centre (14.3 km, Ring 2)
    {
      id: 'lst-111',
      supplierId: 'sup-chakan-hub',
      partNumber: '6205-2RS',
      displayName: 'SKF 6205-2RS',
      quantity: 14,
      condition: 'New',
      priceInr: 410,
      lastVerifiedAt: new Date(now - 6 * HOUR_MS).toISOString(),
    },
    {
      id: 'lst-112',
      supplierId: 'sup-chakan-hub',
      partNumber: 'BX-52',
      displayName: 'Cogged V-Belt BX-52',
      quantity: 8,
      condition: 'New',
      priceInr: 510,
      lastVerifiedAt: new Date(now - 1 * DAY_MS).toISOString(),
    },
    // 8. Talegaon Machine & Spare Depot (20.9 km, Ring 3)
    {
      id: 'lst-113',
      supplierId: 'sup-talegaon-tools',
      partNumber: '6204-2RS',
      displayName: 'FAG 6204-2RS',
      quantity: 5,
      condition: 'New',
      priceInr: 360,
      lastVerifiedAt: new Date(now - 90 * MINUTE_MS).toISOString(),
    },
    {
      id: 'lst-114',
      supplierId: 'sup-talegaon-tools',
      partNumber: 'LOVEJOY-L095',
      displayName: 'Lovejoy L095 Coupling',
      quantity: 3,
      condition: 'Used',
      priceInr: 720,
      lastVerifiedAt: new Date(now - 12 * DAY_MS).toISOString(),
    },
  ];

  const kulkarniParts = new Set(
    baseListings.filter((l) => l.supplierId === 'sup-kulkarni').map((l) => l.partNumber),
  );
  PARTS_CATALOG.forEach((part, idx) => {
    if (!kulkarniParts.has(part.partNumber)) {
      baseListings.push({
        id: `lst-k-${idx + 200}`,
        supplierId: 'sup-kulkarni',
        partNumber: part.partNumber,
        displayName: part.name,
        quantity: 6 + (idx % 5) * 2,
        condition: 'New',
        priceInr: 220 + (idx % 8) * 65,
        lastVerifiedAt: new Date(now - 15 * MINUTE_MS).toISOString(),
      });
    }
  });

  return baseListings;
}

export function buildSeedUsers() {
  const passwordHash = bcrypt.hashSync('PartPulse123!', 10);
  return [
    {
      id: 'usr-engineer',
      name: 'Vikram Bhosale',
      email: 'engineer@bhosaleauto.in',
      passwordHash,
      role: 'factory',
      organizationId: 'fac-bhosale',
      organizationName: 'Bhosale Auto Components · Plant 2',
      refreshTokenHash: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr-supplier',
      name: 'Suresh Kulkarni',
      email: 'suresh@kulkarnibearings.in',
      passwordHash,
      role: 'supplier',
      organizationId: 'sup-kulkarni',
      organizationName: 'Kulkarni Bearing House',
      refreshTokenHash: null,
      createdAt: new Date().toISOString(),
    },
  ];
}
