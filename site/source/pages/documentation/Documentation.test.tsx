import { act, render, screen } from '@testing-library/react'
import rules from 'modele-social'
import rulesTI from 'modele-ti'
import { Route, Routes, useNavigate } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { TestProvider } from '@/test/TestProvider'
import { engineFactory } from '@/utils/publicodes/engineFactory'

import Documentation from './Documentation'

const BASE_PATH = '/documentation'
const TIMEOUT = 20_000

const moteur = engineFactory(rules)

const afficherLaDocumentation = (cheminDemandé: string) => {
	window.history.replaceState(null, '', `${BASE_PATH}/${cheminDemandé}`)

	render(
		<TestProvider>
			<Routes>
				<Route
					path={`${BASE_PATH}/*`}
					element={
						<Documentation
							documentationPath={BASE_PATH}
							engine={moteur}
							nomModèle="modele-social"
						/>
					}
				/>
			</Routes>
		</TestProvider>
	)
}

describe('Documentation', () => {
	it("affiche la 404 sans quitter l'URL lorsqu'elle ne désigne aucune règle", async () => {
		afficherLaDocumentation('règle-inexistante')

		expect(
			await screen.findByText(/Cette page n'existe pas/i)
		).toBeInTheDocument()
		expect(decodeURI(window.location.pathname)).toBe(
			`${BASE_PATH}/règle-inexistante`
		)
	})

	it(
		"documente la règle désignée par l'URL",
		async () => {
			afficherLaDocumentation('salarié/contrat/salaire-brut')

			expect(
				await screen.findByRole(
					'heading',
					{ name: /Salaire brut/ },
					{ timeout: TIMEOUT }
				)
			).toBeInTheDocument()
		},
		TIMEOUT
	)

	it(
		"passe d'une règle d'un modèle à une règle d'un autre modèle",
		async () => {
			const moteurTI = engineFactory(rulesTI, 'modele-ti')
			let navigue: ReturnType<typeof useNavigate>

			const ExposeLaNavigation = () => {
				navigue = useNavigate()

				return null
			}

			window.history.replaceState(
				null,
				'',
				`${BASE_PATH}/modele-ti/indépendant/rémunération`
			)

			render(
				<TestProvider>
					<ExposeLaNavigation />
					<Routes>
						<Route
							path={`${BASE_PATH}/modele-ti/*`}
							element={
								<Documentation
									documentationPath={`${BASE_PATH}/modele-ti`}
									engine={moteurTI}
									nomModèle="modele-ti"
								/>
							}
						/>
						<Route
							path={`${BASE_PATH}/*`}
							element={
								<Documentation
									documentationPath={BASE_PATH}
									engine={moteur}
									nomModèle="modele-social"
								/>
							}
						/>
					</Routes>
				</TestProvider>
			)

			act(() => {
				navigue(`${BASE_PATH}/salarié/rémunération`)
			})

			expect(
				await screen.findByRole(
					'heading',
					{ level: 1, name: /Rémunération/ },
					{ timeout: TIMEOUT }
				)
			).toBeInTheDocument()
		},
		TIMEOUT
	)
})
