<script>
    import { Mail, Phone, MapPin, Send } from "lucide-svelte";
    import { fade, fly } from "svelte/transition";
    import { addToast } from "$lib/stores/toasts";

    let name = "";
    let email = "";
    let message = "";

    function handleSubmit() {
        addToast(
            "Mensaje enviado con éxito. Te contactaremos pronto.",
            "success",
        );
        name = "";
        email = "";
        message = "";
    }
</script>

<svelte:head>
    <title>Contacto | CellStore Pro</title>
</svelte:head>

<div class="support-page container small" in:fade>
    <header class="support-header">
        <h1>Ponte en <span>Contacto</span></h1>
        <p>
            Estamos aquí para ayudarte con cualquier duda técnica o comercial.
        </p>
    </header>

    <div class="contact-grid grid grid-cols-2">
        <div class="contact-info card">
            <h3>Canales de Atención</h3>
            <div class="info-item">
                <Mail size={24} />
                <div>
                    <strong>Email</strong>
                    <p>soporte@cellstore.pro</p>
                </div>
            </div>
            <div class="info-item">
                <Phone size={24} />
                <div>
                    <strong>Teléfono</strong>
                    <p>+52 (55) 1234-5678</p>
                </div>
            </div>
            <div class="info-item">
                <MapPin size={24} />
                <div>
                    <strong>Oficinas</strong>
                    <p>Av. Paseo de la Reforma 222, CDMX</p>
                </div>
            </div>
        </div>

        <form class="contact-form card" on:submit|preventDefault={handleSubmit}>
            <div class="form-group">
                <label>Nombre Completo</label>
                <input
                    type="text"
                    bind:value={name}
                    required
                    placeholder="Juan Pérez"
                />
            </div>
            <div class="form-group">
                <label>Email Corporativo</label>
                <input
                    type="email"
                    bind:value={email}
                    required
                    placeholder="juan@empresa.com"
                />
            </div>
            <div class="form-group">
                <label>Mensaje</label>
                <textarea
                    rows="4"
                    bind:value={message}
                    required
                    placeholder="¿En qué podemos ayudarte?"
                ></textarea>
            </div>
            <button type="submit" class="btn">
                <Send size={18} /> Enviar Mensaje
            </button>
        </form>
    </div>
</div>

<style>
    .support-page {
        padding-top: 6rem;
        padding-bottom: 6rem;
    }
    .support-header {
        text-align: center;
        margin-bottom: 4rem;
    }
    .support-header h1 {
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    .support-header h1 span {
        color: var(--primary);
    }

    .contact-grid {
        gap: 3rem;
    }
    .contact-info {
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }
    .info-item {
        display: flex;
        gap: 1.5rem;
        align-items: center;
    }
    .info-item strong {
        display: block;
        color: var(--primary);
        font-size: 0.9rem;
        text-transform: uppercase;
    }
    .contact-form {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }
    .btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
    }
</style>
