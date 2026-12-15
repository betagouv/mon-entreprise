import { PublicodesSimulationConfig } from '@/domaine/PublicodesSimulationConfig'

export const choixDuStatutConfig: PublicodesSimulationConfig = {
	nomModèle: 'modele-social',
	autoloadLastSimulation: true,
	situation: {
		'entreprise . catégorie juridique . remplacements': 'non',
		'entreprise . date de création': 'date',
		salarié: 'non',
		// Nécessaire pour rendre 'entreprise . activités . service ou vente'
		// évaluable : 'entreprise . imposition . régime . micro-entreprise' devient
		// non applicable et ainsi 'entreprise . activité . revenus mixtes' aussi
		'entreprise . imposition': "'IS'",
	},
}
