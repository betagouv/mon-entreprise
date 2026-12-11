'use client'

export { Item } from 'react-stately'

// Core
export { GlobalStyle, FlexCenter, FocusStyle, SROnly } from './global-style'
export * from './theme'

// Icons (pas de dépendance)
export * from './icons'

// Tag (dépend du thème)
export * from './tag'

// Typography (pas de dépendance)
export * as typography from './typography'
export * from './typography'
export { TitreObjectif } from './typography/TitreObjectif'
export { TitreObjectifRadio } from './typography/TitreObjectifRadio'
export { TitreObjectifSaisissable } from './typography/TitreObjectifSaisissable'
export { useFormatDeDate, ValeurDate } from './typography/ValeurDate'

// Atoms
export { Fieldset } from './atoms/Fieldset'

// Layout components (dépend du thème)
export * from './layout'

export * from './buttons'
export { InfoBulle } from './molecules/InfoBulle'
export { InfoButton } from './molecules/InfoButton'
export { HelpButton } from './molecules/HelpButton'
export * from './card'
export * from './accordion'
export { AnswerGroup } from './answer-group'
export * from './banner'
export * from './chip'
export * from './conversation'
export * from './molecules/field'
export * from './drawer'
export * from './emoji'
export * from './message'
export * from './footer'
export { Popover } from './popover/Popover'
export { PopoverConfirm } from './popover/PopoverConfirm'
export { PopoverWithTrigger } from './popover/PopoverWithTrigger'
export { Step, Stepper } from './stepper'
export * from './suggestions'
export * from './switch'
export * from './checklist'
export * from './tooltip'
export { DesignSystemThemeProvider } from './root'
export { default as StyledComponentsRegistry } from './StyledComponentsRegistry'
export * from './markdown'
export * from './documentation'
