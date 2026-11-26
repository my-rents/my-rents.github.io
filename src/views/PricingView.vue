<template src="./PricingView.html"></template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'

import AccordionItem from '@/components/shared/AccordionItem/AccordionItem.vue'
import AppButton from '@/components/shared/AppButton/AppButton.vue'
import SectionIntro from '@/components/shared/SectionIntro/SectionIntro.vue'
import TrustBadge from '@/components/shared/TrustBadge/TrustBadge.vue'
import { useSiteContent } from '@/composables/useSiteContent'
import { useLocale } from '@/composables/useLocale'
import { useRevenueCatPricing, type PlanKey } from '@/composables/useRevenueCatPricing'
import { revealDirective as vReveal } from '@/directives/reveal'

const { content } = useSiteContent()
const { locale } = useLocale()
const { pricingPlans } = useRevenueCatPricing()

const faqOpenIndex = ref(0)

interface DisplayPricingPlan {
  key: string
  name: string
  summary: string
  priceHeading: string
  priceCaption: string
  ctaLabel: string
  ctaUrl: string
  isUnavailable: boolean
  isPopular: boolean
}

const defaultPeriods: Record<PlanKey, string> = {
  monthly: '/ month',
  annual: '/ year',
  lifetime: 'one-time',
}

const periodByLocale: Record<string, Record<PlanKey, string>> = {
  en: defaultPeriods,
  es: { monthly: '/ mes', annual: '/ año', lifetime: 'pago único' },
  de: { monthly: '/ Monat', annual: '/ Jahr', lifetime: 'einmalig' },
  fr: { monthly: '/ mois', annual: '/ an', lifetime: 'unique' },
  it: { monthly: '/ mese', annual: '/ anno', lifetime: 'una tantum' },
  pt: { monthly: '/ mês', annual: '/ ano', lifetime: 'único' },
  nl: { monthly: '/ maand', annual: '/ jaar', lifetime: 'eenmalig' },
}

const ctaByLocale: Record<string, string> = {
  en: 'Get Started on Web',
  es: 'Empezar en la Web',
  de: 'Im Web starten',
  fr: 'Commencer sur le Web',
  it: 'Inizia sul Web',
  pt: 'Começar na Web',
  nl: 'Start op het Web',
}

const displayPlans = computed<DisplayPricingPlan[]>(() => {
  return content.value.pricing.plans.map((plan) => {
    const isPopular = plan.key === 'lifetime'
    const rcPlan = pricingPlans.value[plan.key as PlanKey]
    const localePeriods = periodByLocale[locale.value] ?? defaultPeriods
    const priceCaption = rcPlan?.periodCaption
      ? (localePeriods[plan.key as PlanKey] ?? rcPlan.periodCaption)
      : ''

    const priceHeading = rcPlan?.formattedPrice ?? ''
    const summary = rcPlan?.description || plan.summary
    const name = plan.name

    const ctaLabel = ctaByLocale[locale.value] ?? 'Get Started on Web'
    const ctaUrl = 'https://myrents-app.com/paywall'

    return {
      key: plan.key,
      name,
      summary,
      priceHeading,
      priceCaption,
      ctaLabel,
      ctaUrl,
      isUnavailable: false,
      isPopular,
    }
  })
})

const toggleFaq = (index: number) => {
  faqOpenIndex.value = faqOpenIndex.value === index ? -1 : index
}

onMounted(() => {
  window.scrollTo(0, 0)
})
</script>

<style scoped src="./PricingView.scss" lang="scss"></style>
