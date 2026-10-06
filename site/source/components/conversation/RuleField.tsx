import * as O from 'effect/Option'
import { RuleNode, Unit } from 'publicodes'
import { styled } from 'styled-components'

import { BoutonDeDocumentation } from '@/components/documentation/publicodes'
import { Fieldset, H3, H3Style } from '@/design-system'
import {
	PublicodesAdapter,
	ValeurPublicodes,
} from '@/domaine/engine/PublicodesAdapter'
import { isMontant } from '@/domaine/Montant'
import { DottedName } from '@/domaine/publicodes/DottedName'
import { isQuantité } from '@/domaine/Quantite'
import { isUnitéMonétaire, isUnitéQuantité } from '@/domaine/Unites'
import { useEngine } from '@/utils/publicodes/EngineContext'
import { getMeta } from '@/utils/publicodes/publicodes'

import { normalizeRuleName } from '../utils/normalizeRuleName'
import RuleInput from './RuleInput'

const AMOUNT_FIELD = '<AmountField />'
const QUANTITY_FIELD = '<QuantityField />'
const SEARCH_FIELD = '<SearchField />'
const SELECT_COMMUNE = '<SelectCommune />'

const RADIO_GROUP = '<RadioGroup />'
const YES_OR_NO_TOGGLE_GROUP = '<YesOrNoToggleGroup />'

function getRuleFieldNature(
	rule: RuleNode,
	evaluationUnit: Unit | undefined,
	evaluationType: string | null | undefined,
	value: ValeurPublicodes | undefined
): string {
	if (rule.possibilities?.nodeKind === 'une possibilité') {
		const { affichage } = getMeta<{ affichage?: string }>(rule.rawNode, {})

		return affichage === 'search' ? SEARCH_FIELD : RADIO_GROUP
	}

	if (rule.rawNode.API === 'commune') return SELECT_COMMUNE

	if (
		evaluationUnit == null &&
		['booléen', 'notification', undefined].includes(
			rule.rawNode.type as string
		) &&
		evaluationType !== 'number'
	)
		return YES_OR_NO_TOGGLE_GROUP

	const unitéPublicodes = rule.rawNode.unité

	if ((value && isMontant(value)) || isUnitéMonétaire(unitéPublicodes))
		return AMOUNT_FIELD

	if ((value && isQuantité(value)) || isUnitéQuantité(unitéPublicodes))
		return QUANTITY_FIELD

	return 'Nature non déterminée'
}

export function estUnGroupeDeChoix(
	rule: RuleNode,
	evaluationUnit: Unit | undefined,
	evaluationType: string | null | undefined,
	value: ValeurPublicodes | undefined
): boolean {
	return [RADIO_GROUP, YES_OR_NO_TOGGLE_GROUP].includes(
		getRuleFieldNature(rule, evaluationUnit, evaluationType, value)
	)
}

type RuleFieldProps = {
	dottedName: DottedName
	labelOrLegend: string | undefined
	onChange: (
		value: ValeurPublicodes | undefined,
		dottedName: DottedName
	) => void
	onSubmit?: (source?: string) => void
}

/**
 * <RuleField /> est un "composant Factory".
 *
 * Il analyse une règle Publicodes pour déterminer le type de champ(s) à afficher
 * en fonction du type de règle et des métadonnées associées.
 *
 * Il a vocation à remplacer <RuleInput /> qui n'embarque pas le label ou la legend,
 * compliquant la mise en place de l'accessibilité de ces champs.
 */
export function RuleField({
	dottedName,
	labelOrLegend,
	onChange,
	onSubmit,
}: RuleFieldProps) {
	const engine = useEngine()

	const rule = engine.getRule(dottedName)

	const evaluation = engine.evaluate(dottedName)
	const evaluationUnit = evaluation?.unit
	const evaluationType = evaluation?.nodeValue as string | null
	const decodedEvaluation: O.Option<ValeurPublicodes> =
		PublicodesAdapter.decode(evaluation)

	const value = O.getOrUndefined(decodedEvaluation)

	if (estUnGroupeDeChoix(rule, evaluationUnit, evaluationType, value)) {
		return (
			<Fieldset>
				<StyledLegend>
					{labelOrLegend}

					<BoutonDeDocumentation dottedName={dottedName} />
				</StyledLegend>

				<RuleInput
					dottedName={dottedName}
					onChange={onChange}
					onSubmit={onSubmit}
				/>
			</Fieldset>
		)
	}

	const htmlForId = normalizeRuleName.Input(dottedName)

	return (
		<>
			<LabelWithMargin as="label" htmlFor={htmlForId}>
				{labelOrLegend}

				<BoutonDeDocumentation dottedName={dottedName} />
			</LabelWithMargin>

			<RuleInput
				id={htmlForId}
				dottedName={dottedName}
				onChange={onChange}
				onSubmit={onSubmit}
			/>
		</>
	)
}

const StyledLegend = styled.legend`
	${H3Style}

	margin: ${({ theme }) => `${theme.spacings.lg} 0 ${theme.spacings.xxs}`};
`

const LabelWithMargin = styled(H3)`
	display: inline-block;

	margin: ${({ theme }) => `${theme.spacings.lg} 0 ${theme.spacings.xs}`};
`
