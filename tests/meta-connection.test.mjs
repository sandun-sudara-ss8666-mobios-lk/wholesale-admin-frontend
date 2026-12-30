import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FACEBOOK_MARKETPLACE_CREATE_URL,
  buildMarketplaceListingDraft,
  extractApiErrorMessage,
  formatDisplayPriceWithCurrency,
  formatMarketplacePriceInput,
  formatMetaTimestamp,
  getDefaultSelectedPageId,
  getImageDownloadFilename,
  indexPostsByProductId,
  isMainVendorOwner,
  isMetaAuthInvalidError,
  isPageSelectable,
  isSafeExternalAuthUrl,
  isTokenExpired,
  parseMetaCallbackParams,
  stripHtmlForSocialText,
} from '../src/utils/metaConnection.js';

test('isMainVendorOwner allows only role=vendor with roleType=vendor', () => {
  assert.equal(isMainVendorOwner({ id: 7, role: 'vendor', roleType: 'vendor' }), true);
  assert.equal(isMainVendorOwner({ id: 22, role: 'vendor', roleType: 'sub-vendor' }), false);
  assert.equal(isMainVendorOwner({ id: 7, role: 'vendor', roleType: 'main-vendor' }), false);
  assert.equal(isMainVendorOwner({ id: 1, role: 'admin', roleType: 'admin' }), false);
  assert.equal(isMainVendorOwner({ id: 2, role: 'admin', roleType: 'sub-admin' }), false);
  assert.equal(isMainVendorOwner({ id: 7, role: 'vendor' }), false);
  assert.equal(isMainVendorOwner(null), false);
});

test('parseMetaCallbackParams parses connected, cancelled, and error callback states', () => {
  assert.equal(parseMetaCallbackParams(new URLSearchParams('')), null);
  assert.equal(parseMetaCallbackParams(new URLSearchParams('foo=bar')), null);

  const connected = parseMetaCallbackParams(
    new URLSearchParams('meta_status=connected')
  );
  assert.equal(connected.status, 'connected');
  assert.equal(connected.severity, 'success');

  const cancelled = parseMetaCallbackParams(
    new URLSearchParams('meta_status=cancelled')
  );
  assert.equal(cancelled.status, 'cancelled');
  assert.equal(cancelled.severity, 'warning');

  const missingPerms = parseMetaCallbackParams(
    new URLSearchParams(
      'meta_status=error&meta_error=missing_permissions&missing=pages_read_engagement%2Cpages_manage_posts'
    )
  );
  assert.equal(missingPerms.status, 'error');
  assert.equal(missingPerms.code, 'missing_permissions');
  assert.deepEqual(missingPerms.missingPermissions, [
    'pages_read_engagement',
    'pages_manage_posts',
  ]);
  assert.match(missingPerms.message, /pages_read_engagement, pages_manage_posts/);

  const expiredState = parseMetaCallbackParams(
    new URLSearchParams('meta_status=error&meta_error=invalid_or_expired_state')
  );
  assert.equal(expiredState.status, 'error');
  assert.equal(expiredState.code, 'invalid_or_expired_state');
  assert.match(expiredState.message, /expired/i);

  const unknown = parseMetaCallbackParams(
    new URLSearchParams('meta_status=error&meta_error=unexpected_code')
  );
  assert.equal(unknown.status, 'error');
  assert.match(unknown.message, /unexpected_code/);
});

test('isSafeExternalAuthUrl permits http/https URLs and blocks unsafe schemes', () => {
  assert.equal(
    isSafeExternalAuthUrl('https://www.facebook.com/v27.0/dialog/oauth?client_id=123'),
    true
  );
  assert.equal(isSafeExternalAuthUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalAuthUrl('data:text/html,hi'), false);
  assert.equal(isSafeExternalAuthUrl('not-a-url'), false);
  assert.equal(isSafeExternalAuthUrl(''), false);
});

test('page eligibility and default selection respect CREATE_CONTENT and vendor exclusivity', () => {
  const pages = [
    {
      id: 'p1',
      name: 'No Permission Page',
      canCreateContent: false,
      isSelected: false,
      connectedToOtherVendor: false,
    },
    {
      id: 'p2',
      name: 'Taken Page',
      canCreateContent: true,
      isSelected: false,
      connectedToOtherVendor: true,
    },
    {
      id: 'p3',
      name: 'Eligible Store Page',
      canCreateContent: true,
      isSelected: false,
      connectedToOtherVendor: false,
    },
  ];

  assert.equal(isPageSelectable(pages[0]), false);
  assert.equal(isPageSelectable(pages[1]), false);
  assert.equal(isPageSelectable(pages[2]), true);
  assert.equal(getDefaultSelectedPageId(pages), 'p3');

  const twoEligible = [
    ...pages,
    {
      id: 'p4',
      name: 'Second Eligible Page',
      canCreateContent: true,
      isSelected: false,
      connectedToOtherVendor: false,
    },
  ];
  assert.equal(getDefaultSelectedPageId(twoEligible), '');

  const withSelected = twoEligible.map((p) =>
    p.id === 'p4' ? { ...p, isSelected: true } : p
  );
  assert.equal(getDefaultSelectedPageId(withSelected), 'p4');
});

test('API error extraction, token expiry, and timestamp helpers handle edge cases', () => {
  assert.equal(
    extractApiErrorMessage({ response: { data: { message: ['pageId is required'] } } }),
    'pageId is required'
  );
  assert.equal(
    extractApiErrorMessage({ response: { data: { message: 'Already linked' } } }),
    'Already linked'
  );
  assert.equal(extractApiErrorMessage({}, 'Fallback'), 'Fallback');

  assert.equal(isMetaAuthInvalidError({ response: { status: 401 } }), true);
  assert.equal(isMetaAuthInvalidError({ response: { status: 409 } }), false);

  assert.equal(isTokenExpired('2026-01-01T00:00:00Z', Date.parse('2026-02-01T00:00:00Z')), true);
  assert.equal(isTokenExpired('2026-03-01T00:00:00Z', Date.parse('2026-02-01T00:00:00Z')), false);
  assert.equal(isTokenExpired(null), false);

  assert.equal(formatMetaTimestamp(null), null);
  assert.equal(formatMetaTimestamp('bad-date'), null);
  assert.ok(formatMetaTimestamp('2026-12-30T10:00:00.000Z'));
});

test('Marketplace draft builder strips HTML, formats price, builds vendor storefront link for published items, and indexes posts', () => {
  assert.equal(
    FACEBOOK_MARKETPLACE_CREATE_URL,
    'https://www.facebook.com/marketplace/create/item'
  );
  assert.equal(
    stripHtmlForSocialText('<p>Fresh <strong>Ceylon</strong>&nbsp;Tea</p><li>100g</li>'),
    'Fresh Ceylon Tea\n100g'
  );
  assert.equal(formatMarketplacePriceInput(2500), '2500');
  assert.equal(formatMarketplacePriceInput(2500.5), '2500.50');
  assert.equal(formatMarketplacePriceInput(''), '');
  assert.equal(formatDisplayPriceWithCurrency(2500, 'LKR'), 'LKR 2,500.00');

  const buildUrl = (slug, path) => `https://${slug}.store.example.test/${path}`;
  const publishedDraft = buildMarketplaceListingDraft({
    product: {
      listingId: 'prod-uuid-1',
      listingSlug: 'product-prod-uuid-1',
      title: 'Ceylon Tea',
      sellingPrice: 2500,
      priceCurrency: 'LKR',
      description: '<p>Organic highland leaves</p>',
      published: true,
      images: ['https://cdn.example.test/tea.png', '/no-image.png'],
    },
    shopSlug: 'kavya-store',
    buildStorefrontUrl: buildUrl,
  });

  assert.deepEqual(publishedDraft, {
    title: 'Ceylon Tea',
    priceInput: '2500',
    formattedPrice: 'LKR 2,500.00',
    currency: 'LKR',
    description: 'Organic highland leaves',
    images: ['https://cdn.example.test/tea.png'],
    primaryImageUrl: 'https://cdn.example.test/tea.png',
    storefrontUrl:
      'https://kavya-store.store.example.test/products/product-prod-uuid-1/prod-uuid-1',
  });

  const draftUnpublished = buildMarketplaceListingDraft({
    product: {
      listingId: 'prod-uuid-2',
      title: 'Draft Tea',
      sellingPrice: 1500,
      published: false,
      images: [],
    },
    shopSlug: 'kavya-store',
    buildStorefrontUrl: buildUrl,
  });
  assert.equal(draftUnpublished.storefrontUrl, '');

  assert.equal(
    getImageDownloadFilename('Ceylon Tea (100g)', 'https://cdn.example.test/img.webp?v=1'),
    'ceylon-tea-100g.webp'
  );

  const indexed = indexPostsByProductId([
    { productId: 'p1', status: 'POSTED', fbPostId: 'fb_1' },
    { productId: 'p2', status: 'FAILED', errorMessage: 'Err' },
  ]);
  assert.equal(indexed.p1.fbPostId, 'fb_1');
  assert.equal(indexed.p2.status, 'FAILED');
});
