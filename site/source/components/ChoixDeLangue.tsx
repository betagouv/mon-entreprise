import { useTranslation } from 'react-i18next'
import { css, styled } from 'styled-components'

import { Emoji, Link } from '@/design-system'
import { useLienVersLAutreLangue } from '@/hooks/useLienVersLAutreLangue'
import { AvailableLang } from '@/locales/langue'

const LANGUES: Array<{ code: AvailableLang; drapeau: string; nom: string }> = [
	{ code: 'fr', drapeau: '🇫🇷', nom: 'Français' },
	{ code: 'en', drapeau: '🇬🇧', nom: 'English' },
]

export function ChoixDeLangue({ className }: { className?: string }) {
	const { t } = useTranslation()
	const { langue, lien } = useLienVersLAutreLangue()

	if (!lien) {
		return null
	}

	return (
		<Navigation
			className={className}
			aria-label={t('components.choix-de-langue.aria-label', 'Langue')}
		>
			<Liste>
				{LANGUES.map(({ code, drapeau, nom }) => (
					<li key={code}>
						{code === langue ? (
							<LangueCourante aria-current="true">
								<Emoji emoji={drapeau} />
								{nom}
							</LangueCourante>
						) : (
							<AutreLangue
								href={lien}
								lang={code}
								hrefLang={code}
								rel="alternate"
								target="_self"
								noUnderline
								openInSameWindow
							>
								<Emoji emoji={drapeau} />
								{nom}
							</AutreLangue>
						)}
					</li>
				))}
			</Liste>
		</Navigation>
	)
}

const Navigation = styled.nav`
	@media print {
		display: none;
	}
`

const Liste = styled.ul`
	display: flex;
	gap: ${({ theme }) => theme.spacings.xs};
	margin: 0;
	padding: 0;
	list-style: none;
`

const styleDUnChoix = css`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${({ theme }) => theme.spacings.xxs};
	padding: ${({ theme }) => `${theme.spacings.xxs} ${theme.spacings.sm}`};
	border: 2px solid transparent;
	border-radius: ${({ theme }) => theme.box.borderRadius};
	font-family: ${({ theme }) => theme.fonts.main};
	font-weight: 700;
	line-height: 1.25;
`

const LangueCourante = styled.span`
	${styleDUnChoix}
	border-color: ${({ theme }) =>
		theme.darkMode
			? theme.colors.bases.primary[300]
			: theme.colors.bases.primary[700]};
	color: ${({ theme }) =>
		theme.darkMode
			? theme.colors.extended.grey[100]
			: theme.colors.bases.primary[700]};
`

const AutreLangue = styled(Link)`
	${styleDUnChoix}
`
