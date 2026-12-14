import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogListingChanges, catalogProductDetails, masterProductChanges } from '../src/pages/Vendor/AddNewProduct/catalogProductDetails.js';

const fields = {
  productName: 'Shirt', shortDescription: 'Cotton', description: 'Long description',
  thumbnail: 'front.jpg', productImages: ['back.jpg'], unitPrice: '1,290.50',
  CurrentStockQty: '9', category: { value: 2, label: 'Clothes' }, brand: { value: 3, label: 'Example' },
};

test('vendor payload contains only the approved product fields', () => {
  assert.deepEqual(catalogListingChanges(fields), {
    title: 'Shirt', shortDescription: 'Cotton', description: 'Long description',
    images: ['front.jpg', 'back.jpg'], sellingPrice: 1290.5,
  });
});

test('the full product form restores master defaults and live stock', () => {
  const product = masterProductChanges(fields);
  const details = catalogProductDetails({ ...product, stock: 4 });
  assert.equal(details.current_stock, 4);
  assert.equal(details.short_description, 'Cotton');
  assert.equal(details.description, 'Long description');
  assert.deepEqual(details.brand, { id: 3, name: 'Example' });
  assert.equal(details.thumbnail, 'front.jpg');
  assert.deepEqual(details.image, [{ name: 'back.jpg' }]);
});

test('physical product fields are validated without a type selection', async () => {
  const { combinedProductSchema } = await import('../src/schema/AddProduct/combinedProductSchema.js');
  for (const field of ['brand', 'unit', 'MinimumOrderQty', 'CurrentStockQty', 'ShippingMethod']) {
    await assert.rejects(combinedProductSchema.validateAt(field, {}), { name: 'ValidationError' });
  }
  await combinedProductSchema.validateAt('ShippingCost', { ShippingMethod: ['PickupAvailable'] });
  await assert.rejects(combinedProductSchema.validateAt('ShippingCost', { ShippingMethod: ['ShippingAvailable'] }));
});
