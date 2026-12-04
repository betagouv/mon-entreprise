import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import règles from 'modele-social'
import { describe, expect, it } from 'vitest'

import { DottedName } from '@/domaine/publicodes/DottedName'
import { TestProvider } from '@/test/TestProvider'
import { EngineProvider } from '@/utils/publicodes/EngineContext'
import { engineFactory } from '@/utils/publicodes/engineFactory'

import { SimulationGoal } from './SimulationGoal'

const salaireNet: DottedName =
	'salarié . rémunération . net . à payer avant impôt'

describe('SimulationGoal', () => {
	it('remplace le montant affiché par celui saisi après avoir effacé le champ', async () => {
		const user = userEvent.setup()
		const engine = engineFactory(règles).setSituation({
			[salaireNet]: '2500 €/mois',
		})
		render(
			<TestProvider>
				<EngineProvider value={engine}>
					<SimulationGoal dottedName={salaireNet} />
				</EngineProvider>
			</TestProvider>
		)
		const field = screen.getByRole('textbox', { name: /^Salaire net/ })
		expect(field).toHaveDisplayValue(/^2\s500\s€$/)

		await user.clear(field)
		await user.type(field, '2000')

		expect(field).toHaveDisplayValue(/^2\s000\s€$/)
	})
})
