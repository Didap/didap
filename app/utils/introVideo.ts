// Il video dell'intro (public/splash, 16:9, 6 s, senza audio): Didi
// entra dall'alto, cade dentro la D e forma il logotipo. Il fondo è
// bianco puro: col blend multiply sparisce sulla carta. Due codifiche,
// 1920x1080 e 3840x2160: si sceglie quella che basta ai pixel del
// riquadro su questo schermo.

export function introVideoSrc(cssWidth: number) {
  const px = cssWidth * (window.devicePixelRatio || 1)
  return px > 2200 ? '/splash/didap-intro-4k.mp4' : '/splash/didap-intro-1080.mp4'
}
