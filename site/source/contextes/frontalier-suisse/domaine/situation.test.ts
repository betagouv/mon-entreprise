import * as O from 'effect/Option'
import { describe, expect, it } from 'vitest'

import { eurosParAn } from '@/domaine/MontantRecurrent'
import { testerEn } from '@/test/testerEn'

import { AnnéeDeCotisation } from './anneeDeCotisation'
import {
	affiliationHorsDeLAnnée,
	dateAffiliationAdmise,
	datesAffiliationCohérentes,
	estSituationValide,
	situationEstCommencée,
	SituationFrontalierSuisse,
	situationInitiale,
} from './situation'

const avec = (champs: Partial<SituationFrontalierSuisse>) => ({
	...situationInitiale(),
	...champs,
})

describe('situationInitiale', () => {
	it("retient l'année en cours comme année de cotisation", () => {
		testerEn(2026)

		expect(situationInitiale().annéeCotisation).toBe(2026)
	})
})

describe('situationEstCommencée', () => {
	it("n'est pas commencée au départ", () => {
		expect(situationEstCommencée(situationInitiale())).toBe(false)
	})

	it("est commencée dès qu'une autre année de cotisation est choisie", () => {
		testerEn(2026)

		expect(
			situationEstCommencée(
				avec({ annéeCotisation: 2025 as AnnéeDeCotisation })
			)
		).toBe(true)
	})

	it("est commencée dès qu'une fin d'affiliation est saisie", () => {
		expect(
			situationEstCommencée(
				avec({ dateFinAffiliation: O.some(new Date(2026, 5, 30)) })
			)
		).toBe(true)
	})
})

describe('estSituationValide', () => {
	it('exige les salaires', () => {
		const situation = avec({ salaires: O.some(eurosParAn(45_000)) })

		expect(estSituationValide(situation)).toBe(true)
	})

	it('n’exige pas les autres revenus', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2026, 0, 1)),
			salaires: O.some(eurosParAn(45_000)),
			autresRevenus: O.none(),
		})

		expect(estSituationValide(situation)).toBe(true)
	})

	it('est invalide sans salaires', () => {
		const situation = avec({ dateAffiliation: O.some(new Date(2026, 0, 1)) })

		expect(estSituationValide(situation)).toBe(false)
	})

	it('reste valide avec une date d’affiliation', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2026, 0, 1)),
			salaires: O.some(eurosParAn(45_000)),
		})

		expect(estSituationValide(situation)).toBe(true)
	})

	it('est invalide quand la fin d’affiliation précède le début', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2026, 5, 15)),
			dateFinAffiliation: O.some(new Date(2026, 0, 1)),
			salaires: O.some(eurosParAn(45_000)),
		})

		expect(estSituationValide(situation)).toBe(false)
	})

	it('est invalide quand début et fin sont le même jour', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2026, 5, 15)),
			dateFinAffiliation: O.some(new Date(2026, 5, 15)),
			salaires: O.some(eurosParAn(45_000)),
		})

		expect(estSituationValide(situation)).toBe(false)
	})

	it('est invalide pour une affiliation antérieure à 2014', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2013, 11, 31)),
			salaires: O.some(eurosParAn(45_000)),
		})

		expect(estSituationValide(situation)).toBe(false)
	})
})

describe('datesAffiliationCohérentes', () => {
	it('est cohérente tant que la fin d’affiliation n’est pas renseignée', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2026, 5, 15)),
		})

		expect(datesAffiliationCohérentes(situation)).toBe(true)
	})

	it('est incohérente quand la fin précède le début', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2026, 5, 15)),
			dateFinAffiliation: O.some(new Date(2026, 0, 1)),
		})

		expect(datesAffiliationCohérentes(situation)).toBe(false)
	})

	it('est incohérente quand la fin tombe le jour du début', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2026, 5, 15)),
			dateFinAffiliation: O.some(new Date(2026, 5, 15)),
		})

		expect(datesAffiliationCohérentes(situation)).toBe(false)
	})
})

describe('affiliationHorsDeLAnnée', () => {
	const en2026 = (champs: Partial<SituationFrontalierSuisse>) =>
		avec({ annéeCotisation: 2026 as AnnéeDeCotisation, ...champs })

	it("retient la fin d'une affiliation terminée avant l'année de cotisation", () => {
		const fin = new Date(2025, 11, 31)

		expect(
			affiliationHorsDeLAnnée(en2026({ dateFinAffiliation: O.some(fin) }))
		).toEqual(O.some({ _tag: 'TerminéeAvant', fin }))
	})

	it("retient le début d'une affiliation qui commence après l'année de cotisation", () => {
		const début = new Date(2027, 2, 1)

		expect(
			affiliationHorsDeLAnnée(en2026({ dateAffiliation: O.some(début) }))
		).toEqual(O.some({ _tag: 'CommenceAprès', début }))
	})

	it("ne dit rien d'une affiliation qui couvre une partie de l'année", () => {
		expect(
			affiliationHorsDeLAnnée(
				en2026({ dateAffiliation: O.some(new Date(2026, 4, 1)) })
			)
		).toEqual(O.none())
	})

	it('ne dit rien tant que les dates d’affiliation sont invalides', () => {
		expect(
			affiliationHorsDeLAnnée(
				en2026({
					dateAffiliation: O.some(new Date(2025, 5, 1)),
					dateFinAffiliation: O.some(new Date(2025, 0, 1)),
				})
			)
		).toEqual(O.none())
		expect(
			affiliationHorsDeLAnnée(
				en2026({
					dateAffiliation: O.some(new Date(2013, 0, 1)),
					dateFinAffiliation: O.some(new Date(2013, 11, 31)),
				})
			)
		).toEqual(O.none())
	})
})

describe('dateAffiliationAdmise', () => {
	it('admet une affiliation à partir du 1er janvier 2014', () => {
		expect(dateAffiliationAdmise(new Date(2014, 0, 1))).toBe(true)
	})

	it('refuse une affiliation antérieure à 2014', () => {
		expect(dateAffiliationAdmise(new Date(2013, 11, 31))).toBe(false)
	})
})
