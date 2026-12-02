import { Platform } from "react-native";
import Purchases, { LOG_LEVEL, PACKAGE_TYPE } from "react-native-purchases";
import { canUseProCheckout } from "../engine/subscriptionPolicy";

export const PRO_ENTITLEMENT_ID = "fishit_pro";
export const PRO_MONTHLY_PRODUCT_ID = "fishit_pro_monthly";

const API_KEYS = {
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY,
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY
};

let configured = false;
let activeAppUserId = null;

export function isSubscriptionSdkConfigured() {
  return Platform.OS !== "web" && Boolean(API_KEYS[Platform.OS]);
}

export function hasProEntitlement(customerInfo) {
  return Boolean(customerInfo?.entitlements?.active?.[PRO_ENTITLEMENT_ID]);
}

export async function configureSubscriptions(appUserId = null, ageGroup = null) {
  if (!canUseProCheckout(ageGroup)) {
    return { configured: false, isPro: false, customerInfo: null, adultProfileRequired: true };
  }

  const apiKey = API_KEYS[Platform.OS];
  if (!apiKey || Platform.OS === "web") {
    return { configured: false, isPro: false, customerInfo: null, adultProfileRequired: false };
  }

  if (!configured) {
    if (__DEV__) await Purchases.setLogLevel(LOG_LEVEL.WARN);
    Purchases.configure({
      apiKey,
      ...(appUserId ? { appUserID: appUserId } : {})
    });
    configured = true;
    activeAppUserId = appUserId || null;
  } else if (appUserId && appUserId !== activeAppUserId) {
    await Purchases.logIn(appUserId);
    activeAppUserId = appUserId;
  } else if (!appUserId && activeAppUserId) {
    await Purchases.logOut();
    activeAppUserId = null;
  }

  const customerInfo = await Purchases.getCustomerInfo();
  return {
    configured: true,
    isPro: hasProEntitlement(customerInfo),
    customerInfo
  };
}

export function addSubscriptionListener(listener) {
  Purchases.addCustomerInfoUpdateListener(listener);
  return () => Purchases.removeCustomerInfoUpdateListener(listener);
}

export async function getProMonthlyPackage() {
  if (!configured) throw new Error("Fish_It Pro billing is not configured for this adult profile yet.");
  const offerings = await Purchases.getOfferings();
  const current = offerings.current;
  if (!current) throw new Error("The Fish_It Pro offer is not available in the store yet.");

  const monthly = current.availablePackages.find((item) =>
    item.packageType === PACKAGE_TYPE.MONTHLY ||
    item.product?.identifier === PRO_MONTHLY_PRODUCT_ID
  );
  if (!monthly) throw new Error("Create the fishit_pro_monthly subscription and attach it to the current RevenueCat offering.");
  return monthly;
}

export async function getProMonthlyPrice() {
  const monthly = await getProMonthlyPackage();
  return monthly.product?.priceString || null;
}

export async function purchaseProMonthly() {
  const monthly = await getProMonthlyPackage();
  const result = await Purchases.purchasePackage(monthly);
  return {
    customerInfo: result.customerInfo,
    isPro: hasProEntitlement(result.customerInfo),
    priceString: monthly.product?.priceString || null
  };
}

export async function restoreProPurchases() {
  if (!configured) throw new Error("Fish_It Pro billing is not configured yet.");
  const customerInfo = await Purchases.restorePurchases();
  return { customerInfo, isPro: hasProEntitlement(customerInfo) };
}
