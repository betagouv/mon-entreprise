import { useTranslation } from 'react-i18next'

import { LOCALE_PAR_LANGUE, parseLangue } from '@/locales/langue'

export const useFormatDeDate = (): ((date: Date) => string) => {
	const { i18n } = useTranslation()
	const locale = LOCALE_PAR_LANGUE[parseLangue(i18n.language)]

	return (date) => date.toLocaleDateString(locale)
}

type Props = {
	date?: Date
}

export const ValeurDate = ({ date }: Props) => {
	const formatDeDate = useFormatDeDate()

	return <>{date ? formatDeDate(date) : null}</>
}
