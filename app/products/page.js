import ProductCatalogue from '@/components/ProductCatalogue';
import { getPb } from '@/lib/pb';
import { getCachedProducts } from '@/lib/products';

async function getProducts() {
  try {
    return await getCachedProducts();
  } catch {
    return null;
  }
}

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <>
      <h1>Products</h1>
      {Array.isArray(products) ? (
        <ProductCatalogue products={products.map(p => ({ ...p, imageUrl: p.image ? getPb().files.getURL(p, p.image) : '' }))} />
      ) : (
        <p role="alert">Could not load products. Please refresh to try again.</p>
      )}
    </>
  );
}
