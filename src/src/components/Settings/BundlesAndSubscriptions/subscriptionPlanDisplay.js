const lkrCurrencyFormatter = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatLkrPrice = (price) => {
  if (typeof price !== "number" || !Number.isFinite(price)) return "N/A";

  return lkrCurrencyFormatter.format(price);
};

export const getSubscriptionPriceLabels = (plan) => ({
  monthly: `${formatLkrPrice(plan.monthly_price)} / month`,
  setup: `${formatLkrPrice(plan.setup_price)} one-time setup`,
});

export const getFeatureDisplayText = (feature) => {
  const displayText = feature?.display_text;

  if (typeof displayText === "string" && displayText.trim()) {
    return displayText.trim();
  }

  if (feature?.type === "boolean") {
    const value = feature.value;
    const isTrue =
      value === true ||
      value === 1 ||
      (typeof value === "string" && ["true", "1"].includes(value.toLowerCase()));

    return isTrue ? feature.name : null;
  }

  return `${feature?.name}: ${feature?.value}`;
};

export const getVisiblePlanFeatures = (features = []) =>
  features.map(getFeatureDisplayText).filter(Boolean);

export const normalizeSubscriptionPlan = (plan) => ({
  ...plan,
  title: plan.subscription_name,
  monthly_price: plan.monthly_price ?? plan.price,
  features: plan.features ?? [],
  isBestValue: plan.is_default === "Y",
});

export const normalizeActiveSubscriptionPlans = (plans = []) =>
  plans.filter((plan) => plan.is_active === true).map(normalizeSubscriptionPlan);
