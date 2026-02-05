<script>
    import Navbar from "$lib/components/Navbar.svelte";
    import Footer from "$lib/components/Footer.svelte";
    import Toasts from "$lib/components/Toasts.svelte";
    import CompareBar from "$lib/components/CompareBar.svelte";
    import "../app.css";
    import { onMount } from "svelte";
    import { theme } from "$lib/stores/theme";

    onMount(() => {
        // Hydration logic if needed
    });
</script>

<div class="app-shell" class:dark-mode={$theme === "dark"}>
    <Toasts />
    <Navbar />
    <slot />
    <CompareBar />
    <Footer />
</div>

<style>
    .app-shell {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
    }

    :global(main) {
        flex: 1;
    }
</style>
