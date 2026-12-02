import cors from '@koa/cors'
import Router from '@koa/router'
import Koa from 'koa'
import { koaBody } from 'koa-body'

import { PORT } from './config.js'
import { BodyType, sendCrispMessage } from './functions/send-crisp-message.js'
import { validateCrispBody } from './utils.js'

type KoaState = Koa.DefaultState
type KoaContext = Koa.DefaultContext

const app = new Koa<KoaState, KoaContext>()
const router = new Router<KoaState, KoaContext>()

app.use(cors())

router.post('/send-crisp-message', koaBody(), async (ctx) => {
	try {
		const body = validateCrispBody(ctx.request.body as BodyType)

		await sendCrispMessage(body)

		ctx.status = 200
	} catch (err) {
		// eslint-disable-next-line no-console
		console.error(err)

		ctx.status = 400
	}
})

app.use(router.routes())
app.use(router.allowedMethods())

app.listen(PORT, () => {
	// eslint-disable-next-line no-console
	console.log(`app listening on port ${PORT}`)
})
