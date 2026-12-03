import { getBackendConfig } from './supabase/config';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export const requestQuote = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    contactName: z.string().trim().min(2).max(120),
    contact: z.string().trim().min(5).max(160),
    vehicle: z.string().trim().min(3).max(160),
    need: z.string().trim().min(5).max(1500),
  }))
  .handler(async ({ data }) => {
    const { url, key } = getBackendConfig();
    if (!url || !key) throw new Error('Catálogo no disponible');
    const client = createClient<Database>(url, key, { auth: { persistSession: false }, global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } } });
    const { data: catalog, error } = await client.from('products').select('id,name,brand,cat,cars,price,stock');
    if (error || !catalog) throw new Error('No se pudo cargar el catálogo');
    const { buildQuote } = await import('./cdc-ai/quote.server');
    return buildQuote(data, catalog);
  });
