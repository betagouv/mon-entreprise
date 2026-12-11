import * as O from 'effect/Option'
import { beforeEach, describe, expect, it } from 'vitest'

import { eurosParAn } from '@/domaine/MontantRecurrent'
import { testerEn } from '@/test/testerEn'

import { AnnéeDeCotisation } from './annee-de-cotisation'
import { SituationFrontalierSuisse, situationInitiale } from './situation'
import { decodeSituation, encodeSituation } from './situation-query-string'

const encodeBrut = (valeur: object) =>
	Buffer.from(JSON.stringify(valeur)).toString('base64url')

describe('encodeSituation / decodeSituation', () => {
	beforeEach(() => {
		testerEn(2026)
	})

	const situationComplète = (): SituationFrontalierSuisse => ({
		...situationInitiale(),
		annéeCotisation: 2025 as AnnéeDeCotisation,
		dateAffiliation: O.some(new Date(2025, 0, 15)),
		dateFinAffiliation: O.some(new Date(2026, 8, 30)),
		salaires: O.some(eurosParAn(50_000)),
		autresRevenus: O.some(eurosParAn(1_000)),
	})

	it('restitue la situation complète après un aller-retour', () => {
		expect(decodeSituation(encodeSituation(situationComplète()))).toEqual(
			situationComplète()
		)
	})

	it('restitue une situation partielle après un aller-retour', () => {
		const partielle: SituationFrontalierSuisse = {
			...situationInitiale(),
			dateAffiliation: O.some(new Date(2026, 0, 15)),
		}

		expect(decodeSituation(encodeSituation(partielle))).toEqual(partielle)
	})

	it('produit une chaîne utilisable telle quelle dans une URL', () => {
		const chaîne = encodeSituation(situationComplète())

		expect(chaîne).toBe(encodeURIComponent(chaîne))
	})

	it('retourne la situation initiale pour une chaîne invalide', () => {
		expect(decodeSituation('n’importe quoi')).toEqual(situationInitiale())
	})

	it('ignore les champs mal formés', () => {
		const chaîne = encodeBrut({
			dateAffiliation: 'pas-une-date',
			salaires: 'abc',
		})

		expect(decodeSituation(chaîne)).toEqual(situationInitiale())
	})

	it("ignore une date qui n'existe pas dans le calendrier", () => {
		const chaîne = encodeBrut({ dateAffiliation: '2026-02-30' })

		expect(decodeSituation(chaîne).dateAffiliation).toEqual(O.none())
	})

	it("retient l'année en cours pour un lien sans année de cotisation", () => {
		const chaîne = encodeBrut({ salaires: 50_000 })

		expect(decodeSituation(chaîne).annéeCotisation).toBe(2026)
	})

	it("retient l'année en cours pour une année de cotisation qui n'est plus proposée", () => {
		const chaîne = encodeBrut({ annéeCotisation: 2019 })

		expect(decodeSituation(chaîne).annéeCotisation).toBe(2026)
	})
})
