import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { TestProvider } from '@/test/TestProvider'

import { Salarié } from './Salarié'

const TIMEOUT = 10_000
const TEST_TIMEOUT = 30_000

describe('Simulateur salarié', () => {
	it(
		'calcule le salaire net à partir du salaire brut saisi',
		async () => {
			const user = userEvent.setup()
			render(
				<TestProvider>
					<Salarié />
				</TestProvider>
			)
			const salaireBrutField = await screen.findByRole(
				'textbox',
				{ name: /^Salaire brut/ },
				{ timeout: TIMEOUT }
			)
			const salaireNetField = screen.getByRole('textbox', {
				name: /^Salaire net,/,
			})

			await user.type(salaireBrutField, '3000')

			await waitFor(
				() => expect(salaireNetField).toHaveDisplayValue(/^\d[\d\s]*\s€$/),
				{ timeout: TIMEOUT }
			)
		},
		TEST_TIMEOUT
	)
})
