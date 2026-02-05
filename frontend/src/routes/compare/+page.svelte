<script>
    import { compare, compareActions } from "$lib/stores/extras";
    import { fade } from "svelte/transition";
    import { ArrowRightLeft, X, Check, ShoppingCart } from "lucide-svelte";
    import { cartActions } from "$lib/stores/cart";
    import { addToast } from "$lib/stores/toasts";

    function addToCart(product) {
        cartActions.add(product);
        addToast(`${product.name} añadido al carrito`, "success");
    }
</script>

<svelte:head>
    <title>Comparar | CellStore Pro</title>
</svelte:head>

<div class="compare-page container">
    <header class="page-header">
        <h1>Comparativa <span>Técnica</span></h1>
        <p>Analiza las diferencias entre tus opciones favoritas.</p>
    </header>

    {#if $compare.length < 2}
        <div class="empty-state">
            <ArrowRightLeft size={64} />
            <h2>Añade al menos 2 productos para comparar</h2>
            <a href="/products" class="btn">Volver al catálogo</a>
        </div>
    {:else}
        <div class="table-wrapper card" in:fade>
            <table>
                <thead>
                    <tr>
                        <th class="feature-col">Característica</th>
                        {#each $compare as item}
                            <th>
                                <div class="prod-head">
                                    <button
                                        class="remove-btn"
                                        on:click={() =>
                                            compareActions.remove(item.id)}
                                        ><X size={16} /></button
                                    >
                                    <img
                                        src={item.image_url?.startsWith("http")
                                            ? item.image_url
                                            : `http://localhost:3000${item.image_url}`}
                                        alt={item.name}
                                    />
                                    <h4>{item.name}</h4>
                                </div>
                            </th>
                        {/each}
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td class="feature-name">Precio Base</td>
                        {#each $compare as item}
                            <td class="price">${item.price}</td>
                        {/each}
                    </tr>
                    <tr>
                        <td class="feature-name">Marca</td>
                        {#each $compare as item}
                            <td>{item.brand_name || "Premium"}</td>
                        {/each}
                    </tr>
                    <tr>
                        <td class="feature-name">En Oferta</td>
                        {#each $compare as item}
                            <td>{item.is_liquidation ? "Sí" : "No"}</td>
                        {/each}
                    </tr>
                    <tr>
                        <td class="feature-name">Stock</td>
                        {#each $compare as item}
                            <td class:low={item.stock < 10}
                                >{item.stock} unidades</td
                            >
                        {/each}
                    </tr>
                    <tr class="action-row">
                        <td></td>
                        {#each $compare as item}
                            <td>
                                <button
                                    class="btn small"
                                    on:click={() => addToCart(item)}
                                    ><ShoppingCart size={16} /> Comprar</button
                                >
                            </td>
                        {/each}
                    </tr>
                </tbody>
            </table>
        </div>
    {/if}
</div>

<style>
    .compare-page {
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

    .table-wrapper {
        padding: 0;
        overflow-x: auto;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        min-width: 800px;
    }

    th {
        padding: 2rem;
        background: rgba(0, 0, 0, 0.02);
        text-align: center;
    }
    td {
        padding: 1.5rem 2rem;
        border-bottom: 1px solid var(--border-light);
        text-align: center;
        font-weight: 600;
    }

    .feature-col,
    .feature-name {
        text-align: left;
        background: rgba(0, 0, 0, 0.01);
        width: 200px;
        font-weight: 800;
        text-transform: uppercase;
        font-size: 0.8rem;
        letter-spacing: 1px;
    }

    .prod-head {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        position: relative;
    }
    .prod-head img {
        width: 120px;
        height: 120px;
        object-fit: contain;
    }
    .prod-head h4 {
        font-size: 1.1rem;
        margin: 0;
    }

    .remove-btn {
        position: absolute;
        top: -1rem;
        right: -1rem;
        background: #e74c3c;
        color: white;
        border-radius: 50% !important;
        padding: 5px;
    }

    .price {
        font-size: 1.5rem;
        color: var(--primary);
        font-weight: 900;
    }
    .low {
        color: #e74c3c;
    }

    .action-row td {
        border-bottom: none;
        padding-top: 3rem;
    }

    .empty-state {
        text-align: center;
        padding: 6rem 0;
        opacity: 0.5;
    }
    .empty-state h2 {
        margin: 1.5rem 0;
    }

    :global(.dark-mode) th {
        background: rgba(255, 255, 255, 0.05);
    }
    :global(.dark-mode) .feature-col,
    :global(.dark-mode) .feature-name {
        background: rgba(255, 255, 255, 0.03);
    }
</style>
