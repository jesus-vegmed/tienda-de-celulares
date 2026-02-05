<script>
    import { onMount } from "svelte";
    import { Search, Filter, X } from "lucide-svelte";
    import ProductCard from "$lib/components/ProductCard.svelte";
    import { fade, slide } from "svelte/transition";

    let products = [];
    let brands = [];
    let categories = [];
    let loading = true;
    let searchTimeout;

    let filters = {
        search: "",
        category: "",
        brand: "",
        minPrice: "",
        maxPrice: "",
        liquidation: false,
        sort: "newest",
    };

    async function fetchBrands() {
        try {
            const res = await fetch("http://localhost:3000/api/brands");
            brands = await res.json();
        } catch (err) {
            console.error(err);
        }
    }

    async function fetchCategories() {
        try {
            const res = await fetch("http://localhost:3000/api/categories");
            categories = await res.json();
        } catch (err) {
            console.error(err);
        }
    }

    async function fetchProducts() {
        loading = true;
        let url = new URL("http://localhost:3000/api/products");
        if (filters.search) url.searchParams.append("search", filters.search);
        if (filters.category)
            url.searchParams.append("category", filters.category);
        if (filters.brand) url.searchParams.append("brand", filters.brand);
        if (filters.minPrice)
            url.searchParams.append("minPrice", filters.minPrice);
        if (filters.maxPrice)
            url.searchParams.append("maxPrice", filters.maxPrice);
        if (filters.liquidation) url.searchParams.append("liquidation", "true");
        if (filters.sort) url.searchParams.append("sort", filters.sort);

        try {
            const res = await fetch(url.toString());
            products = await res.json();

            // Client-side sorting as fallback or primary
            if (filters.sort === "price-low")
                products.sort((a, b) => a.price - b.price);
            if (filters.sort === "price-high")
                products.sort((a, b) => b.price - a.price);

            products = [...products]; // Trigger reactivity
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    function handleSearch() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(fetchProducts, 400);
    }

    function resetFilters() {
        filters = {
            search: "",
            category: "",
            brand: "",
            minPrice: "",
            maxPrice: "",
            liquidation: false,
            sort: "newest",
        };
        fetchProducts();
    }

    onMount(() => {
        fetchBrands();
        fetchCategories();
        fetchProducts();
    });
</script>

<svelte:head>
    <title>Catálogo | CellStore Pro</title>
</svelte:head>

<div class="catalog-page container">
    <header class="page-header" in:fade>
        <h1>Explora la <span>Elite</span></h1>
        <p>Filtrado de precisión para dispositivos de alta gama.</p>
    </header>

    <div class="layout">
        <aside class="sidebar card" in:slide={{ axis: "x" }}>
            <div class="sidebar-header">
                <h3><Filter size={18} /> Filtros Advance</h3>
                <button on:click={resetFilters} class="reset-btn"
                    >Restablecer</button
                >
            </div>

            <div class="filter-group">
                <label for="search">Búsqueda Rápida</label>
                <div class="search-box">
                    <input
                        type="text"
                        placeholder="Nombre, marca o modelo..."
                        bind:value={filters.search}
                        on:input={handleSearch}
                    />
                    <Search size={18} />
                </div>
            </div>

            <div class="filter-group">
                <label for="sort">Ordenar por</label>
                <select bind:value={filters.sort} on:change={fetchProducts}>
                    <option value="newest">Más recientes</option>
                    <option value="price-low">Precio: Menor a Mayor</option>
                    <option value="price-high">Precio: Mayor a Menor</option>
                </select>
            </div>

            <div class="filter-group">
                <label>Rango de Precio ($)</label>
                <div class="price-inputs">
                    <input
                        type="number"
                        placeholder="Mín"
                        bind:value={filters.minPrice}
                        on:input={handleSearch}
                    />
                    <span>-</span>
                    <input
                        type="number"
                        placeholder="Máx"
                        bind:value={filters.maxPrice}
                        on:input={handleSearch}
                    />
                </div>
            </div>

            <div class="filter-group">
                <label for="brand">Marca</label>
                <select bind:value={filters.brand} on:change={fetchProducts}>
                    <option value="">Todas las marcas</option>
                    {#if Array.isArray(brands)}
                        {#each brands as brand}
                            <option value={brand.id}>{brand.name}</option>
                        {/each}
                    {/if}
                </select>
            </div>

            <div class="filter-group">
                <label for="category">Gama / Categoría</label>
                <select bind:value={filters.category} on:change={fetchProducts}>
                    <option value="">Todas las categorías</option>
                    {#if Array.isArray(categories)}
                        {#each categories as cat}
                            <option value={cat.id}>{cat.name}</option>
                        {/each}
                    {/if}
                </select>
            </div>

            <div
                class="filter-group toggle-group"
                class:active={filters.liquidation}
            >
                <label class="toggle-label">
                    <input
                        type="checkbox"
                        bind:checked={filters.liquidation}
                        on:change={fetchProducts}
                    />
                    <div class="toggle-custom"></div>
                    Solo Liquidaciones
                </label>
            </div>
        </aside>

        <main class="products-grid">
            {#if loading}
                <div class="grid grid-cols-3">
                    {#each Array(6) as _}
                        <div class="skeleton-card"></div>
                    {/each}
                </div>
            {:else if !Array.isArray(products) || products.length === 0}
                <div class="empty-state">
                    <X size={48} />
                    <h3>No encontramos resultados</h3>
                    <p>Intenta ajustar tus filtros de búsqueda.</p>
                </div>
            {:else}
                <div class="grid grid-cols-3">
                    {#each products as product (product.id)}
                        <div in:fade={{ duration: 300 }}>
                            <ProductCard {product} />
                        </div>
                    {/each}
                </div>
            {/if}
        </main>
    </div>
</div>

<style>
    .catalog-page {
        padding: 4rem 2rem;
    }

    .page-header {
        margin-bottom: 4rem;
        text-align: center;
    }
    .page-header h1 {
        font-size: 3.5rem;
        font-weight: 800;
        margin-bottom: 1rem;
    }
    .page-header h1 span {
        color: var(--primary);
    }
    .page-header p {
        opacity: 0.7;
        font-size: 1.1rem;
    }

    .layout {
        display: grid;
        grid-template-columns: 300px 1fr;
        gap: 4rem;
        align-items: start;
    }

    .sidebar {
        position: sticky;
        top: 100px;
    }

    .sidebar-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid var(--border-light);
    }

    .sidebar-header h3 {
        font-size: 1rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    .reset-btn {
        background: transparent;
        color: var(--primary);
        padding: 0;
        font-size: 0.8rem;
        border-bottom: 1px solid var(--primary);
    }
    .price-inputs {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    .price-inputs input {
        padding: 0.5rem;
        font-size: 0.9rem;
    }
    .price-inputs span {
        opacity: 0.5;
    }

    .toggle-group {
        background: rgba(0, 0, 0, 0.03);
        padding: 1rem;
        margin-top: 2rem;
        transition: var(--transition);
    }
    .toggle-group.active {
        background: rgba(231, 76, 60, 0.05);
        border-left: 3px solid #e74c3c;
    }

    .toggle-label {
        display: flex;
        align-items: center;
        gap: 12px;
        cursor: pointer;
        font-weight: 700;
        font-size: 0.9rem;
    }

    .toggle-custom {
        width: 40px;
        height: 20px;
        background: #ccc;
        position: relative;
        transition: var(--transition);
    }

    .toggle-custom::before {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 16px;
        height: 16px;
        background: white;
        transition: var(--transition);
    }

    input:checked + .toggle-custom {
        background: #e74c3c;
    }
    input:checked + .toggle-custom::before {
        left: 22px;
    }

    .toggle-label input {
        display: none;
    }

    .empty-state {
        text-align: center;
        padding: 6rem 0;
        opacity: 0.5;
    }

    .empty-state h3 {
        font-size: 1.5rem;
        margin: 1rem 0;
    }

    .skeleton-card {
        height: 450px;
        background: #f0f0f0;
        animation: pulse 1.5s infinite;
    }

    @keyframes pulse {
        0% {
            opacity: 0.5;
        }
        50% {
            opacity: 1;
        }
        100% {
            opacity: 0.5;
        }
    }

    @media (max-width: 1024px) {
        .layout {
            grid-template-columns: 1fr;
        }
        .sidebar {
            position: static;
        }
        .grid-cols-3 {
            grid-template-columns: repeat(2, 1fr);
        }
    }

    @media (max-width: 640px) {
        .grid-cols-3 {
            grid-template-columns: 1fr;
        }
        .page-header h1 {
            font-size: 2.5rem;
        }
    }
</style>
