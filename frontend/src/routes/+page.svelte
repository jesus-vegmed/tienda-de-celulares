<script>
    import { onMount } from 'svelte';
    import { ChevronRight, Zap, ShieldCheck, Truck } from 'lucide-svelte';
    import ProductCard from '$lib/components/ProductCard.svelte';
    import { fade, fly } from 'svelte/transition';

    let products = [];
    let loading = true;

    onMount(async () => {
        try {
            const res = await fetch('http://localhost:3000/api/products');
            products = await res.json();
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    });

    $: liquidations = products.filter(p => p.is_liquidation).slice(0, 4);
    $: featured = products.filter(p => !p.is_liquidation).slice(0, 4);
</script>

<svelte:head>
    <title>Inicio | CellStore Pro</title>
</svelte:head>

<main>
    <!-- Hero Section -->
    <section class="hero">
        <div class="container hero-grid">
            <div class="hero-text" in:fly={{ x: -50, duration: 800 }}>
                <span class="up-title">Premium Smartphones</span>
                <h1>Diseño que trasciende la <span>potencia</span>.</h1>
                <p>Explora la colección 2026 de dispositivos móviles con ingeniería de precisión y estética minimalista.</p>
                <div class="hero-actions">
                    <a href="/products" class="primary-link">Explorar Catálogo <ChevronRight size={20} /></a>
                </div>
            </div>
            <div class="hero-visual" in:fade={{ delay: 300, duration: 1000 }}>
                <!-- Floating geometric elements for "complex" feel -->
                <div class="decoration box-1"></div>
                <div class="decoration box-2"></div>
                <img src="https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=800" alt="Smartphone" />
            </div>
        </div>
    </section>

    <!-- Features Section -->
    <section class="features-bar">
        <div class="container grid grid-cols-3">
            <div class="feature-item">
                <Truck size={32} />
                <div>
                    <h4>Envío Priority</h4>
                    <p>Entrega en 24h a todo el país.</p>
                </div>
            </div>
            <div class="feature-item">
                <ShieldCheck size={32} />
                <div>
                    <h4>Garantía Extendida</h4>
                    <p>2 años de protección total.</p>
                </div>
            </div>
            <div class="feature-item">
                <Zap size={32} />
                <div>
                    <h4>Soporte Experto</h4>
                    <p>Atención técnica especializada.</p>
                </div>
            </div>
        </div>
    </section>

    <!-- Liquidations -->
    {#if liquidations.length > 0}
        <section class="section container">
            <div class="section-header">
                <h2>Oportunidades de <span>Liquidación</span></h2>
                <a href="/products?liquidation=true">Ver todo</a>
            </div>
            <div class="grid grid-cols-4">
                {#each liquidations as product}
                    <div in:fade>
                        <ProductCard {product} />
                    </div>
                {/each}
            </div>
        </section>
    {/if}

    <!-- Featured -->
    <section class="section container bg-soft">
        <div class="section-header">
            <h2>Nuevos <span>Lanzamientos</span></h2>
            <a href="/products">Ver todo</a>
        </div>
        {#if loading}
            <div class="loading-state">Preparando novedades...</div>
        {:else}
            <div class="grid grid-cols-4">
                {#each featured as product}
                    <div in:fade>
                        <ProductCard {product} />
                    </div>
                {/each}
            </div>
        {/if}
    </section>
</main>

<style>
    .hero {
        padding: 6rem 0;
        background: #fbfbfb;
        position: relative;
        overflow: hidden;
    }

    :global(.dark-mode) .hero { background: #0a0a0a; }

    .hero-grid {
        display: grid;
        grid-template-columns: 1.2fr 1fr;
        align-items: center;
        gap: 4rem;
    }

    .up-title {
        color: var(--primary);
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 3px;
        font-size: 0.9rem;
        margin-bottom: 1rem;
        display: block;
    }

    h1 {
        font-size: 4.5rem;
        font-weight: 800;
        line-height: 1.1;
        margin-bottom: 2rem;
        letter-spacing: -2px;
    }

    h1 span { color: var(--primary); }

    p {
        font-size: 1.2rem;
        opacity: 0.7;
        margin-bottom: 3rem;
        max-width: 500px;
    }

    .primary-link {
        background: var(--primary);
        color: white;
        padding: 1.2rem 2.5rem;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        gap: 0.8rem;
        text-transform: uppercase;
    }

    .hero-visual {
        position: relative;
        z-index: 1;
    }

    .hero-visual img {
        width: 100%;
        box-shadow: 40px 40px 80px rgba(0,0,0,0.1);
    }

    .decoration {
        position: absolute;
        border: 2px solid var(--primary);
        z-index: -1;
    }

    .box-1 { width: 100px; height: 100px; top: -20px; left: -20px; }
    .box-2 { width: 150px; height: 150px; bottom: -30px; right: -30px; opacity: 0.3; }

    .features-bar {
        padding: 3rem 0;
        border-bottom: 1px solid var(--border-light);
    }

    .feature-item {
        display: flex;
        align-items: center;
        gap: 1.5rem;
    }

    .feature-item h4 { font-weight: 800; font-size: 1rem; }
    .feature-item p { font-size: 0.85rem; margin: 0; }

    .section { padding: 8rem 0; }
    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        margin-bottom: 4rem;
    }

    .section-header h2 { font-size: 2.5rem; font-weight: 800; }
    .section-header h2 span { color: var(--primary); }
    .section-header a { font-weight: 700; color: var(--primary); border-bottom: 2px solid var(--primary); }

    .loading-state { text-align: center; padding: 4rem; opacity: 0.5; }

    @media (max-width: 1024px) {
        h1 { font-size: 3rem; }
        .hero-grid { grid-template-columns: 1fr; }
        .hero-visual { display: none; }
    }
</style>
