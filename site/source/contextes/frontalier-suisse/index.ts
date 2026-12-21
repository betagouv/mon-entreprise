export {
	type AnnéeDeCotisation,
	annéeDeCotisationParDéfaut,
	annéeDeCotisationProposée,
	annéeDesRevenus,
	annéesDeCotisationProposées,
} from './domaine/anneeDeCotisation'
export {
	type HorsDeLAnnée,
	joursDansAnnée,
	type PériodeAffiliée,
} from './domaine/joursAffiliation'
export { FrontalierSuisseProvider } from './hooks/FrontalierSuisseContext'
export { useFrontalierSuisse } from './hooks/useFrontalierSuisse'
export {
	affiliationHorsDeLAnnée,
	dateAffiliationAdmise,
	datesAffiliationCohérentes,
	PREMIÈRE_DATE_AFFILIATION_ADMISE,
	estSituationValide,
	situationEstCommencée,
	situationInitiale,
	type SituationFrontalierSuisse,
	type SituationFrontalierSuisseValide,
} from './domaine/situation'
export {
	abattementSécuritéSociale,
	décomposeCotisationMaladie,
	plafondSécuritéSociale,
	TAUX_ABATTEMENT_PASS,
	TAUX_COTISATION_MALADIE,
	type DécompositionCotisationMaladie,
} from './domaine/cotisation'
