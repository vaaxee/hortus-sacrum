/**
 * Le jardin en spirale, dessiné (docs/conception/JARDIN_SPIRALE_2026-12-31.md) : un cloître, une rampe qui monte en trois tours
 * de trois ans autour de l'arbre de vie, et l'eau qui descend de son pied. Entièrement calculé : même mois, même image.
 * `mois` : 0 avant la consécration, 108 après neuf ans. Couleurs : jardin.css. Lis, soucis et roses sont un choix de l'app.
 */
const CX = 200,
	CY = 372,
	TILT = 0.56,
	R0 = 176,
	PAS = 47,
	MONTEE = 15;
const alea = (g: number) => () => (
	(g = Math.imul(g ^ (g >>> 15), 1 | g)) ^ (g = (g + Math.imul(g ^ (g >>> 7), 61 | g)) ^ g),
	((g ^ (g >>> 14)) >>> 0) / 4294967296
);
const f = (n: number) => n.toFixed(1);
const cercle = (x: number, y: number, r: number, c: string, o = '') =>
	`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="var(--j-${c})" ${o}/>`;
const trace = (d: string, c: string, l: number | string, o = '') =>
	`<path d="${d}" fill="none" stroke="var(--j-${c})" stroke-width="${l}" ${o}/>`;
const plein = (d: string, c: string, o = '') => `<path d="${d}" fill="var(--j-${c})" ${o}/>`;
// la rampe : t en années (0 à 9) ; un tour = 3 ans ; départ devant, vers la gauche
const rayon = (t: number) => R0 - (PAS * t) / 3,
	haut = (t: number) => (MONTEE * t) / 3,
	angle = (t: number) => Math.PI / 2 + (2 * Math.PI * t) / 3;
const lieu = (t: number, dr = 0): [number, number] => {
	const a = angle(t),
		r = rayon(t) - dr;
	return [CX + r * Math.cos(a), CY - haut(t) + r * TILT * Math.sin(a)];
};

function rampe(m: number) {
	let s = '';
	const N = 22,
		annees = m / 12;
	for (let tour = 0; tour < 3; tour++) {
		const seg: [number, number][] = [];
		for (let i = 0; i < 3 * N; i++) {
			const t = tour * 3 + i / N;
			seg.push([Math.sin(angle(t + 0.5 / N)), t]);
		}
		seg.sort((a, b) => a[0] - b[0]);
		for (const [si, t] of seg) {
			const u = t + 1 / N + 0.012,
				fait = t < annees;
			const q = (a: number, b: number, c: string) => {
				const p = [lieu(t, a), lieu(u, a), lieu(u, b), lieu(t, b)];
				return plein('M' + p.map((p) => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z', c);
			};
			s += q(0, PAS + 3, fait ? 'allee' : 'allee-att');
			s += q(0, 23, fait ? 'terre' + (Math.floor(t) % 3) : 'pre');
			if (si > -0.25) {
				const h = MONTEE + (tour ? 0 : 5),
					a = lieu(t),
					b = lieu(u);
				s += plein(
					`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}V${f(b[1] + h)}L${f(a[0])} ${f(a[1] + h)}Z`,
					Math.cos(angle(t + 0.02)) < 0 ? 'mur' : 'mur-o'
				);
			}
			const a = lieu(t),
				b = lieu(u);
			s += trace(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`, 'arete', 1.4);
			const c = lieu(t, 24),
				d = lieu(u, 24);
			s += trace(`M${f(c[0])} ${f(c[1])}L${f(d[0])} ${f(d[1])}`, 'bordure', 1);
		}
	}
	const y = CY - haut(9);
	s += `<ellipse cx="${CX}" cy="${f(y)}" rx="37" ry="21" fill="var(--j-pre-haut)" stroke="var(--j-arete)" stroke-width="1.4"/>`;
	return s;
}
function fleur(k: number, x: number, y: number, g: number, r: () => number) {
	// k : voie (0 lis, 1 soucis, 2 roses)
	const h = 11 * (0.45 + 0.55 * g) * (0.85 + 0.3 * r());
	let s = '';
	if (g < 0.3) return trace(`M${f(x)} ${f(y)}v-4m0 2l-2-2m2 2l2-2`, 'tige', 1);
	s +=
		trace(`M${f(x)} ${f(y)}v${f(-h)}`, 'tige', 1.1) +
		plein(`M${f(x)} ${f(y - h * 0.3)}q-4-1-4.5-4q4 0 4.500 4q1-3.500 4.500-4q-.5 3-4.500 4Z`, 'tige');
	const Y = y - h;
	if (k === 0)
		s +=
			plein(
				`M${f(x)} ${f(Y + 3)}C${f(x - 5)} ${f(Y + 1)} ${f(x - 5)} ${f(Y - 4)} ${f(x - 4)} ${f(Y - 5)}Q${f(x - 1.5)} ${f(Y - 3)} ${f(x)} ${f(Y - 7)}Q${f(x + 1.5)} ${f(Y - 3)} ${f(x + 4)} ${f(Y - 5)}C${f(x + 5)} ${f(Y - 4)} ${f(x + 5)} ${f(Y + 1)} ${f(x)} ${f(Y + 3)}Z`,
				'lis',
				'stroke="var(--j-lis-t)" stroke-width=".6"'
			) + cercle(x, Y - 1.5, 1, 'soleil');
	else if (k === 1)
		s +=
			[0, 1, 2, 3, 4, 5].map((i) => cercle(x + 3 * Math.cos(i * 1.047), Y - 1 + 2.7 * Math.sin(i * 1.047), 1.9, 'souci')).join('') +
			cercle(x, Y - 1, 2, 'souci-c');
	else
		s +=
			cercle(x, Y - 1, 4.3, 'rose') +
			trace(`M${f(x - 2.6)} ${f(Y - 1)}a2.600 2.600 0 1 1 3 2.500a1.800 1.800 0 0 1-1.500-2.800`, 'rose-c', 1);
	return s;
}
function plantes(m: number) {
	const r = alea(7),
		L: [number, string][] = [];
	for (let an = 0; an < 9; an++) {
		const g = Math.max(0, Math.min(1, (m - an * 12) / 12)),
			n = Math.round(26 - Math.floor(an / 3) * 7);
		for (let i = 0; i < n; i++) {
			const dr = 5 + (i % 2) * 9 + r() * 3,
				t = an + (i + 0.5) / n,
				p = lieu(t, dr),
				ordre = (i + 0.5) / n;
			const lib = Math.abs(p[0] - CX) < 13 && p[1] > CY - haut(9);
			const q = Math.max(0, Math.min(1, g * 1.6 - ordre * 0.6));
			const des = fleur(an % 3, p[0], p[1], q, r);
			if (q > 0 && !lib) L.push([p[1], des]);
		}
	}
	return L;
}
function arbre(m: number) {
	const x = CX,
		y = CY - haut(9) + 4,
		p = Math.min(1, m / 108),
		e = m ? 0.3 + 0.7 * Math.pow(p, 0.62) : 0.16,
		H = 205 * e,
		r = alea(19);
	let bois = '',
		f1 = '',
		f2 = '',
		fl = '';
	const T = Math.min(3, m / 36);
	if (!m)
		return (
			trace(`M${x} ${y}q-1-12 0-20`, 'bois', 2.4) +
			plein(`M${x} ${y - 16}q-11 0-12-10q11 0 12 10q1-10 12-11q0 10-12 11Z`, 'feuille') +
			cercle(x, y, 3, 'terre0')
		);
	const br = (x0: number, y0: number, a: number, l: number, w: number, n: number) => {
		const x1 = x0 + Math.cos(a) * l,
			y1 = y0 + Math.sin(a) * l,
			k = (r() - 0.5) * l * 0.25;
		bois += trace(
			`M${f(x0)} ${f(y0)}Q${f((x0 + x1) / 2 + k)} ${f((y0 + y1) / 2)} ${f(x1)} ${f(y1)}`,
			'bois',
			f(w),
			'stroke-linecap="round"'
		);
		if (n <= 2) {
			const R = (17 + r() * 6) * e;
			f1 += cercle(x1 + 2 * e, y1 + 4 * e, R * 1.05, 'feuille-o');
			f2 += cercle(x1 - 2 * e, y1 - 2 * e, R * 0.88, r() < 0.5 ? 'feuille' : 'feuille-c');
			for (let i = 0; i < 5; i++) {
				const b = r() * 6.28,
					d = R * Math.sqrt(r()) * 0.9,
					X = x1 + d * Math.cos(b),
					Y = y1 + d * Math.sin(b),
					v = r();
				if (T > 1 && v < Math.min(1, T - 1) * 0.85) fl += cercle(X, Y, 2.5, 'fleur') + cercle(X, Y, 0.9, 'soleil');
				else fl += plein(`M${f(X)} ${f(Y)}q3-4 6-1q-3 3-6 1Z`, v > 0.5 ? 'feuille-c' : 'feuille-o');
			}
		}
		if (n) {
			const k = n > 2 ? 3 : 2;
			for (let i = 0; i < k; i++)
				br(x1, y1, a + (i - (k - 1) / 2) * (n > 2 ? 0.78 : 0.72) + (r() - 0.5) * 0.2, l * (0.68 + r() * 0.12), w * 0.62, n - 1);
		}
	};
	br(x, y, -Math.PI / 2, H * 0.36, Math.max(2, 11 * e), 3);
	let s =
		`<ellipse cx="${x}" cy="${y + 1}" rx="${f(20 * e + 5)}" ry="${f(7 * e + 2)}" fill="var(--j-ombre)"/>` +
		bois +
		f1 +
		f2 +
		bois.replace(/stroke-width="[^"]+"/g, 'stroke-width="1.2" opacity=".35"') +
		fl;
	if (T > 2) {
		const g = T - 2,
			X = x,
			Y = y - H * 0.72,
			R = 5 + 8 * g; // l'unique fruit
		s +=
			`<g opacity="${f(0.35 + 0.65 * g)}">` +
			[...Array(16)]
				.map((_, i) => {
					const a = (i * Math.PI) / 8,
						d = R + 4,
						l = (i % 2 ? 9 : 16) * (0.4 + 0.6 * g);
					return trace(
						`M${f(X + d * Math.cos(a))} ${f(Y + d * Math.sin(a))}l${f(l * Math.cos(a))} ${f(l * Math.sin(a))}`,
						'soleil',
						1.6,
						'stroke-linecap="round"'
					);
				})
				.join('') +
			'</g>' +
			cercle(X, Y, R, 'soleil', 'stroke="var(--j-fruit-t)" stroke-width="1"') +
			trace(`M${f(X)} ${f(Y - R * 0.6)}v${f(R * 1.2)}M${f(X - R * 0.42)} ${f(Y - R * 0.18)}h${f(R * 0.84)}`, 'fruit-t', 1.5);
	}
	return s;
}
function source() {
	// l'eau descend du pied de l'arbre, devant
	let s = '';
	const y0 = CY - haut(9) + 16;
	const bas = [CY - haut(6) + rayon(6) * TILT, CY - haut(3) + rayon(3) * TILT, CY + rayon(0) * TILT + 18];
	s += plein(`M196 ${f(y0)}L193 ${f(bas[0])}V${f(bas[1])}L190 ${f(bas[2] - 2)}H210L207 ${f(bas[1])}V${f(bas[0])}L204 ${f(y0)}Z`, 'eau');
	for (const x of [196, 200.5, 204.5])
		s += trace(`M200 ${f(y0 + 3)}Q${x} ${f((y0 + bas[2]) / 2)} ${f(200 + (x - 200) * 1.5)} ${f(bas[2] - 3)}`, 'eau-c', 0.9, 'opacity=".8"');
	for (const b of bas.slice(0, 2)) s += trace(`M191 ${f(b)}h18`, 'eau-c', 2.4);
	return (
		s +
		`<ellipse cx="200" cy="${f(bas[2] + 4)}" rx="36" ry="10" fill="var(--j-mur)"/><ellipse cx="200" cy="${f(bas[2] + 2)}" rx="32" ry="7.500" fill="var(--j-eau)"/>` +
		trace(`M182 ${f(bas[2] + 3)}q18 6 36 0M190 ${f(bas[2])}q10 3 20 0`, 'eau-c', 1)
	);
}
function repere(m: number): [number, string] {
	// lanterne : « vous êtes ici »
	const t = Math.min(8.97, Math.max(0.03, m / 12)),
		[x, y] = lieu(t, 35);
	return [
		y + 2,
		cercle(x, y - 9, 13, 'halo') +
			trace(`M${f(x)} ${f(y + 2)}v-20`, 'bois', 1.6) +
			plein(`M${f(x - 4)} ${f(y - 10)}h8v-9l-4-5l-4 5Z`, 'soleil', 'stroke="var(--j-fruit-t)" stroke-width="1.1"')
	];
}
function decorCloitre() {
	let s = `<rect width="400" height="520" fill="var(--j-ciel)"/>`;
	for (let j = 0; j < 11; j++)
		for (let i = 0; i < 14; i++) {
			const x = i * 32 + (j % 2) * 16 - 8,
				y = j * 22 + 8;
			s +=
				trace(`M${x - 16} ${y}l16-11l16 11l-16 11Z`, 'losange', 0.6) +
				plein(
					`M${x} ${y - 5}q3 3 0 7q-3-4 0-7M${x - 1} ${y + 1}q-4 1-4-3q3 0 4 3M${x + 1} ${y + 1}q4 1 4-3q-3 0-4 3M${x - 3} ${y + 2}h6v1h-6Z`,
					'losange'
				);
		}
	// sainte chapelle au loin
	s +=
		plein('M296 214V120l22-30l22 30v94Z', 'pierre-l') +
		plein('M317 92l1.500-62l1.500 62Z', 'toit') +
		trace('M318.500 30v-9m-3 3h6', 'soleil', 1.4) +
		plein('M292 122l26-36l26 36h-7l-19-26l-19 26Z', 'toit');
	s +=
		cercle(318, 128, 10, 'verre') +
		[0, 1, 2, 3, 4, 5]
			.map((i) => cercle(318 + 6 * Math.cos(i * 1.047), 128 + 6 * Math.sin(i * 1.047), 2.2, i % 2 ? 'verre-r' : 'soleil'))
			.join('');
	for (const x of [302, 312, 322])
		s +=
			plein(`M${x} 200v-38q0-8 5-13q5 5 5 13v38Z`, 'verre') +
			[0, 1, 2, 3].map((i) => cercle(x + 5, 170 + i * 8, 1.8, i % 2 ? 'soleil' : 'verre-r')).join('');
	// toit et galerie
	s +=
		plein('M-4 214L14 184H386L404 214Z', 'toit') +
		[...Array(25)].map((_, i) => trace(`M${i * 16 + 8} 185l${f((i * 16 + 8 - 200) * 0.045)} 28`, 'toit-t', 0.7)).join('');
	s += `<rect y="213" width="400" height="106" fill="var(--j-pierre)"/><rect y="213" width="400" height="5" fill="var(--j-pierre-c)"/>`;
	for (let i = 0; i < 7; i++) {
		const x = i * 60 - 10,
			m = x + 30;
		s += plein(`M${x + 5} 306V262Q${x + 5} 236 ${m} 222Q${x + 55} 236 ${x + 55} 262V306Z`, 'creux');
		for (const a of [x + 7, x + 31])
			s += plein(`M${a} 306V266q1-11 11-18q10 7 11 18V306Z`, 'creux-c') + trace(`M${a} 306V266q1-11 11-18q10 7 11 18V306`, 'pierre-c', 2.2);
		s +=
			cercle(m, 241, 7.5, 'creux-c') +
			[0, 1, 2, 3]
				.map(
					(k) =>
						`<circle cx="${f(m + 3.6 * Math.cos(k * 1.571 + 0.785))}" cy="${f(241 + 3.6 * Math.sin(k * 1.571 + 0.785))}" r="3.200" fill="var(--j-verre)" stroke="var(--j-pierre-c)" stroke-width="1.300"/>`
				)
				.join('');
		s += trace(`M${x + 5} 306V262Q${x + 5} 236 ${m} 222Q${x + 55} 236 ${x + 55} 262V306`, 'pierre-c', 2.6);
		s += `<rect x="${x - 3}" y="216" width="6" height="92" fill="var(--j-pierre-c)"/><rect x="${x + 1}" y="216" width="2" height="92" fill="var(--j-pierre-o)"/><rect x="${x - 5}" y="259" width="10" height="4" fill="var(--j-pierre-c)"/>`;
	}
	s += `<rect y="305" width="400" height="12" fill="var(--j-pierre-c)"/><rect y="315" width="400" height="4" fill="var(--j-pierre-o)"/><rect y="318" width="400" height="210" fill="var(--j-pre)"/>`;
	s += plein('M-10 350L30 318H48L18 350ZM410 350L370 318H352L382 350Z', 'allee-att');
	const r = alea(3);
	for (let i = 0; i < 150; i++) {
		const x = r() * 400,
			y = 322 + r() * 200;
		s +=
			r() < 0.35
				? cercle(x, y, 1.5, ['lis', 'rose', 'souci', 'losange2'][Math.floor(r() * 4)])
				: trace(`M${f(x)} ${f(y)}l-1.500-4m1.500 4l1.500-4`, 'tige', 0.8, 'opacity=".6"');
	}
	return s + `<ellipse cx="${CX}" cy="${CY + 20}" rx="184" ry="105" fill="var(--j-ombre)"/>`;
}

/** Le contenu du SVG (viewBox 0 0 400 520) ; `id` : identifiant de la découpe, unique dans la page. */
export function dessinDuJardin(m: number, id: string): string {
	const forme = 'M4 516V210C4 110 96 40 200 4C304 40 396 110 396 210V516Z';
	const plans: [number, string][] = [...plantes(m), [CY - haut(9) + 5, arbre(m)], [CY - haut(9) + 12, source()]];
	if (m) plans.push(repere(m));
	plans.sort((a, b) => a[0] - b[0]);
	return (
		`<defs><clipPath id="${id}"><path d="${forme}"/></clipPath></defs>` +
		`<g clip-path="url(#${id})">${decorCloitre()}${rampe(m)}${plans.map((p) => p[1]).join('')}</g>` +
		`<path d="${forme}" fill="none" stroke="var(--j-cadre)" stroke-width="5"/><path d="${forme}" fill="none" stroke="var(--j-cadre2)" stroke-width="1.5"/>`
	);
}
