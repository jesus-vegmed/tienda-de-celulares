<script>
    import { cart, cartActions } from "$lib/stores/cart";
    import { user } from "$lib/stores/auth";
    import { addToast } from "$lib/stores/toasts";
    import {
        ShoppingBag,
        Trash2,
        ArrowRight,
        CheckCircle,
        CreditCard,
        Ticket,
    } from "lucide-svelte";
    import { fade, slide, fly } from "svelte/transition";
    import { flip } from "svelte/animate";
    import { formatPrice } from "$lib/utils/format";
    import { onMount } from "svelte";
    import { token, authActions } from "$lib/stores/auth";

    // Helper for token expiration
    function handleResponse(res) {
        if (res.status === 401) {
            addToast("Sesión expirada. Redirigiendo...", "error");
            setTimeout(() => {
                authActions.logout();
                window.location.href = "/login";
            }, 1500);
            return null;
        }
        return res;
    }

    let couponCode = "";
    let couponDiscount = 0;
    let couponMsg = "";
    let checkoutStep = 1; // 1: Cart, 2: Payment/Shipping, 3: Success
    let isProcessing = false;

    // New wallet/address state
    let wallet = [];
    let addresses = [];
    let selectedAddressId = null;
    let selectedPaymentMethod = "card_wallet"; // 'card_wallet', 'card_new', 'paypal'
    let selectedWalletCard = null;
    let paypalWindow = false;

    onMount(async () => {
        if ($token) {
            const [wRes, aRes] = await Promise.all([
                fetch("http://localhost:3000/api/user/payment-methods", {
                    headers: { Authorization: `Bearer ${$token}` },
                }),
                fetch("http://localhost:3000/api/user/addresses", {
                    headers: { Authorization: `Bearer ${$token}` },
                }),
            ]);
            if (wRes.ok) wallet = await wRes.json();
            if (aRes.ok) addresses = await aRes.json();

            if (wallet.length > 0) selectedWalletCard = wallet[0];
            if (addresses.length > 0) selectedAddressId = addresses[0].id;
        }
    });

    $: subtotal = $cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
    );
    $: discount = subtotal * (couponDiscount / 100);
    $: total = subtotal - discount;

    async function applyCoupon() {
        if (!couponCode) return;
        try {
            const res = await fetch(
                "http://localhost:3000/api/coupons/validate",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        code: couponCode.trim().toUpperCase(),
                        cartItems: $cart,
                        cartTotal: subtotal,
                    }),
                },
            );
            if (res.ok) {
                const data = await res.json();
                couponDiscount = data.discount_percentage;
                couponMsg = `¡Cupón ${data.code} aplicado con éxito!`;
                addToast(
                    `Descuento del ${data.discount_percentage}% aplicado`,
                    "success",
                );
            } else {
                const err = await res.json();
                couponMsg = err.message || "Código inválido";
                couponDiscount = 0;
                addToast(couponMsg, "error");
            }
        } catch (err) {
            couponMsg = "Error al validar cupón";
            addToast(couponMsg, "error");
        }
    }

    async function processCheckout() {
        if (!$user) {
            window.location.href = "/login";
            return;
        }

        // Validation
        if (!selectedAddressId) {
            return addToast(
                "Por favor selecciona una dirección de envío",
                "error",
            );
        }

        if (selectedPaymentMethod === "card_wallet" && !selectedWalletCard) {
            return addToast(
                "Por favor selecciona una tarjeta de tu billetera",
                "error",
            );
        }

        if (selectedPaymentMethod === "paypal") {
            paypalWindow = true;
            return;
        }

        isProcessing = true;
        try {
            console.log("Processing checkout...", {
                items: $cart.length,
                total,
                method: selectedPaymentMethod,
                address: selectedAddressId,
            });

            let res = await fetch("http://localhost:3000/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${$token}`,
                },
                body: JSON.stringify({
                    items: $cart,
                    total: total,
                    paymentMethod: selectedPaymentMethod,
                    addressId: selectedAddressId,
                    cardLastFour: selectedWalletCard?.last_four || "XXXX",
                }),
            });

            // Handle token expiration
            const validRes = handleResponse(res);
            if (!validRes) return; // Redirecting...

            console.log("Order response status:", res.status);

            if (res.ok) {
                const data = await res.json();
                console.log("Order success:", data);
                checkoutStep = 3;
                cartActions.clear();
            } else {
                const err = await res.json();
                console.error("Order failed:", err);
                addToast(err.message || "Error al procesar pedido", "error");
            }
        } catch (err) {
            console.error("Checkout error:", err);
            addToast("Error de conexión", "error");
        } finally {
            isProcessing = false;
        }
    }

    function simulatePaypal() {
        isProcessing = true;
        setTimeout(() => {
            isProcessing = false;
            paypalWindow = false;
            checkoutStep = 3;
            cartActions.clear();
        }, 3000);
    }
</script>

<svelte:head>
    <title>Tu Carrito | CellStore Pro</title>
</svelte:head>

<div class="cart-page container">
    <header class="page-header">
        <h1>Tu <span>Experiencia</span> de Compra</h1>
        <div class="steps">
            <span class:active={checkoutStep >= 1}>Carrito</span>
            <div class="line"></div>
            <span class:active={checkoutStep >= 2}>Pago</span>
            <div class="line"></div>
            <span class:active={checkoutStep >= 3}>Confirmación</span>
        </div>
    </header>

    {#if $cart.length === 0 && checkoutStep !== 3}
        <div class="empty-cart" in:fade>
            <ShoppingBag size={64} />
            <h2>Tu carrito está vacío</h2>
            <p>Parece que aún no has encontrado tu próximo celular.</p>
            <a href="/products" class="btn">Empezar a comprar</a>
        </div>
    {:else if checkoutStep === 1}
        <div class="layout" in:fade>
            <div class="items-section">
                {#each $cart as item (item.id + (item.variantId || ""))}
                    <div
                        class="cart-item card"
                        animate:flip={{ duration: 300 }}
                        transition:slide
                    >
                        <div class="item-visual">
                            <img
                                src={item.image_url?.startsWith("http")
                                    ? item.image_url
                                    : `http://localhost:3000${item.image_url}`}
                                alt={item.name}
                            />
                        </div>
                        <div class="item-info">
                            <span class="item-brand"
                                >{item.brand_name || "Premium"}</span
                            >
                            <h4>{item.name}</h4>
                            {#if item.variantName}
                                <p class="variant">{item.variantName}</p>
                            {/if}
                        </div>
                        <div class="item-controls">
                            <div class="quantity-picker">
                                <button
                                    on:click={() =>
                                        cartActions.updateQuantity(
                                            item.id,
                                            item.variantId,
                                            item.quantity - 1,
                                        )}>-</button
                                >
                                <span>{item.quantity}</span>
                                <button
                                    on:click={() =>
                                        cartActions.updateQuantity(
                                            item.id,
                                            item.variantId,
                                            item.quantity + 1,
                                        )}>+</button
                                >
                            </div>
                            <div class="item-price">
                                ${formatPrice(item.price * item.quantity)}
                            </div>
                            <button
                                class="remove-btn"
                                on:click={() =>
                                    cartActions.remove(item.id, item.variantId)}
                                title="Eliminar"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                {/each}
            </div>

            <aside class="summary-section sticky">
                <div class="card summary-card">
                    <h3>Resumen de Pedido</h3>
                    <div class="row">
                        <span>Subtotal</span>
                        <span>${formatPrice(subtotal)}</span>
                    </div>
                    {#if couponDiscount > 0}
                        <div class="row coupon-row" transition:slide>
                            <span>Descuento</span>
                            <span>-${formatPrice(discount)}</span>
                        </div>
                    {/if}
                    <div class="row total-row">
                        <span>Total de Compra</span>
                        <span>${formatPrice(total)}</span>
                    </div>

                    <div class="coupon-box">
                        <label for="coupon"
                            ><Ticket size={16} /> Código promocional</label
                        >
                        <div class="input-group">
                            <input
                                type="text"
                                id="coupon"
                                bind:value={couponCode}
                                placeholder="Ingresa código..."
                            />
                            <button on:click={applyCoupon}>Aplicar</button>
                        </div>
                        {#if couponMsg}
                            <p class="coupon-msg" transition:fade>
                                {couponMsg}
                            </p>
                        {/if}
                    </div>

                    <button
                        class="checkout-btn"
                        on:click={() => (checkoutStep = 2)}
                    >
                        Continuar al Pago <ArrowRight size={20} />
                    </button>
                </div>
            </aside>
        </div>
    {:else if checkoutStep === 2}
        <div class="checkout-layout" in:fly={{ y: 20 }}>
            <div class="grid grid-cols-2">
                <!-- Shipping Info -->
                <div class="section-card card">
                    <h3><ShoppingBag size={24} /> 1. Datos de Envío</h3>
                    {#if addresses.length > 0}
                        <div class="address-list">
                            {#each addresses as addr}
                                <label
                                    class="selectable-card"
                                    class:selected={selectedAddressId ===
                                        addr.id}
                                >
                                    <input
                                        type="radio"
                                        value={addr.id}
                                        bind:group={selectedAddressId}
                                    />
                                    <div class="card-info">
                                        <strong>{addr.full_name}</strong>
                                        <p>{addr.address_line1}</p>
                                        <p>
                                            {addr.city}, {addr.state}
                                            {addr.zip_code}
                                        </p>
                                    </div>
                                </label>
                            {/each}
                        </div>
                    {:else}
                        <p class="empty-msg">
                            No tienes direcciones guardadas.
                        </p>
                        <button class="btn secondary small"
                            >Añadir Dirección</button
                        >
                    {/if}
                </div>

                <!-- Payment Info -->
                <div class="section-card card">
                    <h3><CreditCard size={24} /> 2. Método de Pago</h3>

                    <div class="payment-options">
                        <label
                            class="selectable-card"
                            class:selected={selectedPaymentMethod ===
                                "card_wallet"}
                        >
                            <input
                                type="radio"
                                value="card_wallet"
                                bind:group={selectedPaymentMethod}
                            />
                            <div class="card-info">
                                <strong>Billetera Digital</strong>
                                {#if wallet.length > 0}
                                    <select bind:value={selectedWalletCard}>
                                        {#each wallet as card}
                                            <option value={card}
                                                >{card.card_type} terminada en {card.last_four}</option
                                            >
                                        {/each}
                                    </select>
                                {:else}
                                    <p>No hay tarjetas guardadas.</p>
                                {/if}
                            </div>
                        </label>

                        <label
                            class="selectable-card"
                            class:selected={selectedPaymentMethod === "paypal"}
                        >
                            <input
                                type="radio"
                                value="paypal"
                                bind:group={selectedPaymentMethod}
                            />
                            <div class="card-info">
                                <strong>PayPal</strong>
                                <p>Pago rápido y seguro</p>
                            </div>
                        </label>

                        <label
                            class="selectable-card"
                            class:selected={selectedPaymentMethod ===
                                "card_new"}
                        >
                            <input
                                type="radio"
                                value="card_new"
                                bind:group={selectedPaymentMethod}
                            />
                            <div class="card-info">
                                <strong>Nueva Tarjeta</strong>
                                <p>Tarjeta de crédito o débito</p>
                            </div>
                        </label>
                    </div>

                    {#if selectedPaymentMethod === "card_new"}
                        <div class="new-card-form" transition:slide>
                            <div class="form-group">
                                <label>Número de Tarjeta</label>
                                <input
                                    type="text"
                                    placeholder="XXXX XXXX XXXX XXXX"
                                />
                            </div>
                            <div class="grid grid-cols-2">
                                <input type="text" placeholder="MM/YY" />
                                <input type="password" placeholder="CVV" />
                            </div>
                        </div>
                    {/if}

                    <div class="final-checkout-summary card">
                        <div class="row">
                            <span>Total a pagar</span>
                            <span class="price">${formatPrice(total)}</span>
                        </div>
                        <button
                            class="pay-btn"
                            disabled={isProcessing || !selectedAddressId}
                            on:click={processCheckout}
                        >
                            {isProcessing
                                ? "Procesando..."
                                : "Confirmar Pedido"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    {:else if checkoutStep === 3}
        <div class="success-screen" in:fly={{ y: 50, duration: 800 }}>
            <div class="icon-circle">
                <CheckCircle size={80} />
            </div>
            <h1>¡Pedido Confirmado!</h1>
            <p>
                Gracias por confiar en CellStore Pro. Tu orden #CS-{Math.floor(
                    Math.random() * 90000,
                )} ha sido procesada exitosamente.
            </p>
            <div class="actions">
                <a href="/" class="btn">Volver al Inicio</a>
                <a href="/products" class="btn secondary">Seguir Comprando</a>
            </div>
        </div>
    {/if}
</div>

<style>
    .cart-page {
        padding: 4rem 2rem;
        min-height: 70vh;
    }

    .page-header {
        margin-bottom: 4rem;
        text-align: center;
    }
    .page-header h1 {
        font-size: 3rem;
        font-weight: 800;
        margin-bottom: 2rem;
    }
    .page-header h1 span {
        color: var(--primary);
    }

    .steps {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1rem;
    }
    .steps span {
        font-weight: 700;
        opacity: 0.3;
        font-size: 0.9rem;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    .steps .line {
        width: 40px;
        height: 2px;
        background: var(--border-light);
    }
    .steps span.active {
        opacity: 1;
        color: var(--primary);
    }

    .layout {
        display: grid;
        grid-template-columns: 1fr 380px;
        gap: 4rem;
        align-items: start;
    }

    .items-section {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }

    .cart-item {
        display: grid;
        grid-template-columns: 100px 1fr auto;
        gap: 2rem;
        align-items: center;
    }
    .item-visual img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        background: #fbfbfb;
    }

    .item-info .item-brand {
        font-size: 0.7rem;
        font-weight: 800;
        color: var(--primary);
        text-transform: uppercase;
    }
    .item-info h4 {
        font-size: 1.25rem;
        margin: 0.2rem 0;
    }
    .item-info .variant {
        font-size: 0.85rem;
        opacity: 0.6;
    }

    .item-controls {
        display: flex;
        align-items: center;
        gap: 3rem;
    }

    .quantity-picker {
        display: flex;
        align-items: center;
        border: 1px solid var(--border-light);
    }
    .quantity-picker button {
        background: transparent;
        color: inherit;
        padding: 0.5rem 1rem;
    }
    .quantity-picker span {
        padding: 0 1rem;
        font-weight: 800;
    }

    .item-price {
        font-size: 1.2rem;
        font-weight: 800;
        width: 100px;
        text-align: right;
    }
    .remove-btn {
        background: transparent;
        color: #e74c3c;
        padding: 0.5rem;
    }
    .remove-btn:hover {
        background: rgba(231, 76, 60, 0.05);
    }

    .summary-card {
        padding: 2.5rem;
    }
    .summary-card h3 {
        margin-bottom: 2rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 1px;
        font-size: 1rem;
    }
    .row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 1.5rem;
        font-weight: 600;
    }
    .total-row {
        padding-top: 1.5rem;
        border-top: 2px solid var(--primary);
        margin-top: 1rem;
        font-size: 1.4rem;
        font-weight: 900;
    }

    .coupon-box {
        margin: 3rem 0;
    }
    .coupon-box label {
        display: block;
        font-size: 0.8rem;
        font-weight: 700;
        margin-bottom: 0.8rem;
        opacity: 0.6;
    }
    .input-group {
        display: flex;
    }
    .input-group button {
        border-left: none;
    }
    .coupon-msg {
        font-size: 0.8rem;
        margin-top: 0.5rem;
        color: #27ae60;
        font-weight: 700;
    }

    .checkout-btn {
        width: 100%;
        padding: 1.5rem;
        justify-content: center;
    }

    .checkout-layout {
        margin-top: 2rem;
    }
    .section-card {
        padding: 2rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }
    .section-card h3 {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        font-size: 1.1rem;
        text-transform: uppercase;
        color: var(--primary);
    }
    .selectable-card {
        display: flex;
        gap: 1rem;
        padding: 1rem;
        border: 1px solid var(--border-light);
        cursor: pointer;
        transition: var(--transition);
        margin-bottom: 1rem;
    }
    .selectable-card.selected {
        border-color: var(--primary);
        background: rgba(21, 62, 158, 0.03);
    }
    .selectable-card input {
        width: auto;
    }
    .card-info strong {
        display: block;
        margin-bottom: 0.2rem;
    }
    .card-info p {
        font-size: 0.85rem;
        opacity: 0.6;
        margin: 0;
    }
    .payment-options {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    .final-checkout-summary {
        margin-top: auto;
        padding: 1.5rem;
        background: rgba(21, 62, 158, 0.02);
    }
    .final-checkout-summary .price {
        font-size: 2rem;
        font-weight: 950;
        color: var(--primary);
    }
    .pay-btn {
        width: 100%;
        margin-top: 1.5rem;
        height: 60px;
        justify-content: center;
    }

    /* PayPal Modal */
    .paypal-modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 3000;
        backdrop-filter: blur(5px);
    }
    .paypal-modal {
        width: 100%;
        max-width: 450px;
        padding: 2rem;
    }
    .paypal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }
    .paypal-body {
        text-align: center;
    }
    .paypal-sim {
        margin: 3rem 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
    }
    .paypal-confirm-btn {
        width: 100%;
        background: #ffc439;
        color: #000;
        font-weight: 900;
        height: 50px;
        border-radius: 25px !important; /* PayPal style exception */
    }

    .dot-pulse {
        width: 40px;
        height: 40px;
        border: 4px solid #0070ba;
        border-top-color: transparent;
        border-radius: 50% !important;
        animation: spin 1s linear infinite;
    }

    .payment-card {
        max-width: 600px;
        margin: 0 auto;
        padding: 3rem;
    }
    .payment-card h3 {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        margin-bottom: 1rem;
        color: var(--primary);
    }
    .form-group {
        margin-bottom: 1.5rem;
    }
    .form-group label {
        font-size: 0.8rem;
        font-weight: 700;
        margin-bottom: 0.5rem;
        display: block;
        opacity: 0.6;
    }

    .final-summary {
        background: #fbfbfb;
        padding: 1.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 2rem 0;
        border: 1px dashed var(--primary);
    }
    .final-summary .price {
        font-size: 1.8rem;
        font-weight: 950;
        color: var(--primary);
    }

    .actions {
        display: flex;
        gap: 1rem;
        margin-top: 2rem;
    }
    .pay-btn {
        flex: 1;
        height: 60px;
        justify-content: center;
    }
    .alt-btn {
        background: #5d6d7e;
        height: 60px;
    }

    .success-screen {
        text-align: center;
        padding: 6rem 0;
    }
    .icon-circle {
        color: #27ae60;
        margin-bottom: 2rem;
    }
    .success-screen h1 {
        font-size: 3.5rem;
        font-weight: 900;
        margin-bottom: 1.5rem;
    }
    .success-screen .actions {
        justify-content: center;
    }
    .btn.secondary {
        background: transparent;
        border: 2px solid var(--primary);
        color: var(--primary);
    }

    .empty-cart {
        text-align: center;
        padding: 8rem 0;
        opacity: 0.4;
    }
    .empty-cart h2 {
        font-size: 2rem;
        margin: 1.5rem 0 0.5rem;
    }

    @media (max-width: 1024px) {
        .layout {
            grid-template-columns: 1fr;
        }
        .summary-section {
            position: static;
        }
        .cart-item {
            grid-template-columns: 80px 1fr;
            gap: 1.5rem;
        }
        .item-controls {
            grid-column: span 2;
            justify-content: space-between;
        }
    }
</style>
