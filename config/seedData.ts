import {
  Category,
  Collection,
  CustomizerOptionsConfig,
  GoldPricingConfig,
  MediaItem,
  MotionSettings,
  Product,
  SiteConfig,
} from '../types';

export const ASSETS = {
  heroGoldRings: import.meta.env.BASE_URL + 'assets/images/hero_gold_rings_1795820759899.jpg',
  classicYellow: import.meta.env.BASE_URL + 'assets/images/ring_classic_yellow_1795820760894.jpg',
  whiteDiamond: import.meta.env.BASE_URL + 'assets/images/ring_white_diamond_1795820760158.jpg',
  roseBrushed: import.meta.env.BASE_URL + 'assets/images/ring_rose_brushed_1795820761472.jpg',
  workedHammered: import.meta.env.BASE_URL + 'assets/images/ring_worked_hammered_1795820760699.jpg',
  atelierCraft: import.meta.env.BASE_URL + 'assets/images/atelier_goldsmith_craft_1795820761489.jpg',
};

export const OFFICIAL_WHATSAPP_NUMBER = '5511952070845';

export const OFFICIAL_PHONE_DISPLAY = '(11) 95207-0845';

export const OFFICIAL_INSTAGRAM_URL = 'https://www.instagram.com/andre2139andre/';

export const OFFICIAL_INSTAGRAM_HANDLE = '@andre2139andre';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-ouro-18k',
    name: 'Alianças de Ouro 18K',
    slug: 'aliancas-de-ouro-18k',
    description: 'Peças forjadas em ouro 750 com precisão contemporânea.',
    imageUrl: ASSETS.classicYellow,
    order: 1,
    visible: true,
  },
  {
    id: 'cat-platina-1',
    name: 'Alianças de Platina',
    slug: 'aliancas-de-platina',
    description: 'Elegância atemporal em platina pura para casais que buscam sofisticação.',
    imageUrl: ASSETS.whiteDiamond,
    order: 2,
    visible: true,
  },
  {
    id: 'cat-rose-1',
    name: 'Alianças de Ouro Rose',
    slug: 'aliancas-de-ouro-rose',
    description: 'Tom romântico e moderno em ouro rose 18K com acabamento premium.',
    imageUrl: ASSETS.roseBrushed,
    order: 3,
    visible: true,
  },
];

export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: 'col-clasic-yellow-1',
    name: 'Clássico Dourado',
    slug: 'classico-dourado',
    description: 'A linha que define tradição e elegância em ouro 18k amarelo.',
    bannerUrl: ASSETS.atelierCraft,
    visible: true,
  },
  {
    id: 'col-modern-white-1',
    name: 'Brilho Contemporâneo',
    slug: 'brilho-contemporaneo',
    description: 'Design moderno com diamantes em ouro branco, para quem aprecia minimalismo.',
    bannerUrl: ASSETS.whiteDiamond,
    visible: true,
  },
  {
    id: 'col-rose-brushed-1',
    name: 'Carícia Dourada',
    slug: 'carica-dourada',
    description: 'Linhas suaves em ouro rose, inspiradas na textura de um pôr do sol.',
    bannerUrl: ASSETS.roseBrushed,
    visible: true,
  },
];

export const GOLD_PRICING_CONFIG: GoldPricingConfig = {
  basePricePerGram: 120,
  goldTypes: {
    '18k-yellow': { purity: 0.750, multiplier: 1.0, color: '#D4AF37' },
    '18k-white': { purity: 0.750, multiplier: 1.15, color: '#E8E8E8' },
    '18k-rose': { purity: 0.750, multiplier: 1.1, color: '#B76E79' },
    platinum: { purity: 0.950, multiplier: 2.5, color: '#C0C0C0' },
  },
  minWeightGrams: 2,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-alianca-classica-1',
    name: 'Aliança Clássica Dourada',
    slug: 'alianca-classica-dourada',
    price: 890,
    goldType: '18k-yellow',
    weightGrams: 4.5,
    description: 'Anel de ouro 18k com acabamento polido e perfil comfort fit.',
    images: [ASSETS.classicYellow],
    sizes: [12, 14, 16, 18, 20],
    visible: true,
    featured: true,
  },
  {
    id: 'prod-alianca-diamante-1',
    name: 'Aliança com Diamante',
    slug: 'alianca-com-diamante',
    price: 1450,
    goldType: '18k-white',
    weightGrams: 3.8,
    description: 'Aliança em ouro branco com diamantes micro-pavê e acabamento espeçado.',
    images: [ASSETS.whiteDiamond],
    sizes: [10, 12, 14, 16, 18],
    visible: true,
    featured: true,
  },
  {
    id: 'prod-alianca-rose-1',
    name: 'Aliança Rose Escovada',
    slug: 'alianca-rose-escovada',
    price: 980,
    goldType: '18k-rose',
    weightGrams: 4.2,
    description: 'Anel em ouro rose com acabamento escovado e detalhes em alto relevo.',
    images: [ASSETS.roseBrushed],
    sizes: [11, 13, 15, 17, 19],
    visible: true,
    featured: false,
  },
  {
    id: 'prod-alianca-hammered-1',
    name: 'Aliança Martelada',
    slug: 'alianca-martelada',
    price: 1100,
    goldType: '18k-yellow',
    weightGrams: 5.0,
    description: 'Textura artesanal martelada em ouro 18k, peça única e artesanal.',
    images: [ASSETS.workedHammered],
    sizes: [12, 14, 16, 18],
    visible: true,
    featured: false,
  },
  {
    id: 'prod-alianca-atelier-1',
    name: 'Aliança Atelier Goldsmith',
    slug: 'alianca-atelier-goldsmith',
    price: 2200,
    goldType: '18k-yellow',
    weightGrams: 6.5,
    description: 'Peça exclusiva da linha Atelier com detalhes em relevo e acabamento artesanal.',
    images: [ASSETS.atelierCraft],
    sizes: [12, 14, 16, 18, 20, 22],
    visible: true,
    featured: true,
  },
];

export const MEDIA_ASSETS: MediaItem[] = [
  {
    id: 'media-hero-gold',
    url: ASSETS.heroGoldRings,
    alt: 'Coleção de alianças douradas',
    type: 'image',
  },
  {
    id: 'media-atelier-craft',
    url: ASSETS.atelierCraft,
    alt: 'Ateliê de ourivesaria',
    type: 'image',
  },
];

export const SITE_CONFIG: SiteConfig = {
  name: 'Rei da Aliança',
  tagline: 'Ourivesaria de Precisão',
  whatsapp: OFFICIAL_WHATSAPP_NUMBER,
  phone: OFFICIAL_PHONE_DISPLAY,
  instagram: OFFICIAL_INSTAGRAM_URL,
  instagramHandle: OFFICIAL_INSTAGRAM_HANDLE,
};

export const MOTION_SETTINGS: MotionSettings = {
  enabled: true,
  reduceMotion: false,
  scrollAnimations: true,
  transitionDuration: 300,
};

export const CUSTOMIZER_OPTIONS: CustomizerOptionsConfig = {
  enabled: true,
  engravingAvailable: true,
  sizeGuideAvailable: true,
  materialOptions: ['18k-yellow', '18k-white', '18k-rose', 'platinum'],
  widthOptions: [2, 3, 4, 5, 6],
};
