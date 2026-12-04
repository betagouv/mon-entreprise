import { PublicodesSimulationConfig } from '@/domaine/PublicodesSimulationConfig'

export const configSASU: PublicodesSimulationConfig = {
	nomModèle: 'modele-as',
	'objectifs exclusifs': [
		'assimilé salarié . rémunération . totale',
		'assimilé salarié . rémunération . brute',
		'assimilé salarié . rémunération . nette . avec dividendes',
		'assimilé salarié . rémunération . nette . après impôt . avec dividendes',
	],
	objectifs: [
		'assimilé salarié . cotisations',
		'assimilé salarié . rémunération . nette . à payer avant impôt',
		'assimilé salarié . dividendes',
		'assimilé salarié . dividendes . prélèvements sociaux',
		'assimilé salarié . dividendes . nets',
		'assimilé salarié . dividendes . imposition',
		'assimilé salarié . rémunération . impôt . avec dividendes',
	],
	questions: {
		raccourcis: [
			{
				label: 'Acre',
				dottedName: 'assimilé salarié . exonérations . Acre',
			},
			{
				label: 'Zone géographique',
				dottedName: 'établissement . zone',
			},
			{
				label: 'Avantages en nature',
				dottedName: 'assimilé salarié . rémunération . avantages en nature',
			},
			{
				label: 'Impôt sur le revenu',
				dottedName: 'impôt . méthode de calcul',
			},
			{
				label: 'Imposition des dividendes',
				dottedName: 'assimilé salarié . dividendes . imposition',
			},
		],
		'non prioritaires': [
			'entreprise . TVA',
			'établissement . commune',
			"situation personnelle . domiciliation fiscale à l'étranger",
		],
	},
	'unité par défaut': '€/an',
	situation: {
		'entreprise . imposition': "'IS'",
	},
}
