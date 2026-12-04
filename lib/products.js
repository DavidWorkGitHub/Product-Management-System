import { unstable_cache } from 'next/cache';
import { getPb } from '@/lib/pb';

// Cache the PocketBase query for one minute and invalidate it after CRUD changes.
export const getCachedProducts = unstable_cache(
  async () => getPb().collection('products').getFullList({ sort: 'brand,model' }),
  ['products-list'],
  { revalidate: 60, tags: ['products'] },
);
