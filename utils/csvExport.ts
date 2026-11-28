import { Product } from '../types';
import { slugify } from './formatters';

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportProductsToCsv(products: Product[], includeInternalCost = false): string {
  const headers = [
    'sku',
    'name',
    'categoryId',
    'collectionId',
    'shortDescription',
    'priceMode',
    'priceUnit',
    'price',
    'goldType',
    'goldColor',
    'model',
    'estimatedWeightGrams',
    'widthMm',
    'thicknessMm',
    'finish',
    'stoneType',
    'madeToOrder',
    'productionDays',
    'status',
    ...(includeInternalCost ? ['internalCost'] : []),
  ];

  const rows = products.map((p) => {
    const base = [
      p.sku,
      p.name,
      p.categoryId,
      p.collectionId,
      p.shortDescription,
      p.priceMode,
      p.priceUnit,
      p.price ?? '',
      p.goldType,
      p.goldColor,
      p.model,
      p.estimatedWeightGrams,
      p.widthMm,
      p.thicknessMm,
      p.finish,
      p.stoneType,
      p.madeToOrder,
      p.productionDays,
      p.status,
    ];
    if (includeInternalCost) {
      base.push(p.internalCost ?? '');
    }
    return base.map(escapeCsvCell).join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseProductsFromCsv(csvText: string): {
  products: Partial<Product>[];
  errors: string[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { products: [], errors: ['CSV vazio ou sem linhas de dados.'] };
  }
  const headers = parseCsvLine(lines[0]);
  const products: Partial<Product>[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? '';
    });

    if (!row.sku || !row.name) {
      errors.push(`Linha ${i + 1}: SKU e nome são obrigatórios.`);
      continue;
    }

    const parsedPrice = row.price ? Number.parseFloat(row.price) : null;
    const priceMode =
      row.priceMode === 'fixed' || row.priceMode === 'starting_at' || row.priceMode === 'on_request'
        ? row.priceMode
        : 'on_request';

    products.push({
      sku: row.sku,
      name: row.name,
      slug: slugify(row.name),
      categoryId: row.categoryId || 'cat-ouro-18k',
      collectionId: row.collectionId || 'col-eternidade',
      shortDescription: row.shortDescription || row.name,
      fullDescription: row.shortDescription || `${row.name} em ${row.goldType || 'Ouro 18K 750'}.`,
      priceMode,
      priceUnit: row.priceUnit === 'unit' ? 'unit' : 'pair',
      price: parsedPrice !== null && !Number.isNaN(parsedPrice) ? parsedPrice : null,
      goldType: row.goldType || 'Ouro 18K 750',
      goldPurity: 0.75,
      goldColor: (row.goldColor as Product['goldColor']) || 'Ouro Amarelo',
      model: (row.model as Product['model']) || 'Anatômica',
      estimatedWeightGrams: Number.parseFloat(row.estimatedWeightGrams) || 8,
      widthMm: Number.parseFloat(row.widthMm) || 5,
      thicknessMm: Number.parseFloat(row.thicknessMm) || 1.4,
      finish: (row.finish as Product['finish']) || 'Polido',
      stoneType: (row.stoneType as Product['stoneType']) || 'Sem pedras',
      hasStones: row.stoneType ? row.stoneType !== 'Sem pedras' : false,
      madeToOrder: row.madeToOrder !== 'false',
      productionDays: Number.parseInt(row.productionDays, 10) || 10,
      status: (row.status as Product['status']) || 'active',
      isDemo: false,
    });
  }

  return { products, errors };
}

export function sanitizePublicProduct(product: Product): Omit<Product, 'internalCost' | 'marginPercent'> {
  const { internalCost: _ic, marginPercent: _mp, ...publicData } = product;
  return publicData;
}
