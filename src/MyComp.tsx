import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	OffthreadVideo,
	Sequence,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
	interpolate,
	spring,
	random,
	Easing,
} from 'remotion';

/* ═══════════════════════════════════════════════════════════════
   BIENA — "From Our Strains to Your Marketed Product"
   36s Cinematic B2B Commercial
   ═══════════════════════════════════════════════════════════════

   SCENE 1 — THE ORIGIN ............. 0–7.0s   Guy (male, confident)
     "Over 1,000 strains. Each one perfected to become extraordinary."
     Visuals: macro bacteria, 1000+ counter, strain bank

   SCENE 2 — INNOVATION ............ 6.6–15.6s  Aria (female, knowledgeable)
     "Nearly 30 years of probiotic innovation. WCFS1, First Flora, Bioprotics."
     Visuals: lab, R&D, product trademarks cascade

   SCENE 3 — EXCELLENCE ............ 15.2–24.1s Christopher (male, authoritative)
     "5000m² cGMP excellence. Highest standards, every batch."
     Visuals: facility, production lines, clean rooms, stats

   SCENE 4 — ONE ROOF .............. 23.7–30.6s Jenny (female, warm)
     "All departments under one roof. Total transparency, complete control."
     Visuals: 360° process wheel, interconnected departments

   SCENE 5 — THE BRAND ............. 30.2–36.2s Guy (male, deep)
     "Biena. From our strains, to your marketed product."
     Visuals: logo reveal, tagline, biena.com
   ═══════════════════════════════════════════════════════════════ */

// ─── Brand Palette ───────────────────────────────────────────
const C = {
	black: '#020a08',
	deep: '#041a12',
	dark: '#082e1e',
	forest: '#0a4d30',
	green: '#0d7a5f',
	emerald: '#10b981',
	teal: '#14b8a6',
	mint: '#6ee7b7',
	lime: '#a3e635',
	white: '#f8faf9',
	cream: '#e8ece9',
	gold: '#d4a843',
	orange: '#f97316',
	a: (hex: string, alpha: number) => {
		const h = hex.replace('#', '');
		return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${alpha})`;
	},
};

const FONT = "'Segoe UI', 'SF Pro Display', -apple-system, system-ui, sans-serif";
const FONT_MONO = "'SF Mono', 'Cascadia Code', 'Consolas', monospace";

// ─── Scene Timing (from measured VOs) ────────────────────────
const SC = [
	{start: 0, dur: 211},     // Scene 1: THE ORIGIN
	{start: 199, dur: 270},   // Scene 2: INNOVATION
	{start: 457, dur: 266},   // Scene 3: EXCELLENCE
	{start: 711, dur: 207},   // Scene 4: ONE ROOF
	{start: 906, dur: 179},   // Scene 5: THE BRAND
];
const VO = [10, 209, 467, 721, 916];

// ─── Helpers ─────────────────────────────────────────────────
type Pt = {x: number; y: number; s: number; sp: number; o: number; d: number};
const mkP = (n: number, seed: string): Pt[] =>
	Array.from({length: n}, (_, i) => ({
		x: random(`${seed}x${i}`) * 100,
		y: random(`${seed}y${i}`) * 100,
		s: random(`${seed}s${i}`),
		sp: random(`${seed}p${i}`) * 0.4 + 0.1,
		o: random(`${seed}o${i}`) * 0.5 + 0.2,
		d: random(`${seed}d${i}`) * 50,
	}));

const cl = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ─── Shared Components ──────────────────────────────────────

const Vignette: React.FC<{strength?: number; color?: string}> = ({strength = 0.6, color = C.black}) => (
	<AbsoluteFill style={{
		background: `radial-gradient(ellipse at 50% 50%, transparent 30%, ${C.a(color, strength)} 100%)`,
		pointerEvents: 'none',
	}} />
);

const SceneFade: React.FC<{
	gf: number; start: number; dur: number; children: React.ReactNode;
}> = ({gf, start, dur, children}) => {
	const fi = interpolate(gf, [start, start + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const fo = interpolate(gf, [start + dur - 18, start + dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const op = Math.min(fi, fo);
	if (op <= 0) return null;
	return <AbsoluteFill style={{opacity: op}}>{children}</AbsoluteFill>;
};

const Particles: React.FC<{seed: string; count?: number; color?: string}> = ({seed, count = 20, color = C.emerald}) => {
	const frame = useCurrentFrame();
	const pts = mkP(count, seed);
	return (
		<AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none'}}>
			{pts.map((p, i) => {
				const drift = (frame * p.sp * 0.15) % 120;
				const wx = Math.sin((frame + p.d) * 0.012) * 12;
				const sz = 1.5 + p.s * 4.5;
				return (
					<div key={i} style={{
						position: 'absolute',
						left: `calc(${p.x}% + ${wx}px)`,
						top: `${((p.y - drift + 120) % 120) - 10}%`,
						width: sz, height: sz, borderRadius: '50%',
						background: C.a(color, p.o * 0.22),
						boxShadow: `0 0 ${sz * 3}px ${C.a(color, 0.06)}`,
					}} />
				);
			})}
		</AbsoluteFill>
	);
};

const NeonRing: React.FC<{x: number; y: number; r: number; color: string; f: number; delay?: number}> = ({
	x, y, r, color, f, delay = 0,
}) => {
	const s = spring({fps: 30, frame: f - delay, config: {damping: 200}});
	const pulse = Math.sin(f * 0.025) * 0.04 + 1;
	return (
		<div style={{
			position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2,
			borderRadius: '50%', border: `1.5px solid ${C.a(color, 0.18)}`,
			boxShadow: `0 0 35px ${C.a(color, 0.06)}, inset 0 0 20px ${C.a(color, 0.03)}`,
			transform: `scale(${cl(s, 0, 1) * pulse})`, opacity: cl(s, 0, 1),
			pointerEvents: 'none',
		}} />
	);
};

const GlassCard: React.FC<{
	children: React.ReactNode; width?: number; style?: React.CSSProperties;
}> = ({children, width = 620, style}) => (
	<div style={{
		width,
		background: `linear-gradient(135deg, ${C.a(C.white, 0.06)}, ${C.a(C.white, 0.02)})`,
		backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)',
		border: `1px solid ${C.a(C.white, 0.08)}`,
		borderRadius: 24, padding: '42px 48px',
		boxShadow: `0 20px 60px ${C.a(C.black, 0.4)}, 0 0 0 1px ${C.a(C.white, 0.03)} inset`,
		...style,
	}}>
		{children}
	</div>
);

const Label: React.FC<{children: string; color?: string}> = ({children, color = C.emerald}) => (
	<div style={{
		fontSize: 13, fontWeight: 700, color, fontFamily: FONT,
		letterSpacing: 6, textTransform: 'uppercase', marginBottom: 14,
	}}>
		{children}
	</div>
);

const Headline: React.FC<{children: string; size?: number}> = ({children, size = 44}) => (
	<div style={{
		fontSize: size, fontWeight: 700, color: C.white, fontFamily: FONT,
		letterSpacing: 0.5, lineHeight: 1.15, marginBottom: 18,
		textShadow: `0 2px 24px ${C.a(C.black, 0.5)}`,
		whiteSpace: 'pre-line',
	}}>
		{children}
	</div>
);

const Body: React.FC<{children: string}> = ({children}) => (
	<div style={{
		fontSize: 18, fontWeight: 300, color: C.a(C.white, 0.62), fontFamily: FONT,
		lineHeight: 1.55,
	}}>
		{children}
	</div>
);

/* ═══════════════════════════════════════════════════════════════
   SCENE 1 — THE ORIGIN
   "Over 1,000 strains. Each one perfected to become extraordinary."
   ═══════════════════════════════════════════════════════════════ */
const SceneOrigin: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const zoom = interpolate(f, [0, SC[0].dur], [1, 1.09], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const vidOp = interpolate(f, [0, 25], [0, 0.85], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Animated counter 0 → 1000+
	const counterProg = interpolate(f, [30, 130], [0, 1], {
		extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
	});
	const counterVal = Math.round(counterProg * 1000);
	const counterOp = interpolate(f, [25, 45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const counterScale = spring({fps, frame: f - 28, config: {damping: 150, mass: 1.2}});

	// Text reveals
	const titleOp = interpolate(f, [50, 75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const titleY = interpolate(f, [50, 75], [35, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	const subOp = interpolate(f, [80, 105], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const lineW = interpolate(f, [60, 100], [0, 200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	return (
		<AbsoluteFill style={{background: C.black}}>
			{/* Veo 2 background */}
			<AbsoluteFill style={{transform: `scale(${zoom})`, opacity: vidOp}}>
				<OffthreadVideo
					src={staticFile('biena-veo-intro.mp4')}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
					muted
				/>
			</AbsoluteFill>

			{/* Dark overlay */}
			<AbsoluteFill style={{
				background: `radial-gradient(ellipse at 50% 35%, ${C.a(C.dark, 0.35)} 0%, ${C.a(C.deep, 0.6)} 50%, ${C.a(C.black, 0.78)} 100%)`,
			}} />

			{/* Content */}
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{textAlign: 'center', maxWidth: 900}}>
					{/* Giant counter */}
					<div style={{
						opacity: counterOp, transform: `scale(${cl(counterScale, 0, 1)})`,
						marginBottom: 12,
					}}>
						<span style={{
							fontSize: 140, fontWeight: 100, fontFamily: FONT_MONO,
							color: C.white, letterSpacing: -4,
							textShadow: `0 0 80px ${C.a(C.emerald, 0.3)}, 0 0 160px ${C.a(C.emerald, 0.1)}`,
						}}>
							{counterVal > 999 ? '1,000' : counterVal.toString().padStart(4, ' ')}
						</span>
						<span style={{
							fontSize: 50, fontWeight: 200, color: C.emerald,
							marginLeft: 6, fontFamily: FONT,
							opacity: interpolate(f, [120, 140], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
						}}>+</span>
					</div>

					{/* Label */}
					<div style={{
						fontSize: 16, fontWeight: 600, color: C.a(C.emerald, 0.8),
						letterSpacing: 8, textTransform: 'uppercase', fontFamily: FONT,
						opacity: interpolate(f, [35, 55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
						marginBottom: 24,
					}}>
						PROBIOTIC STRAINS
					</div>

					{/* Separator */}
					<div style={{
						width: lineW, height: 1.5, margin: '0 auto 28px',
						background: `linear-gradient(90deg, transparent, ${C.a(C.emerald, 0.5)}, transparent)`,
					}} />

					{/* Title */}
					<div style={{
						opacity: titleOp, transform: `translateY(${titleY}px)`,
						fontSize: 38, fontWeight: 200, color: C.white, fontFamily: FONT,
						letterSpacing: 2, lineHeight: 1.35,
						textShadow: `0 2px 30px ${C.a(C.black, 0.5)}`,
					}}>
						Each one selected, characterized,{'\n'}and perfected to become
					</div>

					{/* "extraordinary" */}
					<div style={{
						opacity: subOp,
						fontSize: 48, fontWeight: 600, fontFamily: FONT,
						letterSpacing: 3,
						background: `linear-gradient(135deg, ${C.emerald}, ${C.teal}, ${C.mint})`,
						WebkitBackgroundClip: 'text',
						WebkitTextFillColor: 'transparent',
						marginTop: 6,
					}}>
						extraordinary
					</div>
				</div>
			</AbsoluteFill>

			<NeonRing x={240} y={220} r={130} color={C.emerald} f={f} delay={15} />
			<NeonRing x={1680} y={780} r={95} color={C.teal} f={f} delay={25} />
			<NeonRing x={960} y={540} r={260} color={C.green} f={f} delay={40} />
			<Particles seed="bi-origin" count={22} color={C.mint} />
			<Vignette strength={0.65} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 2 — INNOVATION
   "Nearly 30 years... WCFS1, First Flora, Bioprotics."
   ═══════════════════════════════════════════════════════════════ */
const SceneInnovation: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const zoom = interpolate(f, [0, SC[1].dur], [1, 1.06], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const vidOp = interpolate(f, [0, 18], [0, 0.75], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Card reveal
	const cardOp = interpolate(f, [18, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cardX = interpolate(f, [18, 40], [-30, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

	// Trademarked products cascade
	const brands = [
		{name: 'WCFS1®', desc: 'First fully sequenced lactobacilli', color: C.emerald},
		{name: 'First Flora™', desc: 'Infant microbiome restoration', color: C.teal},
		{name: 'Bioprotics™', desc: 'Premium dietary supplement', color: C.mint},
		{name: 'Protec-IF™', desc: 'Protective food culture', color: C.gold},
		{name: 'Yogotherm™', desc: 'Fermented dairy solutions', color: C.orange},
	];

	// Image float
	const imgScale = spring({fps, frame: f - 22, config: {damping: 200}});
	const imgFloat = Math.sin(f * 0.018) * 8;

	return (
		<AbsoluteFill style={{background: C.black}}>
			<AbsoluteFill style={{transform: `scale(${zoom})`, opacity: vidOp}}>
				<OffthreadVideo
					src={staticFile('biena-veo-science.mp4')}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
					playbackRate={0.85}
					muted
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{
				background: `linear-gradient(265deg, ${C.a(C.black, 0.88)} 0%, ${C.a(C.black, 0.55)} 40%, ${C.a(C.black, 0.3)} 100%)`,
			}} />

			{/* Lab image from Biena */}
			<div style={{
				position: 'absolute', left: 70, top: '50%',
				transform: `translateY(-50%) scale(${cl(imgScale, 0, 1)}) translateY(${imgFloat}px)`,
			}}>
				<div style={{
					position: 'absolute', width: 340, height: 340,
					left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
					borderRadius: '50%',
					background: `radial-gradient(circle, ${C.a(C.emerald, 0.12)}, transparent 65%)`,
					filter: 'blur(40px)',
				}} />
				<Img src={staticFile('biena-Img-2.png')} style={{
					height: 400, width: 'auto', objectFit: 'contain', position: 'relative',
					borderRadius: 18,
					filter: `drop-shadow(0 0 45px ${C.a(C.emerald, 0.2)}) drop-shadow(0 25px 60px ${C.a(C.black, 0.55)})`,
				}} />
			</div>

			{/* Right panel: Card with brands */}
			<div style={{
				position: 'absolute', right: 70, top: '50%',
				transform: `translateY(-50%) translateX(${cardX}px)`,
				opacity: cardOp,
			}}>
				<GlassCard width={680}>
					<Label>Since 1996</Label>
					<Headline size={40}>{'Nearly 30 years of\nprobiotic innovation'}</Headline>
					<Body>Our agile R&D team drives continuous improvement with the latest scientific advancements.</Body>

					{/* Trademarked brands */}
					<div style={{marginTop: 30, display: 'flex', flexDirection: 'column', gap: 10}}>
						{brands.map((b, i) => {
							const bOp = interpolate(f, [55 + i * 14, 75 + i * 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
							const bX = interpolate(f, [55 + i * 14, 75 + i * 14], [25, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
							return (
								<div key={i} style={{
									opacity: bOp, transform: `translateX(${bX}px)`,
									display: 'flex', alignItems: 'center', gap: 14,
									padding: '10px 18px',
									background: C.a(b.color, 0.06),
									borderRadius: 12,
									border: `1px solid ${C.a(b.color, 0.12)}`,
								}}>
									<div style={{
										width: 8, height: 8, borderRadius: '50%',
										background: b.color,
										boxShadow: `0 0 12px ${C.a(b.color, 0.4)}`,
										flexShrink: 0,
									}} />
									<div style={{
										fontSize: 16, fontWeight: 700, color: b.color,
										fontFamily: FONT, minWidth: 130,
									}}>
										{b.name}
									</div>
									<div style={{
										fontSize: 13, fontWeight: 300, color: C.a(C.white, 0.55),
										fontFamily: FONT,
									}}>
										{b.desc}
									</div>
								</div>
							);
						})}
					</div>
				</GlassCard>
			</div>

			<NeonRing x={1780} y={160} r={80} color={C.emerald} f={f} delay={12} />
			<NeonRing x={150} y={900} r={60} color={C.teal} f={f} delay={30} />
			<Particles seed="bi-innov" count={14} color={C.emerald} />
			<Vignette strength={0.5} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 3 — EXCELLENCE
   "5,000m² cGMP excellence. Highest standards, every batch."
   ═══════════════════════════════════════════════════════════════ */
const SceneExcellence: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const zoom = interpolate(f, [0, SC[2].dur], [1, 1.06], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const vidOp = interpolate(f, [0, 18], [0, 0.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Facility image
	const imgScale = spring({fps, frame: f - 16, config: {damping: 200}});
	const imgFloat = Math.sin(f * 0.02) * 7;

	// Animated stats
	const stats = [
		{label: 'Facility area', val: '5,000 m²', icon: '◆'},
		{label: 'Strains bank', val: '1,000+', icon: '◆'},
		{label: 'Capsules/year', val: 'Billions', icon: '◆'},
		{label: 'Standards', val: 'cGMP', icon: '◆'},
	];

	// Card reveal
	const cardOp = interpolate(f, [15, 38], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cardX = interpolate(f, [15, 38], [30, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

	return (
		<AbsoluteFill style={{background: C.black}}>
			<AbsoluteFill style={{transform: `scale(${zoom})`, opacity: vidOp}}>
				<OffthreadVideo
					src={staticFile('biena-veo-facility.mp4')}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
					playbackRate={0.8}
					muted
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{
				background: `linear-gradient(95deg, ${C.a(C.black, 0.88)} 0%, ${C.a(C.black, 0.55)} 40%, ${C.a(C.black, 0.3)} 100%)`,
			}} />

			{/* Left panel: Card */}
			<div style={{
				position: 'absolute', left: 70, top: '50%',
				transform: `translateY(-50%) translateX(${-cardX}px)`,
				opacity: cardOp,
			}}>
				<GlassCard width={660}>
					<Label color={C.teal}>Saint-Hyacinthe, Quebec, Canada</Label>
					<Headline>{'5,000 m² of cGMP\nexcellence'}</Headline>
					<Body>All departments under the same roof: R&D, production, manufacturing, quality control, and supply chain.</Body>

					{/* Stats grid */}
					<div style={{marginTop: 30, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
						{stats.map((s, i) => {
							const sOp = interpolate(f, [50 + i * 12, 70 + i * 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
							const sScale = spring({fps, frame: f - (50 + i * 12), config: {damping: 180}});
							return (
								<div key={i} style={{
									opacity: sOp,
									transform: `scale(${cl(sScale, 0, 1)})`,
									padding: '16px 20px',
									background: C.a(C.teal, 0.06),
									borderRadius: 14,
									border: `1px solid ${C.a(C.teal, 0.12)}`,
									textAlign: 'center',
								}}>
									<div style={{
										fontSize: 24, fontWeight: 700, color: C.white,
										fontFamily: FONT, marginBottom: 4,
									}}>
										{s.val}
									</div>
									<div style={{
										fontSize: 11, fontWeight: 500, color: C.a(C.teal, 0.8),
										fontFamily: FONT, letterSpacing: 2, textTransform: 'uppercase',
									}}>
										{s.label}
									</div>
								</div>
							);
						})}
					</div>
				</GlassCard>
			</div>

			{/* Right: Facility image */}
			<div style={{
				position: 'absolute', right: 80, top: '50%',
				transform: `translateY(-50%) scale(${cl(imgScale, 0, 1)}) translateY(${imgFloat}px)`,
			}}>
				<div style={{
					position: 'absolute', width: 350, height: 350,
					left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
					borderRadius: '50%',
					background: `radial-gradient(circle, ${C.a(C.teal, 0.12)}, transparent 65%)`,
					filter: 'blur(40px)',
				}} />
				<Img src={staticFile('biena-Img-1.png')} style={{
					height: 420, width: 'auto', objectFit: 'contain', position: 'relative',
					borderRadius: 20,
					filter: `drop-shadow(0 0 45px ${C.a(C.teal, 0.18)}) drop-shadow(0 25px 60px ${C.a(C.black, 0.55)})`,
				}} />
			</div>

			<NeonRing x={170} y={170} r={85} color={C.teal} f={f} delay={12} />
			<NeonRing x={1720} y={870} r={70} color={C.emerald} f={f} delay={25} />
			<Particles seed="bi-excel" count={14} color={C.teal} />
			<Vignette strength={0.5} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 4 — ONE ROOF
   "All departments under one roof. Total transparency, complete control."
   ═══════════════════════════════════════════════════════════════ */
const SceneOneRoof: React.FC<{f: number}> = ({f}) => {
	const zoom = interpolate(f, [0, SC[3].dur], [1, 1.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const vidOp = interpolate(f, [0, 18], [0, 0.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// 360° process steps
	const steps = [
		{name: 'R & D', sub: 'Strain selection & characterization'},
		{name: 'Production', sub: 'Fermentation & lyophilisation'},
		{name: 'Manufacturing', sub: 'Capsules, blisters, sachets'},
		{name: 'Quality', sub: 'Total quality control'},
		{name: 'Supply', sub: 'End-to-end transparency'},
	];

	// Header animations
	const labelOp = interpolate(f, [12, 28], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const headOp = interpolate(f, [18, 38], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const headY = interpolate(f, [18, 38], [30, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

	// Center connector line
	const lineH = interpolate(f, [40, 140], [0, 340], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	return (
		<AbsoluteFill style={{background: C.black}}>
			<AbsoluteFill style={{transform: `scale(${zoom})`, opacity: vidOp}}>
				<OffthreadVideo
					src={staticFile('biena-veo-360.mp4')}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
					playbackRate={0.75}
					muted
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{
				background: `radial-gradient(ellipse at 50% 40%, ${C.a(C.dark, 0.55)}, ${C.a(C.black, 0.82)} 70%)`,
			}} />

			{/* Header */}
			<div style={{
				position: 'absolute', top: 100, left: 0, right: 0,
				textAlign: 'center',
			}}>
				<div style={{
					opacity: labelOp,
					fontSize: 13, fontWeight: 700, color: C.emerald, fontFamily: FONT,
					letterSpacing: 6, textTransform: 'uppercase', marginBottom: 14,
				}}>
					Our 360° Offer
				</div>
				<div style={{
					opacity: headOp, transform: `translateY(${headY}px)`,
					fontSize: 46, fontWeight: 700, color: C.white, fontFamily: FONT,
					letterSpacing: 1, lineHeight: 1.15,
					textShadow: `0 2px 30px ${C.a(C.black, 0.5)}`,
				}}>
					All departments,{'\n'}one mission
				</div>
			</div>

			{/* Process steps — horizontal flow */}
			<div style={{
				position: 'absolute', bottom: 140, left: 0, right: 0,
				display: 'flex', justifyContent: 'center', gap: 16,
				padding: '0 60px',
			}}>
				{steps.map((step, i) => {
					const sOp = interpolate(f, [42 + i * 12, 62 + i * 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
					const sY = interpolate(f, [42 + i * 12, 62 + i * 12], [25, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
					const isActive = f > 42 + i * 12;

					return (
						<React.Fragment key={i}>
							<div style={{
								opacity: sOp, transform: `translateY(${sY}px)`,
								display: 'flex', flexDirection: 'column', alignItems: 'center',
								width: 185,
							}}>
								{/* Number circle */}
								<div style={{
									width: 52, height: 52, borderRadius: '50%',
									background: isActive
										? `linear-gradient(135deg, ${C.emerald}, ${C.teal})`
										: C.a(C.white, 0.06),
									display: 'flex', alignItems: 'center', justifyContent: 'center',
									fontSize: 20, fontWeight: 700, color: C.white, fontFamily: FONT,
									boxShadow: isActive ? `0 0 24px ${C.a(C.emerald, 0.3)}` : 'none',
									marginBottom: 14,
								}}>
									0{i + 1}
								</div>
								{/* Name */}
								<div style={{
									fontSize: 16, fontWeight: 700, color: C.white, fontFamily: FONT,
									marginBottom: 6, textAlign: 'center',
								}}>
									{step.name}
								</div>
								{/* Sub */}
								<div style={{
									fontSize: 12, fontWeight: 300, color: C.a(C.white, 0.5),
									fontFamily: FONT, textAlign: 'center', lineHeight: 1.4,
								}}>
									{step.sub}
								</div>
							</div>
							{/* Connector */}
							{i < steps.length - 1 && (
								<div style={{
									alignSelf: 'flex-start', marginTop: 24,
									width: 30, height: 2,
									background: `linear-gradient(90deg, ${C.a(C.emerald, sOp * 0.4)}, ${C.a(C.teal, sOp * 0.2)})`,
									borderRadius: 1,
								}} />
							)}
						</React.Fragment>
					);
				})}
			</div>

			{/* Connecting vertical line from header to steps */}
			<div style={{
				position: 'absolute', left: '50%', top: 240,
				width: 1.5, height: lineH,
				background: `linear-gradient(180deg, ${C.a(C.emerald, 0.35)}, ${C.a(C.emerald, 0.05)})`,
				transform: 'translateX(-50%)',
			}} />

			<NeonRing x={150} y={200} r={90} color={C.emerald} f={f} delay={10} />
			<NeonRing x={1770} y={840} r={70} color={C.teal} f={f} delay={22} />
			<Particles seed="bi-360" count={15} color={C.emerald} />
			<Vignette strength={0.5} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 5 — THE BRAND
   "Biena. From our strains, to your marketed product."
   ═══════════════════════════════════════════════════════════════ */
const SceneBrand: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const vidOp = interpolate(f, [0, 22], [0, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const zoom = interpolate(f, [0, SC[4].dur], [1, 1.04], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Logo
	const logoScale = spring({fps, frame: f - 18, config: {damping: 160, mass: 1.3}});
	const logoOp = interpolate(f, [18, 42], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Tagline
	const tagOp = interpolate(f, [55, 80], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const tagY = interpolate(f, [55, 80], [25, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

	// URL
	const urlOp = interpolate(f, [90, 110], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Separator
	const lineW = interpolate(f, [42, 70], [0, 280], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Glow
	const glow = interpolate(f, [20, 60], [0, 55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Light sweep
	const sweepX = interpolate(f, [35, 120], [-500, 2500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const sweepOp = interpolate(f, [35, 50, 90, 120], [0, 0.18, 0.18, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// "Since 1996" badge
	const badgeOp = interpolate(f, [100, 120], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const badgeScale = spring({fps, frame: f - 100, config: {damping: 200}});

	return (
		<AbsoluteFill style={{background: C.black}}>
			<AbsoluteFill style={{transform: `scale(${zoom})`, opacity: vidOp}}>
				<OffthreadVideo
					src={staticFile('biena-veo-outro.mp4')}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
					playbackRate={0.5}
					muted
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{
				background: `radial-gradient(ellipse at 50% 42%, ${C.a(C.dark, 0.55)}, ${C.a(C.deep, 0.75)} 45%, ${C.a(C.black, 0.92)} 100%)`,
			}} />

			{/* Light sweep */}
			<div style={{
				position: 'absolute', left: sweepX, top: '38%',
				width: 500, height: 120, borderRadius: '50%',
				background: `radial-gradient(ellipse, ${C.a(C.white, sweepOp)}, transparent)`,
				filter: 'blur(55px)', pointerEvents: 'none',
			}} />

			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{textAlign: 'center'}}>
					{/* Logo */}
					<div style={{
						opacity: logoOp, transform: `scale(${cl(logoScale, 0, 1)})`,
						filter: `drop-shadow(0 0 ${glow}px ${C.a(C.emerald, 0.22)})`,
						display: 'flex', justifyContent: 'center',
					}}>
						<Img src={staticFile('biena-Logo_biena.svg')} style={{
							height: 85, width: 'auto',
						}} />
					</div>

					{/* Separator */}
					<div style={{
						width: lineW, height: 1.5, margin: '28px auto',
						background: `linear-gradient(90deg, transparent, ${C.a(C.emerald, 0.5)}, transparent)`,
					}} />

					{/* Tagline */}
					<div style={{opacity: tagOp, transform: `translateY(${tagY}px)`}}>
						<div style={{
							fontSize: 36, fontWeight: 200, color: C.a(C.white, 0.92), fontFamily: FONT,
							letterSpacing: 4,
							textShadow: `0 0 40px ${C.a(C.emerald, 0.18)}, 0 2px 20px ${C.a(C.black, 0.5)}`,
						}}>
							From our strains to your
						</div>
						<div style={{
							fontSize: 40, fontWeight: 600, fontFamily: FONT,
							letterSpacing: 4, marginTop: 4,
							background: `linear-gradient(135deg, ${C.emerald}, ${C.teal})`,
							WebkitBackgroundClip: 'text',
							WebkitTextFillColor: 'transparent',
						}}>
							marketed product
						</div>
					</div>

					{/* URL */}
					<div style={{opacity: urlOp, marginTop: 26}}>
						<div style={{
							fontSize: 18, fontWeight: 400, color: C.a(C.emerald, 0.75), fontFamily: FONT,
							letterSpacing: 3,
						}}>
							biena.com
						</div>
					</div>

					{/* Since 1996 badge */}
					<div style={{
						opacity: badgeOp, transform: `scale(${cl(badgeScale, 0, 1)})`,
						marginTop: 22,
					}}>
						<div style={{
							display: 'inline-block', padding: '8px 22px',
							border: `1px solid ${C.a(C.emerald, 0.2)}`,
							borderRadius: 20,
							fontSize: 12, fontWeight: 500, color: C.a(C.white, 0.55),
							fontFamily: FONT, letterSpacing: 3,
						}}>
							SINCE 1996
						</div>
					</div>
				</div>
			</AbsoluteFill>

			<NeonRing x={220} y={190} r={110} color={C.emerald} f={f} delay={16} />
			<NeonRing x={1700} y={850} r={80} color={C.teal} f={f} delay={28} />
			<NeonRing x={960} y={540} r={260} color={C.green} f={f} delay={35} />
			<Vignette strength={0.45} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPOSITION — 36s · 5 scenes · 5 VO · music
   ═══════════════════════════════════════════════════════════════ */
export const MyComp: React.FC = () => {
	const frame = useCurrentFrame();

	const musicVol = interpolate(
		frame, [0, 30, 1035, 1085], [0, 0.2, 0.2, 0],
		{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
	);

	return (
		<AbsoluteFill style={{background: C.black}}>
			{/* ── AUDIO ─────────────────────────────────────── */}
			<Audio src={staticFile('biena-music.mp3')} volume={musicVol} />

			<Sequence from={VO[0]}><Audio src={staticFile('biena-vo-intro.mp3')} volume={0.92} /></Sequence>
			<Sequence from={VO[1]}><Audio src={staticFile('biena-vo-science.mp3')} volume={0.92} /></Sequence>
			<Sequence from={VO[2]}><Audio src={staticFile('biena-vo-facility.mp3')} volume={0.92} /></Sequence>
			<Sequence from={VO[3]}><Audio src={staticFile('biena-vo-360.mp3')} volume={0.92} /></Sequence>
			<Sequence from={VO[4]}><Audio src={staticFile('biena-vo-outro.mp3')} volume={0.95} /></Sequence>

			{/* ── VISUALS ────────────────────────────────────── */}
			<SceneFade gf={frame} start={SC[0].start} dur={SC[0].dur}>
				<SceneOrigin f={frame - SC[0].start} />
			</SceneFade>

			<SceneFade gf={frame} start={SC[1].start} dur={SC[1].dur}>
				<SceneInnovation f={frame - SC[1].start} />
			</SceneFade>

			<SceneFade gf={frame} start={SC[2].start} dur={SC[2].dur}>
				<SceneExcellence f={frame - SC[2].start} />
			</SceneFade>

			<SceneFade gf={frame} start={SC[3].start} dur={SC[3].dur}>
				<SceneOneRoof f={frame - SC[3].start} />
			</SceneFade>

			<SceneFade gf={frame} start={SC[4].start} dur={SC[4].dur}>
				<SceneBrand f={frame - SC[4].start} />
			</SceneFade>
		</AbsoluteFill>
	);
};
