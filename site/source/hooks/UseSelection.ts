import { Equal } from 'effect'
import { useCallback, useRef, useState } from 'react'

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

	const debounce = useRef<NodeJS.Timeout | undefined>(undefined)
	const handleChange = useCallback(
		(val: T) => {
			setCurrentSelection(val)

			debounce.current != null && clearTimeout(debounce.current)
			debounce.current = setTimeout(() => {
				onChange(val)
			}, 300)

			// TODO: cleanup needed
		},
		[onChange]
	)

	return {
		currentSelection,
		handleChange,
	}
}
