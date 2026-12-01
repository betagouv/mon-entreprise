export const vérifieLesVariablesRequises = (chargées, noms) => {
	const manquantes = noms.filter((nom) => !chargées[nom])

	if (manquantes.length > 0) {
		throw new Error(
			`Variables d'environnement manquantes : ${manquantes.join(', ')}. Voir site/.env.template.`
		)
	}
}
