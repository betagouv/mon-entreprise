import { estDansLaZone, Zone } from '@/domaine/publicodes/Zone'

export type ApiCommuneJson = {
	_score: number
	code: string
	codesPostaux: Array<string>
	departement: {
		code: string
		nom: string
	}
	nom: string
}

export type SearchCommune = {
	'code commune': string
	'code postal': string
	nom: string
	département: string
}

export type Commune = Omit<SearchCommune, 'code commune'> & {
	'taux versement mobilité': number
}

type APITauxVersementMobilité = {
	total_count: number
	results: Array<{
		date_debut: string
		date_fin: string | null
		taux_vm: number
	}>
}

export async function searchCommunes(
	input: string,
	zone?: Zone
): Promise<Array<SearchCommune> | null> {
	const number = /[\d]+/.exec(input)?.join('') ?? ''
	const text = /[^\d]+/.exec(input)?.join(' ') ?? ''
	const response = await fetch(
		`https://geo.api.gouv.fr/communes?fields=nom,code,departement,codesPostaux${
			text ? `&nom=${text}` : ''
		}${/[\d]{5}/.exec(number) ? `&codePostal=${number}` : ''}&boost=population`
	)
	if (!response.ok) {
		return null
	}
	const json = (await response.json()) as Array<ApiCommuneJson>

	return json
		.flatMap(({ codesPostaux, ...commune }) =>
			codesPostaux
				.sort()
				.map((codePostal) => ({
					'code commune': commune.code,
					nom: commune.nom,
					'code postal': codePostal,
					département: commune.departement.nom,
				}))
				.filter(({ 'code postal': codePostal }) =>
					codePostal.startsWith(number)
				)
				.filter(({ département }) => estDansLaZone(département, zone))
		)
		.slice(0, 10)
}

export async function fetchCommuneWithTauxVersementMobilité(
	commune: SearchCommune
): Promise<Commune | null> {
	const taux = await fetchTauxVersementMobilité(
		commune['code commune'],
		commune['code postal']
	)

	if (taux === null) {
		return null
	}

	return {
		'taux versement mobilité': taux,
		nom: commune.nom,
		'code postal': commune['code postal'],
		département: commune.département,
	}
}

async function fetchTauxVersementMobilité(
	codeCommune: string,
	codePostal: string
): Promise<number | null> {
	// 1. Si c'est une commune à arrondissement, on récupère le bon code correspondant à l'arrondissement.
	//    Comme il n'y a pas d'API facile pour faire ça, on le fait à la mano

	// 1. a : PARIS
	if (codeCommune === '75056') {
		codeCommune = '751' + codePostal.slice(-2)
	}
	// 1. b : LYON
	if (codeCommune === '69123') {
		codeCommune = '6938' + codePostal.slice(-1)
	}
	// 1. c : MARSEILLE
	if (codeCommune === '13055') {
		codeCommune = '132' + codePostal.slice(-2)
	}

	// 2. On récupère le versement transport associé
	// Source : https://open.urssaf.fr/explore/dataset/table_taux_vmrr/
	const response = await fetch(
		`https://open.urssaf.fr/api/explore/v2.1/catalog/datasets/table_taux_vmrr/records?select=taux_vm,date_debut,date_fin&where=code_commune="${codeCommune}"&order_by=date_debut+asc&limit=50`
	)

	if (!response.ok) {
		// eslint-disable-next-line no-console
		console.error(response)

		return null
	}

	const json = (await response.json()) as APITauxVersementMobilité

	return getTauxEnVigueur(json.results) ?? 0
}

export const getTauxEnVigueur = (
	results: APITauxVersementMobilité['results']
): number | undefined => {
	// Les dates retournées par l'API sont des string au format AAAAMMJJ
	const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')

	const tauxEnVigueur = results.find(
		({ date_debut: dateDébut, date_fin: dateFin }) => {
			return dateDébut <= date && (!dateFin || dateFin >= date)
		}
	)

	return tauxEnVigueur?.taux_vm
}
