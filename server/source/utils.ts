import { BodyType } from './functions/send-crisp-message.js'

const isStringAndNotEmpty = (value: string) =>
	value !== undefined && value !== '' && typeof value === 'string'

const SHORT_MAX_LENGTH = 254

export const validateCrispBody = (body: BodyType): BodyType => {
	const { subject, message, email } = body || {}
	if (
		isStringAndNotEmpty(subject) &&
		subject.length <= SHORT_MAX_LENGTH &&
		isStringAndNotEmpty(message) &&
		isStringAndNotEmpty(email) &&
		email.length <= SHORT_MAX_LENGTH
	) {
		return body
	}

	throw Error('Body validation failed.')
}
