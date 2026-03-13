import { useState, useEffect, useCallback, useRef } from 'react';
import './index.css';
import Navbar from './components/Navbar';
import PokemonGrid from './components/PokemonGrid';
import { fetchPokemon } from './services/api';

export default function App() {
  const [allPokemon, setAllPokemon] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active filter state (debounced for nombre)
  const [filters, setFilters] = useState({ nombre: '', tipo: '', nivel: '' });
  const debounceRef = useRef(null);

  // Load all pokemon on mount
  useEffect(() => {
    loadPokemon({});
  }, []);

  async function loadPokemon(params) {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPokemon(params);
      setAllPokemon(data);
      setFiltered(data);
      // Extract unique types
      const uniqueTypes = [...new Set(data.map(p => p.tipo_principal).filter(Boolean))].sort();
      setTipos(uniqueTypes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Apply filters client-side for instant response, then refetch for server-side if needed
  const applyFilters = useCallback((newFilters) => {
    const { nombre, tipo, nivel } = newFilters;
    let result = allPokemon;

    if (nombre.trim()) {
      const q = nombre.trim().toLowerCase();
      result = result.filter(p => p.nombre.toLowerCase().includes(q));
    }
    if (tipo) {
      result = result.filter(p => p.tipo_principal === tipo);
    }
    if (nivel) {
      const n = parseInt(nivel);
      if (!isNaN(n)) result = result.filter(p => p.nivel === n);
    }
    setFiltered(result);
  }, [allPokemon]);

  const handleSearch = (nombre) => {
    const newF = { ...filters, nombre };
    setFilters(newF);
    // Debounce
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => applyFilters(newF), 250);
  };

  const handleTypeFilter = (tipo) => {
    const newF = { ...filters, tipo };
    setFilters(newF);
    applyFilters(newF);
  };

  const handleLevelFilter = (nivel) => {
    const newF = { ...filters, nivel };
    setFilters(newF);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => applyFilters(newF), 300);
  };

  // Re-apply when allPokemon changes
  useEffect(() => {
    applyFilters(filters);
  }, [allPokemon]); // eslint-disable-line

  const totalShown = filtered.length;
  const hasFilters = filters.nombre || filters.tipo || filters.nivel;

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar
        onSearch={handleSearch}
        onTypeFilter={handleTypeFilter}
        onLevelFilter={handleLevelFilter}
        tipos={tipos}
      />

      <main className="w-full px-4 lg:px-8 xl:px-16 mx-auto py-8">
        {/* Stats bar */}
        {!loading && !error && (
          <div className="flex flex-col items-center justify-center gap-4 mb-10 text-center mt-4">
            <h2
              className="text-sm font-semibold tracking-widest uppercase"
              style={{ color: '#64748b', fontFamily: "'Orbitron', monospace" }}
            >
              {hasFilters
                ? `${totalShown} resultado${totalShown !== 1 ? 's' : ''} encontrado${totalShown !== 1 ? 's' : ''}`
                : `${totalShown} Pokémon en la base de datos`
              }
            </h2>
            <div
              className="text-xs font-medium px-4 py-1.5 rounded-full"
              style={{
                background: 'rgba(61,125,202,0.1)',
                border: '1px solid rgba(61,125,202,0.2)',
                color: '#3d7dca',
                fontFamily: "'Orbitron', monospace",
              }}
            >
              MySQL → Node.js → React
            </div>
          </div>
        )}

        <PokemonGrid
          pokemon={filtered}
          loading={loading}
          error={error}
        />
      </main>

      {/* Footer */}
      <footer
        className="text-center py-6 mt-8 text-xs"
        style={{
          borderTop: '1px solid rgba(255,255,255,0.04)',
          color: '#334155',
        }}
      >
        Pokédex 2026 · Datos desde MySQL · Imágenes via{' '}
        <a
          href="https://pokeapi.co"
          target="_blank"
          rel="noreferrer"
          style={{ color: '#3d7dca' }}
        >
          PokeAPI
        </a>
      </footer>
    </div>
  );
}
