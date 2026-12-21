import { describe, expect, it } from 'vitest'

import {
	joursAffiliésDansAnnée,
	joursDansAnnée,
	périodeAffiliéeDansAnnée,
} from './joursAffiliation'

describe('joursAffiliésDansAnnée', () => {
	it("compte l'année entière sans date d'affiliation", () => {
		expect(joursAffiliésDansAnnée(2026)).toBe(365)
	})

	it("compte l'année entière pour une affiliation antérieure toujours en cours", () => {
		expect(joursAffiliésDansAnnée(2026, new Date(2024, 4, 1))).toBe(365)
	})

	it("compte du jour d'affiliation au 31 décembre quand elle commence dans l'année", () => {
		expect(joursAffiliésDansAnnée(2026, new Date(2026, 4, 1))).toBe(245)
	})

	it("compte du 1er janvier à la fin quand l'affiliation se termine dans l'année", () => {
		expect(
			joursAffiliésDansAnnée(2026, new Date(2024, 0, 1), new Date(2026, 8, 30))
		).toBe(273)
	})

	it('compte la période entre début et fin la même année', () => {
		expect(
			joursAffiliésDansAnnée(2026, new Date(2026, 4, 1), new Date(2026, 8, 30))
		).toBe(153)
	})

	it('borne la fin au 31 décembre quand elle est dans une année ultérieure', () => {
		expect(
			joursAffiliésDansAnnée(2026, new Date(2026, 4, 1), new Date(2030, 0, 1))
		).toBe(245)
	})

	it("compte la fin d'affiliation sans date de début", () => {
		expect(joursAffiliésDansAnnée(2026, undefined, new Date(2026, 8, 30))).toBe(
			273
		)
	})

	it("ne compte aucun jour quand l'affiliation est terminée avant l'année", () => {
		expect(
			joursAffiliésDansAnnée(2026, new Date(2024, 0, 1), new Date(2025, 11, 31))
		).toBe(0)
	})

	it("ne compte aucun jour quand l'affiliation commence après l'année", () => {
		expect(joursAffiliésDansAnnée(2026, new Date(2027, 0, 1))).toBe(0)
	})

	it('gère les années bissextiles', () => {
		expect(joursAffiliésDansAnnée(2028)).toBe(366)
	})
})

describe('joursDansAnnée', () => {
	it('renvoie 365 pour une année normale et 366 pour une bissextile', () => {
		expect(joursDansAnnée(2026)).toBe(365)
		expect(joursDansAnnée(2028)).toBe(366)
	})
})

describe('périodeAffiliéeDansAnnée', () => {
	const mai = new Date(2026, 4, 1)
	const septembre = new Date(2026, 8, 30)

	it("couvre l'année entière sans date d'affiliation", () => {
		expect(périodeAffiliéeDansAnnée(2026)).toEqual({ _tag: 'AnnéeComplète' })
	})

	it("couvre l'année entière pour une affiliation antérieure toujours en cours", () => {
		expect(périodeAffiliéeDansAnnée(2026, new Date(2024, 4, 1))).toEqual({
			_tag: 'AnnéeComplète',
		})
	})

	it("couvre l'année entière pour une affiliation au 1er janvier", () => {
		expect(périodeAffiliéeDansAnnée(2026, new Date(2026, 0, 1))).toEqual({
			_tag: 'AnnéeComplète',
		})
	})

	it("couvre l'année entière pour une affiliation qui se termine au 31 décembre", () => {
		expect(
			périodeAffiliéeDansAnnée(
				2026,
				new Date(2024, 0, 1),
				new Date(2026, 11, 31)
			)
		).toEqual({ _tag: 'AnnéeComplète' })
	})

	it("part du début d'affiliation quand elle commence dans l'année", () => {
		expect(périodeAffiliéeDansAnnée(2026, mai)).toEqual({
			_tag: 'Depuis',
			début: mai,
		})
	})

	it("s'arrête à la fin d'affiliation quand elle se termine dans l'année", () => {
		expect(
			périodeAffiliéeDansAnnée(2026, new Date(2024, 0, 1), septembre)
		).toEqual({ _tag: 'JusquAu', fin: septembre })
	})

	it("va du début à la fin quand les deux sont dans l'année", () => {
		expect(périodeAffiliéeDansAnnée(2026, mai, septembre)).toEqual({
			_tag: 'Entre',
			début: mai,
			fin: septembre,
		})
	})

	it("ne couvre aucun jour quand l'affiliation est terminée avant l'année, et retient sa fin", () => {
		const fin = new Date(2025, 11, 31)

		expect(périodeAffiliéeDansAnnée(2026, new Date(2024, 0, 1), fin)).toEqual({
			_tag: 'TerminéeAvant',
			fin,
		})
	})

	it("ne couvre aucun jour quand l'affiliation commence après l'année, et retient son début", () => {
		const début = new Date(2027, 0, 1)

		expect(périodeAffiliéeDansAnnée(2026, début)).toEqual({
			_tag: 'CommenceAprès',
			début,
		})
	})
})
