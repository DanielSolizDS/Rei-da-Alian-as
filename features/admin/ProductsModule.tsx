import React, { useMemo, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { SafeImage } from '../../components/SafeImage';
import { ASSETS } from '../../config/seedData';
import { useAdminStore } from '../../stores/useAdminStore';
import { useCatalogStore } from '../../stores/useCatalogStore';
import { useToastStore } from '../../stores/useToastStore';
import { Product, ProductStatus } from '../../types';
import { exportProductsToCsv, parseProductsFromCsv } from '../../utils/csvExport';
import { formatBRL, slugify } from '../../utils/formatters';

export const ProductsModule: React.FC = () => {
  const {
    products,
    categories,
    collections,
    upsertProduct,
    deleteProduct,
    duplicateProduct,
    bulkUpdateProductStatus,
    bulkDeleteProducts,
    deleteAllDemoProducts,
  } = useCatalogStore();
  const { logActivity, mediaItems } = useAdminStore();
  const { addToast } = useToastStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearDemos, setConfirmClearDemos] = useState(false);

  const demoCount = products.filter((p) => p.isDemo).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        return `${p.name} ${p.sku} ${p.goldColor}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [products, search, statusFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openNewProduct = () => {
    const now = new Date().toISOString();
    setEditingProduct({
      id: `prod-${Date.now()}`,
      sku: `RDA-${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      slug: '',
      categoryId: categories[0]?.id || 'cat-ouro-18k',
      collectionId: collections[0]?.id || 'col-eternidade',
      shortDescription: '',
      fullDescription: '',
      price: null,
      priceMode: 'on_request',
      priceUnit: 'pair',
      promotionalPrice: null,
      internalCost: null,
      marginPercent: null,
      pricingSource: 'manual',
      goldType: 'Ouro 18K 750',
      goldPurity: 0.75,
      goldColor: 'Ouro Amarelo',
      model: 'Anatômica',
      estimatedWeightGrams: 8,
      widthMm: 5,
      thicknessMm: 1.4,
      finish: 'Polido',
      internalProfile: 'Anatômico',
      stoneType: 'Sem pedras',
      hasStones: false,
      variants: [
        {
          id: `var-${Date.now()}`,
          label: 'Padrão',
          goldColor: 'Ouro Amarelo',
          widthMm: 5,
          stock: 0,
          minStock: 1,
          skuSuffix: 'PAD',
        },
      ],
      availableSizes: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
      madeToOrder: true,
      productionDays: 10,
      availability: 'made_to_order',
      images: [{ id: `img-${Date.now()}`, url: ASSETS.classicYellow, alt: 'Aliança em ouro 18K' }],
      videoUrl: null,
      status: 'active',
      isFeatured: false,
      isNew: true,
      isDemo: false,
      seo: { title: '', description: '', keywords: [] },
      createdAt: now,
      updatedAt: now,
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim() || !editingProduct.sku.trim()) {
      addToast({ type: 'error', title: 'Preencha SKU e Nome do produto.' });
      return;
    }
    const finalProduct: Product = {
      ...editingProduct,
      slug: editingProduct.slug.trim() || slugify(editingProduct.name),
      hasStones: editingProduct.stoneType !== 'Sem pedras',
      seo: {
        title: editingProduct.seo.title || `${editingProduct.name} | Rei das Alianças`,
        description: editingProduct.seo.description || editingProduct.shortDescription,
        keywords: editingProduct.seo.keywords,
      },
    };
    upsertProduct(finalProduct);
    logActivity('Produtos', 'Produto salvo', `${finalProduct.sku} — ${finalProduct.name}`);
    addToast({ type: 'success', title: 'Produto salvo com sucesso' });
    setEditingProduct(null);
  };

  const handleExportCsv = () => {
    const csv = exportProductsToCsv(products, true);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `produtos-rei-das-aliancas-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `produtos-completo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      if (file.name.endsWith('.json')) {
        const parsed = JSON.parse(text) as Product[];
        if (!Array.isArray(parsed)) throw new Error('JSON deve conter uma lista de produtos.');
        let imported = 0;
        for (const item of parsed) {
          if (item.sku && item.name) {
            upsertProduct({
              ...item,
              id: item.id || `prod-${Date.now()}-${imported}`,
              slug: item.slug || slugify(item.name),
              isDemo: false,
            });
            imported += 1;
          }
        }
        addToast({ type: 'success', title: `${imported} produtos importados via JSON` });
      } else {
        const { products: parsedRows, errors } = parseProductsFromCsv(text);
        const now = new Date().toISOString();
        parsedRows.forEach((row, idx) => {
          upsertProduct({
            id: `prod-csv-${Date.now()}-${idx}`,
            sku: row.sku || `IMP-${idx}`,
            name: row.name || 'Produto Importado',
            slug: row.slug || slugify(row.name || `imp-${idx}`),
            categoryId: row.categoryId || categories[0]?.id || 'cat-ouro-18k',
            collectionId: row.collectionId || collections[0]?.id || 'col-eternidade',
            shortDescription: row.shortDescription || '',
            fullDescription: row.fullDescription || '',
            price: row.price ?? null,
            priceMode: row.priceMode || 'on_request',
            priceUnit: row.priceUnit || 'pair',
            promotionalPrice: null,
            internalCost: null,
            marginPercent: null,
            pricingSource: 'manual',
            goldType: row.goldType || 'Ouro 18K 750',
            goldPurity: 0.75,
            goldColor: row.goldColor || 'Ouro Amarelo',
            model: row.model || 'Anatômica',
            estimatedWeightGrams: row.estimatedWeightGrams || 8,
            widthMm: row.widthMm || 5,
            thicknessMm: row.thicknessMm || 1.4,
            finish: row.finish || 'Polido',
            internalProfile: 'Anatômico',
            stoneType: row.stoneType || 'Sem pedras',
            hasStones: Boolean(row.hasStones),
            variants: [],
            availableSizes: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
            madeToOrder: row.madeToOrder ?? true,
            productionDays: row.productionDays || 10,
            availability: 'made_to_order',
            images: [{ id: `img-${Date.now()}-${idx}`, url: ASSETS.classicYellow, alt: row.name || 'Aliança' }],
            videoUrl: null,
            status: row.status || 'active',
            isFeatured: false,
            isNew: false,
            isDemo: false,
            seo: { title: '', description: '', keywords: [] },
            createdAt: now,
            updatedAt: now,
          });
        });
        addToast({
          type: errors.length > 0 ? 'warning' : 'success',
          title: `${parsedRows.length} produtos importados`,
          description: errors.length > 0 ? `${errors.length} linhas ignoradas por validação.` : undefined,
        });
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Falha ao importar arquivo',
        description: err instanceof Error ? err.message : 'Formato inválido.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141414]">
            Gerenciamento de Produtos
          </h1>
          <p className="text-xs text-[#666666] mt-0.5">
            Custos internos e margens permanecem restritos a este painel e nunca aparecem na vitrine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {demoCount > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearDemos(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-red-300 text-red-700 bg-red-50 rounded hover:bg-red-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Excluir {demoCount} demonstrativos
            </button>
          )}
          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#141414]/15 rounded hover:bg-[#F8F5EE] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Importar CSV/JSON
            <input type="file" accept=".csv,.json" onChange={handleImportFile} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#141414] text-white rounded hover:bg-[#96743B]"
          >
            <Plus className="w-4 h-4" />
            Novo Produto
          </button>
        </div>
      </div>

      {/* Filters & Bulk Actions */}
      <div className="bg-white border border-[#141414]/10 rounded-md p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-1 gap-3 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar SKU, nome ou cor..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-[#141414]/15 rounded"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProductStatus)}
            className="text-xs border border-[#141414]/15 rounded px-3 py-2 bg-white"
          >
            <option value="all">Todos os status</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
            <option value="archived">Arquivados</option>
          </select>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#666666] tabular-nums">{selectedIds.length} selecionados:</span>
            <button
              type="button"
              onClick={() => {
                bulkUpdateProductStatus(selectedIds, 'active');
                setSelectedIds([]);
              }}
              className="px-2.5 py-1.5 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
            >
              Ativar
            </button>
            <button
              type="button"
              onClick={() => {
                bulkUpdateProductStatus(selectedIds, 'inactive');
                setSelectedIds([]);
              }}
              className="px-2.5 py-1.5 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
            >
              Desativar
            </button>
            <button
              type="button"
              onClick={() => {
                bulkUpdateProductStatus(selectedIds, 'archived');
                setSelectedIds([]);
              }}
              className="px-2.5 py-1.5 border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
            >
              Arquivar
            </button>
            <button
              type="button"
              onClick={() => {
                bulkDeleteProducts(selectedIds);
                setSelectedIds([]);
              }}
              className="px-2.5 py-1.5 bg-red-700 text-white rounded hover:bg-red-800"
            >
              Excluir
            </button>
          </div>
        )}
      </div>

      {/* Products Table */}
      <div className="bg-white border border-[#141414]/10 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8F5EE] text-[#666666] uppercase tracking-wider border-b border-[#141414]/10">
              <tr>
                <th className="py-3 px-3 w-8">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])
                    }
                  />
                </th>
                <th className="py-3 px-3">Produto</th>
                <th className="py-3 px-3">SKU</th>
                <th className="py-3 px-3">Especificação</th>
                <th className="py-3 px-3">Preço Público</th>
                <th className="py-3 px-3">Custo Interno</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/8">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#666666]">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8F5EE]/40">
                    <td className="py-3 px-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => toggleSelect(p.id)}
                      />
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded overflow-hidden bg-[#F8F5EE] shrink-0">
                          <SafeImage
                            src={p.images[0]?.url}
                            mediaId={p.images[0]?.mediaId}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#141414] truncate max-w-[230px]">
                            {p.name}
                          </p>
                          {p.isDemo && (
                            <span className="text-[10px] text-[#96743B] font-medium">
                              Demonstrativo
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono-tabular">{p.sku}</td>
                    <td className="py-3 px-3 text-[#666666]">
                      {p.goldColor} · {p.widthMm}mm · {p.finish}
                    </td>
                    <td className="py-3 px-3 tabular-nums font-medium">
                      {p.priceMode === 'on_request' || p.price === null
                        ? 'Sob consulta'
                        : formatBRL(p.price)}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-[#666666]">
                      {p.internalCost !== null ? formatBRL(p.internalCost) : '—'}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`font-medium ${
                          p.status === 'active'
                            ? 'text-green-700'
                            : p.status === 'inactive'
                              ? 'text-amber-700'
                              : 'text-[#666666]'
                        }`}
                      >
                        {p.status === 'active'
                          ? 'Ativo'
                          : p.status === 'inactive'
                            ? 'Inativo'
                            : 'Arquivado'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(p)}
                          title="Editar"
                          className="p-1.5 text-[#141414] hover:text-[#96743B]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            duplicateProduct(p.id);
                            addToast({ type: 'info', title: 'Produto duplicado como inativo' });
                          }}
                          title="Duplicar"
                          className="p-1.5 text-[#141414] hover:text-[#96743B]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          title="Excluir"
                          className="p-1.5 text-[#666666] hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Editor Modal */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#141414]/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#141414]/10"
          >
            <div className="px-6 py-4 border-b border-[#141414]/10 flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#141414]">
                {editingProduct.name ? `Editar: ${editingProduct.name}` : 'Novo Produto'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1 text-[#666666] hover:text-[#141414]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium mb-1">SKU / Referência *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.sku}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, sku: e.target.value })
                    }
                    className="w-full border border-[#141414]/15 rounded px-3 py-2 font-mono-tabular"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Nome do Produto *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full border border-[#141414]/15 rounded px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium mb-1">Categoria</label>
                  <select
                    value={editingProduct.categoryId}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                    }
                    className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Coleção</label>
                  <select
                    value={editingProduct.collectionId}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, collectionId: e.target.value })
                    }
                    className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Status</label>
                  <select
                    value={editingProduct.status}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        status: e.target.value as ProductStatus,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
                  >
                    <option value="active">Ativo</option>
                    <option value="inactive">Inativo</option>
                    <option value="archived">Arquivado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Descrição Resumida</label>
                <input
                  type="text"
                  value={editingProduct.shortDescription}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Descrição Completa</label>
                <textarea
                  rows={3}
                  value={editingProduct.fullDescription}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, fullDescription: e.target.value })
                  }
                  className="w-full border border-[#141414]/15 rounded px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#141414]/10">
                <div>
                  <label className="block font-medium mb-1">Modo de Preço</label>
                  <select
                    value={editingProduct.priceMode}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        priceMode: e.target.value as Product['priceMode'],
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    <option value="on_request">Sob consulta</option>
                    <option value="fixed">Preço fixo</option>
                    <option value="starting_at">A partir de</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Unidade</label>
                  <select
                    value={editingProduct.priceUnit}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        priceUnit: e.target.value as Product['priceUnit'],
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    <option value="pair">Par</option>
                    <option value="unit">Unidade</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Preço Público (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    disabled={editingProduct.priceMode === 'on_request'}
                    value={editingProduct.price ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: e.target.value ? Number.parseFloat(e.target.value) : null,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 disabled:bg-neutral-100"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Custo Interno (Privado)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editingProduct.internalCost ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        internalCost: e.target.value ? Number.parseFloat(e.target.value) : null,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-medium mb-1">Cor do Ouro</label>
                  <select
                    value={editingProduct.goldColor}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        goldColor: e.target.value as Product['goldColor'],
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    <option value="Ouro Amarelo">Ouro Amarelo</option>
                    <option value="Ouro Branco">Ouro Branco</option>
                    <option value="Ouro Rosé">Ouro Rosé</option>
                    <option value="Bicolor">Bicolor</option>
                    <option value="Tricolor">Tricolor</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Modelo</label>
                  <select
                    value={editingProduct.model}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        model: e.target.value as Product['model'],
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    <option value="Tradicional">Tradicional</option>
                    <option value="Reta">Reta</option>
                    <option value="Anatômica">Anatômica</option>
                    <option value="Abaulada">Abaulada</option>
                    <option value="Trabalhada">Trabalhada</option>
                    <option value="Personalizada">Personalizada</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Acabamento</label>
                  <select
                    value={editingProduct.finish}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        finish: e.target.value as Product['finish'],
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    <option value="Polido">Polido</option>
                    <option value="Fosco">Fosco</option>
                    <option value="Escovado">Escovado</option>
                    <option value="Diamantado">Diamantado</option>
                    <option value="Misto">Misto</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Pedras</label>
                  <select
                    value={editingProduct.stoneType}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stoneType: e.target.value as Product['stoneType'],
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    <option value="Sem pedras">Sem pedras</option>
                    <option value="Zircônia">Zircônia</option>
                    <option value="Diamante">Diamante</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-medium mb-1">Largura (mm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={editingProduct.widthMm}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        widthMm: Number.parseFloat(e.target.value) || 4,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Espessura (mm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingProduct.thicknessMm}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        thicknessMm: Number.parseFloat(e.target.value) || 1.4,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Peso Est. (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingProduct.estimatedWeightGrams}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        estimatedWeightGrams: Number.parseFloat(e.target.value) || 8,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Prazo (dias)</label>
                  <input
                    type="number"
                    value={editingProduct.productionDays}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        productionDays: Number.parseInt(e.target.value, 10) || 10,
                      })
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#141414]/10">
                <div>
                  <label className="block font-medium mb-1">Imagem Principal (Central de Mídias)</label>
                  <select
                    value={editingProduct.images[0]?.mediaId || editingProduct.images[0]?.url || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      const m = mediaItems.find((item) => item.id === val || item.url === val);
                      if (m) {
                        setEditingProduct({
                          ...editingProduct,
                          images: [
                            {
                              id: m.id,
                              url: m.url || '',
                              mediaId: m.source === 'indexeddb' ? m.id : undefined,
                              alt: m.altText || editingProduct.name,
                              isPrimary: true,
                              isIllustrativeAi: m.isIllustrativeAi,
                            },
                          ],
                        });
                      }
                    }}
                    className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
                  >
                    {mediaItems
                      .filter((m) => m.kind === 'image')
                      .map((m) => (
                        <option key={m.id} value={m.source === 'indexeddb' ? m.id : m.url}>
                          {m.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">URL do Vídeo Demonstrativo (opcional)</label>
                  <input
                    type="url"
                    value={editingProduct.videoUrl || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, videoUrl: e.target.value || null })
                    }
                    placeholder="https://..."
                    className="w-full border border-[#141414]/15 rounded px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFeatured}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                    }
                  />
                  Destaque na Home
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isNew}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isNew: e.target.checked })
                    }
                  />
                  Marcar como Novidade
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isDemo}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isDemo: e.target.checked })
                    }
                  />
                  Modelo Demonstrativo
                </label>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#141414]/10 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 text-xs font-medium border border-[#141414]/15 rounded"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-[#141414] text-white rounded hover:bg-[#96743B]"
              >
                Salvar Produto
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={confirmDeleteId !== null}
        title="Excluir produto?"
        description="Esta ação remove o produto permanentemente do catálogo local."
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) {
            deleteProduct(confirmDeleteId);
            addToast({ type: 'info', title: 'Produto excluído' });
          }
          setConfirmDeleteId(null);
        }}
      />

      <ConfirmModal
        open={confirmClearDemos}
        title="Excluir todos os produtos demonstrativos?"
        description={`Serão removidos ${demoCount} modelos demonstrativos iniciais. Produtos reais cadastrados por você serão mantidos.`}
        destructive
        confirmLabel="Excluir demonstrativos"
        onCancel={() => setConfirmClearDemos(false)}
        onConfirm={() => {
          const removed = deleteAllDemoProducts();
          addToast({ type: 'success', title: `${removed} produtos demonstrativos removidos` });
          setConfirmClearDemos(false);
        }}
      />
    </div>
  );
};
