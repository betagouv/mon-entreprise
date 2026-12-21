import { Option } from 'effect'
import { Route, Routes } from 'react-router-dom'
import { styled } from 'styled-components'

import { Simulateur } from '@/components/Simulateur/Simulateur'
import {
	affiliationHorsDeLAnnée,
	estSituationValide,
	FrontalierSuisseProvider,
	situationEstCommencée,
	SituationFrontalierSuisse,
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
				montantsÀSaisir={<Montants situation={situation} />}
				simulationEstCommencée={situationEstCommencée(situation)}
				onReset={set.reset}
			/>
		</SimulateurPageLayout>
	)
}

const Montants = ({ situation }: { situation: SituationFrontalierSuisse }) => {
	const horsDeLAnnée = affiliationHorsDeLAnnée(situation)

	return (
		<>
			<ZoneDeStatut role="status">
				{Option.match(horsDeLAnnée, {
					onSome: (période) => (
						<AucuneCotisation
							période={période}
							année={situation.annéeCotisation}
						/>
					),
					onNone: () => null,
				})}
			</ZoneDeStatut>
			{Option.isNone(horsDeLAnnée) && (
				<>
					<ObjectifSalaires />
					<ObjectifAutresRevenus />
					{estSituationValide(situation) && (
						<RésultatCotisation situation={situation} />
					)}
				</>
			)}
		</>
	)
}

const ZoneDeStatut = styled.div`
	&:empty {
		position: absolute;
	}
`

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
