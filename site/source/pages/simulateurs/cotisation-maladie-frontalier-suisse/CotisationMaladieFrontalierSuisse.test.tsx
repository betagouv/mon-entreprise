import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import { testerEn } from '@/test/testerEn'
import { TestProvider } from '@/test/TestProvider'

import CotisationMaladieFrontalierSuisse from './CotisationMaladieFrontalierSuisse'

type Utilisateur = ReturnType<typeof userEvent.setup>

const afficherLeSimulateur = () =>
	render(
		<TestProvider>
			<CotisationMaladieFrontalierSuisse />
		</TestProvider>
	)

const champAnnéeDeCotisation = () =>
	screen.findByRole('button', { name: /année de cotisation/i })

const choisirAnnéeDeCotisation = async (
	utilisateur: Utilisateur,
	année: string
) => {
	await utilisateur.click(await champAnnéeDeCotisation())
	await utilisateur.click(await screen.findByRole('option', { name: année }))
}

const saisirSalaires = async (utilisateur: Utilisateur, montant = '50000') =>
	utilisateur.type(await screen.findByLabelText(/Salaires perçus en/i), montant)

const saisirDate = async (
	utilisateur: Utilisateur,
	libellé: RegExp,
	date: string
) =>
	utilisateur.type(await screen.findByRole('textbox', { name: libellé }), date)

const DÉBUT = /date de début d.affiliation/i
const FIN = /date de fin d.affiliation/i

describe('Simulateur cotisation maladie frontalier suisse', () => {
	beforeEach(() => {
		testerEn(2026)
		window.history.replaceState(null, '', '/')
	})

	it("propose l'année en cours par défaut et demande les revenus de deux ans plus tôt", async () => {
		afficherLeSimulateur()

		expect(await champAnnéeDeCotisation()).toHaveTextContent('2026')
		expect(
			screen.getByLabelText(/Salaires perçus en 2024/i)
		).toBeInTheDocument()
		expect(
			screen.getByLabelText(/Autres revenus perçus en 2024/i)
		).toBeInTheDocument()
	})

	it("propose les dates d'affiliation sous l'année de cotisation dès l'arrivée", async () => {
		afficherLeSimulateur()

		expect(
			await screen.findByRole('textbox', { name: DÉBUT })
		).toBeInTheDocument()
		expect(screen.getByRole('textbox', { name: FIN })).toBeInTheDocument()
	})

	it("ne propose pas de préciser la situation, toutes les questions étant sur l'écran principal", async () => {
		afficherLeSimulateur()

		await champAnnéeDeCotisation()

		expect(
			screen.queryByRole('button', { name: /préciser votre situation/i })
		).not.toBeInTheDocument()
	})

	it("remet les valeurs par défaut depuis l'écran principal", async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await choisirAnnéeDeCotisation(utilisateur, '2025')
		await saisirSalaires(utilisateur)
		await screen.findByText(/Cotisation annuelle/i)

		await utilisateur.click(
			screen.getByRole('button', { name: /valeurs par défaut/i })
		)

		await waitFor(() =>
			expect(screen.queryByText(/Cotisation annuelle/i)).not.toBeInTheDocument()
		)
		expect(await champAnnéeDeCotisation()).toHaveTextContent('2026')
	})

	it("demande les revenus de deux ans avant l'année de cotisation choisie", async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await choisirAnnéeDeCotisation(utilisateur, '2025')

		expect(
			await screen.findByLabelText(/Salaires perçus en 2023/i)
		).toBeInTheDocument()
	})

	it("n'affiche pas la cotisation tant que les salaires ne sont pas saisis", async () => {
		afficherLeSimulateur()

		await champAnnéeDeCotisation()

		expect(screen.queryByText(/Cotisation annuelle/i)).not.toBeInTheDocument()
	})

	it('affiche les cotisations annuelle et mensuelle pour une année pleine', async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await saisirSalaires(utilisateur)

		expect(
			await screen.findByText(
				/d’après vos revenus 2024,\s*applicable à votre cotisation maladie 2026/i
			)
		).toBeInTheDocument()
		expect(screen.getByText(/Cotisation annuelle/i)).toBeInTheDocument()
		expect(screen.getByText(/Cotisation mensuelle/i)).toBeInTheDocument()
		expect(
			screen.queryByText(/Cotisation en année pleine/i)
		).not.toBeInTheDocument()
	})

	it("permet de recharger la simulation depuis l'URL produite", async () => {
		const utilisateur = userEvent.setup()
		const { unmount } = afficherLeSimulateur()

		await choisirAnnéeDeCotisation(utilisateur, '2025')
		await saisirSalaires(utilisateur)
		await screen.findByText(/Cotisation annuelle/i)

		const recherche = window.location.search
		unmount()
		window.history.replaceState(null, '', `/${recherche}`)
		afficherLeSimulateur()

		expect(await screen.findByText(/Cotisation annuelle/i)).toBeInTheDocument()
		expect(await champAnnéeDeCotisation()).toHaveTextContent('2025')
	})

	it("ne propose de partager la simulation qu'une fois la situation initiale modifiée", async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await champAnnéeDeCotisation()
		expect(
			screen.queryByRole('button', { name: /lien de partage/i })
		).not.toBeInTheDocument()

		await saisirSalaires(utilisateur)

		expect(
			await screen.findByRole('button', { name: /lien de partage/i })
		).toBeInTheDocument()
	})

	it("met en avant la cotisation de l'année proratisée, suivie de l'année pleine et de sa mensualité, quand l'affiliation commence dans l'année", async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await saisirSalaires(utilisateur)
		await saisirDate(utilisateur, DÉBUT, '01/07/2026')

		expect(await screen.findByText(/^Cotisation 2026$/i)).toBeInTheDocument()
		expect(screen.getByText(/à partir du 01\/07\/2026/i)).toBeInTheDocument()
		expect(
			screen.getByText(
				/d’après vos revenus 2024,\s*applicable à votre cotisation maladie 2026/i
			)
		).toBeInTheDocument()
		expect(screen.getByText(/Cotisation en année pleine/i)).toBeInTheDocument()
		expect(screen.getByText(/Cotisation mensuelle/i)).toBeInTheDocument()
	})

	it("explique l'absence de cotisation, sans demander les revenus, quand l'affiliation s'est terminée avant l'année choisie", async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await saisirDate(utilisateur, FIN, '31/12/2025')

		expect(
			await screen.findByText(/Aucune cotisation maladie pour 2026/i)
		).toBeInTheDocument()
		expect(
			screen.getByText(/Votre affiliation s’est terminée le 31\/12\/2025/i)
		).toBeInTheDocument()
		expect(
			screen.queryByLabelText(/Salaires perçus en/i)
		).not.toBeInTheDocument()
	})

	it("annonce l'absence de cotisation dans une zone de statut présente avant la saisie", async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		const zoneDeStatut = await screen.findByRole('status')
		await saisirDate(utilisateur, FIN, '31/12/2025')

		await waitFor(() =>
			expect(zoneDeStatut).toHaveTextContent(
				/Aucune cotisation maladie pour 2026/i
			)
		)
	})

	it("explique l'absence de cotisation quand l'affiliation commence après l'année choisie", async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await choisirAnnéeDeCotisation(utilisateur, '2025')
		await saisirDate(utilisateur, DÉBUT, '01/03/2026')

		expect(
			await screen.findByText(/Aucune cotisation maladie pour 2025/i)
		).toBeInTheDocument()
		expect(
			screen.getByText(/Votre affiliation commence le 01\/03\/2026/i)
		).toBeInTheDocument()
	})

	it('refuse une date de début d’affiliation antérieure à 2014', async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await saisirSalaires(utilisateur)
		await saisirDate(utilisateur, DÉBUT, '31/12/2013')

		expect(
			await screen.findByText(/ne peut pas être antérieure au 01\/01\/2014/i)
		).toBeInTheDocument()
	})

	it("refuse une fin d'affiliation antérieure à la date de début", async () => {
		const utilisateur = userEvent.setup()
		afficherLeSimulateur()

		await saisirSalaires(utilisateur)
		await saisirDate(utilisateur, DÉBUT, '01/01/2026')
		await saisirDate(utilisateur, FIN, '30/09/2025')

		expect(
			await screen.findByText(/doit être postérieure à la date de début/i)
		).toBeInTheDocument()
		expect(
			screen.queryByText(/Cotisation en année pleine/i)
		).not.toBeInTheDocument()
	})
})
