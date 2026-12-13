import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { EmbeddedContextProvider } from '@/hooks/useIsEmbedded'
import { environnement } from '@/services/environnement'
import { TestProvider } from '@/test/TestProvider'

import { SimulationGoals } from './SimulationGoals'

const afficherLesObjectifs = (chemin = '/simulateurs/indépendant') => {
	window.history.replaceState(null, '', chemin)

	return render(
		<TestProvider>
			<EmbeddedContextProvider>
				<SimulationGoals>
					<p>Objectifs de la simulation</p>
				</SimulationGoals>
			</EmbeddedContextProvider>
		</TestProvider>
	)
}

const IFRAME = '/iframes/simulateur-independant?lang=fr'

describe('SimulationGoals', () => {
	beforeEach(() => {
		environnement.urls.fr = 'https://mon-entreprise.urssaf.fr'
		environnement.urls.en = 'https://mycompanyinfrance.urssaf.fr'
	})

	afterEach(() => {
		window.history.replaceState(null, '', '/')
	})

	it('affiche le choix de la langue au-dessus de la simulation', () => {
		afficherLesObjectifs()

		const choixDeLangue = screen.getByRole('navigation', { name: 'Langue' })

		expect(
			choixDeLangue.compareDocumentPosition(
				screen.getByText('Objectifs de la simulation')
			)
		).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
	})

	it('place le logo avant le choix de la langue dans une iframe', () => {
		afficherLesObjectifs(IFRAME)

		const logo = screen.getByRole('link', {
			name: 'Accéder au site mon-entreprise, nouvelle fenêtre',
		})
		const choixDeLangue = screen.getByRole('navigation', { name: 'Langue' })

		expect(logo.compareDocumentPosition(choixDeLangue)).toBe(
			Node.DOCUMENT_POSITION_FOLLOWING
		)
	})
})
