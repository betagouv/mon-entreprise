'use client'

import { ReactNode, Suspense, useState } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { Provider as ReduxProvider } from 'react-redux'

import { PianoTrackerProvider } from '@/components/PianoAnalytics/PianoTrackerProvider'
import { DarkModeProvider } from '@/components/utils/DarkModeContext'
import {
	DesignSystemThemeProvider,
	StyledComponentsRegistry,
} from '@/design-system'
import { EmbeddedContextProvider } from '@/hooks/useIsEmbedded'
import { NextJsNavigationProvider } from '@/lib/navigation/providers/NextJsNavigationProvider'
import { buildTimeCatalog } from '@/locales/buildTimeCatalog'
import { setAppLanguage } from '@/locales/i18n'
import { AvailableLang } from '@/locales/langue'
import { makeStore } from '@/store/store'

export function ClientProviders({
	children,
	defaultLanguage,
}: {
	children: ReactNode
	defaultLanguage: AvailableLang
}) {
	const [i18n] = useState(() =>
		setAppLanguage(defaultLanguage, {
			catalog: buildTimeCatalog,
			plugins: [initReactI18next],
		})
	)
	const [store] = useState(() =>
		makeStore({ traceActions: !!process.env.NEXT_PUBLIC_REDUX_TRACE })
	)

	return (
		<StyledComponentsRegistry>
			<Suspense>
				<HelmetProvider>
					<NextJsNavigationProvider>
						<I18nextProvider i18n={i18n}>
							<PianoTrackerProvider>
								<ReduxProvider store={store}>
									<EmbeddedContextProvider>
										<DarkModeProvider>
											<DesignSystemThemeProvider>
												{children}
											</DesignSystemThemeProvider>
										</DarkModeProvider>
									</EmbeddedContextProvider>
								</ReduxProvider>
							</PianoTrackerProvider>
						</I18nextProvider>
					</NextJsNavigationProvider>
				</HelmetProvider>
			</Suspense>
		</StyledComponentsRegistry>
	)
}
