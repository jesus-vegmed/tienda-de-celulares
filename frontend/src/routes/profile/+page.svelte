<script>
    import { onMount } from "svelte";
    import { user, token, authActions } from "$lib/stores/auth";
    import {
        User,
        Package,
        CreditCard,
        MapPin,
        LogOut,
        Plus,
        ChevronRight,
        X,
    } from "lucide-svelte";
    import { fade, fly, slide } from "svelte/transition";
    import { addToast } from "$lib/stores/toasts";

    let activeTab = "profile"; // profile, orders, wallet, addresses
    let orders = [];
    let wallet = [];
    let addresses = [];
    let loading = true;

    // Modals & Forms
    let showWalletModal = false;
    let showAddressModal = false;
    let newCard = {
        card_type: "Visa",
        last_four: "",
        expiry: "",
        is_default: false,
    };
    let newAddress = {
        full_name: "",
        address_line1: "",
        city: "",
        state: "",
        zip_code: "",
        country: "Mexico",
        is_default: false,
    };

    async function fetchData() {
        if (!$token) return;
        loading = true;
        try {
            const [oRes, wRes, aRes] = await Promise.all([
                fetch("http://localhost:3000/api/orders/my-orders", {
                    headers: { Authorization: `Bearer ${$token}` },
                }),
                fetch("http://localhost:3000/api/user/payment-methods", {
                    headers: { Authorization: `Bearer ${$token}` },
                }),
                fetch("http://localhost:3000/api/user/addresses", {
                    headers: { Authorization: `Bearer ${$token}` },
                }),
            ]);

            orders = oRes.ok ? await oRes.json() : [];
            wallet = wRes.ok ? await wRes.json() : [];
            addresses = aRes.ok ? await aRes.json() : [];
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    async function handleAddCard() {
        if (newCard.last_four.length !== 4)
            return addToast("Últimos 4 dígitos requeridos", "error");
        try {
            console.log("Sending card data:", newCard);
            const res = await fetch(
                "http://localhost:3000/api/user/payment-methods",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${$token}`,
                    },
                    body: JSON.stringify(newCard),
                },
            );
            console.log("Response status:", res.status);
            const data = await res.json();
            console.log("Response data:", data);

            if (res.ok) {
                addToast("Tarjeta añadida exitosamente", "success");
                showWalletModal = false;
                newCard = {
                    card_type: "Visa",
                    last_four: "",
                    expiry: "",
                    is_default: false,
                };
                await fetchData();
            } else {
                addToast(data.message || "Error al añadir tarjeta", "error");
            }
        } catch (err) {
            console.error("Error adding card:", err);
            addToast("Error de conexión al añadir tarjeta", "error");
        }
    }

    async function handleAddAddress() {
        if (!newAddress.address_line1)
            return addToast("Dirección requerida", "error");
        try {
            console.log("Sending address data:", newAddress);
            const res = await fetch(
                "http://localhost:3000/api/user/addresses",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${$token}`,
                    },
                    body: JSON.stringify(newAddress),
                },
            );
            console.log("Response status:", res.status);
            const data = await res.json();
            console.log("Response data:", data);

            if (res.ok) {
                addToast("Dirección añadida exitosamente", "success");
                showAddressModal = false;
                newAddress = {
                    full_name: "",
                    address_line1: "",
                    city: "",
                    state: "",
                    zip_code: "",
                    country: "Mexico",
                    is_default: false,
                };
                await fetchData();
            } else {
                addToast(data.message || "Error al añadir dirección", "error");
            }
        } catch (err) {
            console.error("Error adding address:", err);
            addToast("Error de conexión al añadir dirección", "error");
        }
    }

    onMount(fetchData);

    function handleLogout() {
        authActions.logout();
        window.location.href = "/";
    }
</script>

<svelte:head>
    <title>Perfil de Usuario | CellStore Pro</title>
</svelte:head>

<div class="profile-page container">
    {#if !$user}
        <div class="empty-state" in:fade>
            <User size={64} />
            <h2>Inicia sesión para ver tu perfil</h2>
            <a href="/login" class="btn">Iniciar Sesión</a>
        </div>
    {:else}
        <div class="profile-layout">
            <!-- Sidebar Navigation -->
            <aside class="profile-sidebar">
                <div class="user-info card">
                    <div class="avatar">
                        {($user?.username?.[0] || "U").toUpperCase()}
                    </div>
                    <h3>{$user?.username || "Usuario"}</h3>
                    <p>{$user?.email || "Sin correo"}</p>
                    <span class="badge">Usuario Pro</span>
                </div>

                <nav class="side-nav card">
                    <button
                        class:active={activeTab === "profile"}
                        on:click={() => (activeTab = "profile")}
                    >
                        <User size={20} /> Mi Perfil
                    </button>
                    <button
                        class:active={activeTab === "orders"}
                        on:click={() => (activeTab = "orders")}
                    >
                        <Package size={20} /> Mis Pedidos
                    </button>
                    <button
                        class:active={activeTab === "wallet"}
                        on:click={() => (activeTab = "wallet")}
                    >
                        <CreditCard size={20} /> Billetera Digital
                    </button>
                    <button
                        class:active={activeTab === "addresses"}
                        on:click={() => (activeTab = "addresses")}
                    >
                        <MapPin size={20} /> Mis Direcciones
                    </button>
                    <button class="logout-btn" on:click={handleLogout}>
                        <LogOut size={20} /> Cerrar Sesión
                    </button>
                </nav>
            </aside>

            <!-- Main Content Area -->
            <main class="profile-content">
                {#if loading}
                    <div class="loading-state">
                        <div class="spinner"></div>
                        <p>Cargando tus datos...</p>
                    </div>
                {:else}
                    <div class="content-pane" in:fade>
                        {#if activeTab === "profile"}
                            <section>
                                <h1>Resumen de la <span>Cuenta</span></h1>
                                <div class="stats-grid">
                                    <div class="stat-card card">
                                        <Package size={32} />
                                        <div>
                                            <h4>{orders.length}</h4>
                                            <p>Pedidos Realizados</p>
                                        </div>
                                    </div>
                                    <div class="stat-card card">
                                        <CreditCard size={32} />
                                        <div>
                                            <h4>{wallet.length}</h4>
                                            <p>Tarjetas Guardadas</p>
                                        </div>
                                    </div>
                                    <div class="stat-card card">
                                        <MapPin size={32} />
                                        <div>
                                            <h4>{addresses.length}</h4>
                                            <p>Direcciones</p>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        {:else if activeTab === "orders"}
                            <section>
                                <h1>Historial de <span>Pedidos</span></h1>
                                {#if orders.length === 0}
                                    <p class="empty-msg">
                                        Aún no has realizado pedidos.
                                    </p>
                                {:else}
                                    <div class="orders-list">
                                        {#each orders as order}
                                            <div class="order-item card">
                                                <div class="order-header">
                                                    <div>
                                                        <strong
                                                            >Pedido #CS-{order.id}</strong
                                                        >
                                                        <p>
                                                            {new Date(
                                                                order.created_at,
                                                            ).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <div class="order-meta">
                                                        <span
                                                            class="status {order.status}"
                                                            >{order.status}</span
                                                        >
                                                        <span class="total"
                                                            >${formatPrice(
                                                                order.total,
                                                            )}</span
                                                        >
                                                    </div>
                                                </div>
                                                <div class="order-details">
                                                    <p>
                                                        <CreditCard size={14} />
                                                        Pago: {order.payment_method}
                                                        {order.card_last_four
                                                            ? `(**** ${order.card_last_four})`
                                                            : ""}
                                                    </p>
                                                </div>
                                            </div>
                                        {/each}
                                    </div>
                                {/if}
                            </section>
                        {:else if activeTab === "wallet"}
                            <section>
                                <div class="header-with-action">
                                    <h1>Billetera <span>Digital</span></h1>
                                    <button
                                        class="btn small"
                                        on:click={() =>
                                            (showWalletModal = true)}
                                        ><Plus size={16} /> Añadir</button
                                    >
                                </div>
                                <div class="wallet-grid">
                                    {#each wallet as card}
                                        <div
                                            class="credit-card"
                                            class:default={card.is_default}
                                        >
                                            <div class="card-chip"></div>
                                            <div class="card-number">
                                                **** **** **** {card.last_four}
                                            </div>
                                            <div class="card-footer">
                                                <span>{card.card_type}</span>
                                                <span>{card.expiry}</span>
                                            </div>
                                        </div>
                                    {/each}
                                </div>
                            </section>
                        {:else if activeTab === "addresses"}
                            <section>
                                <div class="header-with-action">
                                    <h1>Mis <span>Direcciones</span></h1>
                                    <button
                                        class="btn small"
                                        on:click={() =>
                                            (showAddressModal = true)}
                                        ><Plus size={16} /> Nueva</button
                                    >
                                </div>
                                <div class="addresses-grid">
                                    {#each addresses as addr}
                                        <div class="address-card card">
                                            <strong>{addr.full_name}</strong>
                                            <p>{addr.address_line1}</p>
                                            <p>
                                                {addr.city}, {addr.state}
                                                {addr.zip_code}
                                            </p>
                                            {#if addr.is_default}
                                                <span class="default-badge"
                                                    >Principal</span
                                                >
                                            {/if}
                                        </div>
                                    {/each}
                                </div>
                            </section>
                        {/if}
                    </div>
                {/if}
            </main>
        </div>
    {/if}
</div>

<!-- Wallet Modal -->
{#if showWalletModal}
    <div
        class="modal-overlay"
        transition:fade
        on:click={() => (showWalletModal = false)}
    >
        <div
            class="modal-content card"
            on:click|stopPropagation
            in:fly={{ y: 20 }}
        >
            <div class="modal-header">
                <h2>Añadir <span>Tarjeta</span></h2>
                <button
                    class="close-btn"
                    on:click={() => (showWalletModal = false)}
                    ><X size={24} /></button
                >
            </div>
            <form on:submit|preventDefault={handleAddCard} class="form-grid">
                <div class="form-group">
                    <label>Tipo de Tarjeta</label>
                    <select bind:value={newCard.card_type}>
                        <option value="Visa">Visa</option>
                        <option value="Mastercard">Mastercard</option>
                        <option value="American Express"
                            >American Express</option
                        >
                    </select>
                </div>
                <div class="form-group">
                    <label>Últimos 4 Dígitos</label>
                    <input
                        type="text"
                        maxlength="4"
                        placeholder="1234"
                        bind:value={newCard.last_four}
                        required
                    />
                </div>
                <div class="form-group">
                    <label>Expiración (MM/YY)</label>
                    <input
                        type="text"
                        placeholder="12/26"
                        bind:value={newCard.expiry}
                    />
                </div>
                <div class="form-group checkbox">
                    <input
                        type="checkbox"
                        id="default-card"
                        bind:checked={newCard.is_default}
                    />
                    <label for="default-card">Establecer como principal</label>
                </div>
                <button type="submit" class="btn wide">Guardar Tarjeta</button>
            </form>
        </div>
    </div>
{/if}

<!-- Address Modal -->
{#if showAddressModal}
    <div
        class="modal-overlay"
        transition:fade
        on:click={() => (showAddressModal = false)}
    >
        <div
            class="modal-content card"
            on:click|stopPropagation
            in:fly={{ y: 20 }}
        >
            <div class="modal-header">
                <h2>Nueva <span>Dirección</span></h2>
                <button
                    class="close-btn"
                    on:click={() => (showAddressModal = false)}
                    ><X size={24} /></button
                >
            </div>
            <form on:submit|preventDefault={handleAddAddress} class="form-grid">
                <div class="form-group full">
                    <label>Nombre Completo</label>
                    <input
                        type="text"
                        bind:value={newAddress.full_name}
                        required
                    />
                </div>
                <div class="form-group full">
                    <label>Dirección</label>
                    <input
                        type="text"
                        bind:value={newAddress.address_line1}
                        required
                    />
                </div>
                <div class="form-group">
                    <label>Ciudad</label>
                    <input type="text" bind:value={newAddress.city} required />
                </div>
                <div class="form-group">
                    <label>Estado</label>
                    <input type="text" bind:value={newAddress.state} required />
                </div>
                <div class="form-group">
                    <label>Código Postal</label>
                    <input
                        type="text"
                        bind:value={newAddress.zip_code}
                        required
                    />
                </div>
                <div class="form-group checkbox">
                    <input
                        type="checkbox"
                        id="default-addr"
                        bind:checked={newAddress.is_default}
                    />
                    <label for="default-addr">Dirección principal</label>
                </div>
                <button type="submit" class="btn wide">Guardar Dirección</button
                >
            </form>
        </div>
    </div>
{/if}

<style>
    .profile-page {
        padding: 4rem 2rem;
        min-height: 80vh;
    }

    .profile-layout {
        display: grid;
        grid-template-columns: 320px 1fr;
        gap: 4rem;
        align-items: start;
    }

    .user-info {
        text-align: center;
        padding: 2.5rem;
        margin-bottom: 2rem;
    }

    .avatar {
        width: 80px;
        height: 80px;
        background: var(--primary);
        color: white;
        border-radius: 50% !important;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 2rem;
        font-weight: 800;
        margin: 0 auto 1.5rem;
    }

    .user-info h3 {
        margin-bottom: 0.5rem;
        font-size: 1.4rem;
    }

    .user-info p {
        opacity: 0.5;
        font-size: 0.9rem;
        margin-bottom: 1.5rem;
    }

    .side-nav {
        display: flex;
        flex-direction: column;
        overflow: hidden;
        padding: 0;
    }

    .side-nav button {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1.5rem 2rem;
        background: transparent;
        color: inherit;
        text-align: left;
        border-bottom: 1px solid var(--border-light);
        transition: var(--transition);
        font-weight: 700;
        opacity: 0.7;
    }

    .side-nav button:last-child {
        border-bottom: none;
    }

    .side-nav button:hover,
    .side-nav button.active {
        opacity: 1;
        background: rgba(21, 62, 158, 0.05);
        color: var(--primary);
    }

    .logout-btn {
        color: #e74c3c !important;
    }

    .profile-content h1 {
        font-size: 2.5rem;
        font-weight: 900;
        margin-bottom: 3rem;
    }
    .profile-content h1 span {
        color: var(--primary);
    }

    .stats-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2rem;
    }

    .stat-card {
        padding: 2rem;
        display: flex;
        align-items: center;
        gap: 1.5rem;
        color: var(--primary);
    }

    .stat-card h4 {
        font-size: 2rem;
        margin: 0;
        line-height: 1;
        color: var(--text-light);
    }
    :global(.dark-mode) .stat-card h4 {
        color: white;
    }

    .stat-card p {
        margin: 0.2rem 0 0;
        font-size: 0.8rem;
        font-weight: 700;
        opacity: 0.5;
        text-transform: uppercase;
    }

    /* Orders */
    .orders-list {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }
    .order-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }
    .status {
        font-size: 0.7rem;
        font-weight: 900;
        text-transform: uppercase;
        padding: 0.3rem 0.8rem;
        border-radius: 10px;
        background: #f1c40f;
    }
    .status.completed {
        background: #27ae60;
        color: white;
    }
    .order-meta {
        display: flex;
        align-items: center;
        gap: 1.5rem;
    }
    .order-meta .total {
        font-weight: 900;
        font-size: 1.2rem;
    }

    /* Wallet */
    .wallet-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 2rem;
    }
    .credit-card {
        height: 180px;
        background: linear-gradient(135deg, #2c3e50, #000);
        border-radius: 15px;
        padding: 2rem;
        color: white;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        overflow: hidden;
    }
    .credit-card.default {
        background: linear-gradient(135deg, var(--primary), #000);
        box-shadow: 0 10px 20px rgba(21, 62, 158, 0.3);
    }
    .card-chip {
        width: 40px;
        height: 30px;
        background: #f1c40f;
        border-radius: 5px;
        opacity: 0.5;
    }
    .card-number {
        font-size: 1.4rem;
        letter-spacing: 2px;
        font-family: monospace;
    }
    .card-footer {
        display: flex;
        justify-content: space-between;
        font-size: 0.8rem;
        font-weight: 700;
        text-transform: uppercase;
    }

    /* Addresses */
    .addresses-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 2rem;
    }
    .address-card {
        position: relative;
    }
    .default-badge {
        position: absolute;
        top: 1rem;
        right: 1rem;
        font-size: 0.6rem;
        background: var(--primary);
        color: white;
        padding: 0.2rem 0.5rem;
        border-radius: 5px;
        text-transform: uppercase;
        font-weight: 800;
    }

    .header-with-action {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        gap: 1rem;
        flex-wrap: wrap;
    }

    .header-with-action h1 {
        margin: 0;
        flex: 1;
    }

    .header-with-action .btn {
        flex-shrink: 0;
    }

    /* Modals & Forms */
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 2rem;
    }
    .modal-content {
        width: 100%;
        max-width: 500px;
        padding: 3rem;
    }
    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2.5rem;
    }
    .modal-header h2 span {
        color: var(--primary);
    }
    .close-btn {
        background: none;
        border: none;
        opacity: 0.7;
        cursor: pointer;
        color: inherit;
        padding: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
    }
    .close-btn:hover {
        opacity: 1;
        transform: scale(1.1);
    }

    .form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.5rem;
    }
    .form-group.full {
        grid-column: span 2;
    }
    .form-group label {
        display: block;
        font-size: 0.75rem;
        font-weight: 800;
        text-transform: uppercase;
        margin-bottom: 0.5rem;
        opacity: 0.6;
    }
    .form-group.checkbox {
        grid-column: span 2;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    .form-group.checkbox input {
        width: auto;
    }
    .form-group select,
    .form-group input {
        width: 100%;
        padding: 1rem;
        border-radius: 10px;
        border: 1px solid var(--border-light);
        background: transparent;
        color: inherit;
    }
    .btn.wide {
        grid-column: span 2;
        margin-top: 1rem;
        width: 100%;
        justify-content: center;
    }

    .btn.small {
        padding: 0.75rem 1.5rem;
        font-size: 0.875rem;
    }

    @media (max-width: 1024px) {
        .profile-layout {
            grid-template-columns: 1fr;
        }
        .stats-grid {
            grid-template-columns: 1fr;
        }
        .header-with-action {
            flex-direction: column;
            align-items: stretch;
        }
        .header-with-action .btn {
            width: 100%;
        }
        .modal-content {
            padding: 2rem 1.5rem;
        }
        .form-grid {
            grid-template-columns: 1fr;
        }
        .form-group.full,
        .form-group.checkbox,
        .btn.wide {
            grid-column: span 1;
        }
    }
</style>
