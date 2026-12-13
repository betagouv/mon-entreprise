import { render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { EmbeddedContextProvider } from '@/hooks/useIsEmbedded'
import { AvailableLang } from '@/locales/langue'
import { environnement } from '@/services/environnement'
import { TestProvider } from '@/test/TestProvider'

import { ChoixDeLangue } from './ChoixDeLangue'

const afficherLeChoixDeLangue = (langue: AvailableLang, chemin: string) => {
	window.history.replaceState(null, '', chemin)

	return render(
		<TestProvider language={langue}>
			<EmbeddedContextProvider>
				<ChoixDeLangue />
			</EmbeddedContextProvider>
		</TestProvider>
	)
}

describe('ChoixDeLangue', () => {
	beforeEach(() => {
		environnement.urls.fr = 'https://mon-entreprise.urssaf.fr'
		environnement.urls.en = 'https://mycompanyinfrance.urssaf.fr'
	})

	afterEach(() => {
		window.history.replaceState(null, '', '/')
	})

	it('ne s’affiche pas quand le site de l’autre langue n’est pas configuré', () => {
		environnement.urls.en = ''
		afficherLeChoixDeLangue('fr', '/simulateurs/salaire-brut-net')

		expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
	})

	describe('sur le site français', () => {
		it('nomme la zone « Langue »', () => {
			afficherLeChoixDeLangue('fr', '/simulateurs/salaire-brut-net')

			expect(
				screen.getByRole('navigation', { name: 'Langue' })
			).toBeInTheDocument()
		})

		it('indique le français comme langue courante, sans lien', () => {
			afficherLeChoixDeLangue('fr', '/simulateurs/salaire-brut-net')
			const choix = screen.getByRole('navigation', { name: 'Langue' })

			expect(within(choix).getByText('Français')).toHaveAttribute(
				'aria-current',
				'true'
			)
			expect(
				within(choix).queryByRole('link', { name: 'Français' })
			).not.toBeInTheDocument()
		})

		it('propose un lien vers la même page en anglais', () => {
			afficherLeChoixDeLangue('fr', '/simulateurs/salaire-brut-net')
			const lien = within(
				screen.getByRole('navigation', { name: 'Langue' })
			).getByRole('link', { name: 'English' })

			expect(lien).toHaveAttribute(
				'href',
				`${environnement.urls.en}/calculators/salary`
			)
			expect(lien).toHaveAttribute('lang', 'en')
			expect(lien).toHaveAttribute('hreflang', 'en')
			expect(lien).toHaveAttribute('rel', 'alternate')
		})

		it('ouvre la version anglaise dans la même fenêtre', () => {
			afficherLeChoixDeLangue('fr', '/simulateurs/salaire-brut-net')
			const lien = screen.getByRole('link', { name: 'English' })

			expect(lien).toHaveAttribute('target', '_self')
		})
	})

	describe('sur le site anglais', () => {
		it('nomme la zone « Language »', () => {
			afficherLeChoixDeLangue('en', '/calculators/salary')

			expect(
				screen.getByRole('navigation', { name: 'Language' })
			).toBeInTheDocument()
		})

		it('indique l’anglais comme langue courante, sans lien', () => {
			afficherLeChoixDeLangue('en', '/calculators/salary')
			const choix = screen.getByRole('navigation', { name: 'Language' })

			expect(within(choix).getByText('English')).toHaveAttribute(
				'aria-current',
				'true'
			)
			expect(
				within(choix).queryByRole('link', { name: 'English' })
			).not.toBeInTheDocument()
		})

		it('propose un lien vers la même page en français', () => {
			afficherLeChoixDeLangue('en', '/calculators/salary')
			const lien = within(
				screen.getByRole('navigation', { name: 'Language' })
			).getByRole('link', { name: 'Français' })

			expect(lien).toHaveAttribute(
				'href',
				`${environnement.urls.fr}/simulateurs/salaire-brut-net`
			)
			expect(lien).toHaveAttribute('lang', 'fr')
			expect(lien).toHaveAttribute('hreflang', 'fr')
			expect(lien).toHaveAttribute('rel', 'alternate')
		})

		it('ouvre la version française dans la même fenêtre', () => {
			afficherLeChoixDeLangue('en', '/calculators/salary')
			const lien = screen.getByRole('link', { name: 'Français' })

			expect(lien).toHaveAttribute('target', '_self')
		})
	})

	describe('dans une iframe', () => {
		it('ouvre la même iframe en anglais à l’intérieur du cadre de l’intégrateur', () => {
			afficherLeChoixDeLangue(
				'fr',
				'/iframes/simulateur-embauche?integratorUrl=https%253A%252F%252Fexemple.fr&lang=fr&couleur=%255B220%252C100%252C50%255D'
			)
			const lien = screen.getByRole('link', { name: 'English' })

			expect(lien).toHaveAttribute(
				'href',
				`${environnement.urls.en}/iframes/simulateur-embauche?integratorUrl=https%253A%252F%252Fexemple.fr&lang=en&couleur=%255B220%252C100%252C50%255D`
			)
			expect(lien).toHaveAttribute('target', '_self')
		})
	})
})
