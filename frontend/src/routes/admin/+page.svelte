<script>
    import { onMount } from "svelte";
    import { user, token } from "$lib/stores/auth";
    import {
        LayoutDashboard,
        Package,
        Tag,
        Plus,
        Edit,
        Trash2,
        Upload,
        X,
        Check,
        AlertCircle,
        Search,
        ChevronRight,
        ShoppingCart,
        Eye,
    } from "lucide-svelte";
    import { fade, fly, slide } from "svelte/transition";

    let products = [];
    let brands = [];
    let categories = [];
    let coupons = [];
    let allOrders = [];
    let loading = true;
    let showModal = false;
    let modalTitle = "Añadir Producto";
    let searchQuery = "";
    let activeTab = "products"; // products, coupons, orders
    let showOrderModal = false;
    let selectedOrder = null;
    let orderDetailsLoading = false;

    // Form State
    let formData = {
        id: null,
        name: "",
        price: "",
        stock: "",
        category_id: 1,
        brand_id: 1,
        description: "",
        image_url: "",
        is_liquidation: false,
        discount_percentage: 0,
        variants: [],
        screen: "",
        cpu: "",
        camera_main: "",
        camera_front: "",
        battery: "",
        os: "",
        connectivity: "",
        security: "",
        extras: "",
    };
    let imageFile = null;
    let imagePreview = null;

    onMount(async () => {
        if (!$token || $user?.role !== "admin") {
            window.location.href = "/login";
            return;
        }
        await loadData();
    });

    async function loadData() {
        loading = true;
        try {
            console.log("Loading admin data...");
            const [pRes, bRes, cRes, cpRes, oRes] = await Promise.all([
                fetch("http://localhost:3000/api/products"),
                fetch("http://localhost:3000/api/brands"),
                fetch("http://localhost:3000/api/categories"),
                fetch("http://localhost:3000/api/coupons", {
                    headers: { Authorization: `Bearer ${$token}` },
                }),
                fetch("http://localhost:3000/api/orders", {
                    headers: { Authorization: `Bearer ${$token}` },
                }),
            ]);

            products = pRes.ok ? await pRes.json() : [];
            brands = bRes.ok ? await bRes.json() : [];
            categories = cRes.ok ? await cRes.json() : [];

            if (cpRes.ok) {
                coupons = await cpRes.json();
                console.log("Coupons loaded:", coupons);
            } else {
                console.error("Failed to load coupons:", cpRes.status);
                coupons = [];
            }

            if (oRes.ok) {
                allOrders = await oRes.json();
                console.log("Orders loaded:", allOrders);
            } else {
                console.error("Failed to load orders:", oRes.status);
                allOrders = [];
            }
        } catch (err) {
            console.error("Load data error:", err);
        } finally {
            loading = false;
        }
    }

    // Coupon Actions
    let newCoupon = {
        code: "",
        discount_percentage: 10,
        valid_until: "",
        limit_type: "",
        limit_id: "",
        min_price: null,
        max_price: null,
    };
    async function addCoupon() {
        if (!newCoupon.code) return alert("El código es obligatorio");

        try {
            const res = await fetch("http://localhost:3000/api/coupons", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${$token}`,
                },
                body: JSON.stringify(newCoupon),
            });

            if (res.ok) {
                alert("Cupón creado exitosamente");
                newCoupon = {
                    code: "",
                    discount_percentage: 10,
                    valid_until: "",
                    limit_type: "",
                    limit_id: "",
                    min_price: null,
                    max_price: null,
                };
                await loadData();
            } else {
                const err = await res.json();
                alert(err.message || "Error al crear cupón");
            }
        } catch (err) {
            console.error(err);
            alert("Error de conexión al crear cupón");
        }
    }

    async function deleteCoupon(id) {
        if (!confirm("¿Eliminar cupón?")) return;
        try {
            await fetch(`http://localhost:3000/api/coupons/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${$token}` },
            });
            await loadData();
        } catch (err) {
            console.error(err);
        }
    }

    async function updateOrderStatus(id, status) {
        try {
            await fetch(`http://localhost:3000/api/orders/${id}/status`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${$token}`,
                },
                body: JSON.stringify({ status }),
            });
            await loadData();
        } catch (err) {
            console.error(err);
        }
    }

    function openModal(editProd = null) {
        if (editProd) {
            modalTitle = "Editar Producto";
            formData = {
                ...editProd,
                variants: [...(editProd.variants || [])],
                is_liquidation: !!editProd.is_liquidation,
            };
            imagePreview = editProd.image_url?.startsWith("http")
                ? editProd.image_url
                : `http://localhost:3000${editProd.image_url}`;
        } else {
            modalTitle = "Añadir Producto";
            formData = {
                id: null,
                name: "",
                price: "",
                stock: "",
                category_id: 1,
                brand_id: 1,
                description: "",
                image_url: "",
                is_liquidation: false,
                discount_percentage: 0,
                variants: [],
                screen: "",
                cpu: "",
                camera_main: "",
                camera_front: "",
                battery: "",
                os: "",
                connectivity: "",
                security: "",
                extras: "",
            };
            imagePreview = null;
        }
        imageFile = null;
        showModal = true;
    }

    function handleImageChange(e) {
        const file = e.target.files[0];
        if (file) {
            imageFile = file;
            imagePreview = URL.createObjectURL(file);
        }
    }

    function addVariant() {
        formData.variants = [
            ...formData.variants,
            {
                ram: "",
                storage: "",
                color_name: "",
                color_hex: "#000000",
                additional_price: 0,
                stock: 0,
            },
        ];
    }

    function removeVariant(index) {
        formData.variants = formData.variants.filter((_, i) => i !== index);
    }

    async function handleSubmit() {
        const payload = new FormData();
        Object.keys(formData).forEach((key) => {
            if (key === "variants") {
                payload.append(key, JSON.stringify(formData[key]));
            } else if (key === "is_liquidation") {
                payload.append(key, formData[key] ? "1" : "0");
            } else if (formData[key] !== null) {
                payload.append(key, formData[key]);
            }
        });

        if (imageFile) payload.append("image", imageFile);

        const method = formData.id ? "PUT" : "POST";
        const url = formData.id
            ? `http://localhost:3000/api/products/${formData.id}`
            : "http://localhost:3000/api/products";

        try {
            const res = await fetch(url, {
                method,
                headers: { Authorization: `Bearer ${$token}` },
                body: payload,
            });

            if (res.ok) {
                showModal = false;
                await loadData();
            } else {
                const err = await res.json();
                alert(err.message || "Error al guardar");
            }
        } catch (err) {
            alert("Error de conexión");
        }
    }

    async function deleteProduct(id) {
        if (!confirm("¿Seguro que deseas eliminar este producto?")) return;
        try {
            const res = await fetch(
                `http://localhost:3000/api/products/${id}`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${$token}` },
                },
            );
            if (res.ok) await loadData();
        } catch (err) {
            console.error(err);
        }
    }

    $: filteredProducts = products.filter(
        (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.brand_name?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
</script>

<svelte:head>
    <title>Admin Dashboard | CellStore Pro</title>
</svelte:head>

<div class="admin-page container">
    <aside class="admin-nav" in:fade>
        <div class="nav-header">
            <LayoutDashboard size={24} />
            <h2>Dashboard</h2>
        </div>
        <nav>
            <button
                class:active={activeTab === "products"}
                on:click={() => (activeTab = "products")}
            >
                <Package size={18} /> Productos
            </button>
            <button
                class:active={activeTab === "coupons"}
                on:click={() => (activeTab = "coupons")}
            >
                <Tag size={18} /> Cupones
            </button>
            <button
                class:active={activeTab === "orders"}
                on:click={() => (activeTab = "orders")}
            >
                <ShoppingCart size={18} /> Pedidos
            </button>
        </nav>
        <div class="stats card">
            <div class="stat">
                <span class="label">Total Productos</span>
                <span class="value">{products.length}</span>
            </div>
            <div class="stat">
                <span class="label">Stock Total</span>
                <span class="value"
                    >{products.reduce((s, p) => s + p.stock, 0)}</span
                >
            </div>
        </div>
    </aside>

    <main class="admin-content" in:fade={{ delay: 200 }}>
        {#if activeTab === "products"}
            <header class="content-header">
                <div>
                    <h1>Gestión de <span>Inventario</span></h1>
                    <p>Administra tus productos y configuraciones premium.</p>
                </div>
                <button class="add-btn" on:click={() => openModal()}>
                    <Plus size={20} /> Añadir Producto
                </button>
            </header>
        {:else if activeTab === "coupons"}
            <header class="content-header">
                <div>
                    <h1>Gestión de <span>Cupones</span></h1>
                    <p>Crea y administra códigos de descuento y promociones.</p>
                </div>
            </header>
        {:else if activeTab === "orders"}
            <header class="content-header">
                <div>
                    <h1>Monitor de <span>Pedidos</span></h1>
                    <p>Seguimiento global de todas las compras de la tienda.</p>
                </div>
            </header>
        {/if}

        {#if loading}
            <div class="loading">Sincronizando base de datos...</div>
        {:else if activeTab === "products"}
            <div class="controls-row grid grid-cols-2">
                <div class="search-box card">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o marca..."
                        bind:value={searchQuery}
                    />
                </div>
            </div>

            <div class="table-container card">
                <table>
                    <thead>
                        <tr>
                            <th>Imagen</th>
                            <th>Producto</th>
                            <th>Precio Base</th>
                            <th>Stock</th>
                            <th>Categoría</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each filteredProducts as p}
                            <tr in:fade>
                                <td>
                                    <img
                                        src={p.image_url?.startsWith("http")
                                            ? p.image_url
                                            : `http://localhost:3000${p.image_url}`}
                                        alt={p.name}
                                        class="table-thumb"
                                    />
                                </td>
                                <td>
                                    <div class="prod-info">
                                        <strong
                                            >{p.brand_name || ""}
                                            {p.name}</strong
                                        >
                                        <small>{p.id}</small>
                                    </div>
                                </td>
                                <td>${p.price}</td>
                                <td>
                                    <span
                                        class="badge-stock"
                                        class:low={p.stock < 10}>{p.stock}</span
                                    >
                                </td>
                                <td>
                                    {categories.find(
                                        (c) => c.id === p.category_id,
                                    )?.name || "N/A"}
                                </td>
                                <td class="actions">
                                    <button
                                        class="icon-btn edit"
                                        on:click={() => openModal(p)}
                                        ><Edit size={16} /></button
                                    >
                                    <button
                                        class="icon-btn delete"
                                        on:click={() => deleteProduct(p.id)}
                                        ><Trash2 size={16} /></button
                                    >
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {:else if activeTab === "coupons"}
            <div class="coupon-manager grid grid-cols-2">
                <div class="add-coupon-form card">
                    <h3>Nuevo Cupón</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Código</label>
                            <input
                                type="text"
                                bind:value={newCoupon.code}
                                placeholder="SALE20"
                            />
                        </div>
                        <div class="form-group">
                            <label>% Descuento</label>
                            <input
                                type="number"
                                bind:value={newCoupon.discount_percentage}
                            />
                        </div>
                    </div>
                    <div class="form-grid" style="margin-top: 1rem;">
                        <div class="form-group">
                            <label>Límite (Tipo)</label>
                            <select bind:value={newCoupon.limit_type}>
                                <option value="">Sin límite</option>
                                <option value="category">Categoría</option>
                                <option value="brand">Marca</option>
                                <option value="product">Producto</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Límite ID (Opcional)</label>
                            <input
                                type="number"
                                bind:value={newCoupon.limit_id}
                            />
                        </div>
                    </div>
                    <div class="form-grid" style="margin-top: 1rem;">
                        <div class="form-group">
                            <label>Gasto Mínimo ($)</label>
                            <input
                                type="number"
                                bind:value={newCoupon.min_price}
                            />
                        </div>
                        <div class="form-group">
                            <label>Gasto Máximo ($)</label>
                            <input
                                type="number"
                                bind:value={newCoupon.max_price}
                            />
                        </div>
                    </div>
                    <button
                        class="btn"
                        on:click={addCoupon}
                        style="margin-top: 2rem; width: 100%;"
                        >Crear Cupón</button
                    >
                </div>

                <div class="coupons-list card">
                    <h3>Cupones Activos</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Dcto</th>
                                <th>Límite</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {#each coupons as cp}
                                <tr>
                                    <td><strong>{cp.code}</strong></td>
                                    <td>{cp.discount_percentage}%</td>
                                    <td
                                        ><small>{cp.limit_type || "Gral"}</small
                                        ></td
                                    >
                                    <td>
                                        <button
                                            class="icon-btn delete"
                                            on:click={() => deleteCoupon(cp.id)}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </td>
                                </tr>
                            {/each}
                        </tbody>
                    </table>
                </div>
            </div>
        {:else if activeTab === "orders"}
            <div class="orders-table table-container card" in:fade>
                <table>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Cliente</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each allOrders as order}
                            <tr>
                                <td
                                    >{new Date(
                                        order.created_at,
                                    ).toLocaleDateString()}</td
                                >
                                <td>
                                    <div class="user-meta">
                                        <strong>{order.username}</strong>
                                        <small>{order.user_email}</small>
                                    </div>
                                </td>
                                <td><strong>${order.total}</strong></td>
                                <td>
                                    <span class="status-badge {order.status}"
                                        >{order.status}</span
                                    >
                                </td>
                                <td>
                                    <select
                                        value={order.status}
                                        on:change={(e) =>
                                            updateOrderStatus(
                                                order.id,
                                                e.target.value,
                                            )}
                                    >
                                        <option value="pending"
                                            >Pendiente</option
                                        >
                                        <option value="completed"
                                            >Completado</option
                                        >
                                        <option value="cancelled"
                                            >Cancelado</option
                                        >
                                    </select>
                                </td>
                                <td>
                                    <button
                                        class="icon-btn"
                                        on:click={() =>
                                            viewOrderDetails(order.id)}
                                        title="Ver Detalles"
                                    >
                                        <Eye size={18} />
                                    </button>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {/if}
    </main>
</div>

<!-- Order Details Modal -->
{#if showOrderModal}
    <div class="modal-overlay" transition:fade>
        <div class="modal-content card wide" in:fly={{ y: 50 }}>
            <div class="modal-header">
                <h2>Detalles del Pedido</h2>
                <button
                    class="close-btn"
                    on:click={() => (showOrderModal = false)}
                >
                    <X size={24} />
                </button>
            </div>

            {#if orderDetailsLoading}
                <div class="loading">Cargando detalles...</div>
            {:else if selectedOrder}
                <div class="order-details-grid">
                    <div class="info-section">
                        <h3>Información del Cliente</h3>
                        <p><strong>Nombre:</strong> {selectedOrder.username}</p>
                        <p>
                            <strong>Email:</strong>
                            {selectedOrder.user_email}
                        </p>
                        <p>
                            <strong>Fecha:</strong>
                            {new Date(
                                selectedOrder.created_at,
                            ).toLocaleString()}
                        </p>
                        <div class="status-control">
                            <span class="status-badge {selectedOrder.status}"
                                >{selectedOrder.status}</span
                            >
                        </div>
                    </div>

                    <div class="info-section">
                        <h3>Envío y Pago</h3>
                        <p><strong>Dirección:</strong></p>
                        <p class="address">
                            {selectedOrder.shipping_name || "N/A"}<br />
                            {selectedOrder.address_line1 || ""}<br />
                            {selectedOrder.city || ""}
                            {selectedOrder.state || ""}
                            {selectedOrder.zip_code || ""}
                        </p>
                        <p>
                            <strong>Método:</strong>
                            {selectedOrder.payment_method === "paypal"
                                ? "PayPal"
                                : `Tarjeta ${selectedOrder.card_type || "Visa"} •••• ${selectedOrder.wallet_last_four || selectedOrder.card_last_four || "XXXX"}`}
                        </p>
                    </div>

                    <div class="items-list-container full">
                        <h3>Productos Comprados</h3>
                        <table class="items-table">
                            <thead>
                                <tr>
                                    <th>Producto</th>
                                    <th>Cant.</th>
                                    <th>Precio Unit.</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {#each selectedOrder.items as item}
                                    <tr>
                                        <td>
                                            <div class="item-row">
                                                <img
                                                    src={item.image_url?.startsWith(
                                                        "http",
                                                    )
                                                        ? item.image_url
                                                        : `http://localhost:3000${item.image_url}`}
                                                    alt={item.product_name}
                                                />
                                                <span>{item.product_name}</span>
                                            </div>
                                        </td>
                                        <td>{item.quantity}</td>
                                        <td>${item.price_at_time}</td>
                                        <td
                                            >${(
                                                item.price_at_time *
                                                item.quantity
                                            ).toFixed(2)}</td
                                        >
                                    </tr>
                                {/each}
                            </tbody>
                        </table>
                        <div class="order-total">
                            <span>Total del Pedido:</span>
                            <span class="amount">${selectedOrder.total}</span>
                        </div>
                    </div>
                </div>
            {:else}
                <p>Error al cargar detalles.</p>
            {/if}
        </div>
    </div>
{/if}

<!-- Product Modal -->
{#if showModal}
    <div class="modal-overlay" transition:fade>
        <div class="modal-content card" in:fly={{ y: 50 }}>
            <div class="modal-header">
                <h2>{modalTitle}</h2>
                <button class="close-btn" on:click={() => (showModal = false)}
                    ><X size={24} /></button
                >
            </div>

            <form on:submit|preventDefault={handleSubmit} class="modal-body">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Nombre del Modelo</label>
                        <input
                            type="text"
                            bind:value={formData.name}
                            required
                        />
                    </div>
                    <div class="form-group">
                        <label>Marca</label>
                        <select bind:value={formData.brand_id}>
                            {#each brands as b}
                                <option value={b.id}>{b.name}</option>
                            {/each}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Categoría / Gama</label>
                        <select bind:value={formData.category_id}>
                            {#each categories as c}
                                <option value={c.id}>{c.name}</option>
                            {/each}
                        </select>
                    </div>
                </div>

                <div class="specs-grid card">
                    <h3>Especificaciones Técnicas</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Pantalla</label>
                            <input
                                type="text"
                                bind:value={formData.screen}
                                placeholder="Ej: 6.7' Super Retina XDR"
                            />
                        </div>
                        <div class="form-group">
                            <label>Procesador (CPU)</label>
                            <input
                                type="text"
                                bind:value={formData.cpu}
                                placeholder="Ej: Apple A15 Bionic"
                            />
                        </div>
                        <div class="form-group">
                            <label>Cámara Principal</label>
                            <input
                                type="text"
                                bind:value={formData.camera_main}
                                placeholder="Ej: 48MP + 12MP + 12MP"
                            />
                        </div>
                        <div class="form-group">
                            <label>Cámara Frontal</label>
                            <input
                                type="text"
                                bind:value={formData.camera_front}
                                placeholder="Ej: 12MP TrueDepth"
                            />
                        </div>
                        <div class="form-group">
                            <label>Batería</label>
                            <input
                                type="text"
                                bind:value={formData.battery}
                                placeholder="Ej: 4323 mAh"
                            />
                        </div>
                        <div class="form-group">
                            <label>Sistema Operativo</label>
                            <input
                                type="text"
                                bind:value={formData.os}
                                placeholder="Ej: iOS 16"
                            />
                        </div>
                        <div class="form-group">
                            <label>Conectividad</label>
                            <input
                                type="text"
                                bind:value={formData.connectivity}
                                placeholder="Ej: 5G, Wi-Fi 6E, Bluetooth 5.3"
                            />
                        </div>
                        <div class="form-group">
                            <label>Seguridad</label>
                            <input
                                type="text"
                                bind:value={formData.security}
                                placeholder="Ej: FaceID, Huella en pantalla"
                            />
                        </div>
                    </div>
                    <div class="form-group" style="margin-top: 1rem;">
                        <label>Extras / Otros</label>
                        <textarea
                            rows="2"
                            bind:value={formData.extras}
                            placeholder="Ej: Resistencia IP68, MagSafe..."
                        ></textarea>
                    </div>
                </div>

                <div class="form-group">
                    <label>Descripción Técnica</label>
                    <textarea rows="3" bind:value={formData.description}
                    ></textarea>
                </div>

                <div class="image-upload-section card">
                    <div class="preview">
                        {#if imagePreview}
                            <img src={imagePreview} alt="Preview" />
                        {:else}
                            <div class="no-img"><Upload size={40} /></div>
                        {/if}
                    </div>
                    <div class="upload-controls">
                        <label class="file-label">
                            <Upload size={18} /> Subir Imagen
                            <input
                                type="file"
                                accept="image/*"
                                on:change={handleImageChange}
                            />
                        </label>
                        <p>O usa una URL:</p>
                        <input
                            type="text"
                            placeholder="https://..."
                            bind:value={formData.image_url}
                        />
                    </div>
                </div>

                <div class="variants-manager card">
                    <div class="v-header">
                        <h3>Configuraciones RAM / Almacenamiento</h3>
                        <button type="button" on:click={addVariant}
                            ><Plus size={16} /> Añadir</button
                        >
                    </div>
                    <div class="v-list">
                        {#each formData.variants as v, i}
                            <div class="v-row" transition:slide>
                                <div class="v-col">
                                    <label>RAM</label>
                                    <input
                                        type="text"
                                        placeholder="8GB"
                                        bind:value={v.ram}
                                    />
                                </div>
                                <div class="v-col">
                                    <label>Disco</label>
                                    <input
                                        type="text"
                                        placeholder="256GB"
                                        bind:value={v.storage}
                                    />
                                </div>
                                <div class="v-col">
                                    <label>Color</label>
                                    <div class="color-picker-group">
                                        <input
                                            type="text"
                                            placeholder="Azul"
                                            bind:value={v.color_name}
                                        />
                                        <input
                                            type="color"
                                            bind:value={v.color_hex}
                                        />
                                    </div>
                                </div>
                                <div class="v-col">
                                    <label>+ Precio</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        bind:value={v.additional_price}
                                    />
                                </div>
                                <div class="v-col">
                                    <label>Stock</label>
                                    <input type="number" bind:value={v.stock} />
                                </div>
                                <button
                                    type="button"
                                    on:click={() => removeVariant(i)}
                                    class="del-v"><Trash2 size={16} /></button
                                >
                            </div>
                        {/each}
                    </div>
                </div>

                <div class="form-footer">
                    <label class="check-label">
                        <input
                            type="checkbox"
                            bind:checked={formData.is_liquidation}
                        />
                        En Liquidación
                    </label>
                    {#if formData.is_liquidation}
                        <div class="discount-input" in:slide>
                            <label>Descuento (%)</label>
                            <input
                                type="number"
                                bind:value={formData.discount_percentage}
                            />
                        </div>
                    {/if}
                </div>

                <div class="modal-actions">
                    <button
                        type="button"
                        class="alt-btn"
                        on:click={() => (showModal = false)}>Cancelar</button
                    >
                    <button type="submit" class="save-btn"
                        >Guardar Cambios</button
                    >
                </div>
            </form>
        </div>
    </div>
{/if}

<style>
    .admin-page {
        display: grid;
        grid-template-columns: 280px 1fr;
        gap: 4rem;
        padding-top: 4rem;
        padding-bottom: 4rem;
    }

    .admin-nav {
        position: sticky;
        top: 120px;
        height: fit-content;
    }
    .nav-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 3rem;
        color: var(--primary);
    }
    .nav-header h2 {
        font-size: 1.2rem;
        text-transform: uppercase;
        letter-spacing: 2px;
    }

    nav {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-bottom: 3rem;
    }
    nav button {
        background: transparent;
        color: inherit;
        justify-content: flex-start;
        padding: 1rem;
        opacity: 0.6;
        border-left: 3px solid transparent;
    }
    nav button.active {
        opacity: 1;
        border-color: var(--primary);
        background: rgba(21, 62, 158, 0.05);
    }

    .stats {
        padding: 2rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }
    .stat {
        display: flex;
        flex-direction: column;
    }
    .stat .label {
        font-size: 0.75rem;
        font-weight: 700;
        opacity: 0.5;
        text-transform: uppercase;
    }
    .stat .value {
        font-size: 1.8rem;
        font-weight: 900;
        color: var(--primary);
    }

    .content-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        margin-bottom: 4rem;
    }
    .content-header h1 {
        font-size: 2.5rem;
        font-weight: 900;
        line-height: 1;
        margin-bottom: 0.5rem;
    }
    .content-header h1 span {
        color: var(--primary);
    }
    .content-header p {
        opacity: 0.6;
    }

    .add-btn {
        height: 60px;
        padding: 0 2rem;
    }

    .controls-row {
        margin-bottom: 2rem;
    }
    .search-box {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 0 1.5rem;
    }
    .search-box input {
        border: none;
        padding: 1.2rem 0;
        font-size: 1rem;
    }
    .search-box :global(svg) {
        opacity: 0.3;
    }

    .table-container {
        padding: 0;
        overflow: hidden;
    }
    table {
        width: 100%;
        border-collapse: collapse;
    }
    th {
        text-align: left;
        padding: 1.5rem;
        background: rgba(0, 0, 0, 0.02);
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    td {
        padding: 1.5rem;
        border-top: 1px solid var(--border-light);
    }

    .table-thumb {
        width: 45px;
        height: 45px;
        object-fit: cover;
    }
    .prod-info {
        display: flex;
        flex-direction: column;
    }
    .prod-info small {
        opacity: 0.4;
        font-size: 0.7rem;
    }

    .badge-stock {
        padding: 0.3rem 0.6rem;
        font-weight: 800;
        font-size: 0.8rem;
        background: rgba(39, 174, 96, 0.1);
        color: #27ae60;
    }
    .badge-stock.low {
        background: rgba(231, 76, 60, 0.1);
        color: #e74c3c;
    }

    .actions {
        display: flex;
        gap: 0.5rem;
    }
    .icon-btn {
        padding: 0.5rem;
        background: transparent;
        color: inherit;
        opacity: 0.5;
    }
    .icon-btn:hover {
        opacity: 1;
        color: var(--primary);
    }
    .icon-btn.delete:hover {
        color: #e74c3c;
    }

    /* Modal Styles */
    .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(5px);
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
    }
    .modal-content {
        width: 100%;
        max-width: 900px;
        max-height: 90vh;
        overflow-y: auto;
        padding: 4rem;
    }
    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 3rem;
    }
    .modal-header h2 {
        font-size: 2rem;
        font-weight: 900;
    }
    .close-btn {
        background: transparent;
        color: inherit;
    }

    .form-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 2rem;
        margin-bottom: 2rem;
    }
    .form-group label {
        display: block;
        font-size: 0.8rem;
        font-weight: 800;
        text-transform: uppercase;
        margin-bottom: 0.8rem;
        opacity: 0.6;
    }

    .image-upload-section {
        display: grid;
        grid-template-columns: 150px 1fr;
        gap: 2rem;
        align-items: center;
        margin: 2rem 0;
        padding: 2rem;
    }
    .preview {
        width: 150px;
        height: 150px;
        background: #f0f0f0;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
    }
    .preview img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .preview .no-img {
        opacity: 0.2;
    }

    .file-label {
        background: var(--primary);
        color: white;
        padding: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        justify-content: center;
        cursor: pointer;
        font-weight: 700;
        margin-bottom: 1rem;
    }
    .file-label input {
        display: none;
    }

    .variants-manager {
        padding: 2rem;
        margin: 2rem 0;
        border: 1px dashed var(--primary);
    }
    .v-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }
    .v-header h3 {
        font-size: 0.9rem;
        text-transform: uppercase;
    }
    .v-header button {
        padding: 0.5rem 1rem;
        font-size: 0.8rem;
        background: var(--text-light);
    }

    .v-row {
        display: grid;
        grid-template-columns: 100px 100px 1fr 100px 80px 40px;
        gap: 1rem;
        margin-bottom: 1.5rem;
        align-items: flex-end;
        background: rgba(0, 0, 0, 0.02);
        padding: 1rem;
    }
    .v-col {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    .v-col label {
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        opacity: 0.5;
    }
    .color-picker-group {
        display: flex;
        gap: 0.5rem;
    }
    .color-picker-group input[type="color"] {
        width: 40px;
        padding: 0;
        height: 42px;
        cursor: pointer;
    }
    .del-v {
        background: transparent;
        color: #e74c3c;
        padding: 0.8rem 0.5rem;
    }
    .specs-grid {
        margin: 2rem 0;
        background: rgba(21, 62, 158, 0.02);
        border: 1px solid var(--border-light);
    }
    .specs-grid h3 {
        font-size: 1rem;
        text-transform: uppercase;
        margin-bottom: 2rem;
        color: var(--primary);
    }

    .form-footer {
        display: flex;
        align-items: center;
        gap: 4rem;
        border-top: 1px solid var(--border-light);
        padding-top: 2rem;
        margin-top: 2rem;
    }
    .check-label {
        display: flex;
        align-items: center;
        gap: 1rem;
        font-weight: 800;
        cursor: pointer;
    }
    .check-label input {
        width: auto;
    }
    .discount-input {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .modal-actions {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
        margin-top: 4rem;
    }
    .save-btn {
        height: 60px;
        padding: 0 3rem;
    }
    .alt-btn {
        background: #5d6d7e;
    }

    @media (max-width: 1024px) {
        .admin-page {
            grid-template-columns: 1fr;
        }
        .admin-nav {
            position: static;
        }
        .form-grid {
            grid-template-columns: 1fr;
        }
    }
    /* Admin Tabs Styling */
    .admin-nav nav button {
        width: 100%;
        text-align: left;
        padding: 1rem 1.5rem;
        background: transparent;
        color: inherit;
        display: flex;
        align-items: center;
        gap: 1rem;
        font-weight: 700;
        opacity: 0.6;
        transition: var(--transition);
        border-bottom: 1px solid var(--border-light);
    }
    .admin-nav nav button:last-child {
        border-bottom: none;
    }
    .admin-nav nav button.active {
        opacity: 1;
        color: var(--primary);
        background: rgba(21, 62, 158, 0.05);
    }

    .coupon-manager {
        gap: 2rem;
        align-items: start;
    }
    .add-coupon-form h3,
    .coupons-list h3 {
        font-size: 1rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 1.5rem;
    }

    /* Orders styling */
    .user-meta {
        display: flex;
        flex-direction: column;
    }
    .user-meta small {
        opacity: 0.5;
    }
    .status-badge {
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        padding: 0.3rem 0.6rem;
        border-radius: 4px;
        background: #eee;
    }
    .status-badge.completed {
        background: #27ae60;
        color: white;
    }
    .status-badge.pending {
        background: #f1c40f;
        color: black;
    }
    .status-badge.cancelled {
        background: #e74c3c;
        color: white;
    }

    select {
        padding: 0.4rem;
        border: 1px solid var(--border-light);
        background: var(--bg-light);
        color: inherit;
    }
</style>
