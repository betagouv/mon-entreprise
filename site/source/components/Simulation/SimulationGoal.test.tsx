import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import règles from 'modele-social'
import { describe, expect, it } from 'vitest'

import { DottedName } from '@/domaine/publicodes/DottedName'
import { TestProvider } from '@/test/TestProvider'
import { EngineProvider } from '@/utils/publicodes/EngineContext'
import { engineFactory } from '@/utils/publicodes/engineFactory'

import { SimulationGoal } from './SimulationGoal'

const moteurDuModèle = engineFactory(règles)

const salaireNet: DottedName =
	'salarié . rémunération . net . à payer avant impôt'

describe('SimulationGoal', () => {
	it('remplace le montant affiché par celui saisi après avoir effacé le champ', async () => {
		const user = userEvent.setup()
		const moteur = moteurDuModèle
			.shallowCopy()
			.setSituation({ [salaireNet]: '2500 €/mois' })
		render(
			<TestProvider>
				<EngineProvider value={moteur}>
					<SimulationGoal dottedName={salaireNet} />
				</EngineProvider>
			</TestProvider>
		)
		const champ = screen.getByRole('textbox', { name: /^Salaire net/ })
		expect(champ).toHaveDisplayValue(/^2\s500\s€$/)

		await user.clear(champ)
		await user.type(champ, '2000')

		expect(champ).toHaveDisplayValue(/^2\s000\s€$/)
	})
})
