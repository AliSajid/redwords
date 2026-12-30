import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import { auth } from '#lib/server/auth.ts';

export const handle = async ({ event, resolve }) => {
  const session = await auth.api.getSession({
    headers: event.request.headers,
  });

  event.locals.session = session?.session ?? null;
  event.locals.user = session?.user ?? null;

  if (event.route.id?.startsWith('/admin') && event.locals.user?.role !== 'admin') {
    return new Response(null, {
      status: 303,
      headers: { location: '/login' },
    });
  }

  return svelteKitHandler({ auth, event, resolve, building });
};
