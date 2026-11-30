<script lang="ts">
  import { goto } from '$app/navigation';
  import { authClient } from '#lib/auth-client.ts';

  let email = $state('');
  let password = $state('');
  let loading = $state(false);
  let error = $state('');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    loading = true;
    error = '';

    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
    });

    if (signInError) {
      error = signInError.message ?? 'Sign in failed';
      loading = false;
      return;
    }

    goto('/admin');
  }
</script>

<sveltekit:head>
  <title>Sign In</title>
</sveltekit:head>

<h1>Sign In</h1>

<form onsubmit={handleSubmit}>
  <label for="email">Email</label>
  <input type="email" name="email" id="email" bind:value={email} required />

  <label for="password">Password</label>
  <input type="password" name="password" id="password" bind:value={password} required />

  {#if error}
    <p role="alert">{error}</p>
  {/if}

  <button type="submit" disabled={loading} aria-busy={loading}>Sign In</button>
</form>

<p>
  <a href="/signup">Create an account</a>
</p>

<style>
  form {
    display: flex;
    flex-direction: column;
    width: 300px;
  }

  form > * {
    margin: 0.5rem 0;
  }

  [role='alert'] {
    color: #b00;
  }
</style>
