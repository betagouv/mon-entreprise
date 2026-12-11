import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { TestProvider } from '@/test/TestProvider'

import { QuestionsPrincipales } from './QuestionsPrincipales'

describe('QuestionsPrincipales', () => {
	it('propose de préciser la situation quand des précisions existent', () => {
		render(
			<TestProvider>
				<QuestionsPrincipales
					questions={[]}
					onPréciser={vi.fn()}
					onReset={vi.fn()}
				/>
			</TestProvider>
		)

		expect(
			screen.getByRole('button', { name: /préciser votre situation/i })
		).toBeInTheDocument()
	})

	it('propose de remettre les valeurs par défaut quand il n’y a rien à préciser', () => {
		render(
			<TestProvider>
				<QuestionsPrincipales questions={[]} onReset={vi.fn()} />
			</TestProvider>
		)

		expect(
			screen.queryByRole('button', { name: /préciser votre situation/i })
		).not.toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: /valeurs par défaut/i })
		).toBeInTheDocument()
	})

	it('appelle la fonction de réinitialisation au clic', async () => {
		const onReset = vi.fn()
		render(
			<TestProvider>
				<QuestionsPrincipales questions={[]} onReset={onReset} />
			</TestProvider>
		)

		await userEvent.click(
			screen.getByRole('button', { name: /valeurs par défaut/i })
		)

		await waitFor(() => expect(onReset).toHaveBeenCalledOnce())
	})
})
