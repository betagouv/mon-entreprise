import { ReactNode } from 'react'

import { language } from '@/locales/i18n-server'

import { ClientProviders } from './ClientProviders'

export function Providers({ children }: { children: ReactNode }) {
	return (
		<ClientProviders defaultLanguage={language}>{children}</ClientProviders>
	)
}
