<script>
    import { user, authActions } from "$lib/stores/auth";
    import { cart } from "$lib/stores/cart";
    import { wishlist } from "$lib/stores/extras";
    import { theme } from "$lib/stores/theme";
    import {
        ShoppingCart,
        User,
        Moon,
        Sun,
        LogOut,
        Settings,
        Menu,
        X,
        Heart,
    } from "lucide-svelte";
    import { fade, slide } from "svelte/transition";

    let isMenuOpen = false;

    function toggleTheme() {
        theme.update((t) => (t === "light" ? "dark" : "light"));
    }

    $: cartCount = $cart.reduce((sum, item) => sum + item.quantity, 0);
    $: wishlistCount = $wishlist.length;
</script>

<nav class="navbar">
    <div class="container nav-wrapper">
        <a href="/" class="logo">CELL<span>STORE</span></a>

        <!-- Desktop Links -->
        <div class="nav-links desktop-only">
            <a href="/" class="nav-item">Inicio</a>
            <a href="/products" class="nav-item">Productos</a>
        </div>

        <div class="nav-actions">
            <a href="/wishlist" class="action-btn" title="Favoritos">
                <Heart size={22} />
                {#if wishlistCount > 0}
                    <span class="badge" in:fade>{wishlistCount}</span>
                {/if}
            </a>

            <a href="/cart" class="action-btn cart-btn" title="Carrito">
                <ShoppingCart size={22} />
                {#if cartCount > 0}
                    <span class="badge" in:fade>{cartCount}</span>
                {/if}
            </a>

            <div class="auth-box desktop-only">
                {#if $user}
                    <div class="user-info">
                        <a href="/profile" class="action-btn" title="Mi Perfil"
                            ><User size={22} /></a
                        >
                        {#if $user.role === "admin"}
                            <a
                                href="/admin"
                                class="action-btn"
                                title="Panel Admin"><Settings size={22} /></a
                            >
                        {/if}
                    </div>
                {:else}
                    <a href="/login" class="action-btn" title="Login"
                        ><User size={22} /></a
                    >
                {/if}
            </div>

            <button
                on:click={toggleTheme}
                class="action-btn theme-toggle"
                title="Cambiar Tema"
            >
                {#if $theme === "light"}
                    <Moon size={22} />
                {:else}
                    <Sun size={22} />
                {/if}
            </button>

            <button
                on:click={() => (isMenuOpen = !isMenuOpen)}
                class="action-btn mobile-only"
            >
                {#if isMenuOpen}
                    <X size={24} />
                {:else}
                    <Menu size={24} />
                {/if}
            </button>
        </div>
    </div>

    <!-- Mobile Menu -->
    {#if isMenuOpen}
        <div class="mobile-menu" transition:slide>
            <a href="/" on:click={() => (isMenuOpen = false)}>Inicio</a>
            <a href="/products" on:click={() => (isMenuOpen = false)}
                >Productos</a
            >
            {#if $user}
                <a href="/profile" on:click={() => (isMenuOpen = false)}
                    >Mi Perfil</a
                >
                {#if $user.role === "admin"}
                    <a href="/admin" on:click={() => (isMenuOpen = false)}
                        >Administración</a
                    >
                {/if}
                <button
                    on:click={() => {
                        authActions.logout();
                        isMenuOpen = false;
                    }}>Cerrar Sesión</button
                >
            {:else}
                <a href="/login" on:click={() => (isMenuOpen = false)}
                    >Iniciar Sesión</a
                >
            {/if}
        </div>
    {/if}
</nav>

<style>
    .navbar {
        height: 80px;
        background: var(--bg-light);
        border-bottom: 1px solid var(--border-light);
        position: sticky;
        top: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        transition: background 0.3s;
    }

    :global(.dark-mode) .navbar {
        background: var(--bg-dark);
        border-color: var(--border-dark);
    }

    .nav-wrapper {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
    }

    .logo {
        font-size: 1.8rem;
        font-weight: 900;
        letter-spacing: -1.5px;
        color: var(--primary);
    }

    .logo span {
        color: var(--text-light);
        transition: color 0.3s;
    }
    :global(.dark-mode) .logo span {
        color: var(--text-dark);
    }

    .nav-links {
        display: flex;
        gap: 2rem;
    }

    .nav-item {
        font-weight: 600;
        font-size: 1rem;
        position: relative;
    }

    .nav-item::after {
        content: "";
        position: absolute;
        bottom: -5px;
        left: 0;
        width: 0;
        height: 2px;
        background: var(--primary);
        transition: width 0.3s;
    }

    .nav-item:hover::after {
        width: 100%;
    }

    .nav-actions {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .action-btn {
        background: transparent;
        color: inherit;
        padding: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
    }

    .action-btn:hover {
        background: rgba(21, 62, 158, 0.05);
        transform: scale(1.1);
        box-shadow: none;
    }

    .badge {
        position: absolute;
        top: 0;
        right: 0;
        background: var(--primary);
        color: white;
        font-size: 0.7rem;
        font-weight: 800;
        width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .user-info {
        display: flex;
        gap: 0.5rem;
    }

    .mobile-only {
        display: none;
    }
    .desktop-only {
        display: flex;
    }

    .mobile-menu {
        position: absolute;
        top: 80px;
        left: 0;
        width: 100%;
        background: var(--bg-light);
        border-bottom: 2px solid var(--primary);
        display: flex;
        flex-direction: column;
        padding: 1rem;
        gap: 1rem;
    }

    :global(.dark-mode) .mobile-menu {
        background: var(--surface-dark);
    }

    @media (max-width: 768px) {
        .desktop-only {
            display: none;
        }
        .mobile-only {
            display: flex;
        }
    }
</style>
