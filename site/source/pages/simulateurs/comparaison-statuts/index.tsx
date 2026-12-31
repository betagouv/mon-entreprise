import { lazy } from 'react'

export const ComparateurDeStatuts = lazy(async () => {
	const { ComparateurDeStatuts: composant } =
		await import('./ComparateurDeStatuts')

	return { default: composant }
})
