<script>
    import { compare, compareActions } from "$lib/stores/extras";
    import { slide, fade } from "svelte/transition";
    import { X, ArrowRightLeft, Info } from "lucide-svelte";

    let showComparison = false;

    $: hasItems = $compare.length > 0;
</script>

{#if hasItems}
    <div class="compare-bar container" in:slide={{ axis: "y" }}>
        <div class="header">
            <h3>
                <ArrowRightLeft size={18} /> Comparar productos ({$compare.length}/3)
            </h3>
            <button class="clear-btn" on:click={compareActions.clear}
                >Limpiar todo</button
            >
        </div>
        <div class="items-grid">
            {#each $compare as item}
                <div class="compare-item" in:fade>
                    <img
                        src={item.image_url?.startsWith("http")
                            ? item.image_url
                            : `http://localhost:3000${item.image_url}`}
                        alt={item.name}
                    />
                    <span>{item.name}</span>
                    <button
                        class="remove"
                        on:click={() => compareActions.remove(item.id)}
                        ><X size={14} /></button
                    >
                </div>
            {/each}

            {#if $compare.length > 1}
                <a href="/compare" class="btn compare-now">
                    Comparar ahora <ArrowRightLeft size={18} />
                </a>
            {/if}
        </div>
    </div>
{/if}

<style>
    .compare-bar {
        position: fixed;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        background: white;
        z-index: 1500;
        padding: 1.5rem 2rem;
        box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.15);
        border: 2px solid var(--primary);
        border-bottom: none;
        width: 100%;
        max-width: 1000px;
    }

    :global(.dark-mode) .compare-bar {
        background: var(--surface-dark);
        border-color: var(--primary);
        color: white;
    }

    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }
    .header h3 {
        font-size: 0.9rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    .clear-btn {
        background: transparent;
        color: #e74c3c;
        padding: 0;
        font-size: 0.8rem;
        font-weight: 700;
        border-bottom: 2px solid #e74c3c;
    }

    .items-grid {
        display: flex;
        gap: 1.5rem;
        align-items: center;
    }

    .compare-item {
        display: flex;
        align-items: center;
        gap: 10px;
        background: #f8f9fa;
        padding: 0.5rem 1rem;
        position: relative;
    }
    :global(.dark-mode) .compare-item {
        background: rgba(255, 255, 255, 0.05);
    }

    .compare-item img {
        width: 40px;
        height: 40px;
        object-fit: cover;
    }
    .compare-item span {
        font-size: 0.8rem;
        font-weight: 700;
    }

    .remove {
        background: #e74c3c;
        color: white;
        border-radius: 50% !important;
        padding: 2px;
        position: absolute;
        top: -5px;
        right: -5px;
        cursor: pointer;
    }

    .compare-now {
        height: 50px;
    }

    @media (max-width: 768px) {
        .compare-bar {
            padding: 1rem;
        }
        .items-grid {
            overflow-x: auto;
        }
        .compare-now {
            font-size: 0.7rem;
            padding: 0 1rem;
        }
    }
</style>
