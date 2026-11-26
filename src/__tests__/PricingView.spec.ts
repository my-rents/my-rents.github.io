import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PricingView from '@/views/PricingView.vue'
import router from '@/router'
import { useLocale } from '@/composables/useLocale'

describe('PricingView', () => {
  beforeEach(async () => {
    window.localStorage.clear()
    const { setLocale } = useLocale()
    setLocale('en')
    await router.push('/pricing')
    await router.isReady()
  })

  it('renders all pricing plans with prices from RevenueCat', async () => {
    const wrapper = mount(PricingView, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    const text = wrapper.text()
    expect(text).toContain('Monthly')
    expect(text).toContain('Annual')
    expect(text).toContain('Lifetime')

    // Expect prices to be visible (not unavailable or empty)
    expect(text).toContain('14.99')
    expect(text).toContain('99.99')
    expect(text).toContain('299.99')

    // Expect period captions
    expect(text).toContain('/ month')
    expect(text).toContain('/ year')
    expect(text).toContain('one-time')

    // Expect CTA links pointing to web paywall
    const links = wrapper.findAll('a[href="https://myrents-app.com/paywall"]')
    expect(links.length).toBe(3)

    // Lifetime should be marked as best option / popular
    const popularCard = wrapper.find('.pricing-view__card--popular')
    expect(popularCard.exists()).toBe(true)
    expect(popularCard.text()).toContain('Lifetime')
    expect(popularCard.text()).toContain('Best option')
  })

  it('adapts period and CTA text to selected locale', async () => {
    const { setLocale } = useLocale()
    setLocale('es')

    const wrapper = mount(PricingView, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    const text = wrapper.text()
    expect(text).toContain('/ mes')
    expect(text).toContain('/ año')
    expect(text).toContain('pago único')
    expect(text).toContain('Empezar en la Web')
  })
})
