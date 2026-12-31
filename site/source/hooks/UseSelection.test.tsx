import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useSelection } from './UseSelection'

describe('useSelection', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('transmet la dernière sélection une fois la saisie posée', () => {
		const onChange = vi.fn()
		const { result } = renderHook(() => useSelection({ value: 'a', onChange }))

		act(() => {
			result.current.handleChange('b')
			result.current.handleChange('c')
		})
		act(() => {
			vi.runAllTimers()
		})

		expect(onChange).toHaveBeenCalledOnce()
		expect(onChange).toHaveBeenCalledWith('c')
	})

	it('transmet sans attendre la sélection en attente quand le champ disparaît', () => {
		const onChange = vi.fn()
		const { result, unmount } = renderHook(() =>
			useSelection({ value: 'a', onChange })
		)

		act(() => {
			result.current.handleChange('b')
		})
		unmount()

		expect(onChange).toHaveBeenCalledWith('b')

		vi.runAllTimers()

		expect(onChange).toHaveBeenCalledOnce()
	})
})
