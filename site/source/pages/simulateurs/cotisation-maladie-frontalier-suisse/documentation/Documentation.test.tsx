import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { FrontalierSuisseProvider } from '@/contextes/frontalier-suisse'
import { TestProvider } from '@/test/TestProvider'

import { DocumentationHub } from '.'

describe('Documentation du simulateur TFS', () => {
	beforeEach(() => {
		window.history.pushState({}, '', '/documentation')
	})

	it('affiche le titre de la page d’accueil en français', async () => {
		render(
			<TestProvider>
				<FrontalierSuisseProvider>
					<DocumentationHub />
				</FrontalierSuisseProvider>
			</TestProvider>
		)

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Comprendre le calcul de votre cotisation maladie',
			})
		).toBeInTheDocument()
	})

	it('affiche le titre de la page d’accueil en anglais', async () => {
		render(
			<TestProvider language="en">
				<FrontalierSuisseProvider>
					<DocumentationHub />
				</FrontalierSuisseProvider>
			</TestProvider>
		)

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /understanding how your health insurance contribution is calculated/i,
			})
		).toBeInTheDocument()
	})
})
