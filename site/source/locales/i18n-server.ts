import 'server-only'

import { buildTimeCatalog } from './buildTimeCatalog'
import { setAppLanguage } from './i18n'
import { parseLangue } from './langue'

export const language = parseLangue(process.env.LANGUE)

export default setAppLanguage(language, { catalog: buildTimeCatalog })
