<script lang="ts">
  import { goto } from '$app/navigation';
  import { authClient } from '#lib/auth-client.ts';

  let name = $state('');
  let email = $state('');
  let password = $state('');
  let loading = $state(false);
  let error = $state('');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    loading = true;
    error = '';

    const { error: signUpError } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    if (signUpError) {
      error = signUpError.message ?? 'Sign up failed';
      loading = false;
      return;
    }

    goto('/admin');
  }
</script>

<sveltekit:head>
  <title>Sign Up</title>
</sveltekit:head>

<h1>Sign Up</h1>

<form onsubmit={handleSubmit}>
  <label for="name">Name</label>
  <input type="text" name="name" id="name" bind:value={name} required />

  <label for="email">Email</label>
  <input type="email" name="email" id="email" bind:value={email} required />

  <label for="password">Password</label>
  <input type="password" name="password" id="password" bind:value={password} required />

  {#if error}
    <p role="alert">{error}</p>
  {/if}

  <button type="submit" disabled={loading} aria-busy={loading}>Sign Up</button>
</form>

<p>
  <a href="/login">Already have an account? Sign in</a>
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
