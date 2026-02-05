<footer class="footer">
    <div class="container grid grid-cols-3 footer-grid">
        <div class="footer-brand">
            <h2 class="logo">CELL<span>STORE</span></h2>
            <p>La vanguardia tecnológica en la palma de tu mano. Diseño minimalista, potencia máxima.</p>
        </div>
        <div class="footer-links">
            <h4>Navegación</h4>
            <a href="/">Inicio</a>
            <a href="/products">Catálogo</a>
            <a href="/cart">Carrito</a>
        </div>
        <div class="footer-links">
            <h4>Soporte</h4>
            <a href="#">Contacto</a>
            <a href="#">Garantía</a>
            <a href="#">Privacidad</a>
        </div>
    </div>
    <div class="footer-bottom">
        <p>&copy; 2026 CellStore Pro. Hecho con SvelteKit.</p>
    </div>
</footer>

<style>
    .footer {
        margin-top: 5rem;
        padding: 4rem 0 2rem;
        background: #f8f9fa;
        border-top: 1px solid var(--border-light);
    }

    :global(.dark-mode) .footer {
        background: #0a0a0a;
        border-color: var(--border-dark);
    }

    .footer-grid { gap: 4rem; }

    h4 {
        margin-bottom: 1.5rem;
        font-weight: 800;
        text-transform: uppercase;
        font-size: 0.9rem;
        letter-spacing: 1px;
    }

    .footer-links {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
    }

    .footer-links a { font-size: 0.95rem; opacity: 0.8; }
    .footer-links a:hover { opacity: 1; color: var(--primary); transform: translateX(5px); }

    .footer-bottom {
        text-align: center;
        margin-top: 4rem;
        padding-top: 2rem;
        border-top: 1px solid rgba(0,0,0,0.05);
        font-size: 0.85rem;
        opacity: 0.6;
    }

    :global(.dark-mode) .footer-bottom { border-color: rgba(255,255,255,0.05); }

    .logo { font-size: 1.5rem; font-weight: 900; margin-bottom: 1rem; color: var(--primary); }
    .logo span { color: var(--text-light); }
    :global(.dark-mode) .logo span { color: var(--text-dark); }
</style>
