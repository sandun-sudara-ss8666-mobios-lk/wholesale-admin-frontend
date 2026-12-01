export const legacyFeatureFields = {
  product_limit: 'ProductCount',
  service_limit: 'ServiceCount',
  featured_product_limit: 'FeaturedProductCount',
  new_product_limit: 'NewArrivalProductCount',
  banner_limit: 'BannerCount',
  quotation_enabled: 'RequestQuotationAvailability',
  store_enabled: 'StoreAvailable',
  verified_badge_enabled: 'VerifiedBadge',
};

export const emptySubscriptionValues = {
  SubscriptionName: '',
  SubscriptionDuration: '',
  SubscriptionPrice: '',
  SetupPrice: '',
  ProductCount: '',
  ServiceCount: '',
  BannerCount: '',
  FeaturedProductCount: '',
  GracePeriod: '',
  RemainderDayCount: '',
  NewArrivalProductCount: '',
  VerifiedBadge: false,
  RequestQuotationAvailability: false,
  StoreAvailable: false,
  IsActive: true,
  IsDefault: false,
  FeatureAssignments: {},
  FeatureValues: {},
  FeatureDisplayText: {},
};

export const isEnabledValue = (value) =>
  value === true || value === 1 || value === '1' || value === 'Y';

export const getFeatureFormValue = (feature, data) => {
  const field = legacyFeatureFields[feature.feature_key];
  const rawValue = field ? data[field] : data.FeatureValues?.[feature.id];

  if (feature.value_type === 'boolean') return Boolean(rawValue);
  if (feature.value_type === 'integer') return Number.parseInt(rawValue, 10);
  if (feature.value_type === 'decimal') return Number(rawValue);
  return rawValue;
};

export const buildFeaturePayload = (features, data) =>
  features
    .filter((feature) => {
      if (data.FeatureAssignments) {
        return (
          Boolean(legacyFeatureFields[feature.feature_key]) ||
          Boolean(data.FeatureAssignments[feature.id])
        );
      }

      const field = legacyFeatureFields[feature.feature_key];
      const value = field ? data[field] : data.FeatureValues?.[feature.id];
      return value !== undefined && value !== null && value !== '';
    })
    .map((feature) => ({
      feature_id: feature.id,
      value: getFeatureFormValue(feature, data),
      display_text: data.FeatureDisplayText?.[feature.id] ?? '',
    }));

export const customFeatures = (features) =>
  features.filter((feature) => !legacyFeatureFields[feature.feature_key]);
