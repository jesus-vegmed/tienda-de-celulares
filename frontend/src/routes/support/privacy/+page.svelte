<script>
    import { Lock, Eye, FileText } from "lucide-svelte";
    import { fade } from "svelte/transition";
</script>

<svelte:head>
    <title>Aviso de Privacidad | CellStore Pro</title>
</svelte:head>

<div class="support-page container small" in:fade>
    <header class="support-header">
        <h1>Tu Privacidad es <span>Prioridad</span></h1>
        <p>
            Transparencia total en el manejo de tus datos comerciales y
            personales.
        </p>
    </header>

    <div class="privacy-content card">
        <section>
            <div class="sec-header">
                <Lock size={24} />
                <h3>Protección de Datos</h3>
            </div>
            <p>
                Utilizamos protocolos de cifrado de grado bancario (AES-256)
                para proteger tu información personal y detalles de métodos de
                pago en nuestra billetera digital.
            </p>
        </section>

        <section>
            <div class="sec-header">
                <Eye size={24} />
                <h3>Uso de Información</h3>
            </div>
            <p>
                Tus datos son utilizados exclusivamente para el procesamiento de
                pedidos, soporte técnico y, solo si lo autorizas,
                actualizaciones sobre nuevos lanzamientos premium.
            </p>
        </section>

        <section>
            <div class="sec-header">
                <FileText size={24} />
                <h3>Tus Derechos</h3>
            </div>
            <p>
                En cualquier momento puedes ejercer tus derechos de Acceso,
                Rectificación, Cancelación u Oposición (ARCO) contactándonos a
                través de nuestro portal de soporte.
            </p>
        </section>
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
    .support-header h1 span {
        color: var(--primary);
    }
    .privacy-content {
        padding: 4rem;
        display: flex;
        flex-direction: column;
        gap: 3rem;
    }
    .sec-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1rem;
        color: var(--primary);
    }
    .sec-header h3 {
        margin: 0;
    }
    p {
        line-height: 1.8;
        opacity: 0.8;
    }
</style>
