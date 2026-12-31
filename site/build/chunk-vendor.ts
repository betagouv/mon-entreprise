type InfosDeModule = {
	isEntry: boolean
	importers: readonly string[]
}

type LitLesInfosDuModule = (id: string) => InfosDeModule | null

/**
 * Indique si un module est chargé dès l'ouverture du site, c'est-à-dire relié à
 * un point d'entrée par des imports statiques uniquement.
 *
 * Une dépendance qui n'est atteinte que par un `import()` doit rester dans le
 * fichier chargé à la demande, et non rejoindre `vendor`.
 */
export const estChargéAuDémarrage = (
	id: string,
	litLesInfosDuModule: LitLesInfosDuModule
): boolean => {
	const modulesVisités = new Set<string>()
	const modulesÀVisiter = [id]

	while (modulesÀVisiter.length > 0) {
		const module = modulesÀVisiter.pop() as string

		if (modulesVisités.has(module)) {
			continue
		}

		modulesVisités.add(module)

		const infos = litLesInfosDuModule(module)

		if (infos?.isEntry) {
			return true
		}

		modulesÀVisiter.push(...(infos?.importers ?? []))
	}

	return false
}
