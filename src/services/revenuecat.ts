import { Purchases, PackageType, type Offerings } from '@revenuecat/purchases-js'

export const DEFAULT_REVENUECAT_SANDBOX_KEY = 'rcb_sb_VruAHGaOUCzUCIdPDcCGSqTUB'
export const DEFAULT_REVENUECAT_PROD_KEY = 'rcb_yAqIUcqbWDSChFnmuubqrtPQmpqL'

/**
 * Checks whether the target hostname is a local developer machine.
 */
export function isLocalEnvironment(hostname?: string): boolean {
  const host = (
    hostname !== undefined
      ? hostname
      : typeof window !== 'undefined'
        ? window.location.hostname
        : ''
  )
    .toLowerCase()
    .trim()

  if (!host) return false
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.localhost') ||
    host.startsWith('192.168.') ||
    host.startsWith('10.')
  )
}

/**
 * Resolves the appropriate RevenueCat Web Billing API key based on host.
 */
export function getRevenueCatApiKey(customHostname?: string): string {
  const isLocal = isLocalEnvironment(customHostname)
  const sandboxKey =
    (import.meta.env.VITE_REVENUECAT_WEB_SANDBOX_API_KEY as string | undefined)?.trim() ||
    DEFAULT_REVENUECAT_SANDBOX_KEY
  const prodKey =
    (import.meta.env.VITE_REVENUECAT_WEB_API_KEY as string | undefined)?.trim() ||
    DEFAULT_REVENUECAT_PROD_KEY

  if (isLocal) {
    return sandboxKey
  }

  return prodKey
}

class RevenueCatService {
  private configured = false
  private offerings: Offerings | null = null

  public isSupported(): boolean {
    return typeof window !== 'undefined' && Boolean(getRevenueCatApiKey())
  }

  public isConfigured(): boolean {
    return this.configured && Purchases.isConfigured()
  }

  public async initialize(appUserId?: string | null): Promise<void> {
    if (!this.isSupported() || this.isConfigured()) {
      return
    }

    try {
      const apiKey = getRevenueCatApiKey()
      const resolvedUserId = appUserId ?? Purchases.generateRevenueCatAnonymousAppUserId()

      Purchases.configure({
        apiKey,
        appUserId: resolvedUserId,
      })

      this.configured = true
    } catch (err) {
      console.warn('[RevenueCat] Initialization warning:', err)
    }
  }

  public async getOfferings(): Promise<Offerings | null> {
    if (!this.isConfigured()) {
      await this.initialize()
    }
    if (!this.isConfigured()) {
      return null
    }

    try {
      this.offerings = await Purchases.getSharedInstance().getOfferings()
      return this.offerings
    } catch (err) {
      console.warn('[RevenueCat] Failed to fetch offerings:', err)
      return null
    }
  }
}

export const revenueCatService = new RevenueCatService()
export { PackageType }
