import * as O from 'effect/Option'
import { describe, expect, it } from 'vitest'

import { eurosParAn } from '@/domaine/MontantRecurrent'

import {
	dateAffiliationAdmise,
	datesAffiliationCohérentes,
	estSituationValide,
	initialSituationFrontalierSuisse,
} from './situation'

const avec = (champs: Partial<typeof initialSituationFrontalierSuisse>) => ({
	...initialSituationFrontalierSuisse,
	...champs,
})

describe('estSituationValide', () => {
	it('exige la date d’affiliation et les salaires', () => {
		const situation = avec({
			dateAffiliation: O.some(new Date(2026, 0, 1)),
			salaires: O.some(eurosParAn(45_000)),
		})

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

	it('est invalide sans date d’affiliation', () => {
		const situation = avec({ salaires: O.some(eurosParAn(45_000)) })

		expect(estSituationValide(situation)).toBe(false)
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

describe('dateAffiliationAdmise', () => {
	it('admet une affiliation à partir du 1er janvier 2014', () => {
		expect(dateAffiliationAdmise(new Date(2014, 0, 1))).toBe(true)
	})

	it('refuse une affiliation antérieure à 2014', () => {
		expect(dateAffiliationAdmise(new Date(2013, 11, 31))).toBe(false)
	})
})
