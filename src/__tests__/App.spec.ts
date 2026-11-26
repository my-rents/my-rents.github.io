import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'

import App from '@/App.vue'
import { useLocale } from '@/composables/useLocale'
import router from '@/router'

describe('App', () => {
  beforeEach(async () => {
    window.localStorage.clear()
    const { setLocale } = useLocale()
    setLocale('en')
    await router.push('/')
    await router.isReady()
  })

  it('renders the landing page sections', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('One app. All your rentals. No chaos.')
    expect(wrapper.text()).toContain('Trusted by 5,000+ landlords')
  })

  it('renders web support link on home screen next to Android and iOS links', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    const webLink = wrapper.find('a.hero-section__store-link--web')
    expect(webLink.exists()).toBe(true)
    expect(webLink.attributes('href')).toBe('https://myrents-app.com')
    expect(webLink.text()).toContain('Web App')

    const playStoreLink = wrapper.find('a[href*="play.google.com"]')
    expect(playStoreLink.exists()).toBe(true)

    const appStoreLink = wrapper.find('a[href*="apps.apple.com"]')
    expect(appStoreLink.exists()).toBe(true)
  })

  it('renders the legal page route', async () => {
    await router.push('/privacy-policy')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('Privacy Policy for My Rents')
    expect(wrapper.text()).toContain('Who Controls Your Data')
  })

  it('redirects unknown routes to home', async () => {
    await router.push('/missing-page')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    expect(router.currentRoute.value.name).toBe('home')
    expect(wrapper.text()).toContain('One app. All your rentals. No chaos.')
  })

  it('renders spanish copy when the locale is set to spanish', async () => {
    window.localStorage.setItem('my-rents-locale', 'es')

    await router.push('/')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('Una sola app. Todos tus alquileres. Sin caos.')
  })

  it('renders german copy when the locale is set to german', async () => {
    window.localStorage.setItem('my-rents-locale', 'de')

    await router.push('/')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('Schluss mit dem Verwaltungschaos bei Vermietungen')
    expect(document.documentElement.lang).toBe('de')
  })

  it('switches locale from the footer dropdown and persists it', async () => {
    await router.push('/')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    const languageSelect = wrapper.get('.site-footer__language-select')

    expect(languageSelect.findAll('option')).toHaveLength(7)

    await languageSelect.setValue('pt')
    await flushPromises()

    expect(wrapper.text()).toContain('Acabe com o caos administrativo dos alugueres')
    expect(window.localStorage.getItem('my-rents-locale')).toBe('pt')
    expect(document.documentElement.lang).toBe('pt-PT')
  })

  it('updates the hero video embed URL when switching locale', async () => {
    window.localStorage.removeItem('my-rents-locale')
    await router.push('/')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    expect(wrapper.get('.hero-section__video').attributes('src')).toBe(
      'https://www.youtube.com/embed/Ed7hEQSB8gc',
    )

    const languageSelect = wrapper.get('.site-footer__language-select')
    const expectedVideos: Record<string, string> = {
      es: 'https://www.youtube.com/embed/VhIZ0U1GvKQ',
      it: 'https://www.youtube.com/embed/tIQloOESyCg',
      de: 'https://www.youtube.com/embed/qXrJJY8IYH0',
      fr: 'https://www.youtube.com/embed/1E0g66BVprA',
      pt: 'https://www.youtube.com/embed/9GxiQNlfFP4',
      nl: 'https://www.youtube.com/embed/AvqpwC_Txpo',
      en: 'https://www.youtube.com/embed/Ed7hEQSB8gc',
    }

    for (const [code, expectedSrc] of Object.entries(expectedVideos)) {
      await languageSelect.setValue(code)
      await flushPromises()
      expect(wrapper.get('.hero-section__video').attributes('src')).toBe(expectedSrc)
    }
  })

  it('renders the blog page and articles', async () => {
    await router.push('/blog')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('Practical Guides & Tips for Independent Landlords')
    expect(wrapper.text()).toContain('How to Organize Rental Property Receipts for Tax Season')
  })

  it('renders localized blog articles when switching locale', async () => {
    window.localStorage.setItem('my-rents-locale', 'es')

    await router.push('/blog')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('Guías prácticas y consejos para propietarios particulares')
    expect(wrapper.text()).toContain(
      'Cómo organizar los recibos de tus alquileres para la declaración de la renta',
    )
  })

  it('renders internal legal links in footer', async () => {
    window.localStorage.removeItem('my-rents-locale')
    await router.push('/')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    const links = wrapper.findAll('.site-footer__link')
    const hrefs = links.map((link) => link.attributes('href'))

    expect(hrefs).toContain('/privacy-policy')
    expect(hrefs).toContain('/terms-of-service')
    expect(hrefs).toContain('/eula')
    expect(hrefs).toContain('/data-deletion')
  })

  it('renders copyright link in footer pointing to Axis Labs', async () => {
    await router.push('/')

    const wrapper = mount(App, {
      global: {
        plugins: [router],
      },
    })

    await flushPromises()

    const copyrightLink = wrapper.find('.site-footer__copyright-link')

    expect(copyrightLink.exists()).toBe(true)
    expect(copyrightLink.attributes('href')).toBe('https://axislabs.eu/')
    expect(copyrightLink.text()).toContain('Copyright © 2026 MY RENTS')
  })
})
