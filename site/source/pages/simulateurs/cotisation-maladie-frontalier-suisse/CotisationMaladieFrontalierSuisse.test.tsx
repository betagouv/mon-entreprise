import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import { testerEn } from '@/test/testerEn'
import { TestProvider } from '@/test/TestProvider'

import CotisationMaladieFrontalierSuisse from './CotisationMaladieFrontalierSuisse'

const saisirDateAffiliation = async (
	user: ReturnType<typeof userEvent.setup>,
	dateAffiliation: string
) => {
	const champ = await screen.findByRole('textbox', {
		name: /date de début d.affiliation/i,
	})
	await user.type(champ, dateAffiliation)
}

const saisirSituationComplète = async (
	user: ReturnType<typeof userEvent.setup>,
	dateAffiliation = '15/01/2026'
) => {
	await saisirDateAffiliation(user, dateAffiliation)
	await user.type(screen.getByLabelText(/Salaires perçus en/i), '50000')
}

describe('Simulateur cotisation maladie frontalier suisse', () => {
	beforeEach(() => {
		testerEn(2026)
		window.history.replaceState(null, '', '/')
	})

	it("permet de recharger la simulation depuis l'URL produite", async () => {
		const user = userEvent.setup()
		const { unmount } = render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user)
		await screen.findByText(/Cotisation maladie annuelle/i)

		const recherche = window.location.search
		unmount()
		window.history.replaceState(null, '', `/${recherche}`)

		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		expect(
			await screen.findByText(/Cotisation maladie annuelle/i)
		).toBeInTheDocument()
		expect(
			screen.getByRole('textbox', { name: /date de début d.affiliation/i })
		).toHaveValue('15/01/2026')
	})

	it('affiche les trois champs de saisie au montage', async () => {
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		expect(
			await screen.findByRole('textbox', {
				name: /date de début d.affiliation/i,
			})
		).toBeInTheDocument()
		expect(screen.getByText(/Salaires perçus en/i)).toBeInTheDocument()
		expect(screen.getByText(/Autres revenus perçus en/i)).toBeInTheDocument()
	})

	it("n'affiche pas la cotisation tant que la saisie est incomplète", async () => {
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await screen.findByRole('textbox', {
			name: /date de début d.affiliation/i,
		})

		expect(
			screen.queryByText(/Cotisation maladie annuelle/i)
		).not.toBeInTheDocument()
	})

	it('affiche la cotisation une fois la saisie complète', async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user)

		expect(
			await screen.findByText(/Cotisation maladie annuelle/i)
		).toBeInTheDocument()
	})

	it("demande les revenus perçus deux ans avant l'année de cotisation", async () => {
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		expect(
			await screen.findByLabelText(/Salaires perçus en 2024/i)
		).toBeInTheDocument()
		expect(
			screen.getByLabelText(/Autres revenus perçus en 2024/i)
		).toBeInTheDocument()
	})

	it("précise que l'estimation part des revenus N-2 et s'applique à la cotisation de l'année", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user)

		expect(
			await screen.findByText(
				/d’après vos revenus 2024,\s*applicable à votre cotisation 2026/i
			)
		).toBeInTheDocument()
	})

	it("suit l'année de fin d'une affiliation terminée pour l'année des revenus", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirDateAffiliation(user, '01/01/2025')
		await user.click(
			await screen.findByRole('button', { name: /préciser votre situation/i })
		)
		await user.click(
			await screen.findByRole('button', { name: /modifier affiliation/i })
		)
		await user.type(
			await screen.findByRole('textbox', {
				name: /date de fin d.affiliation/i,
			}),
			'31/12/2025'
		)

		expect(
			await screen.findByLabelText(/Salaires perçus en 2023/i)
		).toBeInTheDocument()
	})

	it("avertit quand l'affiliation est dans le futur", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user, '15/01/2030')

		expect(
			await screen.findByText(/cette estimation suppose que le taux/i)
		).toBeInTheDocument()
	})

	it('propose de préciser la situation dès que la question principale est répondue', async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await screen.findByRole('textbox', {
			name: /date de début d.affiliation/i,
		})
		expect(
			screen.queryByRole('button', { name: /préciser votre situation/i })
		).not.toBeInTheDocument()

		await saisirDateAffiliation(user, '15/01/2026')

		expect(
			await screen.findByRole('button', { name: /préciser votre situation/i })
		).toBeInTheDocument()
	})

	it("ne propose de partager la simulation qu'une fois la situation initiale modifiée", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await screen.findByRole('textbox', {
			name: /date de début d.affiliation/i,
		})
		expect(
			screen.queryByRole('button', { name: /lien de partage/i })
		).not.toBeInTheDocument()

		await saisirDateAffiliation(user, '15/01/2026')

		expect(
			await screen.findByRole('button', { name: /lien de partage/i })
		).toBeInTheDocument()
	})

	it("prend en compte la fin d'affiliation saisie en question", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user, '01/01/2026')

		await screen.findByText(/Cotisation maladie annuelle/i)
		expect(screen.queryByText(/au prorata/i)).not.toBeInTheDocument()

		await user.click(
			screen.getByRole('button', { name: /préciser votre situation/i })
		)
		await user.click(
			await screen.findByRole('button', { name: /modifier affiliation/i })
		)
		const champFin = await screen.findByRole('textbox', {
			name: /date de fin d.affiliation/i,
		})
		await user.type(champFin, '30/09/2026')

		expect(await screen.findByText(/au prorata/i)).toBeInTheDocument()
	})

	it("affiche l'affiliation et sa période dans la liste des précisions", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user)
		await user.click(
			await screen.findByRole('button', { name: /préciser votre situation/i })
		)

		expect(await screen.findByText('Affiliation')).toBeInTheDocument()
		expect(screen.getByText(/depuis le 15\/01\/2026/i)).toBeInTheDocument()
	})

	it("affiche la période d'affiliation complète dans la liste des précisions", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user, '01/01/2026')
		await user.click(
			await screen.findByRole('button', { name: /préciser votre situation/i })
		)
		await user.click(
			await screen.findByRole('button', { name: /modifier affiliation/i })
		)
		const champFin = await screen.findByRole('textbox', {
			name: /date de fin d.affiliation/i,
		})
		await user.type(champFin, '30/09/2026')
		await user.click(
			screen.getByRole('button', { name: /revenir à la liste/i })
		)

		expect(
			await screen.findByText(/du 01\/01\/2026 au 30\/09\/2026/i)
		).toBeInTheDocument()
	})

	it('refuse une date de début d’affiliation antérieure à 2014', async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user, '31/12/2013')

		expect(
			await screen.findByText(/ne peut pas être antérieure au 01\/01\/2014/i)
		).toBeInTheDocument()
		expect(
			screen.queryByText(/Cotisation maladie annuelle/i)
		).not.toBeInTheDocument()
	})

	it("refuse une fin d'affiliation antérieure à la date de début", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user, '01/01/2026')
		await screen.findByText(/Cotisation maladie annuelle/i)

		await user.click(
			screen.getByRole('button', { name: /préciser votre situation/i })
		)
		await user.click(
			await screen.findByRole('button', { name: /modifier affiliation/i })
		)
		const champFin = await screen.findByRole('textbox', {
			name: /date de fin d.affiliation/i,
		})
		await user.type(champFin, '30/09/2025')

		expect(
			await screen.findByText(/doit être postérieure à la date de début/i)
		).toBeInTheDocument()
		expect(screen.getByText(/Cotisation maladie annuelle/i)).toBeInTheDocument()
		expect(screen.queryByText(/au prorata/i)).not.toBeInTheDocument()
	})

	it("n'avertit pas quand l'affiliation est dans l'année courante", async () => {
		const user = userEvent.setup()
		render(
			<TestProvider>
				<CotisationMaladieFrontalierSuisse />
			</TestProvider>
		)

		await saisirSituationComplète(user)
		await screen.findByText(/Cotisation maladie annuelle/i)

		expect(
			screen.queryByText(/cette estimation suppose que le taux/i)
		).not.toBeInTheDocument()
	})
})
