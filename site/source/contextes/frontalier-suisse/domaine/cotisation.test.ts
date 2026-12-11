import * as O from 'effect/Option'
import { describe, expect, it } from 'vitest'

import { euros } from '@/domaine/MontantPonctuel'
import { eurosParAn, eurosParMois } from '@/domaine/MontantRecurrent'

import { AnnéeDeCotisation } from './annee-de-cotisation'
import { décomposeCotisationMaladie } from './cotisation'
import { SituationFrontalierSuisseValide } from './situation'

const situation = ({
	annéeCotisation = 2026,
	salaires = 45_000,
	autresRevenus = 10_000,
	dateAffiliation,
	dateFinAffiliation,
}: {
	annéeCotisation?: number
	salaires?: number
	autresRevenus?: number
	dateAffiliation?: Date
	dateFinAffiliation?: Date
}): SituationFrontalierSuisseValide =>
	({
		_tag: 'Situation',
		_type: 'frontalier-suisse',
		annéeCotisation: annéeCotisation as AnnéeDeCotisation,
		dateAffiliation: O.fromNullable(dateAffiliation),
		dateFinAffiliation: O.fromNullable(dateFinAffiliation),
		salaires: O.some(eurosParAn(salaires)),
		autresRevenus: O.some(eurosParAn(autresRevenus)),
	}) as SituationFrontalierSuisseValide

describe('décomposeCotisationMaladie', () => {
	it("reproduit l'exemple du simulateur Urssaf (PASS 2018, année pleine)", () => {
		const résultat = décomposeCotisationMaladie(
			situation({ annéeCotisation: 2018 })
		)

		expect(résultat.annuel).toEqual(eurosParAn(3_605))
		expect(résultat.mensuel).toEqual(eurosParMois(300))
		expect(résultat.prorataAnnéePartielle).toEqual(O.none())
	})

	it("calcule la cotisation de l'année choisie sur une année pleine sans date d'affiliation", () => {
		const résultat = décomposeCotisationMaladie(situation({}))

		expect(résultat.annuel).toEqual(eurosParAn(3_439))
		expect(résultat.mensuel).toEqual(eurosParMois(287))
		expect(résultat.prorataAnnéePartielle).toEqual(O.none())
	})

	it("retient les revenus de l'avant-dernière année", () => {
		expect(décomposeCotisationMaladie(situation({})).annéeRevenus).toBe(2024)
	})

	it('mensualise toujours sur 12 mois (coût récurrent)', () => {
		const résultat = décomposeCotisationMaladie(situation({}))

		expect(résultat.mensuel).toEqual(
			eurosParMois(Math.round(résultat.annuel.valeur / 12))
		)
	})

	it("proratise une affiliation qui commence dans l'année choisie", () => {
		const résultat = décomposeCotisationMaladie(
			situation({ dateAffiliation: new Date(2026, 4, 1) })
		)

		expect(résultat.annuel).toEqual(eurosParAn(3_439))
		expect(résultat.prorataAnnéePartielle).toEqual(O.some(euros(2_308)))
	})

	it("indique la période affiliée de l'année choisie", () => {
		const début = new Date(2026, 4, 1)

		expect(
			décomposeCotisationMaladie(situation({ dateAffiliation: début }))
				.périodeAffiliée
		).toEqual({ _tag: 'Depuis', début })
	})

	it("ne proratise pas une affiliation commencée avant l'année choisie", () => {
		const résultat = décomposeCotisationMaladie(
			situation({ dateAffiliation: new Date(2024, 4, 1) })
		)

		expect(résultat.prorataAnnéePartielle).toEqual(O.none())
	})

	it("proratise une affiliation qui se termine dans l'année choisie", () => {
		const résultat = décomposeCotisationMaladie(
			situation({
				dateAffiliation: new Date(2024, 0, 1),
				dateFinAffiliation: new Date(2026, 8, 30),
			})
		)

		expect(résultat.prorataAnnéePartielle).toEqual(O.some(euros(2_572)))
	})

	it("ramène la cotisation à zéro quand l'affiliation est terminée avant l'année choisie", () => {
		const résultat = décomposeCotisationMaladie(
			situation({
				dateAffiliation: new Date(2024, 0, 1),
				dateFinAffiliation: new Date(2025, 11, 31),
			})
		)

		expect(résultat.joursAffiliation).toBe(0)
		expect(résultat.prorataAnnéePartielle).toEqual(O.some(euros(0)))
	})

	it("applique le PASS de l'année choisie", () => {
		expect(
			décomposeCotisationMaladie(situation({ annéeCotisation: 2023 })).annuel
		).toEqual(eurosParAn(3_520))
		expect(
			décomposeCotisationMaladie(situation({ annéeCotisation: 2027 })).annuel
		).toEqual(eurosParAn(3_422))
	})

	it("arrondit la base de calcul à l'euro avant d'appliquer le taux", () => {
		const résultat = décomposeCotisationMaladie(
			situation({ salaires: 22_021.25, autresRevenus: 0 })
		)

		expect(résultat.base).toEqual(eurosParAn(10_006))
		expect(résultat.annuel).toEqual(eurosParAn(800))
	})

	it('renvoie une cotisation nulle quand les revenus sont inférieurs à l’abattement', () => {
		const résultat = décomposeCotisationMaladie(
			situation({ salaires: 5_000, autresRevenus: 0 })
		)

		expect(résultat.annuel).toEqual(eurosParAn(0))
		expect(résultat.mensuel).toEqual(eurosParMois(0))
	})

	it("traite l'absence d'autres revenus comme zéro", () => {
		const sansAutresRevenus = {
			...situation({ autresRevenus: 0 }),
			autresRevenus: O.none(),
		} as SituationFrontalierSuisseValide

		const détail = décomposeCotisationMaladie(sansAutresRevenus)

		expect(détail.autresRevenus).toEqual(eurosParAn(0))
		expect(détail.assiette).toEqual(eurosParAn(45_000))
	})

	it('expose les étapes dépendant de la saisie', () => {
		const détail = décomposeCotisationMaladie(situation({}))

		expect(détail.assiette).toEqual(eurosParAn(55_000))
		expect(détail.base).toEqual(eurosParAn(42_985))
		expect(détail.annuel).toEqual(eurosParAn(3_439))
		expect(détail.joursAffiliation).toBe(365)
	})
})
