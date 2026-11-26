import { describe, it, expect } from 'vitest'
import {
  revenueCatService,
  getRevenueCatApiKey,
  isLocalEnvironment,
  DEFAULT_REVENUECAT_PROD_KEY,
  DEFAULT_REVENUECAT_SANDBOX_KEY,
} from '@/services/revenuecat'
import { fetchRevenueCatPricing } from '@/composables/useRevenueCatPricing'

describe('RevenueCat Service', () => {
  it('detects local environment correctly', () => {
    expect(isLocalEnvironment('localhost')).toBe(true)
    expect(isLocalEnvironment('127.0.0.1')).toBe(true)
    expect(isLocalEnvironment('myrents-web.eu')).toBe(false)
    expect(isLocalEnvironment('myrents-app.com')).toBe(false)
  })

  it('selects correct API key based on environment', () => {
    expect(getRevenueCatApiKey('localhost')).toBe(DEFAULT_REVENUECAT_SANDBOX_KEY)
    expect(getRevenueCatApiKey('myrents-web.eu')).toBe(DEFAULT_REVENUECAT_PROD_KEY)
  })

  it('fetches dynamic offerings from RevenueCat', async () => {
    const offerings = await revenueCatService.getOfferings()
    expect(offerings).toBeDefined()
    expect(offerings?.current).toBeDefined()
    expect(offerings?.current?.availablePackages.length).toBeGreaterThan(0)
  })

  it('loads dynamic plan pricing for monthly, annual, and lifetime', async () => {
    const plans = await fetchRevenueCatPricing()
    expect(plans.monthly).toBeDefined()
    expect(plans.monthly.formattedPrice).toContain('14.99')
    expect(plans.annual).toBeDefined()
    expect(plans.annual.formattedPrice).toContain('99.99')
    expect(plans.lifetime).toBeDefined()
    expect(plans.lifetime.formattedPrice).toContain('299.99')
  })
})
