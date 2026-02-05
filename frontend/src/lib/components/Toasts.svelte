<script>
    import { toasts } from "$lib/stores/toasts";
    import { fade, fly } from "svelte/transition";
    import { CheckCircle, AlertCircle, Info, X } from "lucide-svelte";
</script>

<div class="toast-container">
    {#each $toasts as toast (toast.id)}
        <div
            class="toast {toast.type}"
            in:fly={{ x: 100, duration: 400 }}
            out:fade
        >
            <div class="icon">
                {#if toast.type === "success"}
                    <CheckCircle size={20} />
                {:else if toast.type === "error"}
                    <AlertCircle size={20} />
                {:else}
                    <Info size={20} />
                {/if}
            </div>
            <p>{toast.message}</p>
        </div>
    {/each}
</div>

<style>
    .toast-container {
        position: fixed;
        top: 100px;
        right: 2rem;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        pointer-events: none;
    }

    .toast {
        background: white;
        padding: 1rem 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        border-left: 5px solid var(--primary);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        pointer-events: auto;
        min-width: 250px;
    }

    :global(.dark-mode) .toast {
        background: var(--surface-dark);
        border-color: var(--primary);
        color: white;
    }

    .toast.success {
        border-color: #27ae60;
    }
    .toast.error {
        border-color: #e74c3c;
    }

    .icon {
        display: flex;
        align-items: center;
    }
    .toast.success .icon {
        color: #27ae60;
    }
    .toast.error .icon {
        color: #e74c3c;
    }

    p {
        margin: 0;
        font-weight: 700;
        font-size: 0.9rem;
    }
</style>
