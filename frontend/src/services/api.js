const BASE_URL = 'http://localhost:3001/api';

/**
 * Fetch all pokemon from the backend, with optional filters.
 * @param {Object} params - { nombre, tipo, nivel }
 */
export async function fetchPokemon(params = {}) {
    const query = new URLSearchParams();
    if (params.nombre) query.set('nombre', params.nombre);
    if (params.tipo) query.set('tipo', params.tipo);
    if (params.nivel) query.set('nivel', params.nivel);

    const url = `${BASE_URL}/pokemon${query.toString() ? '?' + query.toString() : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Unknown error');
    return json.data;
}

/**
 * Fetch a single pokemon by id from the backend.
 */
export async function fetchPokemonById(id) {
    const res = await fetch(`${BASE_URL}/pokemon/${id}`);
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Unknown error');
    return json.data;
}

// Cache for PokeAPI images to avoid repeated requests
const imageCache = new Map();

/**
 * Fetch official artwork from PokeAPI using the pokemon name.
 * Returns null if not found.
 */
export async function fetchPokemonImage(nombre) {
    const key = nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (imageCache.has(key)) return imageCache.get(key);

    try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${key}`);
        if (!res.ok) {
            imageCache.set(key, null);
            return null;
        }
        const data = await res.json();
        const img = data?.sprites?.other?.['official-artwork']?.front_default ?? null;
        imageCache.set(key, img);
        return img;
    } catch {
        imageCache.set(key, null);
        return null;
    }
}
