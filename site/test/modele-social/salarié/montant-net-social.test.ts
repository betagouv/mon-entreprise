import rules, { RègleModèleSocial } from 'modele-social'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

const situationDeBase = {
	'salarié . contrat . salaire brut': '2000 €/mois',
}

describe('Le montant net social', () => {
	let engine: Engine<RègleModèleSocial>
	beforeEach(() => {
		engine = new Engine(rules)
	})

	const montantNetSocial = () =>
		engine.evaluate({
			valeur: 'salarié . rémunération . montant net social',
			unité: '€/mois',
			arrondi: 'oui',
		}).nodeValue as number

	const cotisationsSalariales = () =>
		engine.evaluate({
			valeur: 'salarié . cotisations . salarié',
			unité: '€/mois',
			arrondi: 'oui',
		}).nodeValue as number

	it('vaut le salaire brut + la part employeur de prévoyances - les cotisations salariales', () => {
		engine.setSituation(situationDeBase)

		const prévoyancesEmployeur = engine.evaluate({
			valeur: 'salarié . cotisations . prévoyances . employeur',
			unité: '€/mois',
		}).nodeValue as number

		expect(montantNetSocial()).toEqual(
			2_000 + prévoyancesEmployeur - cotisationsSalariales()
		)
	})

	it('inclut les primes', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . primes': '50 €/mois',
		})

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + 50 - cotisationsSalariales()
		)
	})

	it('inclut les avantages en nature autres que nourriture', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . avantages en nature': 'oui',
			'salarié . rémunération . avantages en nature . ntic': 'oui',
			'salarié . rémunération . avantages en nature . ntic . montant':
				'50 €/mois',
			'salarié . rémunération . avantages en nature . autres': 'oui',
			'salarié . rémunération . avantages en nature . autres . montant':
				'50 €/mois',
		})

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + 50 + 50 - cotisationsSalariales()
		)
	})

	it('n’inclut pas les avantages en nature de nourriture', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . avantages en nature': 'oui',
			'salarié . rémunération . avantages en nature . nourriture': 'oui',
			'salarié . rémunération . avantages en nature . nourriture . montant':
				'50 €/mois',
		})

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction - cotisationsSalariales()
		)
	})

	it('inclut les heures supplémentaires', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . temps de travail . heures supplémentaires': '18 heure/mois',
		})

		const heuresSupplémentaires = engine.evaluate({
			valeur: 'salarié . rémunération . heures supplémentaires',
			unité: '€/mois',
			arrondi: 'oui',
		}).nodeValue as number

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + heuresSupplémentaires - cotisationsSalariales()
		)
	})

	it('inclut les heures complémentaires pour un temps partiel', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . contrat . temps de travail . temps partiel': 'oui',
			'salarié . contrat . temps de travail . temps partiel . heures par semaine':
				'32 heure/semaine',
			'salarié . temps de travail . heures complémentaires': '18 heure/mois',
		})

		const heuresComplémentaires = engine.evaluate({
			valeur: 'salarié . rémunération . heures complémentaires',
			unité: '€/mois',
			arrondi: 'oui',
		}).nodeValue as number

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + heuresComplémentaires - cotisationsSalariales()
		)
	})

	it('inclut les indemnités de rupture pour les CDD', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . contrat': "'CDD'",
		})

		const indemnitésCDD = engine.evaluate({
			valeur: 'salarié . rémunération . indemnités CDD',
			unité: '€/mois',
			arrondi: 'oui',
		}).nodeValue as number

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + indemnitésCDD - cotisationsSalariales()
		)
	})

	it('n’inclut pas les titres-restaurant déductibles', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBase = montantNetSocial()

		const montantTRDéductible = engine.evaluate({
			valeur:
				'salarié . rémunération . frais professionnels . titres-restaurant . déductible . plafond unitaire',
			contexte: {
				'salarié . rémunération . frais professionnels . titres-restaurant':
					"'oui'",
			},
		}).nodeValue as number

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . frais professionnels . titres-restaurant':
				"'oui'",
			'salarié . rémunération . frais professionnels . titres-restaurant . nombre':
				'10 titres-restaurant/mois',
			'salarié . rémunération . frais professionnels . titres-restaurant . taux employeur':
				'50%',
			'salarié . rémunération . frais professionnels . titres-restaurant . montant unitaire': `${2 * montantTRDéductible} €/titre-restaurant`,
		})

		expect(montantNetSocial()).toEqual(MNSDeBase)
	})

	it('inclut les titres-restaurant supérieurs au plafond déductible', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		const montantTRDéductible = engine.evaluate({
			valeur:
				'salarié . rémunération . frais professionnels . titres-restaurant . déductible . plafond unitaire',
			contexte: {
				'salarié . rémunération . frais professionnels . titres-restaurant':
					"'oui'",
			},
		}).nodeValue as number

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . frais professionnels . titres-restaurant':
				"'oui'",
			'salarié . rémunération . frais professionnels . titres-restaurant . nombre':
				'10 titres-restaurant/mois',
			'salarié . rémunération . frais professionnels . titres-restaurant . taux employeur':
				'50%',
			'salarié . rémunération . frais professionnels . titres-restaurant . montant unitaire': `${2 * (montantTRDéductible + 1)} €/titre-restaurant`, // 1 € de non déductible par ticket-restaurant
		})

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + 10 - cotisationsSalariales()
		)
	})

	it('n’inclut pas la prise en charge de l’abonnement de transports publics déductible (75%)', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBase = montantNetSocial()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . frais professionnels . trajets domicile travail . transports publics . montant':
				'100 €/mois',
			'salarié . rémunération . frais professionnels . trajets domicile travail . transports publics . taux employeur':
				'75%',
		})

		expect(montantNetSocial()).toEqual(MNSDeBase)
	})

	it('inclut la prise en charge de l’abonnement de transports publics supérieure au plafond déductible (75%)', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . frais professionnels . trajets domicile travail . transports publics . montant':
				'100 €/mois',
			'salarié . rémunération . frais professionnels . trajets domicile travail . transports publics . taux employeur':
				'100%',
		})

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + 25 - cotisationsSalariales()
		)
	})

	it('n’inclut pas la prime de transport inférieure au plafond déductible (400 €/an)', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBase = montantNetSocial()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . frais professionnels . trajets domicile travail . prime de transport . montant':
				'400 €/an',
		})

		expect(montantNetSocial()).toEqual(MNSDeBase)
	})

	it('inclut la part de la prime de transport supérieure au plafond déductible (400 €/an)', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . frais professionnels . trajets domicile travail . prime de transport . montant':
				'520 €/an',
		})

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + 10 - cotisationsSalariales()
		)
	})

	it('n’inclut pas le forfait mobilités durables inférieure au plafond déductible (700 €/an)', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBase = montantNetSocial()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . frais professionnels . trajets domicile travail . forfait mobilités durables . montant':
				'700 €/an',
		})

		expect(montantNetSocial()).toEqual(MNSDeBase)
	})

	it('inclut la part du forfait mobilités durables supérieure au plafond déductible (700 €/an)', () => {
		engine.setSituation(situationDeBase)
		const MNSDeBaseAvantDéduction = montantNetSocial() + cotisationsSalariales()

		engine.setSituation({
			...situationDeBase,
			'salarié . rémunération . frais professionnels . trajets domicile travail . forfait mobilités durables . montant':
				'820 €/an',
		})

		expect(montantNetSocial()).toEqual(
			MNSDeBaseAvantDéduction + 10 - cotisationsSalariales()
		)
	})
})
