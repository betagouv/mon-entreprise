import { Trans } from 'react-i18next'

import { Strong } from '@/design-system'

export const avecAvertissementSiAucuneIndemnité = <
	V extends { valeur: number },
>(
	indemnités: V
) => ({
	...indemnités,
	...(indemnités.valeur
		? {}
		: { warning: <AvertissementIndemnitésArrêtMaladie /> }),
})

const AvertissementIndemnitésArrêtMaladie = () => (
	<Trans i18nKey="pages.simulateurs.comparaison-statuts.items.santé.arrêt.warning">
		Votre <Strong>rémunération</Strong> est <Strong>trop faible</Strong> pour
		bénéficier d’arrêt maladie.
	</Trans>
)
