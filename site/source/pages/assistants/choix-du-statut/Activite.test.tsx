import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import rules from 'modele-social'
import { describe, expect, it } from 'vitest'

import { makeStore } from '@/store/store'
import { TestProvider } from '@/test/TestProvider'
import { EngineProvider } from '@/utils/publicodes/EngineContext'
import { engineFactory } from '@/utils/publicodes/engineFactory'

import { Activité } from './Activite'
import { choixDuStatutConfig } from './simulationConfig'

const afficheLaPage = () => {
	const user = userEvent.setup()
	const engine = engineFactory(rules).setSituation(
		choixDuStatutConfig.situation
	)
	const store = makeStore()
	store.dispatch({
		type: 'CONFIGURE_LA_SIMULATION',
		config: choixDuStatutConfig,
		url: '/',
		key: 'test',
	})

	render(
		<TestProvider store={store}>
			<EngineProvider value={engine}>
				<Activité />
			</EngineProvider>
		</TestProvider>
	)

	return user
}

describe('Activité', () => {
	it('affiche la question sur la nature de l’activité principale', async () => {
		afficheLaPage()

		expect(await screen.findByText(/Activité principale/i)).toBeVisible()
	})

	it.each([/Artisanale/i, /Commerciale/i])(
		'affiche la question sur le type d’activité après avoir choisi une activité %s',
		async (activité) => {
			const user = afficheLaPage()

			await user.click(await screen.findByLabelText(activité))

			expect(screen.getByLabelText(activité)).toBeChecked()

			expect(await screen.findByText(/Type d’activité/i)).toBeVisible()
		}
	)

	it('affiche la question sur l’activité réglementée après avoir choisi une activité libérale', async () => {
		const user = afficheLaPage()

		await user.click(await screen.findByLabelText('Libérale'))

		expect(await screen.findByText(/Activité réglementée/i)).toBeVisible()
	})

	it('permet de changer de nature d’activité', async () => {
		const user = afficheLaPage()

		await user.click(await screen.findByLabelText('Artisanale'))

		expect(await screen.findByText(/Type d’activité/i)).toBeVisible()

		await user.click(screen.getByLabelText('Libérale'))

		expect(screen.queryByText(/Type d’activité/i)).not.toBeInTheDocument()

		expect(await screen.findByText(/Activité réglementée/i)).toBeVisible()
	})
})
