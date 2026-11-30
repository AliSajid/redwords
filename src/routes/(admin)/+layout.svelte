<script lang="ts">
  import { goto } from '$app/navigation';
  import Footer from '#lib/components/Footer.svelte';
  import Header from '#lib/components/Header.svelte';
  import { authClient } from '#lib/auth-client.ts';
  interface Props {
    children?: import('svelte').Snippet;
  }

  let { children }: Props = $props();

  let loggingOut = $state(false);

  async function handleLogout() {
    loggingOut = true;
    await authClient.signOut();
    goto('/');
  }
</script>

<Header />
<div class="container-fluid">
  <aside>
    <h3>Admin</h3>
    <nav>
      <ul>
        <li><a href="/admin">Home</a></li>
        <li><a href="/admin/words">Current Words</a></li>
        <li><a href="/admin/words/new">Add Words</a></li>
      </ul>
    </nav>
    <button type="button" onclick={handleLogout} disabled={loggingOut} aria-busy={loggingOut}> Sign Out </button>
  </aside>
  <main>
    {@render children?.()}
  </main>
</div>
<Footer />

<style>
  .container-fluid {
    display: flex;
    height: 100%;
  }
  aside {
    width: 20%;
    padding: 1rem;
    flex-grow: 1;
  }

  main {
    width: 80%;
    padding: 1rem;
    flex-grow: 1;
  }

  li {
    padding: 1rem;
    border-bottom: 1px solid #ccc;
  }

  li:first-child {
    border-top: 1px solid #ccc;
  }
</style>
