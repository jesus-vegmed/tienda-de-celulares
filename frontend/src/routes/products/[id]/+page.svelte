<script>
    import { onMount } from "svelte";
    import { page } from "$app/stores";
    import {
        ShoppingCart,
        ArrowLeft,
        CheckCircle,
        Info,
        Heart,
        ArrowRightLeft,
        Star,
        Camera,
        Upload,
    } from "lucide-svelte";
    import { cartActions } from "$lib/stores/cart";
    import { user, token } from "$lib/stores/auth";
    import {
        wishlist,
        wishlistActions,
        compareActions,
    } from "$lib/stores/extras";
    import { addToast } from "$lib/stores/toasts";
    import { fade, fly, slide } from "svelte/transition";
    import { formatPrice } from "$lib/utils/format";

    let product = null;
    let relatedProducts = [];
    let loading = true;
    let selectedVariant = null;
    let addedToCart = false;
    let reviews = [];
    let showReviewForm = false;
    let reviewRating = 5;
    let reviewComment = "";
    let reviewImage = null;
    let imagePreview = null;
    let isSubmittingReview = false;

    const productId = $page.params.id;

    onMount(async () => {
        try {
            const res = await fetch(
                `http://localhost:3000/api/products/${productId}`,
            );
            if (res.ok) {
                product = await res.json();
                if (
                    product &&
                    product.variants &&
                    product.variants.length > 0
                ) {
                    selectedVariant = product.variants[0];
                }

                // Fetch related products (same category)
                const relRes = await fetch(
                    `http://localhost:3000/api/products?category=${product.category_id}`,
                );
                if (relRes.ok) {
                    const allInCat = await relRes.json();
                    if (Array.isArray(allInCat)) {
                        relatedProducts = allInCat
                            .filter((p) => p.id !== product.id)
                            .slice(0, 4);
                    }
                }
            }

            // Fetch reviews
            const revRes = await fetch(
                `http://localhost:3000/api/products/${productId}/reviews`,
            );
            if (revRes.ok) {
                const revData = await revRes.json();
                reviews = Array.isArray(revData) ? revData : [];
            }
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    });

    async function submitReview() {
        if (!$token) return;
        isSubmittingReview = true;

        const formData = new FormData();
        formData.append("rating", reviewRating);
        formData.append("comment", reviewComment);
        if (reviewImage) formData.append("image", reviewImage);

        try {
            const res = await fetch(
                `http://localhost:3000/api/products/${productId}/reviews`,
                {
                    method: "POST",
                    headers: { Authorization: `Bearer ${$token}` },
                    body: formData,
                },
            );

            if (res.ok) {
                addToast("¡Gracias por tu reseña!", "success");
                showReviewForm = false;
                // Refresh reviews
                const revRes = await fetch(
                    `http://localhost:3000/api/products/${productId}/reviews`,
                );
                if (revRes.ok) reviews = await revRes.json();
            } else {
                const err = await res.json();
                addToast(err.message || "Error al enviar reseña", "error");
            }
        } catch (err) {
            addToast("Error de conexión", "error");
        } finally {
            isSubmittingReview = false;
        }
    }

    function handleImageChange(e) {
        const file = e.target.files[0];
        if (file) {
            reviewImage = file;
            const reader = new FileReader();
            reader.onload = (e) => (imagePreview = e.target.result);
            reader.readAsDataURL(file);
        }
    }

    $: isLiquidation = product
        ? product.is_liquidation === 1 ||
          product.is_liquidation === "1" ||
          product.is_liquidation === true
        : false;
    $: basePrice = product
        ? isLiquidation
            ? product.price * (1 - product.discount_percentage / 100)
            : product.price
        : 0;
    $: finalPrice = product
        ? (
              parseFloat(basePrice) +
              (selectedVariant
                  ? parseFloat(selectedVariant.additional_price)
                  : 0)
          ).toFixed(2)
        : 0;

    // Group variants by color for better organization
    $: variantsByColor = product?.variants
        ? product.variants.reduce((acc, v) => {
              const color = v.color_name || "Standard";
              if (!acc[color])
                  acc[color] = { name: color, hex: v.color_hex, options: [] };
              acc[color].options.push(v);
              return acc;
          }, {})
        : {};

    $: colorGroups = Object.values(variantsByColor);
    $: imageSrc = product?.image_url?.startsWith("http")
        ? product.image_url
        : `http://localhost:3000${product?.image_url}`;
    $: isInWishlist = $wishlist.some((i) => i.id === product?.id);

    function addToCart() {
        cartActions.add(product, selectedVariant);
        addedToCart = true;
        addToast(`${product.name} añadido al carrito`, "success");
        setTimeout(() => (addedToCart = false), 3000);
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
    }
</script>

<svelte:head>
    <title>{product ? `${product.name} | CellStore` : "Cargando..."}</title>
</svelte:head>

<div class="product-details container">
    <a href="/products" class="back-link"
        ><ArrowLeft size={18} /> Volver al catálogo</a
    >

    {#if loading}
        <div class="loading-wrapper" in:fade>
            <div class="spinner"></div>
            <p>Cargando detalles técnicos...</p>
        </div>
    {:else if product}
        <div class="product-grid">
            <!-- Visual Section -->
            <div class="visual-pane" in:fly={{ x: -20, duration: 600 }}>
                <div class="image-container card">
                    <img
                        src={imageSrc || "https://via.placeholder.com/600"}
                        alt={product.name}
                    />
                    {#if isLiquidation}
                        <div class="promo-badge">OFERTA ESPECIAL</div>
                    {/if}
                </div>
            </div>

            <!-- Info Section -->
            <div class="info-pane" in:fly={{ x: 20, duration: 600 }}>
                <div class="header">
                    <div class="pre-header">
                        <span class="brand-name"
                            >{product.brand_name || "Premium"}</span
                        >
                        <div class="actions-group">
                            <button
                                class="icon-btn"
                                class:active={isInWishlist}
                                on:click={toggleWishlist}
                                ><Heart
                                    size={20}
                                    fill={isInWishlist
                                        ? "currentColor"
                                        : "none"}
                                /></button
                            >
                            <button class="icon-btn" on:click={addToCompare}
                                ><ArrowRightLeft size={20} /></button
                            >
                        </div>
                    </div>
                    <h1>{product.name}</h1>
                    <div class="price-display">
                        <span class="price-tag">${formatPrice(finalPrice)}</span
                        >
                        {#if isLiquidation}
                            <span class="old-price"
                                >${formatPrice(
                                    parseFloat(product.price) +
                                        (selectedVariant
                                            ? parseFloat(
                                                  selectedVariant.additional_price,
                                              )
                                            : 0),
                                )}</span
                            >
                        {/if}
                    </div>
                </div>

                <p class="description">{product.description}</p>

                <!-- Variant Selector -->
                {#if colorGroups.length > 0}
                    <div class="variants-box">
                        <h3>Elige tu estilo</h3>
                        <div class="color-swatches">
                            {#each colorGroups as group}
                                <button
                                    class="color-btn"
                                    class:active={selectedVariant?.color_name ===
                                        group.name}
                                    style="--swatch-color: {group.hex ||
                                        '#ccc'}"
                                    on:click={() =>
                                        (selectedVariant = group.options[0])}
                                    title={group.name}
                                >
                                    <div class="swatch"></div>
                                </button>
                            {/each}
                        </div>

                        <h3 style="margin-top: 2rem;">
                            Capacidad y Rendimiento
                        </h3>
                        <div class="variants-grid">
                            {#each colorGroups.find((g) => g.name === (selectedVariant?.color_name || colorGroups[0].name))?.options || [] as variant}
                                <button
                                    class="variant-option card"
                                    class:selected={selectedVariant?.id ===
                                        variant.id}
                                    on:click={() => (selectedVariant = variant)}
                                >
                                    <div class="v-main">
                                        {variant.ram} + {variant.storage}
                                    </div>
                                    <div class="v-total-price">
                                        ${formatPrice(
                                            parseFloat(basePrice) +
                                                parseFloat(
                                                    variant.additional_price,
                                                ),
                                        )}
                                    </div>
                                    {#if variant.additional_price > 0}
                                        <div class="v-extra">
                                            Incluye +${formatPrice(
                                                variant.additional_price,
                                            )}
                                        </div>
                                    {/if}
                                </button>
                            {/each}
                        </div>
                    </div>
                {/if}

                <div class="cta-section">
                    <div class="stock-info" class:low={product.stock < 10}>
                        <Info size={16} />
                        {product.stock > 0
                            ? `Unidades disponibles: ${selectedVariant ? selectedVariant.stock : product.stock}`
                            : "Temporalmente agotado"}
                    </div>

                    <button
                        class="buy-btn"
                        on:click={addToCart}
                        disabled={product.stock <= 0}
                        class:success={addedToCart}
                    >
                        {#if addedToCart}
                            <CheckCircle size={22} /> ¡Añadido!
                        {:else}
                            <ShoppingCart size={22} /> Añadir al Carrito
                        {/if}
                    </button>

                    <div class="guarantees">
                        <p>✓ Pago seguro simulado</p>
                        <p>✓ Garantía CellStore Pro</p>
                        <p>✓ Devolución en 30 días</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Specs & Reviews -->
        <div class="extended-content grid grid-cols-2" in:fade>
            <div class="specs card">
                <h3><Info size={20} /> Especificaciones Técnicas</h3>
                <table>
                    <tbody>
                        <tr><td>Marca</td><td>{product.brand_name}</td></tr>
                        <tr
                            ><td>Pantalla</td><td
                                >{product.screen || "No especificado"}</td
                            ></tr
                        >
                        <tr
                            ><td>Procesador</td><td
                                >{product.cpu || "No especificado"}</td
                            ></tr
                        >
                        <tr
                            ><td>Cámara Principal</td><td
                                >{product.camera_main || "No especificado"}</td
                            ></tr
                        >
                        <tr
                            ><td>Cámara Frontal</td><td
                                >{product.camera_front || "No especificado"}</td
                            ></tr
                        >
                        <tr
                            ><td>Batería</td><td
                                >{product.battery || "No especificado"}</td
                            ></tr
                        >
                        <tr
                            ><td>Sistema</td><td
                                >{product.os || "No especificado"}</td
                            ></tr
                        >
                        <tr
                            ><td>Conectividad</td><td
                                >{product.connectivity || "No especificado"}</td
                            ></tr
                        >
                        <tr
                            ><td>Seguridad</td><td
                                >{product.security || "No especificado"}</td
                            ></tr
                        >
                        {#if selectedVariant}
                            <tr
                                ><td>RAM Seleccionada</td><td
                                    >{selectedVariant.ram}</td
                                ></tr
                            >
                            <tr
                                ><td>Disco Seleccionado</td><td
                                    >{selectedVariant.storage}</td
                                ></tr
                            >
                        {/if}
                        {#if product.extras}
                            <tr><td>Extras</td><td>{product.extras}</td></tr>
                        {/if}
                    </tbody>
                </table>
            </div>

            <div class="reviews card">
                <div class="header-with-action">
                    <h3><Star size={20} /> Experiencias Pro</h3>
                    {#if $user && !showReviewForm}
                        <button
                            class="btn small"
                            on:click={() => (showReviewForm = true)}
                            >Escribir Reseña</button
                        >
                    {/if}
                </div>

                {#if showReviewForm}
                    <div class="review-form card" transition:slide>
                        <h4>Comparte tu experiencia</h4>
                        <div class="rating-input">
                            {#each [1, 2, 3, 4, 5] as star}
                                <button
                                    class="star-btn"
                                    class:active={reviewRating >= star}
                                    on:click={() => (reviewRating = star)}
                                >
                                    <Star
                                        size={20}
                                        fill={reviewRating >= star
                                            ? "currentColor"
                                            : "none"}
                                    />
                                </button>
                            {/each}
                        </div>
                        <textarea
                            bind:value={reviewComment}
                            placeholder="¿Qué te pareció este producto?"
                        ></textarea>

                        <div class="image-upload">
                            <label class="upload-btn">
                                <Camera size={18} />
                                {reviewImage ? "Cambiar Imagen" : "Añadir Foto"}
                                <input
                                    type="file"
                                    accept="image/*"
                                    on:change={handleImageChange}
                                    hidden
                                />
                            </label>
                            {#if imagePreview}
                                <div class="preview">
                                    <img src={imagePreview} alt="Preview" />
                                    <button
                                        class="remove-img"
                                        on:click={() => {
                                            reviewImage = null;
                                            imagePreview = null;
                                        }}><Upload size={14} /></button
                                    >
                                </div>
                            {/if}
                        </div>

                        <div class="form-actions">
                            <button
                                class="alt-btn"
                                on:click={() => (showReviewForm = false)}
                                >Cancelar</button
                            >
                            <button
                                class="btn"
                                disabled={isSubmittingReview}
                                on:click={submitReview}
                            >
                                {isSubmittingReview
                                    ? "Publicando..."
                                    : "Publicar Reseña"}
                            </button>
                        </div>
                    </div>
                {/if}

                {#if reviews.length === 0}
                    <p class="empty-msg">
                        Aún no hay reseñas. ¡Sé el primero en opinar!
                    </p>
                {:else}
                    <div class="reviews-list">
                        {#each reviews as rev}
                            <div class="review-item" transition:fade>
                                <div class="rev-header">
                                    <div class="stars">
                                        {#each Array(5) as _, i}
                                            <Star
                                                size={12}
                                                fill={i < rev.rating
                                                    ? "currentColor"
                                                    : "none"}
                                            />
                                        {/each}
                                    </div>
                                    <small
                                        >{new Date(
                                            rev.created_at,
                                        ).toLocaleDateString()}</small
                                    >
                                </div>
                                <p>"{rev.comment}"</p>
                                {#if rev.image_url}
                                    <div class="rev-image">
                                        <img
                                            src={`http://localhost:3000${rev.image_url}`}
                                            alt="Review"
                                        />
                                    </div>
                                {/if}
                                <small class="author"
                                    >{rev.username} -
                                    <span class="v-buyer"
                                        >Comprador Verificado</span
                                    ></small
                                >
                            </div>
                        {/each}
                    </div>
                {/if}
            </div>
        </div>
    {/if}

    {#if relatedProducts.length > 0}
        <div class="related-section" in:fade>
            <h2>Productos <span>Relacionados</span></h2>
            <div class="related-grid">
                {#each relatedProducts as rel}
                    <div class="rel-card card">
                        <img
                            src={rel.image_url?.startsWith("http")
                                ? rel.image_url
                                : `http://localhost:3000${rel.image_url}`}
                            alt={rel.name}
                        />
                        <div class="rel-info">
                            <h4>{rel.name}</h4>
                            <p>${formatPrice(rel.price)}</p>
                            <a href={`/products/${rel.id}`} class="btn small"
                                >Ver más</a
                            >
                        </div>
                    </div>
                {/each}
            </div>
        </div>
    {/if}
</div>

<style>
    .product-details {
        padding: 4rem 2rem;
    }

    .back-link {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 3rem;
        font-weight: 700;
        color: var(--primary);
        font-size: 0.9rem;
    }

    .product-grid {
        display: grid;
        grid-template-columns: 1fr 1.2fr;
        gap: 6rem;
        align-items: start;
    }

    .image-container {
        padding: 0;
        aspect-ratio: 1/1;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        background: #fbfbfb;
    }

    .image-container img {
        max-width: 90%;
        max-height: 90%;
        object-fit: contain;
    }

    .promo-badge {
        position: absolute;
        bottom: 2rem;
        right: -10px;
        background: #e74c3c;
        color: white;
        padding: 0.5rem 1.5rem;
        font-weight: 800;
        font-size: 0.9rem;
        box-shadow: 10px 10px 20px rgba(0, 0, 0, 0.1);
    }

    .brand-name {
        color: var(--primary);
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 2px;
        font-size: 0.85rem;
    }

    h1 {
        font-size: 3.5rem;
        font-weight: 800;
        margin: 0.5rem 0 1.5rem;
        letter-spacing: -2px;
    }

    .price-display {
        display: flex;
        align-items: baseline;
        gap: 1rem;
        margin-bottom: 2rem;
    }
    .price-tag {
        font-size: 2.5rem;
        font-weight: 950;
        color: var(--text-light);
    }
    .old-price {
        font-size: 1.5rem;
        text-decoration: line-through;
        opacity: 0.4;
    }

    :global(.dark-mode) .price-tag {
        color: var(--text-dark);
    }

    .description {
        font-size: 1.1rem;
        line-height: 1.8;
        opacity: 0.8;
        margin-bottom: 3rem;
        border-bottom: 1px solid var(--border-light);
        padding-bottom: 3rem;
    }

    .variants-box h3 {
        font-size: 0.9rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 1.5rem;
        opacity: 0.6;
    }

    .variants-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 1rem;
        margin-bottom: 3rem;
    }

    .variant-option {
        padding: 1rem;
        cursor: pointer;
        text-align: center;
        border: 2px solid transparent;
        transition: var(--transition);
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
    }

    .variant-option:hover {
        border-color: var(--border-light);
        transform: translateY(-3px);
    }
    .variant-option.selected {
        border-color: var(--primary);
        background: rgba(21, 62, 158, 0.03);
    }

    .v-main {
        font-weight: 800;
        font-size: 0.9rem;
    }
    .v-total-price {
        font-size: 1.1rem;
        font-weight: 950;
        color: var(--primary);
        margin: 0.2rem 0;
    }
    .v-extra {
        font-size: 0.7rem;
        opacity: 0.5;
        font-weight: 700;
    }

    .color-swatches {
        display: flex;
        gap: 1rem;
        margin-bottom: 1rem;
    }
    .color-btn {
        width: 45px;
        height: 45px;
        background: transparent;
        border: 2px solid transparent;
        padding: 3px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .color-btn .swatch {
        width: 100%;
        height: 100%;
        background: var(--swatch-color);
        box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.1);
    }
    .color-btn.active {
        border-color: var(--primary);
    }
    .color-btn:hover {
        transform: scale(1.1);
    }

    .cta-section {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }

    .stock-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.9rem;
        font-weight: 600;
        opacity: 0.7;
    }

    .stock-info.low {
        color: #e67e22;
        opacity: 1;
    }

    .buy-btn {
        width: 100%;
        padding: 1.5rem;
        justify-content: center;
        font-size: 1.1rem;
    }

    .buy-btn.success {
        background: #27ae60;
    }

    .guarantees {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
        margin-top: 1rem;
    }

    .guarantees p {
        font-size: 0.8rem;
        font-weight: 600;
        opacity: 0.5;
        margin: 0;
    }

    .loading-wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 50vh;
        gap: 2rem;
    }

    .spinner {
        width: 50px;
        height: 50px;
        border: 4px solid var(--border-light);
        border-top: 4px solid var(--primary);
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }

    .pre-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }
    .actions-group {
        display: flex;
        gap: 1rem;
    }
    .icon-btn {
        background: transparent;
        color: inherit;
        padding: 0.5rem;
        opacity: 0.5;
    }
    .icon-btn:hover {
        opacity: 1;
        transform: scale(1.1);
    }
    .icon-btn.active {
        color: #e74c3c;
        opacity: 1;
    }

    .extended-content {
        margin-top: 6rem;
        gap: 4rem;
    }
    .specs h3,
    .reviews h3 {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        font-size: 1.2rem;
        margin-bottom: 2rem;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .specs table {
        width: 100%;
        border-collapse: collapse;
    }
    .specs td {
        padding: 1rem 0;
        border-bottom: 1px solid var(--border-light);
        font-weight: 600;
    }
    .specs td:first-child {
        opacity: 0.5;
        font-size: 0.85rem;
        text-transform: uppercase;
    }
    .specs td:last-child {
        text-align: right;
    }

    .review-item {
        margin-bottom: 2rem;
        padding-bottom: 2rem;
        border-bottom: 1px solid var(--border-light);
    }
    .review-item:last-child {
        border: none;
    }
    .review-item .stars {
        color: #f1c40f;
        margin-bottom: 1rem;
    }
    .review-item p {
        font-style: italic;
        font-size: 1rem;
        margin-bottom: 0.5rem;
    }
    .review-item small.author {
        opacity: 0.5;
        font-weight: 700;
        text-transform: uppercase;
        font-size: 0.75rem;
    }
    .v-buyer {
        color: #27ae60;
    }

    .review-form {
        margin-bottom: 3rem;
        padding: 2rem !important;
        background: rgba(21, 62, 158, 0.02) !important;
        border: 1px dashed var(--primary) !important;
    }
    .review-form h4 {
        margin-bottom: 1.5rem;
        font-size: 0.9rem;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    .rating-input {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1.5rem;
        color: #f1c40f;
    }
    .star-btn {
        background: transparent;
        color: inherit;
        padding: 0;
    }
    .review-form textarea {
        width: 100%;
        min-height: 100px;
        margin-bottom: 1.5rem;
        padding: 1rem;
    }
    .image-upload {
        display: flex;
        gap: 1rem;
        align-items: center;
        margin-bottom: 2rem;
    }
    .upload-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
        background: var(--border-light);
        padding: 0.5rem 1rem;
        border-radius: 5px;
    }
    .preview {
        position: relative;
        width: 60px;
        height: 60px;
    }
    .preview img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 5px;
    }
    .remove-img {
        position: absolute;
        top: -5px;
        right: -5px;
        background: #e74c3c;
        color: white;
        width: 20px;
        height: 20px;
        border-radius: 50% !important;
        padding: 0;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .form-actions {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
    }
    .rev-image {
        margin: 1rem 0;
        max-width: 200px;
        border-radius: 8px;
        overflow: hidden;
    }
    .rev-image img {
        width: 100%;
    }
    .rev-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
    }
    .rev-header small {
        opacity: 0.4;
        font-weight: 700;
    }
    .header-with-action {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 2rem;
    }

    .related-section {
        margin-top: 8rem;
        border-top: 1px solid var(--border-light);
        padding-top: 4rem;
    }
    .related-section h2 {
        font-size: 2rem;
        font-weight: 800;
        margin-bottom: 3rem;
    }
    .related-section h2 span {
        color: var(--primary);
    }
    .related-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 2rem;
    }
    .rel-card {
        padding: 0;
        overflow: hidden;
        text-align: center;
    }
    .rel-card img {
        width: 100%;
        aspect-ratio: 1/1;
        object-fit: contain;
        background: #fbfbfb;
        padding: 1rem;
    }
    .rel-info {
        padding: 1.5rem;
    }
    .rel-info h4 {
        font-size: 1rem;
        margin-bottom: 0.5rem;
    }
    .rel-info p {
        font-weight: 800;
        color: var(--primary);
        margin-bottom: 1rem;
    }

    @media (max-width: 1024px) {
        .product-grid {
            grid-template-columns: 1fr;
            gap: 3rem;
        }
        .extended-content {
            grid-template-columns: 1fr;
        }
        h1 {
            font-size: 2.5rem;
        }
    }
</style>
