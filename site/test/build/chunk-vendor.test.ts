import { describe, expect, it } from 'vitest'

import { estChargéAuDémarrage } from '../../build/chunk-vendor'

const grapheDeModules =
	(importeurs: Record<string, string[]>) => (id: string) => ({
		isEntry: id === 'entrée',
		importers: importeurs[id] ?? [],
	})

describe('estChargéAuDémarrage', () => {
	it('reconnaît une dépendance reliée à l’entrée par des imports statiques', () => {
		const graphe = grapheDeModules({
			react: ['page', 'composant'],
			composant: ['page'],
			page: ['entrée'],
		})

		expect(estChargéAuDémarrage('react', graphe)).toBe(true)
	})

	it('écarte une dépendance atteinte seulement par un import dynamique', () => {
		// `Stats` est chargée par un `import()` : aucun module ne l’importe
		// statiquement.
		const graphe = grapheDeModules({
			recharts: ['Stats'],
			Stats: [],
		})

		expect(estChargéAuDémarrage('recharts', graphe)).toBe(false)
	})

	it('garde une dépendance partagée entre une page paresseuse et l’entrée', () => {
		const graphe = grapheDeModules({
			effect: ['Stats', 'page'],
			Stats: [],
			page: ['entrée'],
		})

		expect(estChargéAuDémarrage('effect', graphe)).toBe(true)
	})

	it('supporte les imports circulaires', () => {
		const graphe = grapheDeModules({
			a: ['b'],
			b: ['a'],
		})

		expect(estChargéAuDémarrage('a', graphe)).toBe(false)
	})
})
