import { onMounted, readonly, ref } from 'vue'
import { revenueCatService, PackageType } from '@/services/revenuecat'

export type PlanKey = 'monthly' | 'annual' | 'lifetime'

export interface DynamicPlanPrice {
  key: PlanKey
  formattedPrice: string
  numeric: number
  currency: string
  title: string
  description: string | null
  periodCaption: string
}

const DEFAULT_FALLBACK_PRICES: Record<PlanKey, DynamicPlanPrice> = {
  monthly: {
    key: 'monthly',
    formattedPrice: '€14.99',
    numeric: 14.99,
    currency: 'EUR',
    title: 'Monthly Subscription',
    description: null,
    periodCaption: '/ month',
  },
  annual: {
    key: 'annual',
    formattedPrice: '€99.99',
    numeric: 99.99,
    currency: 'EUR',
    title: 'Yearly Subscription',
    description: null,
    periodCaption: '/ year',
  },
  lifetime: {
    key: 'lifetime',
    formattedPrice: '€299.99',
    numeric: 299.99,
    currency: 'EUR',
    title: 'Lifetime Access',
    description: null,
    periodCaption: 'one-time',
  },
}

const pricingPlans = ref<Record<PlanKey, DynamicPlanPrice>>({ ...DEFAULT_FALLBACK_PRICES })
const isLoading = ref(true)
const hasLoaded = ref(false)
const loadError = ref<Error | null>(null)

export async function fetchRevenueCatPricing(): Promise<Record<PlanKey, DynamicPlanPrice>> {
  if (hasLoaded.value) {
    return pricingPlans.value
  }

  if (!revenueCatService.isSupported()) {
    isLoading.value = false
    return pricingPlans.value
  }

  try {
    isLoading.value = true
    const offerings = await revenueCatService.getOfferings()
    const currentOffering = offerings?.current

    if (!currentOffering) {
      isLoading.value = false
      return pricingPlans.value
    }

    const updated: Record<PlanKey, DynamicPlanPrice> = { ...pricingPlans.value }

    for (const pkg of currentOffering.availablePackages) {
      const product = pkg.product ?? pkg.rcBillingProduct
      if (!product?.currentPrice) continue

      const formattedPrice = product.currentPrice.formattedPrice
      const numeric =
        typeof product.currentPrice.amount === 'number'
          ? product.currentPrice.amount / 100
          : typeof product.currentPrice.amountMicros === 'number'
            ? product.currentPrice.amountMicros / 1000000
            : 0

      const currency = product.currentPrice.currency || 'EUR'
      const title = product.title || product.displayName || ''
      const description = product.description || null

      const idLower = pkg.identifier.toLowerCase()

      if (
        pkg.packageType === PackageType.Monthly ||
        idLower.includes('month') ||
        idLower.includes('p1m')
      ) {
        updated.monthly = {
          key: 'monthly',
          formattedPrice,
          numeric,
          currency,
          title: title || updated.monthly.title,
          description,
          periodCaption: '/ month',
        }
      } else if (
        pkg.packageType === PackageType.Annual ||
        idLower.includes('year') ||
        idLower.includes('annual') ||
        idLower.includes('p1y')
      ) {
        updated.annual = {
          key: 'annual',
          formattedPrice,
          numeric,
          currency,
          title: title || updated.annual.title,
          description,
          periodCaption: '/ year',
        }
      } else if (pkg.packageType === PackageType.Lifetime || idLower.includes('life')) {
        updated.lifetime = {
          key: 'lifetime',
          formattedPrice,
          numeric,
          currency,
          title: title || updated.lifetime.title,
          description,
          periodCaption: 'one-time',
        }
      }
    }

    pricingPlans.value = updated
    hasLoaded.value = true
  } catch (err) {
    loadError.value = err instanceof Error ? err : new Error(String(err))
    console.warn('[RevenueCat] Failed to load dynamic package pricing:', err)
  } finally {
    isLoading.value = false
  }

  return pricingPlans.value
}

export function useRevenueCatPricing() {
  onMounted(() => {
    void fetchRevenueCatPricing()
  })

  return {
    pricingPlans: readonly(pricingPlans),
    isLoading: readonly(isLoading),
    hasLoaded: readonly(hasLoaded),
    loadError: readonly(loadError),
    fetchRevenueCatPricing,
  }
}
