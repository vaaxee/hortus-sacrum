/** iPhone ou iPad dans Safari, app non installée : Safari et l'app installée ne partagent ni réponses ni notifications. */
export const iphoneSansInstall = (): boolean =>
	typeof navigator !== 'undefined' && /iPhone|iPad/.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches;
