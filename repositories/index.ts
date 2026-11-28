import {
  DEFAULT_MOTION_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  INITIAL_CUSTOMIZER_OPTIONS,
  INITIAL_DEMO_PRODUCTS,
  INITIAL_GOLD_PRICING,
  INITIAL_MEDIA_ITEMS,
  INITIAL_SITE_CONFIG,
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_PHONE_DISPLAY,
  OFFICIAL_WHATSAPP_NUMBER,
} from '../config/seedData';
import {
  AdminActivity,
  CartItem,
  Category,
  Collection,
  Coupon,
  Customer,
  CustomerReview,
  CustomizerOptionsConfig,
  GoldPricingConfig,
  MediaItem,
  Order,
  Product,
  QuoteRequest,
  SiteConfig,
  StockMovement,
} from '../types';
import { indexedDbMediaRepo } from './indexedDbMediaRepo';
import { DomainRepositories } from './interfaces';
import { localKvRepo, LocalStorageCollectionRepo } from './localStorageRepo';

// One-time non-destructive upgrade for existing browser sessions so updated prices,
// contemporary hero copy, Instagram link, compact home mode, and WhatsApp (11) 95207-0845 apply seamlessly.
function runClientStoreMigration() {
  if (typeof localStorage === 'undefined') return;
  try {
    const migrationV2 = localKvRepo.get<boolean>('migration_v2_contemporary_applied', false);
    const migrationV3 = localKvRepo.get<boolean>('migration_v3_compact_instagram_applied', false);

    if (!migrationV2) {
      const existingConfig = localKvRepo.get<SiteConfig | null>('site_config_published', null);
      if (existingConfig) {
        const needsWa = !existingConfig.company?.whatsappNumber;
        const isLegacyHero = existingConfig.hero?.title === 'O começo de uma história para sempre.';
        const upgraded: SiteConfig = {
          ...existingConfig,
          slogan: isLegacyHero ? INITIAL_SITE_CONFIG.slogan : existingConfig.slogan,
          topBarMessages: isLegacyHero
            ? INITIAL_SITE_CONFIG.topBarMessages
            : existingConfig.topBarMessages,
          colors: isLegacyHero ? INITIAL_SITE_CONFIG.colors : existingConfig.colors,
          hero: isLegacyHero ? INITIAL_SITE_CONFIG.hero : existingConfig.hero,
          homeSections: isLegacyHero
            ? INITIAL_SITE_CONFIG.homeSections
            : existingConfig.homeSections,
          company: {
            ...existingConfig.company,
            whatsappNumber: needsWa
              ? OFFICIAL_WHATSAPP_NUMBER
              : existingConfig.company.whatsappNumber,
            phone: existingConfig.company.phone || OFFICIAL_PHONE_DISPLAY,
          },
          integrations: existingConfig.integrations.map((i) =>
            i.id === 'whatsapp'
              ? {
                  ...i,
                  status: 'configured',
                  publicIdOrUrl: OFFICIAL_WHATSAPP_NUMBER,
                }
              : i
          ),
        };
        localKvRepo.set('site_config_published', upgraded);
        localKvRepo.set('site_config_draft', upgraded);
      }

      const existingProducts = localKvRepo.get<Product[] | null>('products', null);
      if (Array.isArray(existingProducts)) {
        const demoMap = new Map(INITIAL_DEMO_PRODUCTS.map((p) => [p.id, p]));
        const upgradedProducts = existingProducts.map((p) => {
          const seed = demoMap.get(p.id);
          if (p.isDemo && seed && p.price === null) {
            return {
              ...p,
              name: seed.name,
              shortDescription: seed.shortDescription,
              price: seed.price,
              priceMode: seed.priceMode,
              promotionalPrice: seed.promotionalPrice,
              availability: seed.availability,
            };
          }
          return p;
        });
        localKvRepo.set('products', upgradedProducts);
      }

      localKvRepo.set('migration_v2_contemporary_applied', true);
    }

    if (!migrationV3) {
      const existingConfig = localKvRepo.get<SiteConfig | null>('site_config_published', null);
      if (existingConfig) {
        const upgradedV3: SiteConfig = {
          ...existingConfig,
          hero: {
            ...existingConfig.hero,
            primaryCtaLabel:
              existingConfig.hero?.primaryCtaLabel === 'Explorar Catálogo e Valores'
                ? 'Catálogo'
                : existingConfig.hero?.primaryCtaLabel || 'Catálogo',
            secondaryCtaLabel:
              existingConfig.hero?.secondaryCtaLabel === 'Falar no WhatsApp'
                ? 'WhatsApp'
                : existingConfig.hero?.secondaryCtaLabel || 'WhatsApp',
          },
          homeSections: INITIAL_SITE_CONFIG.homeSections,
          company: {
            ...existingConfig.company,
            instagramHandle: existingConfig.company?.instagramHandle || OFFICIAL_INSTAGRAM_HANDLE,
            instagramUrl: existingConfig.company?.instagramUrl || OFFICIAL_INSTAGRAM_URL,
          },
          integrations: existingConfig.integrations.map((i) =>
            i.id === 'instagram'
              ? {
                  ...i,
                  status: 'configured',
                  publicIdOrUrl: i.publicIdOrUrl || OFFICIAL_INSTAGRAM_URL,
                }
              : i
          ),
        };
        localKvRepo.set('site_config_published', upgradedV3);
        localKvRepo.set('site_config_draft', upgradedV3);
      }
      localKvRepo.set('migration_v3_compact_instagram_applied', true);
    }

    const migrationV4 = localKvRepo.get<boolean>('migration_v4_typography_applied', false);
    if (!migrationV4) {
      const existingConfig = localKvRepo.get<SiteConfig | null>('site_config_published', null);
      if (existingConfig && existingConfig.typography?.bodyFont === 'Montserrat') {
        const upgradedV4: SiteConfig = {
          ...existingConfig,
          typography: {
            ...existingConfig.typography,
            bodyFont: 'Plus Jakarta Sans',
          },
        };
        localKvRepo.set('site_config_published', upgradedV4);
        localKvRepo.set('site_config_draft', upgradedV4);
      }
      localKvRepo.set('migration_v4_typography_applied', true);
    }

    const migrationV5 = localKvRepo.get<boolean>('migration_v5_cinematic_applied', false);
    if (!migrationV5) {
      const existingConfig = localKvRepo.get<SiteConfig | null>('site_config_published', null);
      if (existingConfig) {
        const usesDefaultPalette =
          existingConfig.colors?.gold?.toUpperCase() === '#C5A059' ||
          existingConfig.colors?.black?.toUpperCase() === '#0B0B0D';
        const upgradedV5: SiteConfig = {
          ...existingConfig,
          colors: usesDefaultPalette ? INITIAL_SITE_CONFIG.colors : existingConfig.colors,
          motion: {
            ...DEFAULT_MOTION_SETTINGS,
            ...(existingConfig.motion || {}),
          },
          homeSections: INITIAL_SITE_CONFIG.homeSections,
        };
        localKvRepo.set('site_config_published', upgradedV5);
        localKvRepo.set('site_config_draft', upgradedV5);
      }
      localKvRepo.set('migration_v5_cinematic_applied', true);
    }
  } catch {
    // Non-fatal migration safeguard
  }
}

runClientStoreMigration();

export const repositories: DomainRepositories = {
  products: new LocalStorageCollectionRepo<Product>(localKvRepo, 'products', INITIAL_DEMO_PRODUCTS),
  categories: new LocalStorageCollectionRepo<Category>(localKvRepo, 'categories', INITIAL_CATEGORIES),
  collections: new LocalStorageCollectionRepo<Collection>(
    localKvRepo,
    'collections',
    INITIAL_COLLECTIONS
  ),
  // Never seed fake customers, quotes, orders, reviews, or coupons as real records
  quotes: new LocalStorageCollectionRepo<QuoteRequest>(localKvRepo, 'quotes', []),
  customers: new LocalStorageCollectionRepo<Customer>(localKvRepo, 'customers', []),
  orders: new LocalStorageCollectionRepo<Order>(localKvRepo, 'orders', []),
  stockMovements: new LocalStorageCollectionRepo<StockMovement>(localKvRepo, 'stock_movements', []),
  reviews: new LocalStorageCollectionRepo<CustomerReview>(localKvRepo, 'reviews', []),
  coupons: new LocalStorageCollectionRepo<Coupon>(localKvRepo, 'coupons', []),
  mediaMeta: new LocalStorageCollectionRepo<MediaItem>(
    localKvRepo,
    'media_meta',
    INITIAL_MEDIA_ITEMS
  ),
  activities: new LocalStorageCollectionRepo<AdminActivity>(localKvRepo, 'activities', []),
  siteConfig: {
    getPublished: () => localKvRepo.get<SiteConfig>('site_config_published', INITIAL_SITE_CONFIG),
    savePublished: (cfg) => localKvRepo.set('site_config_published', cfg),
    getDraft: () => localKvRepo.get<SiteConfig | null>('site_config_draft', null),
    saveDraft: (cfg) => localKvRepo.set('site_config_draft', cfg),
    getHistory: () => localKvRepo.get<SiteConfig[]>('site_config_history', []),
    pushHistory: (cfg) => {
      const current = localKvRepo.get<SiteConfig[]>('site_config_history', []);
      const next = [cfg, ...current].slice(0, 10);
      localKvRepo.set('site_config_history', next);
    },
  },
  customizerOptions: {
    get: () =>
      localKvRepo.get<CustomizerOptionsConfig>('customizer_options', INITIAL_CUSTOMIZER_OPTIONS),
    save: (opts) => localKvRepo.set('customizer_options', opts),
  },
  goldPricing: {
    get: () => localKvRepo.get<GoldPricingConfig>('gold_pricing', INITIAL_GOLD_PRICING),
    save: (cfg) => localKvRepo.set('gold_pricing', cfg),
  },
  cart: {
    get: () => localKvRepo.get<CartItem[]>('cart', []),
    save: (items) => localKvRepo.set('cart', items),
  },
  favorites: {
    get: () => localKvRepo.get<string[]>('favorites', []),
    save: (ids) => localKvRepo.set('favorites', ids),
  },
  mediaBinary: indexedDbMediaRepo,
};

export { localKvRepo };
