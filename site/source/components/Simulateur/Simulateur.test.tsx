import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { MergedSimulatorMetadata } from '@/hooks/useSimulatorsMetadata'
import { environnement } from '@/services/environnement'
import { TestProvider } from '@/test/TestProvider'

import { Simulateur } from './Simulateur'

const metadata = {
	id: 'simulateur-de-test',
} as unknown as MergedSimulatorMetadata

describe('Simulateur', () => {
	beforeEach(() => {
		environnement.urls.fr = 'https://mon-entreprise.urssaf.fr'
		environnement.urls.en = 'https://mycompanyinfrance.urssaf.fr'
	})

	it('affiche le choix de la langue au-dessus de la simulation', () => {
		render(
			<TestProvider>
				<Simulateur
					metadata={metadata}
					montantsÀSaisir={<p>Montants à saisir</p>}
					onReset={() => {}}
					simulationEstCommencée={false}
				/>
			</TestProvider>
		)

		const choixDeLangue = screen.getByRole('navigation', { name: 'Langue' })

		expect(
			choixDeLangue.compareDocumentPosition(
				screen.getByText('Montants à saisir')
			)
		).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
	})
})
