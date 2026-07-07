import React from 'react';
import { Filter, RotateCcw, Search, Tag, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { Category, Anime, Manufacturer } from '../types';

interface CatalogFiltersProps {
  categories: Category[];
  animes: Anime[];
  manufacturers: Manufacturer[];
  
  // States & Setters
  selectedCategory: string;
  setSelectedCategory: (catId: string) => void;
  selectedAnime: string;
  setSelectedAnime: (animeId: string) => void;
  selectedManufacturer: string;
  setSelectedManufacturer: (mfrId: string) => void;
  maxPrice: number;
  setMaxPrice: (price: number) => void;
  selectedScale: string;
  setSelectedScale: (scale: string) => void;
  selectedHeightBucket: string;
  setSelectedHeightBucket: (bucket: string) => void;
  selectedMaterial: string;
  setSelectedMaterial: (material: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  
  // Toggle flags
  onlyExclusive: boolean;
  setOnlyExclusive: (val: boolean) => void;
  onlyNew: boolean;
  setOnlyNew: (val: boolean) => void;
  onlyOffer: boolean;
  setOnlyOffer: (val: boolean) => void;
  onlyInStock: boolean;
  setOnlyInStock: (val: boolean) => void;

  onReset: () => void;
}

export default function CatalogFilters({
  categories,
  animes,
  manufacturers,
  selectedCategory,
  setSelectedCategory,
  selectedAnime,
  setSelectedAnime,
  selectedManufacturer,
  setSelectedManufacturer,
  maxPrice,
  setMaxPrice,
  selectedScale,
  setSelectedScale,
  selectedHeightBucket,
  setSelectedHeightBucket,
  selectedMaterial,
  setSelectedMaterial,
  sortBy,
  setSortBy,
  onlyExclusive,
  setOnlyExclusive,
  onlyNew,
  setOnlyNew,
  onlyOffer,
  setOnlyOffer,
  onlyInStock,
  setOnlyInStock,
  onReset
}: CatalogFiltersProps) {
  
  const heightBuckets = [
    { value: '', label: 'Cualquier altura' },
    { value: 'under-15', label: 'Menos de 15 cm' },
    { value: '15-25', label: '15 – 25 cm' },
    { value: '25-35', label: '25 – 35 cm' },
    { value: 'over-35', label: 'Más de 35 cm' }
  ];

  const scales = [
    { value: '', label: 'Cualquier escala' },
    { value: '1/3', label: 'Escala 1/3' },
    { value: '1/4', label: 'Escala 1/4' },
    { value: '1/6', label: 'Escala 1/6' },
    { value: '1/7', label: 'Escala 1/7' },
    { value: 'Non-Scale', label: 'Sin escala' }
  ];

  const materials = [
    { value: '', label: 'Cualquier material' },
    { value: 'Polystone', label: 'Polystone' },
    { value: 'PVC', label: 'PVC / ABS' },
    { value: 'Resina', label: 'Resina PU' },
    { value: 'Metal', label: 'Metal real' }
  ];

  return (
    <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-6" id="catalog-sidebar-filters">
      {/* Header with quick reset */}
      <div className="flex items-center justify-between pb-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gold-400" />
          <h2 className="font-display font-bold text-sm uppercase tracking-wider text-white">Filtros Avanzados</h2>
        </div>
        <button 
          onClick={onReset}
          className="text-[10px] uppercase tracking-widest text-gray-500 hover:text-gold-400 flex items-center gap-1 transition-colors"
          id="reset-filters-btn"
        >
          <RotateCcw className="w-3 h-3" />
          Limpiar
        </button>
      </div>

      {/* Sorting Control */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">Ordenar Por</label>
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-[#151515] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500 transition font-sans"
            id="sort-select"
          >
            <option value="popularity">Popularidad / Rating</option>
            <option value="price-asc">Precio: Menor a Mayor</option>
            <option value="price-desc">Precio: Mayor a Menor</option>
            <option value="newest">Últimas Novedades</option>
          </select>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">Categoría principal</label>
        <div className="flex flex-col gap-1">
          <button
            onClick={() => setSelectedCategory('')}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs transition flex items-center justify-between ${
              selectedCategory === '' 
                ? 'bg-gold-500/10 border border-gold-500/20 text-gold-400 font-bold' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Todo el catálogo</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition flex items-center justify-between ${
                selectedCategory === cat.id 
                  ? 'bg-gold-500/10 border border-gold-500/20 text-gold-400 font-bold' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Anime Origin Selection */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">Anime</label>
        <select
          value={selectedAnime}
          onChange={(e) => setSelectedAnime(e.target.value)}
          className="w-full bg-[#151515] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500 transition font-sans"
          id="filter-anime-select"
        >
          <option value="">Cualquier Anime</option>
          {animes.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>

      {/* Manufacturer Selection */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">Fabricante</label>
        <select
          value={selectedManufacturer}
          onChange={(e) => setSelectedManufacturer(e.target.value)}
          className="w-full bg-[#151515] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500 transition font-sans"
          id="filter-mfr-select"
        >
          <option value="">Cualquier Fabricante</option>
          {manufacturers.map((m) => (
            <option key={m.id} value={m.id}>{m.name} ({m.country})</option>
          ))}
        </select>
      </div>

      {/* Scale & Height Selection */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">Escala</label>
          <select
            value={selectedScale}
            onChange={(e) => setSelectedScale(e.target.value)}
            className="w-full bg-[#151515] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500 transition text-[11px]"
            id="filter-scale"
          >
            {scales.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">Medidas / Altura</label>
          <select
            value={selectedHeightBucket}
            onChange={(e) => setSelectedHeightBucket(e.target.value)}
            className="w-full bg-[#151515] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500 transition text-[11px]"
            id="filter-height"
          >
            {heightBuckets.map((hb) => (
              <option key={hb.value} value={hb.value}>{hb.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Material Selection */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">Material Principal</label>
        <select
          value={selectedMaterial}
          onChange={(e) => setSelectedMaterial(e.target.value)}
          className="w-full bg-[#151515] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500 transition font-sans"
          id="filter-material"
        >
          {materials.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      {/* Price filter slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-gray-400 font-bold">
          <span>Precio Máximo</span>
          <span className="text-gold-400 font-mono font-bold">${maxPrice} USD</span>
        </div>
        <input
          type="range"
          min="10"
          max="2000"
          step="25"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-gold-500 bg-white/10 rounded-lg appearance-none h-1.5 cursor-pointer"
          id="filter-price-slider"
        />
        <div className="flex items-center justify-between text-[9px] text-gray-500 font-mono">
          <span>$10 USD</span>
          <span>$2,000 USD</span>
        </div>
      </div>

      {/* Tags checklist (Exclusivo, Nuevo, Oferta, Stock) */}
      <div className="space-y-2 pt-2 border-t border-white/5">
        <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">Tags y Estado</label>
        <div className="space-y-2.5">
          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={onlyExclusive}
              onChange={(e) => setOnlyExclusive(e.target.checked)}
              className="rounded bg-[#141414] border-white/10 text-gold-500 focus:ring-gold-500/40 w-4 h-4 accent-gold-500"
            />
            <span className="text-xs text-gray-400 group-hover:text-white transition-colors">Artículos Exclusivos</span>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={onlyNew}
              onChange={(e) => setOnlyNew(e.target.checked)}
              className="rounded bg-[#141414] border-white/10 text-gold-500 focus:ring-gold-500/40 w-4 h-4 accent-gold-500"
            />
            <span className="text-xs text-gray-400 group-hover:text-white transition-colors">Nuevos Ingresos</span>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={onlyOffer}
              onChange={(e) => setOnlyOffer(e.target.checked)}
              className="rounded bg-[#141414] border-white/10 text-gold-500 focus:ring-gold-500/40 w-4 h-4 accent-gold-500"
            />
            <span className="text-xs text-gray-400 group-hover:text-white transition-colors">En Promoción / Descuento</span>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="rounded bg-[#141414] border-white/10 text-gold-500 focus:ring-gold-500/40 w-4 h-4 accent-gold-500"
            />
            <span className="text-xs text-gray-400 group-hover:text-white transition-colors">Disponibilidad en Stock</span>
          </label>
        </div>
      </div>
    </div>
  );
}
