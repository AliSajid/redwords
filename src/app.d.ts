// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
import type { Session, User } from 'better-auth';
import 'unplugin-icons/types/svelte';
import '@sveltejs/adapter-cloudflare';
declare global {
  namespace App {
    // interface Error {}
    interface Locals {
      session: Session | null;
      user: User | null;
    }
    // interface PageData {}
    // interface Platform {}
  }
}

export {};
