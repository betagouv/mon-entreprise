import { describe, expect, it } from 'vitest'

import { testerEn } from '@/test/testerEn'

import {
	annéeDesRevenus,
	annéesDeCotisationProposées,
} from './annee-de-cotisation'

describe('annéesDeCotisationProposées', () => {
	it("propose l'année précédente, l'année en cours et l'année suivante dont le PASS est connu", () => {
		testerEn(2026)

		expect(annéesDeCotisationProposées()).toEqual([2027, 2026, 2025])
	})

	it("ne propose pas l'année suivante tant que son PASS n'est pas connu", () => {
		testerEn(2027)

		expect(annéesDeCotisationProposées()).toEqual([2027, 2026])
	})
})

describe('annéeDesRevenus', () => {
	it("retient les revenus de l'avant-dernière année pour la cotisation d'une année", () => {
		expect(annéeDesRevenus(2026)).toBe(2024)
	})
})
