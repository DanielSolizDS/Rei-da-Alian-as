import React, { useEffect, useMemo, useState } from 'react';
import {
  Edit3,
  FolderOpen,
  HardDrive,
  Image as ImageIcon,
  Link2,
  Search,
  Sliders,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { SafeImage } from '../../components/SafeImage';
import { repositories } from '../../repositories';
import { useAdminStore } from '../../stores/useAdminStore';
import { useToastStore } from '../../stores/useToastStore';
import { MediaItem } from '../../types';
import { formatBytes } from '../../utils/formatters';
import { processImageBlob } from '../../utils/imageEditor';
import { sanitizeExternalUrl } from '../../utils/validation';

const FOLDERS: Array<MediaItem['folder']> = [
  'produtos',
  'banners',
  'colecoes',
  'institucional',
  'videos',
  'ia_ilustrativo',
];

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_VIDEO_BYTES = 60 * 1024 * 1024;

export const MediaCenterModule: React.FC = () => {
  const { mediaItems, upsertMediaItem, deleteMediaItem, logActivity } = useAdminStore();
  const { addToast } = useToastStore();

  const [folderFilter, setFolderFilter] = useState<'all' | MediaItem['folder']>('all');
  const [search, setSearch] = useState('');
  const [usageBytes, setUsageBytes] = useState(0);
  const [urlImportOpen, setUrlImportOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlName, setUrlName] = useState('');
  const [urlKind, setUrlKind] = useState<'image' | 'video'>('image');
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [imageAdjustItem, setImageAdjustItem] = useState<MediaItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Image editor controls
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [aspectRatio, setAspectRatio] = useState<'original' | '1:1' | '4:3' | '16:9'>('original');
  const [maxWidth, setMaxWidth] = useState(1400);
  const [quality, setQuality] = useState(0.85);
  const [processingImg, setProcessingImg] = useState(false);

  const refreshQuota = async () => {
    const used = await repositories.mediaBinary.estimateUsageBytes();
    setUsageBytes(used);
  };

  useEffect(() => {
    refreshQuota();
  }, [mediaItems.length]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mediaItems.filter((m) => {
      if (folderFilter !== 'all' && m.folder !== folderFilter) return false;
      if (q && !m.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [mediaItems, folderFilter, search]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    for (const file of files) {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');

      if (!isImage && !isVideo) {
        addToast({
          type: 'error',
          title: 'Formato não suportado',
          description: `${file.name} não é uma imagem ou vídeo válido.`,
        });
        continue;
      }

      if (isImage && file.size > MAX_IMAGE_BYTES) {
        addToast({ type: 'error', title: `${file.name} excede o limite de 12 MB para imagem.` });
        continue;
      }

      if (isVideo && file.size > MAX_VIDEO_BYTES) {
        addToast({ type: 'error', title: `${file.name} excede o limite de 60 MB para vídeo.` });
        continue;
      }

      try {
        const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        // Binary stored strictly in IndexedDB (never Base64 in LocalStorage!)
        await repositories.mediaBinary.saveBinary(id, file);
        const now = new Date().toISOString();
        upsertMediaItem({
          id,
          name: file.name,
          folder: isVideo ? 'videos' : folderFilter === 'all' ? 'produtos' : folderFilter,
          kind: isVideo ? 'video' : 'image',
          source: 'indexeddb',
          mimeType: file.type,
          sizeBytes: file.size,
          altText: file.name.replace(/\.[^.]+$/, ''),
          createdAt: now,
          updatedAt: now,
        });
        logActivity('Mídias', 'Upload IndexedDB', file.name);
        addToast({ type: 'success', title: `${file.name} salvo no IndexedDB` });
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Erro de armazenamento IndexedDB',
          description: err instanceof Error ? err.message : 'Espaço insuficiente.',
        });
      }
    }
    e.target.value = '';
    await refreshQuota();
  };

  const handleUrlImport = (e: React.FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeExternalUrl(urlInput);
    if (!safeUrl) {
      addToast({ type: 'error', title: 'Informe uma URL HTTPS válida.' });
      return;
    }
    const now = new Date().toISOString();
    const id = `media-url-${Date.now()}`;
    upsertMediaItem({
      id,
      name: urlName.trim() || 'Mídia importada via URL',
      folder: urlKind === 'video' ? 'videos' : 'produtos',
      kind: urlKind,
      source: 'url',
      url: safeUrl,
      mimeType: urlKind === 'video' ? 'video/mp4' : 'image/jpeg',
      sizeBytes: 0,
      altText: urlName.trim() || 'Joia Rei das Alianças',
      createdAt: now,
      updatedAt: now,
    });
    setUrlImportOpen(false);
    setUrlInput('');
    setUrlName('');
    addToast({ type: 'success', title: 'Mídia importada por URL' });
  };

  const handleApplyImageAdjustments = async () => {
    if (!imageAdjustItem) return;
    setProcessingImg(true);
    try {
      let sourceBlob: Blob | null = null;
      if (imageAdjustItem.source === 'indexeddb') {
        sourceBlob = await repositories.mediaBinary.getBinary(imageAdjustItem.id);
      } else if (imageAdjustItem.url) {
        const res = await fetch(imageAdjustItem.url);
        sourceBlob = await res.blob();
      }
      if (!sourceBlob) throw new Error('Arquivo original indisponível para edição.');

      const { blob } = await processImageBlob(sourceBlob, {
        brightness,
        contrast,
        aspectRatio,
        maxWidth,
        quality,
      });

      const targetId =
        imageAdjustItem.source === 'indexeddb' ? imageAdjustItem.id : `media-edit-${Date.now()}`;
      await repositories.mediaBinary.saveBinary(targetId, blob);
      upsertMediaItem({
        ...imageAdjustItem,
        id: targetId,
        source: 'indexeddb',
        sizeBytes: blob.size,
        mimeType: blob.type,
        updatedAt: new Date().toISOString(),
      });
      await refreshQuota();
      setImageAdjustItem(null);
      addToast({ type: 'success', title: 'Imagem processada e comprimida no IndexedDB' });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Falha ao processar imagem',
        description: err instanceof Error ? err.message : 'Erro inesperado.',
      });
    } finally {
      setProcessingImg(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141414]">
            Central de Fotos e Vídeos
          </h1>
          <p className="text-xs text-[#666666] mt-0.5">
            Arquivos binários armazenados no IndexedDB (sem sobrecarregar o LocalStorage).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#141414]/10 rounded text-xs text-[#666666] tabular-nums">
            <HardDrive className="w-3.5 h-3.5 text-[#96743B]" />
            IndexedDB: {formatBytes(usageBytes)}
          </span>
          <button
            type="button"
            onClick={() => setUrlImportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#141414]/15 rounded hover:bg-[#F8F5EE]"
          >
            <Link2 className="w-3.5 h-3.5" />
            Importar URL
          </button>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#141414] text-white rounded hover:bg-[#96743B] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Enviar Fotos / Vídeos
            <input
              type="file"
              multiple
              accept="image/*,video/mp4,video/webm"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#141414]/10 rounded-md p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setFolderFilter('all')}
            className={`px-3 py-1.5 rounded ${
              folderFilter === 'all' ? 'bg-[#141414] text-white' : 'bg-[#F8F5EE] text-[#141414]'
            }`}
          >
            Todas
          </button>
          {FOLDERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolderFilter(f)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded capitalize ${
                folderFilter === f ? 'bg-[#141414] text-white' : 'bg-[#F8F5EE] text-[#141414]'
              }`}
            >
              <FolderOpen className="w-3 h-3" />
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar mídia..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#141414]/15 rounded"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-[#141414]/10 rounded-md overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] bg-[#F8F5EE] relative">
              {item.kind === 'image' ? (
                <SafeImage
                  src={item.url}
                  mediaId={item.source === 'indexeddb' ? item.id : undefined}
                  alt={item.altText || item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#141414] text-[#E5D5BC] p-4 text-center">
                  <Video className="w-8 h-8 mb-2 text-[#C5A059]" />
                  <span className="text-xs truncate max-w-full">{item.name}</span>
                </div>
              )}
              <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#141414]/80 text-white text-[10px] rounded">
                {item.kind === 'image' ? 'Foto' : 'Vídeo'} · {item.folder}
              </span>
            </div>

            <div className="p-3.5 text-xs flex-1 flex flex-col">
              <p className="font-medium text-[#141414] truncate">{item.name}</p>
              <p className="text-[11px] text-[#666666] mt-0.5 tabular-nums">
                {item.source === 'indexeddb' ? formatBytes(item.sizeBytes) : item.source}
                {item.isIllustrativeAi ? ' · IA Ilustrativa' : ''}
              </p>

              <div className="mt-auto pt-3 flex items-center justify-between border-t border-[#141414]/8">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditingItem(item)}
                    title="Renomear / Alt Text / Pasta"
                    className="p-1.5 text-[#141414] hover:text-[#96743B]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {item.kind === 'image' && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageAdjustItem(item);
                        setBrightness(100);
                        setContrast(100);
                        setAspectRatio('original');
                      }}
                      title="Recortar / Redimensionar / Brilho e Contraste"
                      className="p-1.5 text-[#141414] hover:text-[#96743B]"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(item.id)}
                  title="Excluir"
                  className="p-1.5 text-[#666666] hover:text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* URL Import Modal */}
      {urlImportOpen && (
        <div className="fixed inset-0 z-50 bg-[#141414]/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleUrlImport}
            className="bg-white rounded-lg max-w-md w-full p-6 space-y-4 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Importar Mídia por URL</h2>
              <button type="button" onClick={() => setUrlImportOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block font-medium mb-1">Tipo</label>
              <select
                value={urlKind}
                onChange={(e) => setUrlKind(e.target.value as 'image' | 'video')}
                className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
              >
                <option value="image">Imagem</option>
                <option value="video">Vídeo (MP4 / WebM)</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Nome descritivo</label>
              <input
                type="text"
                value={urlName}
                onChange={(e) => setUrlName(e.target.value)}
                required
                className="w-full border border-[#141414]/15 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">URL HTTPS válida</label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
                placeholder="https://..."
                className="w-full border border-[#141414]/15 rounded px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUrlImportOpen(false)}
                className="px-4 py-2 border border-[#141414]/15 rounded"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#141414] text-white rounded hover:bg-[#96743B]"
              >
                Importar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename / Metadata Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-[#141414]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
            <h2 className="font-display text-2xl font-semibold">Editar Metadados da Mídia</h2>
            <div>
              <label className="block font-medium mb-1">Nome do arquivo</label>
              <input
                type="text"
                value={editingItem.name}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                className="w-full border border-[#141414]/15 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Pasta</label>
              <select
                value={editingItem.folder}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    folder: e.target.value as MediaItem['folder'],
                  })
                }
                className="w-full border border-[#141414]/15 rounded px-3 py-2 bg-white"
              >
                {FOLDERS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Texto alternativo (SEO / Acessibilidade)</label>
              <input
                type="text"
                value={editingItem.altText}
                onChange={(e) => setEditingItem({ ...editingItem, altText: e.target.value })}
                className="w-full border border-[#141414]/15 rounded px-3 py-2"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingItem.isIllustrativeAi)}
                onChange={(e) =>
                  setEditingItem({ ...editingItem, isIllustrativeAi: e.target.checked })
                }
              />
              Identificar como imagem ilustrativa gerada por IA
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 border border-[#141414]/15 rounded"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  upsertMediaItem(editingItem);
                  setEditingItem(null);
                  addToast({ type: 'success', title: 'Mídia atualizada' });
                }}
                className="px-4 py-2 bg-[#141414] text-white rounded hover:bg-[#96743B]"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Canvas Image Editor Modal */}
      {imageAdjustItem && (
        <div className="fixed inset-0 z-50 bg-[#141414]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 space-y-5 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#141414]/10 pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#96743B]" />
                <h2 className="font-display text-2xl font-semibold">
                  Editor de Imagem (Recorte, Compressão & Luz)
                </h2>
              </div>
              <button type="button" onClick={() => setImageAdjustItem(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
              <div className="aspect-[4/3] rounded overflow-hidden bg-[#F8F5EE] border border-[#141414]/10">
                <div
                  className="w-full h-full"
                  style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}
                >
                  <SafeImage
                    src={imageAdjustItem.url}
                    mediaId={imageAdjustItem.source === 'indexeddb' ? imageAdjustItem.id : undefined}
                    alt={imageAdjustItem.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block font-medium mb-1">Proporção / Recorte</label>
                  <select
                    value={aspectRatio}
                    onChange={(e) =>
                      setAspectRatio(e.target.value as 'original' | '1:1' | '4:3' | '16:9')
                    }
                    className="w-full border border-[#141414]/15 rounded px-2.5 py-2 bg-white"
                  >
                    <option value="original">Original</option>
                    <option value="4:3">4:3 (Card Produto)</option>
                    <option value="1:1">1:1 (Quadrado)</option>
                    <option value="16:9">16:9 (Banner Hero)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">
                    Largura Máxima ({maxWidth}px)
                  </label>
                  <input
                    type="range"
                    min="600"
                    max="2400"
                    step="100"
                    value={maxWidth}
                    onChange={(e) => setMaxWidth(Number(e.target.value))}
                    className="w-full accent-[#96743B]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Brilho ({brightness}%)</label>
                  <input
                    type="range"
                    min="60"
                    max="140"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-[#96743B]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Contraste ({contrast}%)</label>
                  <input
                    type="range"
                    min="60"
                    max="140"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-[#96743B]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">
                    Qualidade / Compressão ({Math.round(quality * 100)}%)
                  </label>
                  <input
                    type="range"
                    min="0.4"
                    max="1"
                    step="0.05"
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-[#96743B]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#141414]/10">
              <button
                type="button"
                onClick={() => setImageAdjustItem(null)}
                className="px-4 py-2 border border-[#141414]/15 rounded"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={processingImg}
                onClick={handleApplyImageAdjustments}
                className="px-5 py-2 bg-[#141414] text-white font-medium rounded hover:bg-[#96743B] disabled:opacity-50"
              >
                {processingImg ? 'Processando...' : 'Aplicar e Salvar no IndexedDB'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmDeleteId !== null}
        title="Excluir arquivo de mídia?"
        description="O arquivo será removido da biblioteca e do armazenamento IndexedDB."
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (confirmDeleteId) {
            await deleteMediaItem(confirmDeleteId);
            await refreshQuota();
            addToast({ type: 'info', title: 'Mídia removida' });
          }
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
};
