<script>
    import { User, Mail, Lock, ArrowRight, LogIn } from "lucide-svelte";
    import { fade, fly } from "svelte/transition";

    let username = "";
    let email = "";
    let password = "";
    let error = "";
    let success = "";
    let loading = false;

    async function handleRegister() {
        if (!username || !email || !password) return;
        loading = true;
        error = "";
        success = "";

        try {
            const res = await fetch("http://localhost:3000/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password }),
            });

            const data = await res.json();
            if (res.ok) {
                success = "Registro exitoso. Redirigiendo al login...";
                setTimeout(() => (window.location.href = "/login"), 2500);
            } else {
                error = data.message;
            }
        } catch (err) {
            error = "Error al conectar con el servidor.";
        } finally {
            loading = false;
        }
    }
</script>

<svelte:head>
    <title>Registro | CellStore Pro</title>
</svelte:head>

<div class="auth-page container small">
    <div class="auth-card card" in:fly={{ y: 30, duration: 600 }}>
        <header>
            <div class="icon-box"><User size={32} /></div>
            <h1>Únete a la <span>Elite</span></h1>
            <p>Crea tu cuenta para acceder a ofertas exclusivas.</p>
        </header>

        <form on:submit|preventDefault={handleRegister}>
            <div class="form-group">
                <label for="username">Usuario</label>
                <div class="input-wrapper">
                    <User size={18} />
                    <input
                        type="text"
                        id="username"
                        bind:value={username}
                        placeholder="Elige un alias"
                        required
                    />
                </div>
            </div>

            <div class="form-group">
                <label for="email">Email</label>
                <div class="input-wrapper">
                    <Mail size={18} />
                    <input
                        type="email"
                        id="email"
                        bind:value={email}
                        placeholder="tu@correo.com"
                        required
                    />
                </div>
            </div>

            <div class="form-group">
                <label for="password">Contraseña</label>
                <div class="input-wrapper">
                    <Lock size={18} />
                    <input
                        type="password"
                        id="password"
                        bind:value={password}
                        placeholder="••••••••"
                        required
                    />
                </div>
            </div>

            {#if error}
                <p class="error-msg" transition:fade>{error}</p>
            {/if}

            {#if success}
                <p class="success-msg" transition:fade>{success}</p>
            {/if}

            <button type="submit" class="register-btn" disabled={loading}>
                {#if loading}
                    Registrando...
                {:else}
                    Crear Cuenta <ArrowRight size={20} />
                {/if}
            </button>
        </form>

        <footer class="auth-footer">
            <p>¿Ya tienes una cuenta?</p>
            <a href="/login" class="alt-link"
                ><LogIn size={16} /> Iniciar sesión</a
            >
        </footer>
    </div>
</div>

<style>
    .auth-page {
        padding: 6rem 0;
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 80vh;
    }

    .small {
        max-width: 500px;
    }

    .auth-card {
        padding: 4rem;
        width: 100%;
        border: 2px solid var(--primary);
    }

    header {
        text-align: center;
        margin-bottom: 3rem;
    }
    .icon-box {
        width: 70px;
        height: 70px;
        background: var(--primary);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1.5rem;
    }

    h1 {
        font-size: 2rem;
        font-weight: 800;
        margin-bottom: 0.5rem;
    }
    h1 span {
        color: var(--primary);
    }
    header p {
        opacity: 0.6;
        font-size: 0.9rem;
    }

    .form-group {
        margin-bottom: 1.5rem;
    }
    .form-group label {
        display: block;
        font-size: 0.8rem;
        font-weight: 700;
        text-transform: uppercase;
        margin-bottom: 0.5rem;
        opacity: 0.6;
    }

    .input-wrapper {
        position: relative;
    }
    .input-wrapper :global(svg) {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        opacity: 0.4;
    }
    .input-wrapper input {
        padding-left: 3rem;
    }

    .error-msg {
        color: #e74c3c;
        font-size: 0.85rem;
        font-weight: 700;
        margin-bottom: 1rem;
        text-align: center;
    }
    .success-msg {
        color: #27ae60;
        font-size: 0.85rem;
        font-weight: 700;
        margin-bottom: 1rem;
        text-align: center;
    }

    .register-btn {
        width: 100%;
        padding: 1.2rem;
        justify-content: center;
        font-size: 1rem;
    }

    .auth-footer {
        margin-top: 3rem;
        text-align: center;
        border-top: 1px solid var(--border-light);
        padding-top: 2rem;
    }
    .auth-footer p {
        font-size: 0.9rem;
        opacity: 0.6;
        margin-bottom: 0.5rem;
    }
    .alt-link {
        color: var(--primary);
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.9rem;
    }
</style>
