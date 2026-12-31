import { render, screen } from '@testing-library/react'
import regles from 'modele-social'
import { describe, expect, it } from 'vitest'

import { testerEn } from '@/test/testerEn'
import { TestProvider } from '@/test/TestProvider'
import { EngineProvider } from '@/utils/publicodes/EngineContext'
import { engineFactory } from '@/utils/publicodes/engineFactory'

import { YearSelectionBanner } from './YearSelectionBanner'

const afficherBandeauSimulationDe = (anneeSimulee: number) => {
	const engine = engineFactory(regles).setSituation({
		date: `01/01/${anneeSimulee}`,
	})
	render(
		<TestProvider>
			<EngineProvider value={engine}>
				<YearSelectionBanner />
			</EngineProvider>
		</TestProvider>
	)

	return screen.queryAllByRole('button').map((bouton) => bouton.textContent)
}

describe('YearSelectionBanner', () => {
	it('propose uniquement l’année précédente quand on simule l’année en cours', () => {
		testerEn(2026)

		expect(afficherBandeauSimulationDe(2026)).toEqual([
			'Accéder au simulateur 2025',
		])
	})

	it('propose uniquement de retourner à l’année en cours quand on simule l’année précédente', () => {
		testerEn(2026)

		expect(afficherBandeauSimulationDe(2025)).toEqual([
			'Retourner au simulateur 2026',
		])
	})

	it('propose l’année en cours et la précédente quand on simule l’année d’avant la précédente depuis un lien partagé', () => {
		testerEn(2026)

		expect(afficherBandeauSimulationDe(2024)).toEqual([
			'Retourner au simulateur 2026',
			'Accéder au simulateur 2025',
		])
	})

	it('propose l’année en cours et la précédente quand on simule une année plus ancienne depuis un lien partagé', () => {
		testerEn(2026)

		expect(afficherBandeauSimulationDe(2022)).toEqual([
			'Retourner au simulateur 2026',
			'Accéder au simulateur 2025',
		])
	})

	it('suit le passage à l’année suivante sans modification du code', () => {
		testerEn(2027)

		expect(afficherBandeauSimulationDe(2027)).toEqual([
			'Accéder au simulateur 2026',
		])
	})
})
