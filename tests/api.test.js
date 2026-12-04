import { describe, it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { BASE, post, del, getOne, valid } from './helpers.js';

describe('seed data', () => {
  it('contains the 10 baseline laptops: 4 Dell, 4 Lenovo, 2 Acer', async () => {
    const items = await (await fetch(`${BASE}/api/products`)).json();
    const seedModels = [
      ['Dell', 'XPS 13'], ['Dell', 'XPS 15'], ['Dell', 'Inspiron 15'], ['Dell', 'Latitude 7440'],
      ['Lenovo', 'ThinkPad X1 Carbon'], ['Lenovo', 'ThinkPad T14'], ['Lenovo', 'IdeaPad 5'], ['Lenovo', 'Legion 5'],
      ['Acer', 'Aspire 5'], ['Acer', 'Swift 3'],
    ];
    for (const [brand, model] of seedModels) {
      expect(items.some((item) => item.brand === brand && item.model === model)).toBe(true);
    }
  });
});

describe('CRUD', () => {
  it('create -> read -> update -> delete', async () => {
    // Create
    const created = await post(valid());
    expect(created.status).toBe(201);
    const { id } = await created.json();

    // Data exists in the database
    const read = await (await getOne(id)).json();
    expect(read).toMatchObject({ brand: 'TestBrand', model: 'Test Model', price: 999 });

    // Update
    const upd = await fetch(`${BASE}/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(valid({ model: 'Changed', price: 123.45 })),
    });
    expect(upd.status).toBe(200);
    const after = await (await getOne(id)).json();
    expect(after.model).toBe('Changed');
    expect(after.price).toBe(123.45);

    // Delete
    expect((await del(id)).status).toBe(200);
    expect((await getOne(id)).status).toBe(404);
  });

  it('deleting a missing product returns 404', async () => {
    expect((await del('doesnotexist1')).status).toBe(404);
  });

  it('updating a missing product returns 404', async () => {
    const res = await fetch(`${BASE}/api/products/doesnotexist1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(valid()),
    });
    expect(res.status).toBe(404);
  });

  it('uploads and persists a supported product photo', async () => {
    const bytes = await readFile(new URL('../public/laptops/dell-xps-13.jpg', import.meta.url));
    const form = new FormData();
    for (const [key, value] of Object.entries(valid())) form.set(key, String(value));
    form.set('image', new File([bytes], 'test-laptop.jpg', { type: 'image/jpeg' }));

    const response = await fetch(`${BASE}/api/products`, { method: 'POST', body: form });
    expect(response.status).toBe(201);
    const created = await response.json();
    try {
      const stored = await (await getOne(created.id)).json();
      expect(stored.image).toBeTruthy();
      const pbUrl = process.env.POCKETBASE_URL || 'http://127.0.0.1:8090';
      const file = await fetch(`${pbUrl}/api/files/products/${stored.id}/${encodeURIComponent(stored.image)}`);
      expect(file.status).toBe(200);
    } finally {
      await del(created.id);
    }
  });

  it('rejects an unsupported product photo type', async () => {
    const form = new FormData();
    for (const [key, value] of Object.entries(valid())) form.set(key, String(value));
    form.set('image', new File(['not an image'], 'laptop.gif', { type: 'image/gif' }));

    const response = await fetch(`${BASE}/api/products`, { method: 'POST', body: form });
    expect(response.status).toBe(400);
    expect((await response.json()).errors).toContain('Choose a JPG, PNG or WebP image up to 5 MB.');
  });
});
