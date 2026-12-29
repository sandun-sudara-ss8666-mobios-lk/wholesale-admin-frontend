export const legacyFeatureFields = {
  quotation_enabled: 'RequestQuotationAvailability',
  store_enabled: 'StoreAvailable',
  verified_badge_enabled: 'VerifiedBadge',
};

export const emptySubscriptionValues = {
  SubscriptionName: '',
  SubscriptionDuration: '',
  SubscriptionPrice: '',
  SetupPrice: '',
  GracePeriod: '',
  RemainderDayCount: '',
  VerifiedBadge: false,
  RequestQuotationAvailability: false,
  StoreAvailable: false,
  IsActive: true,
  IsDefault: false,
  SmsEnabled: false,
  SmsIncludedCredits: '0',
  SmsDisplayText: '',
  SmsBundleTopups: false,
  FeatureAssignments: {},
  FeatureValues: {},
  FeatureDisplayText: {},
};

export const isEnabledValue = (value) =>
  value === true || value === 1 || value === '1' || value === 'Y';

export const getFeatureFormValue = (feature, data) => {
  if (feature.feature_key === 'sms_credits') return Number(data.SmsIncludedCredits);
  const field = legacyFeatureFields[feature.feature_key];
  const rawValue = field ? data[field] : data.FeatureValues?.[feature.id];

  if (feature.value_type === 'boolean') return Boolean(rawValue);
  if (feature.value_type === 'integer') return Number(rawValue);
  if (feature.value_type === 'decimal') return Number(rawValue);
  return rawValue;
};

export const buildFeaturePayload = (features, data) =>
  features
    .filter((feature) => {
      if (feature.feature_key === 'sms_credits') return Boolean(data.SmsEnabled);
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
      display_text: feature.feature_key === 'sms_credits' ? data.SmsDisplayText?.trim() ?? '' : data.FeatureDisplayText?.[feature.id] ?? '',
    }));

export const customFeatures = (features) =>
  features.filter((feature) => !legacyFeatureFields[feature.feature_key]);
