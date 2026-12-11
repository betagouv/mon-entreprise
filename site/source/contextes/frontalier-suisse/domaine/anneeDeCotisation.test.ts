import { describe, expect, expectTypeOf, it } from 'vitest'

import { testerEn } from '@/test/testerEn'

import {
	AnnéeDeCotisation,
	annéeDeCotisationParDéfaut,
	AnnéeDeRevenus,
	annéeDesRevenus,
	annéesDeCotisationProposées,
} from './anneeDeCotisation'
import { plafondSécuritéSociale } from './cotisation'

describe('annéesDeCotisationProposées', () => {
	it("propose l'année précédente, l'année en cours et l'année suivante dont le PASS est connu", () => {
		testerEn(2026)

		expect(annéesDeCotisationProposées()).toEqual([2027, 2026, 2025])
	})

	it("ne propose pas l'année suivante tant que son PASS n'est pas connu", () => {
		testerEn(2027)

		expect(annéesDeCotisationProposées()).toEqual([2027, 2026])
	})

	it("ne propose pas l'année en cours tant que son PASS n'est pas connu", () => {
		testerEn(2028)

		expect(annéesDeCotisationProposées()).toEqual([2027])
	})
})

describe('annéeDeCotisationParDéfaut', () => {
	it("retient l'année en cours", () => {
		testerEn(2026)

		expect(annéeDeCotisationParDéfaut()).toBe(2026)
	})

	it("retient la dernière année dont le PASS est connu tant que celui de l'année en cours ne l'est pas", () => {
		testerEn(2028)

		expect(annéeDeCotisationParDéfaut()).toBe(2027)
	})
})

describe('annéeDesRevenus', () => {
	it("retient les revenus de l'avant-dernière année pour la cotisation d'une année", () => {
		expect(annéeDesRevenus(2026 as AnnéeDeCotisation)).toBe(2024)
	})
})

describe('types d’année', () => {
	it("ne confond pas l'année des revenus avec l'année de cotisation", () => {
		expectTypeOf<
			Parameters<typeof annéeDesRevenus>[0]
		>().toEqualTypeOf<AnnéeDeCotisation>()
		expectTypeOf<
			ReturnType<typeof annéeDesRevenus>
		>().toEqualTypeOf<AnnéeDeRevenus>()
		expectTypeOf<
			Parameters<typeof plafondSécuritéSociale>[0]
		>().toEqualTypeOf<AnnéeDeCotisation>()
		expectTypeOf<AnnéeDeRevenus>().not.toMatchTypeOf<AnnéeDeCotisation>()
	})
})
