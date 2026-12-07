import Charts from '@/components/Charts';
import { getCachedProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  let products = [];
  let loadError = false;
  try {
    products = await getCachedProducts();
  } catch {
    loadError = true;
  }

  // Count laptops per brand
  const counts = {};
  for (const p of products) counts[p.brand] = (counts[p.brand] || 0) + 1;

  return (
    <>
      <h1>Admin: Stock by Brand</h1>
      <p>Total products: {products.length}</p>
      {loadError ? (
        <p role="alert">Could not load stock data. Check that PocketBase is running and try again.</p>
      ) : (
        <Charts counts={counts} />
      )}
    </>
  );
}
