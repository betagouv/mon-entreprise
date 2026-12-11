import rules, { RègleModèleAssimiléSalarié } from 'modele-as'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

const situationDeBase = {
	'assimilé salarié . rémunération . salaire brut': '2000 €/mois',
}

describe('Le montant net social', () => {
	let engine: Engine<RègleModèleAssimiléSalarié>
	beforeEach(() => {
		engine = new Engine(rules, { warn: false })
	})

	const montantNetSocial = () =>
		engine.evaluate({
			valeur: 'assimilé salarié . rémunération . montant net social',
			unité: '€/mois',
		}).nodeValue as number

	const cotisationsSalariales = () =>
		engine.evaluate({
			valeur: 'assimilé salarié . cotisations . salarié',
			unité: '€/mois',
		}).nodeValue as number

	const prévoyancesEmployeur = () =>
		engine.evaluate({
			valeur: 'assimilé salarié . cotisations . prévoyances . employeur',
			unité: '€/mois',
		}).nodeValue as number

	it('vaut le salaire brut + la part employeur de prévoyance - les cotisations salariales', () => {
		engine.setSituation(situationDeBase)

		expect(montantNetSocial()).toEqual(
			2_000 + prévoyancesEmployeur() - cotisationsSalariales()
		)
	})

	it('inclut les avantages en nature autres que nourriture', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()
		// Les avantages en nature entrent dans l'assiette de calcul de la prévoyance cadres,
		// on récupère donc le montant de la part employeur des prévoyances avant et après
		const prévoyancesEmployeurDeBase = prévoyancesEmployeur()

		engine.setSituation({
			...situationDeBase,
			'assimilé salarié . rémunération . avantages en nature': 'oui',
			'assimilé salarié . rémunération . avantages en nature . ntic': 'oui',
			'assimilé salarié . rémunération . avantages en nature . ntic . montant':
				'50 €/mois',
			'assimilé salarié . rémunération . avantages en nature . autres': 'oui',
			'assimilé salarié . rémunération . avantages en nature . autres . montant':
				'50 €/mois',
		})
		const hausseDePrévoyances =
			prévoyancesEmployeur() - prévoyancesEmployeurDeBase

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction +
				hausseDePrévoyances +
				50 +
				50 -
				cotisationsSalariales()
		)
	})

	it('n’inclut pas les avantages en nature de nourriture', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()
		// Les avantages en nature entrent dans l'assiette de calcul de la prévoyance cadres,
		// on récupère donc le montant de la part employeur des prévoyances avant et après
		const prévoyancesEmployeurDeBase = prévoyancesEmployeur()

		engine.setSituation({
			...situationDeBase,
			'assimilé salarié . rémunération . avantages en nature': 'oui',
			'assimilé salarié . rémunération . avantages en nature . nourriture':
				'oui',
			'assimilé salarié . rémunération . avantages en nature . nourriture . montant':
				'50 €/mois',
		})
		const hausseDePrévoyances =
			prévoyancesEmployeur() - prévoyancesEmployeurDeBase

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + hausseDePrévoyances - cotisationsSalariales()
		)
	})
})
