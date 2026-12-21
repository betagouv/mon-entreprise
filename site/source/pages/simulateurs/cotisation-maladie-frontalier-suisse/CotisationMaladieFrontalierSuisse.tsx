import { Option } from 'effect'
import { Route, Routes } from 'react-router-dom'

import { Simulateur } from '@/components/Simulateur/Simulateur'
import {
	affiliationHorsDeLAnnée,
	estSituationValide,
	FrontalierSuisseProvider,
	situationEstCommencée,
	useFrontalierSuisse,
} from '@/contextes/frontalier-suisse'
import { docCotisationFrontalierSuisse } from '@/external-links/docCotisationFrontalierSuisse'
import { docDeclarerRevenusFrontalierSuisse } from '@/external-links/docDeclarerRevenusFrontalierSuisse'
import { docFrontalierSuisse } from '@/external-links/docFrontalierSuisse'
import { usePageMetadata } from '@/hooks/usePageMetadata'
import { SimulateurPageLayout } from '@/simulateurs'

import { DocumentationHub } from './documentation'
import { cotisationMaladieFrontalierSuisseMetadata } from './metadata'
import { AucuneCotisation } from './objectifs/AucuneCotisation'
import { ObjectifAutresRevenus } from './objectifs/ObjectifAutresRevenus'
import { ObjectifSalaires } from './objectifs/ObjectifSalaires'
import { RésultatCotisation } from './objectifs/RésultatCotisation'
import { questionsPrincipales } from './questions'

const PageSimulateur = () => {
	const metadata = usePageMetadata(cotisationMaladieFrontalierSuisseMetadata)
	const { situation, set } = useFrontalierSuisse()

	const externalLinks = [
		docFrontalierSuisse,
		docCotisationFrontalierSuisse,
		docDeclarerRevenusFrontalierSuisse,
	]

	return (
		<SimulateurPageLayout
			metadata={metadata}
			externalLinks={externalLinks}
			showDate={false}
		>
			<Simulateur
				metadata={metadata}
				situation={situation}
				questionsFourniesPrincipales={questionsPrincipales}
				montantsÀSaisir={Option.match(affiliationHorsDeLAnnée(situation), {
					onSome: (période) => (
						<AucuneCotisation
							période={période}
							année={situation.annéeCotisation}
						/>
					),
					onNone: () => (
						<>
							<ObjectifSalaires />
							<ObjectifAutresRevenus />
							{estSituationValide(situation) && (
								<RésultatCotisation situation={situation} />
							)}
						</>
					),
				})}
				simulationEstCommencée={situationEstCommencée(situation)}
				onReset={set.reset}
			/>
		</SimulateurPageLayout>
	)
}

export default function CotisationMaladieFrontalierSuisse() {
	return (
		<FrontalierSuisseProvider>
			<Routes>
				<Route path="/documentation/*" element={<DocumentationHub />} />
				<Route path="/*" element={<PageSimulateur />} />
			</Routes>
		</FrontalierSuisseProvider>
	)
}
