const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1659346435902-9bd10146b5d9?w=600&auto=format&fit=crop&q=80';

const CATEGORY_IMAGES = {
  'Water Purifiers':
    'https://images.unsplash.com/photo-1659346435902-9bd10146b5d9?w=600&auto=format&fit=crop&q=80',
  'Water Dispensers':
    'https://images.unsplash.com/photo-1742660861454-22f55faf113a?w=600&auto=format&fit=crop&q=80',
  'Booster Pumps':
    'https://images.unsplash.com/photo-1627752633728-85ebd86dfe4a?w=600&auto=format&fit=crop&q=80',
  'Filter Cartridges':
    'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=600&auto=format&fit=crop&q=80',
  'Spares & Fittings':
    'https://images.unsplash.com/photo-1521207418485-99c705420785?w=600&auto=format&fit=crop&q=80'
};

export const PRODUCT_LOCAL_IMAGES = {
  'Vontron 100 GPD Dry Membrane Element': require('../../assets/products/vontron.jpg'),
  'Ultra-Filtration (UF) Hollow Fiber Membrane 0.01M': require('../../assets/products/uf-membrane.jpg'),
  'Universal Complete 4-Stage Filter Replacement Kit': require('../../assets/products/universal-kit.jpg'),
  'MaxSafe Multi-Stage Zinc Booster RO': require('../../assets/products/maxsafe.jpg'),
  'AquaFlow Smart Digital Touch RO Purifier': require('../../assets/products/aquaflow.jpg'),
  'AquaNourish Alkaline Water Ionizer & RO': require('../../assets/products/aquanourish.jpg'),
  'Pre-Filter Housing 10-inch Heavy Transparent Bowl': require('../../assets/products/pre-filter-housing.jpg'),
  'Stainless Steel Water Purifier Faucet Tap': require('../../assets/products/faucet-tap.jpg'),
  'PureTek 24V Heavy Duty SMPS Power Adapter': require('../../assets/products/puretek-smps.jpg'),
  'CrystalClear Under-Sink Compact RO System': require('../../assets/products/crystalclear-undersink.jpg'),
  'BrewMaster Hot Water Dispenser with Temp Gauge': require('../../assets/products/brewmaster-dispenser.jpg')
};

export const CATEGORIES = [
  'Water Purifiers',
  'Water Dispensers',
  'Booster Pumps',
  'Filter Cartridges',
  'Spares & Fittings',
  'All'
];

export const getProductImageSource = (item) => {
  if (!item) return { uri: DEFAULT_IMAGE };
  if (PRODUCT_LOCAL_IMAGES[item.name]) {
    return PRODUCT_LOCAL_IMAGES[item.name];
  }
  if (
    item.img &&
    !item.img.startsWith('/products/') &&
    !item.img.includes('cataas.com') &&
    !item.img.includes('placekitten') &&
    !item.img.includes('1585837575652') &&
    !item.img.includes('154481615512') &&
    !item.img.includes('1628744448840') &&
    !item.img.includes('1607613009820') &&
    !item.img.includes('1584308666744') &&
    !item.img.includes('1581092580497') &&
    !item.img.includes('1581092162384') &&
    !item.img.includes('6086747') &&
    !item.img.includes('3861969') &&
    !item.img.includes('8004597')
  ) {
    return { uri: item.img };
  }
  return { uri: CATEGORY_IMAGES[item.cat] || DEFAULT_IMAGE };
};

export const getProductMeta = (item, isDealer = false) => {
  const price = Number(isDealer ? item.who : item.ret) || 0;
  const seed = (item.name || '').length;
  const discountPct = seed % 4 === 0 ? 20 : seed % 3 === 0 ? 15 : seed % 2 === 0 ? 10 : 0;
  const badge =
    discountPct > 0 ? `${discountPct}% OFF` : 'NEW';
  const mrp =
    discountPct > 0
      ? Math.round((price / (1 - discountPct / 100)) / 10) * 10
      : Math.round((price * 1.15) / 10) * 10;

  const rating = (4.6 + ((seed % 4) * 0.1)).toFixed(1);
  const reviews = 85 + ((seed * 17) % 280);

  let subtitle = item.cat || 'Water System';
  if (item.cat === 'Water Purifiers') {
    subtitle = seed % 2 === 0 ? '7-Stage RO + UV + UF' : '8-Stage Copper + RO';
  } else if (item.cat === 'Water Dispensers') {
    subtitle = 'Hot, Cold & Normal Tap';
  } else if (item.cat === 'Booster Pumps') {
    subtitle = 'High Pressure Low Noise';
  } else if (item.cat === 'Filter Cartridges') {
    subtitle = 'Food-Grade Filtration Media';
  } else if (item.cat === 'Spares & Fittings') {
    subtitle = 'OEM Certified Component';
  }

  const specs =
    item.cat === 'Water Purifiers'
      ? [
          { label: 'Purification Technology', value: 'RO + UV + UF + Copper' },
          { label: 'Storage Capacity', value: '10 Litres (Food-Grade)' },
          { label: 'Purification Rate', value: 'Up to 20 L/hr' },
          { label: 'Input Water TDS', value: 'Up to 2000 ppm' },
          { label: 'Dimensions (H x W x D)', value: '420 x 310 x 240 mm' }
        ]
      : item.cat === 'Water Dispensers'
      ? [
          { label: 'Temperature Modes', value: 'Hot (85°C) / Cold (10°C)' },
          { label: 'Tank Material', value: 'SS-304 Food Grade' },
          { label: 'Cooling Capacity', value: '3.5 Litres / hr' },
          { label: 'Power Consumption', value: '500W Heating / 90W Cooling' },
          { label: 'Warranty', value: '1 Year Comprehensive' }
        ]
      : [
          { label: 'Category', value: item.cat || 'Purifier Component' },
          { label: 'Compatibility', value: 'Universal Standard Fit' },
          { label: 'Build Standard', value: 'NSF / Food-Grade Certified' },
          { label: 'Dealer MOQ', value: `${item.min || 1} units` },
          { label: 'Warranty', value: '6 Months Replacement' }
        ];

  const highlights =
    item.cat === 'Water Purifiers'
      ? [
          { icon: 'funnel-outline', label: '8-Stage Filtration', tint: '#EFF6FF', color: '#0B2240' },
          { icon: 'flask-outline', label: 'Copper+ Mineralizer', tint: '#ECFEFF', color: '#0E7490' },
          { icon: 'speedometer-outline', label: 'Smart TDS Controller', tint: '#EFF6FF', color: '#0B2240' },
          { icon: 'shield-checkmark-outline', label: '1-Year Warranty', tint: '#ECFDF5', color: '#0F766E' }
        ]
      : [
          { icon: 'checkmark-circle-outline', label: 'OEM Certified', tint: '#EFF6FF', color: '#0B2240' },
          { icon: 'flash-outline', label: 'High Efficiency', tint: '#ECFEFF', color: '#0E7490' },
          { icon: 'construct-outline', label: 'Easy Installation', tint: '#EFF6FF', color: '#0B2240' },
          { icon: 'shield-checkmark-outline', label: 'Quality Tested', tint: '#ECFDF5', color: '#0F766E' }
        ];

  return {
    price,
    mrp,
    discountPct: discountPct || 15,
    badge,
    rating,
    reviews,
    subtitle,
    specs,
    highlights
  };
};
