import { render, screen } from '@testing-library/react'
import { initReactI18next } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getCachedEngine } from '@/domaine/engine/engineCache'
import { setAppLanguage } from '@/locales/i18n'

import App from './App'

describe('App', () => {
	beforeEach(() => {
		// L’accueil interroge des données distantes, inutiles à ce test.
		vi.stubGlobal('fetch', () => new Promise(() => undefined))
		setAppLanguage('fr', { plugins: [initReactI18next] })
	})

	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it('affiche l’accueil sans charger les modèles de calcul', async () => {
		window.history.replaceState(null, '', '/mon-entreprise/')

		render(<App basename="mon-entreprise" />)

		expect(await screen.findByRole('heading', { level: 1 })).toBeVisible()
		expect(getCachedEngine('modele-social')).toBeUndefined()
		expect(getCachedEngine('modele-ti')).toBeUndefined()
		expect(getCachedEngine('modele-as')).toBeUndefined()
	})
})
