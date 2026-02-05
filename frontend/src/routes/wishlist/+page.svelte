<script>
    import { wishlist, wishlistActions } from "$lib/stores/extras";
    import ProductCard from "$lib/components/ProductCard.svelte";
    import { fade } from "svelte/transition";
    import { Heart } from "lucide-svelte";
</script>

<svelte:head>
    <title>Favoritos | CellStore Pro</title>
</svelte:head>

<div class="wishlist-page container">
    <header class="page-header">
        <h1>Tus <span>Favoritos</span></h1>
        <p>Productos que has guardado para más tarde.</p>
    </header>

    {#if $wishlist.length === 0}
        <div class="empty-state">
            <Heart size={64} />
            <h2>No tienes favoritos guardados</h2>
            <a href="/products" class="btn">Explorar catálogo</a>
        </div>
    {:else}
        <div class="grid grid-cols-4">
            {#each $wishlist as product (product.id)}
                <div in:fade>
                    <ProductCard {product} />
                </div>
            {/each}
        </div>
    {/if}
</div>

<style>
    .wishlist-page {
        padding: 4rem 2rem;
    }
    .page-header {
        margin-bottom: 4rem;
        text-align: center;
    }
    .page-header h1 {
        font-size: 3rem;
        font-weight: 800;
    }
    .page-header h1 span {
        color: var(--primary);
    }
    .empty-state {
        text-align: center;
        padding: 6rem 0;
        opacity: 0.5;
    }
    .empty-state h2 {
        margin: 1.5rem 0;
    }
</style>
