import { beforeEach, describe, expect, it, vi } from 'vitest'

import { chargeModèle } from '@/utils/chargeModele'

import { getOrCreateEnginePromise, loadEngine } from './engineCache'

vi.mock('@/utils/chargeModele')

const erreurRéseau = new TypeError(
	'Failed to fetch dynamically imported module'
)

describe('engineCache', () => {
	beforeEach(() => {
		vi.mocked(chargeModèle).mockReset()
	})

	it('signale l’échec du téléchargement au lieu d’attendre sans fin', async () => {
		vi.mocked(chargeModèle).mockRejectedValueOnce(erreurRéseau)

		await expect(getOrCreateEnginePromise('modele-ti')).rejects.toThrow(
			erreurRéseau
		)

		expect(() => loadEngine('modele-ti')).toThrow(erreurRéseau)
	})

	it('signale encore l’échec pendant une nouvelle tentative', async () => {
		vi.mocked(chargeModèle)
			.mockRejectedValueOnce(erreurRéseau)
			.mockReturnValueOnce(new Promise(() => undefined))

		await expect(getOrCreateEnginePromise('modele-social')).rejects.toThrow()
		void getOrCreateEnginePromise('modele-social')

		expect(() => loadEngine('modele-social')).toThrow(erreurRéseau)
	})

	it('permet de redemander un modèle dont le téléchargement a échoué', async () => {
		vi.mocked(chargeModèle)
			.mockRejectedValueOnce(erreurRéseau)
			.mockResolvedValueOnce({ default: { SMIC: { valeur: '1 €' } } })

		await expect(getOrCreateEnginePromise('modele-as')).rejects.toThrow()

		const engine = await getOrCreateEnginePromise('modele-as')

		expect(engine).toBeDefined()
		expect(() => loadEngine('modele-as')).not.toThrow()
	})
})
