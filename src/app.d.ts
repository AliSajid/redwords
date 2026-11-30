// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
import type { AuthSession, AuthUser } from '#lib/server/auth.ts';
import 'unplugin-icons/types/svelte';
import '@sveltejs/adapter-cloudflare';
declare global {
  namespace App {
    // interface Error {}
    interface Locals {
      session: AuthSession | null;
      user: AuthUser | null;
    }
    // interface PageData {}
    // interface Platform {}
  }
}

export {};
