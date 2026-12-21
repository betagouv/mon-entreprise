import { Equal } from 'effect'
import { useCallback, useEffect, useRef, useState } from 'react'

export interface SelectionProps<T> {
	value: T
	onChange: (value: T) => void
}

export function useSelection<T>({ value, onChange }: SelectionProps<T>) {
	const [currentSelection, setCurrentSelection] = useState(value)

	const [lastValue, setLastValue] = useState(value)
	if (!Equal.equals(lastValue, value)) {
		setLastValue(value)
		setCurrentSelection(value)
	}

	const minuteur = useRef<NodeJS.Timeout | undefined>(undefined)
	const transmissionEnAttente = useRef<(() => void) | undefined>(undefined)

	const transmettre = useCallback(() => {
		clearTimeout(minuteur.current)
		const transmission = transmissionEnAttente.current
		transmissionEnAttente.current = undefined
		transmission?.()
	}, [])

	useEffect(() => transmettre, [transmettre])

	const handleChange = useCallback(
		(val: T) => {
			setCurrentSelection(val)

			transmissionEnAttente.current = () => onChange(val)
			clearTimeout(minuteur.current)
			minuteur.current = setTimeout(transmettre, 300)
		},
		[onChange, transmettre]
	)

	return {
		currentSelection,
		handleChange,
	}
}
