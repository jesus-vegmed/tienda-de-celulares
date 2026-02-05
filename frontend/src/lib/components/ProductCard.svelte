<script>
    import { ShoppingCart, Eye, Heart, ArrowRightLeft } from "lucide-svelte";
    import { cartActions } from "$lib/stores/cart";
    import { wishlist, wishlistActions } from "$lib/stores/extras";
    import { compare, compareActions } from "$lib/stores/extras";
    import { addToast } from "$lib/stores/toasts";
    import { fade, fly } from "svelte/transition";
    import { formatPrice } from "$lib/utils/format";

    export let product;

    $: isLiquidation =
        product.is_liquidation === 1 ||
        product.is_liquidation === "1" ||
        product.is_liquidation === true;
    $: discountPrice = isLiquidation
        ? (product.price * (1 - product.discount_percentage / 100)).toFixed(2)
        : product.price;
    $: imageSrc = product.image_url?.startsWith("http")
        ? product.image_url
        : `http://localhost:3000${product.image_url}`;
    $: isInWishlist = $wishlist.some((i) => i.id === product.id);
    $: isInCompare = $compare.some((i) => i.id === product.id);

    let isHovered = false;

    function handleAddToCart() {
        cartActions.add(product);
        addToast(`${product.name} añadido al carrito`, "success");
    }

    function toggleWishlist() {
        wishlistActions.toggle(product);
        addToast(
            isInWishlist ? "Eliminado de favoritos" : "Añadido a favoritos",
            isInWishlist ? "info" : "success",
        );
    }

    function addToCompare() {
        compareActions.add(product);
        if (!isInCompare && $compare.length < 3)
            addToast(`${product.name} listo para comparar`, "info");
    }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
    class="product-card card"
    on:mouseenter={() => (isHovered = true)}
    on:mouseleave={() => (isHovered = false)}
    class:hovered={isHovered}
>
    <div class="image-wrapper">
        <img
            src={imageSrc || "https://via.placeholder.com/400x500"}
            alt={product.name}
            loading="lazy"
        />

        {#if isLiquidation}
            <div class="badge-liquidation" in:fade>
                -{product.discount_percentage}%
            </div>
        {/if}

        {#if product.stock < 5 && product.stock > 0}
            <div class="stock-badge urgency">¡ÚLTIMAS {product.stock}!</div>
        {/if}

        <div class="side-actions" class:visible={isHovered}>
            <button
                class:active={isInWishlist}
                on:click={toggleWishlist}
                title="Favoritos"
                ><Heart
                    size={18}
                    fill={isInWishlist ? "currentColor" : "none"}
                /></button
            >
            <button
                class:active={isInCompare}
                on:click={addToCompare}
                title="Comparar"><ArrowRightLeft size={18} /></button
            >
        </div>

        {#if isHovered}
            <div class="overlay" transition:fade={{ duration: 200 }}>
                <a href={`/products/${product.id}`} class="view-btn">
                    <Eye size={20} /> Detalles Pro
                </a>
            </div>
        {/if}
    </div>

    <div class="content">
        <div class="meta">
            <span class="brand">{product.brand_name || "CellStore"}</span>
            <span class="stock-status" class:out={product.stock <= 0}>
                {product.stock > 0 ? "Disponible" : "Sin Stock"}
            </span>
        </div>
        <h3 class="name">{product.name}</h3>

        <div class="footer-row">
            <div class="price-box">
                {#if isLiquidation}
                    <span class="old-price">${formatPrice(product.price)}</span>
                    <span class="current-price discount"
                        >${formatPrice(discountPrice)}</span
                    >
                {:else}
                    <span class="current-price"
                        >${formatPrice(product.price)}</span
                    >
                {/if}
            </div>

            <button
                on:click={handleAddToCart}
                class="cart-add-btn"
                disabled={product.stock <= 0}
                title="Añadir al carrito"
            >
                <ShoppingCart size={20} />
            </button>
        </div>
    </div>
</div>

<style>
    .product-card {
        display: flex;
        flex-direction: column;
        padding: 0;
        overflow: hidden;
        border: 1px solid var(--border-light);
        height: 100%;
        position: relative;
    }

    .image-wrapper {
        position: relative;
        aspect-ratio: 4/5;
        overflow: hidden;
        background: #fbfbfb;
    }

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .hovered img {
        transform: scale(1.08);
    }

    .badge-liquidation {
        position: absolute;
        top: 1rem;
        left: 0;
        background: #e74c3c;
        color: white;
        padding: 0.4rem 0.8rem;
        font-weight: 800;
        font-size: 0.8rem;
        z-index: 10;
    }

    .stock-badge {
        position: absolute;
        top: 1rem;
        right: 0;
        padding: 0.4rem 0.8rem;
        font-weight: 800;
        font-size: 0.7rem;
        z-index: 10;
        background: rgba(0, 0, 0, 0.8);
        color: white;
    }

    .stock-badge.urgency {
        background: #e67e22;
    }

    .side-actions {
        position: absolute;
        top: 50%;
        right: 1rem;
        transform: translateY(-50%) translateX(20px);
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        opacity: 0;
        transition: var(--transition);
        z-index: 20;
    }

    .side-actions.visible {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
    }

    .side-actions button {
        background: white;
        color: var(--text-light);
        padding: 0.6rem;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .side-actions button:hover {
        background: var(--primary);
        color: white;
    }
    .side-actions button.active {
        color: #e74c3c;
    }

    .overlay {
        position: absolute;
        inset: 0;
        background: rgba(21, 62, 158, 0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(4px);
    }

    .view-btn {
        background: white;
        color: var(--primary);
        padding: 0.8rem 1.5rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
    }

    .content {
        padding: 1.5rem;
        display: flex;
        flex-direction: column;
        flex: 1;
    }

    .meta {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .brand {
        font-weight: 800;
        color: var(--primary);
    }
    .stock-status {
        color: #27ae60;
    }
    .stock-status.out {
        color: #e74c3c;
    }

    .name {
        font-size: 1.25rem;
        font-weight: 700;
        margin-bottom: 1.5rem;
        line-height: 1.2;
    }

    .footer-row {
        margin-top: auto;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .price-box {
        display: flex;
        flex-direction: column;
    }
    .old-price {
        font-size: 0.9rem;
        text-decoration: line-through;
        opacity: 0.5;
    }
    .current-price {
        font-size: 1.4rem;
        font-weight: 800;
    }
    .current-price.discount {
        color: #e74c3c;
    }

    .cart-add-btn {
        padding: 0.7rem;
        background: var(--text-light);
    }

    .cart-add-btn:hover {
        background: var(--primary);
    }

    :global(.dark-mode) .image-wrapper {
        background: #1a1a1a;
    }
    :global(.dark-mode) .cart-add-btn {
        background: var(--primary);
    }
</style>
