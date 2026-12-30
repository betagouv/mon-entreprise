// Chargé par les sites partenaires à la place du script qui y insère un simulateur.
;(() => {
	const script = document.currentScript
	const iframe = document.createElement('iframe')
	iframe.src = new URL('/', script.src).toString()
	iframe.title = 'Simulateur en maintenance'
	iframe.style = 'border: none; width: 100%; display: block; height: 700px'

	if (script.parentElement.tagName === 'HEAD') {
		document.body.appendChild(iframe)
	} else {
		script.before(iframe)
	}
})()
