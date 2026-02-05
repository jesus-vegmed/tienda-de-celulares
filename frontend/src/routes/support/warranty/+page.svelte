<script>
    import { ShieldCheck, Truck, Clock } from "lucide-svelte";
    import { fade } from "svelte/transition";
</script>

<svelte:head>
    <title>Garantía y Devoluciones | CellStore Pro</title>
</svelte:head>

<div class="support-page container small" in:fade>
    <header class="support-header">
        <h1>Garantía <span>Empresarial</span></h1>
        <p>
            Tu inversión está protegida por nuestra política de soporte total.
        </p>
    </header>

    <div class="warranty-content">
        <div class="policy-card card">
            <ShieldCheck size={48} />
            <h3>Garantía de 12 Meses</h3>
            <p>
                Todos nuestros equipos cuentan con una garantía contra defectos
                de fábrica válida por un año natural a partir de la fecha de
                entrega.
            </p>
        </div>

        <div class="policy-card card">
            <Clock size={48} />
            <h3>Soporte Express</h3>
            <p>
                Si tu equipo presenta fallas en los primeros 30 días, realizamos
                un cambio físico inmediato sin preguntas.
            </p>
        </div>

        <div class="policy-card card">
            <Truck size={48} />
            <h3>Logística Reversa</h3>
            <p>
                Nosotros cubrimos los gastos de envío para cualquier trámite de
                garantía dentro del territorio nacional.
            </p>
        </div>
    </div>

    <section class="details card" style="margin-top: 4rem;">
        <h3>¿Cómo solicitar una garantía?</h3>
        <ol>
            <li>
                Contacta a nuestro equipo vía el formulario de contacto o email.
            </li>
            <li>
                Adjunta tu número de pedido y una breve descripción del
                problema.
            </li>
            <li>Recibirás una guía de envío prepagada en menos de 24 horas.</li>
            <li>
                Una vez recibido el equipo, nuestro laboratorio lo dictaminará
                en 48 horas.
            </li>
        </ol>
    </section>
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
    .warranty-content {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2rem;
    }
    .policy-card {
        text-align: center;
        padding: 3rem 2rem;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.5rem;
    }
    .policy-card h3 {
        color: var(--primary);
    }
    .details {
        padding: 3rem;
    }
    .details ol {
        margin-top: 2rem;
        padding-left: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
</style>
