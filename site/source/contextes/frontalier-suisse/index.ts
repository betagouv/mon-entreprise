export {
	type AnnéeDeCotisation,
	annéeDeCotisationEnCours,
	annéeDeCotisationProposée,
	annéeDesRevenus,
	annéesDeCotisationProposées,
} from './domaine/annee-de-cotisation'
export {
	joursDansAnnée,
	type PériodeAffiliée,
} from './domaine/jours-affiliation'
export { FrontalierSuisseProvider } from './hooks/FrontalierSuisseContext'
export { useFrontalierSuisse } from './hooks/useFrontalierSuisse'
export {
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
