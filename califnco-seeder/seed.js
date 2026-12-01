const { initializeApp } = require('firebase/app');
const { getFirestore, doc, writeBatch, serverTimestamp } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyBaNADezpGCzO7K0kC6c0iPLVARHMaIKyU",
  authDomain: "water-purifiers-e14ae.firebaseapp.com",
  projectId: "water-purifiers-e14ae",
  storageBucket: "water-purifiers-e14ae.firebasestorage.app",
  messagingSenderId: "856746150445",
  appId: "1:856746150445:web:42a7a053d48d4d610c06a4"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const images = {
  purifiers: [
    'https://images.unsplash.com/photo-1659346435902-9bd10146b5d9?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1662647343432-a8710bfd6162?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1667404202905-4335b5370d96?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1662454378054-8613b673b11e?w=600&auto=format&fit=crop&q=80'
  ],
  dispensers: [
    'https://images.unsplash.com/photo-1742660861454-22f55faf113a?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1662454378054-8613b673b11e?w=600&auto=format&fit=crop&q=80'
  ],
  pumps: [
    'https://images.unsplash.com/photo-1627752633728-85ebd86dfe4a?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1598892211204-0080b01647ca?w=600&auto=format&fit=crop&q=80'
  ],
  filters: [
    'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1659346435902-9bd10146b5d9?w=600&auto=format&fit=crop&q=80'
  ],
  spares: [
    'https://images.unsplash.com/photo-1521207418485-99c705420785?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1562448079-7557fc7f04e9?w=600&auto=format&fit=crop&q=80'
  ]
};

const baseProducts = [
  // 1. Water Purifiers (12 items)
  { name: 'AquaPure Elite RO+UV+TDS Water Purifier', cat: 'Water Purifiers', ret: 14500, who: 9800, min: 2, img: 'https://images.unsplash.com/photo-1659346435902-9bd10146b5d9?w=600&auto=format&fit=crop&q=80' },
  { name: 'HydroShield Copper Alkaline 10L Purifier', cat: 'Water Purifiers', ret: 16999, who: 11500, min: 2, img: 'https://images.unsplash.com/photo-1662647343432-a8710bfd6162?w=600&auto=format&fit=crop&q=80' },
  { name: 'PureLife Grand Mineral RO 12L System', cat: 'Water Purifiers', ret: 12999, who: 8700, min: 3, img: 'https://images.unsplash.com/photo-1667404202905-4335b5370d96?w=600&auto=format&fit=crop&q=80' },
  { name: 'AquaFlow Smart Digital Touch RO Purifier', cat: 'Water Purifiers', ret: 18999, who: 13200, min: 2, img: '/products/aquaflow.jpg' },
  { name: 'CleanDrop Pro Wall-Mounted UV+UF Purifier', cat: 'Water Purifiers', ret: 8999, who: 6100, min: 4, img: 'https://images.pexels.com/photos/27176108/pexels-photo-27176108/free-photo-of-filling-reusable-bottle-at-kitchen-sink.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'CrystalClear Under-Sink Compact RO System', cat: 'Water Purifiers', ret: 17500, who: 12000, min: 2, img: '/products/crystalclear-undersink.jpg' },
  { name: 'AquaNourish Alkaline Water Ionizer & RO', cat: 'Water Purifiers', ret: 24999, who: 17500, min: 2, img: '/products/aquanourish.jpg' },
  { name: 'EcoPure Gravity Non-Electric Filter 16L', cat: 'Water Purifiers', ret: 3499, who: 2300, min: 6, img: 'https://images.pexels.com/photos/6857798/pexels-photo-6857798.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'AquaVital Active Copper Max Water Purifier', cat: 'Water Purifiers', ret: 15499, who: 10500, min: 2, img: 'https://images.pexels.com/photos/4107295/pexels-photo-4107295.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'PureStream Commercial 50 LPH RO Plant', cat: 'Water Purifiers', ret: 32000, who: 24000, min: 1, img: 'https://images.pexels.com/photos/15357336/pexels-photo-15357336/free-photo-of-view-of-two-sinks-near-a-window-with-bowls-and-glassware-on-the-windowsill.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'MaxSafe Multi-Stage Zinc Booster RO', cat: 'Water Purifiers', ret: 13999, who: 9400, min: 3, img: '/products/maxsafe.jpg' },
  { name: 'AquaShield Industrial 100 LPH Water Purifier', cat: 'Water Purifiers', ret: 54000, who: 42000, min: 1, img: 'https://images.unsplash.com/photo-1784790601912-b30717b805b8?w=600&auto=format&fit=crop&q=80' },

  // 2. Dispensers (10 items)
  { name: 'HydroChill Hot & Cold Floor Standing Dispenser', cat: 'Water Dispensers', ret: 11500, who: 8200, min: 2, img: 'https://images.pexels.com/photos/33957225/pexels-photo-33957225/free-photo-of-outdoor-water-coolers-at-fleet-feet-store.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'AquaDesk Tabletop Mini Cold Dispenser', cat: 'Water Dispensers', ret: 6800, who: 4900, min: 3, img: 'https://images.unsplash.com/photo-1742660861454-22f55faf113a?w=600&auto=format&fit=crop&q=80' },
  { name: 'PureFrost Bottom-Loading Bottled Dispenser', cat: 'Water Dispensers', ret: 13999, who: 10100, min: 2, img: 'https://images.pexels.com/photos/7580962/pexels-photo-7580962.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'ThermoFlow Instant Hot Water Dispenser 3L', cat: 'Water Dispensers', ret: 5499, who: 3800, min: 4, img: 'https://images.pexels.com/photos/34206531/pexels-photo-34206531/free-photo-of-stainless-steel-hot-water-dispenser-on-stand.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'OfficeMate 3-Tap Normal Hot Cold Dispenser', cat: 'Water Dispensers', ret: 12800, who: 9100, min: 2, img: 'https://images.pexels.com/photos/30224434/pexels-photo-30224434/free-photo-of-colorful-water-taps-in-vibrant-outdoor-setting.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'AquaBar Countertop Direct Piping Dispenser', cat: 'Water Dispensers', ret: 15999, who: 11400, min: 2, img: 'https://images.pexels.com/photos/6853448/pexels-photo-6853448.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'PureChill SS-304 Heavy Duty Water Cooler 40L', cat: 'Water Dispensers', ret: 27500, who: 21000, min: 1, img: 'https://images.pexels.com/photos/36215888/pexels-photo-36215888/free-photo-of-outdoor-water-faucet-dripping-in-urban-setting.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'EcoTap Manual Press Desktop Dispenser', cat: 'Water Dispensers', ret: 1200, who: 750, min: 10, img: 'https://images.pexels.com/photos/31493645/pexels-photo-31493645/free-photo-of-rustic-old-faucet-with-dripping-water-in-sink.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'AquaSensor Touchless Automatic Dispenser', cat: 'Water Dispensers', ret: 8900, who: 6300, min: 3, img: 'https://images.pexels.com/photos/5737575/pexels-photo-5737575.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'BrewMaster Hot Water Dispenser with Temp Gauge', cat: 'Water Dispensers', ret: 7999, who: 5500, min: 3, img: '/products/brewmaster-dispenser.jpg' },

  // 3. Booster Pumps (10 items)
  { name: 'Kemflo 48V High Pressure RO Booster Pump', cat: 'Booster Pumps', ret: 2800, who: 1850, min: 5, img: 'https://images.unsplash.com/photo-1627752633728-85ebd86dfe4a?w=600&auto=format&fit=crop&q=80' },
  { name: 'BNQS 100 GPD Heavy Duty Diaphragm Pump', cat: 'Booster Pumps', ret: 2200, who: 1450, min: 5, img: 'https://images.pexels.com/photos/34194564/pexels-photo-34194564/free-photo-of-industrial-motor-on-wooden-surface-in-workshop.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'AquaPower 75 GPD Domestic RO Booster Pump', cat: 'Booster Pumps', ret: 1950, who: 1280, min: 6, img: 'https://images.pexels.com/photos/32489252/pexels-photo-32489252/free-photo-of-industrial-pump-and-hose-equipment-outdoor-view.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'HydroForce 150 GPD High Flow RO Pump', cat: 'Booster Pumps', ret: 3400, who: 2300, min: 4, img: 'https://images.unsplash.com/photo-1598892211204-0080b01647ca?w=600&auto=format&fit=crop&q=80' },
  { name: 'PureDrive 24V DC Silent Booster Pump', cat: 'Booster Pumps', ret: 2450, who: 1600, min: 5, img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80' },
  { name: 'UltraFlow 300 GPD Commercial RO Pump', cat: 'Booster Pumps', ret: 5200, who: 3800, min: 2, img: 'https://images.pexels.com/photos/40129697/pexels-photo-40129697/free-photo-of-orange-pump-station-in-jakarta-indonesia.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'AquaBoost Vibration-Damped Self Priming Pump', cat: 'Booster Pumps', ret: 2600, who: 1750, min: 5, img: 'https://images.pexels.com/photos/31355851/pexels-photo-31355851/free-photo-of-vintage-water-pump-in-traditional-japanese-setting.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'DuraMax Heavy Copper Wound RO Pump 100G', cat: 'Booster Pumps', ret: 2900, who: 1950, min: 4, img: 'https://images.unsplash.com/photo-1786348521546-3c7f7c5fc87d?w=600&auto=format&fit=crop&q=80' },
  { name: 'ProPress Mini Pressure Boosting Inline Pump', cat: 'Booster Pumps', ret: 1800, who: 1190, min: 6, img: 'https://images.pexels.com/photos/38360727/pexels-photo-38360727/free-photo-of-vintage-hand-operated-water-pump-in-field.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'GrandVolt Dual Voltage 24/36V Booster Pump', cat: 'Booster Pumps', ret: 3100, who: 2150, min: 4, img: 'https://images.unsplash.com/photo-1793078299304-5e20a437a2b3?w=600&auto=format&fit=crop&q=80' },

  // 4. Filter Cartridges & Membranes (10 items)
  { name: 'Filmtec 75 GPD High Rejection RO Membrane', cat: 'Filter Cartridges', ret: 1850, who: 1150, min: 10, img: 'https://images.pexels.com/photos/38893871/pexels-photo-38893871.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'AquaDrop 5-Micron Spun PP Sediment Filter (Pack of 4)', cat: 'Filter Cartridges', ret: 650, who: 320, min: 15, img: 'https://images.pexels.com/photos/8488035/pexels-photo-8488035.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'Coconut Shell Carbon Block CTO Cartridge 10-inch', cat: 'Filter Cartridges', ret: 480, who: 260, min: 20, img: 'https://images.pexels.com/photos/35137859/pexels-photo-35137859/free-photo-of-rustic-outdoor-water-faucet-dripping-with-natural-gray-tones.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'BioAlkaline Mineral Cartridge with Antioxidants', cat: 'Filter Cartridges', ret: 850, who: 490, min: 10, img: 'https://images.unsplash.com/photo-1662454378054-8613b673b11e?w=600&auto=format&fit=crop&q=80' },
  { name: 'Vontron 100 GPD Dry Membrane Element', cat: 'Filter Cartridges', ret: 1450, who: 920, min: 10, img: '/products/vontron.jpg' },
  { name: 'Active Copper + Zinc Infusion Filter Inline', cat: 'Filter Cartridges', ret: 990, who: 580, min: 8, img: 'https://images.pexels.com/photos/15206136/pexels-photo-15206136.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'Granular Activated Carbon (GAC) Pre-Filter', cat: 'Filter Cartridges', ret: 420, who: 230, min: 20, img: 'https://images.pexels.com/photos/13726337/pexels-photo-13726337.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'Ultra-Filtration (UF) Hollow Fiber Membrane 0.01M', cat: 'Filter Cartridges', ret: 750, who: 430, min: 10, img: '/products/uf-membrane.jpg' },
  { name: 'Anti-Scalant Balls Cartridge for Hard Water', cat: 'Filter Cartridges', ret: 380, who: 190, min: 25, img: 'https://images.unsplash.com/photo-1562448079-7557fc7f04e9?w=600&auto=format&fit=crop&q=80' },
  { name: 'Universal Complete 4-Stage Filter Replacement Kit', cat: 'Filter Cartridges', ret: 2100, who: 1350, min: 6, img: '/products/universal-kit.jpg' },

  // 5. Spares & Fittings (10 items)
  { name: 'PureTek 24V Heavy Duty SMPS Power Adapter', cat: 'Spares & Fittings', ret: 850, who: 460, min: 10, img: '/products/puretek-smps.jpg' },
  { name: 'Solenoid Valve (SV) 24V Copper Coil 1/4-inch', cat: 'Spares & Fittings', ret: 450, who: 240, min: 15, img: 'https://images.pexels.com/photos/7616004/pexels-photo-7616004.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'Low Pressure Switch (LPS) Sensor Quick Connect', cat: 'Spares & Fittings', ret: 190, who: 95, min: 25, img: 'https://images.pexels.com/photos/7937309/pexels-photo-7937309.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'High Pressure Switch (HPS) Auto Cut-off Unit', cat: 'Spares & Fittings', ret: 220, who: 110, min: 25, img: 'https://images.pexels.com/photos/4494656/pexels-photo-4494656.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'Food Grade RO Tubing Pipe 1/4-inch (50 Metres Roll)', cat: 'Spares & Fittings', ret: 750, who: 420, min: 5, img: 'https://images.pexels.com/photos/28101094/pexels-photo-28101094/free-photo-of-flexible-water-pipe-with-steel-braid.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'Pre-Filter Housing 10-inch Heavy Transparent Bowl', cat: 'Spares & Fittings', ret: 680, who: 380, min: 10, img: '/products/pre-filter-housing.jpg' },
  { name: 'Quick Connect Push-fit Elbow & Tee Connectors (Pack of 20)', cat: 'Spares & Fittings', ret: 400, who: 190, min: 10, img: 'https://images.pexels.com/photos/28178448/pexels-photo-28178448.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'Flow Restrictor FR-450 with Quick Fittings', cat: 'Spares & Fittings', ret: 160, who: 75, min: 30, img: 'https://images.pexels.com/photos/5711732/pexels-photo-5711732.jpeg?auto=compress&cs=tinysrgb&w=600' },
  { name: 'Digital Handheld TDS Water Quality Testing Meter', cat: 'Spares & Fittings', ret: 499, who: 250, min: 15, img: 'https://images.unsplash.com/photo-1513827574967-e763dd0bc329?w=600&auto=format&fit=crop&q=80' },
  { name: 'Stainless Steel Water Purifier Faucet Tap', cat: 'Spares & Fittings', ret: 590, who: 340, min: 10, img: '/products/faucet-tap.jpg' }
];

async function seed() {
  console.log('Seeding 52 products to Firestore using Client SDK...');
  const batch = writeBatch(db);

  baseProducts.forEach((item, index) => {
    const docRef = doc(db, 'products', `prod_${index + 1}`);
    batch.set(docRef, {
      ...item,
      inStock: true,
      description: `High performance ${item.cat.toLowerCase()} built with industry standard materials. Engineered for long lasting reliability and efficiency.`,
      rating: parseFloat((4.2 + (index % 7) * 0.1).toFixed(1)),
      createdAt: serverTimestamp()
    });
  });

  await batch.commit();
  console.log('Successfully seeded 52 products into Firestore!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});