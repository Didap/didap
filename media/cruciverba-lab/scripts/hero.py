# L'hero di Cruciverba Lab (scheda prodotto e, da desktop, sfondo della home col marchio
# dentro). Le caselle del cruciverba compaiono una alla volta e si scrivono: CRUCIVERBA in
# orizzontale e LAB in verticale, che incrocia la A finale (L sopra, B sotto). Due caselle
# nere chiudono le parole. Poi le lettere se ne vanno, la riga si richiude dentro la B e le
# nove caselle intorno alla A sono già il marchio: arrivano le tre che mancano, la A diventa
# rossa, le righe nere si allargano e la griglia si inclina di -7 gradi. Alla fine c'è il
# marchio ufficiale (`assets/cruciverba-lab-wordmark.svg`, copiato da `public/covers/`), intero
# a 5,5 s, che resta fermo e sparisce solo nell'ultimo mezzo secondo dei 9, così il giro
# ricomincia dal foglio vuoto.
#
# Il blocco 3x3 del cruciverba è grande quanto il marchio (lato 50 unità del disegno = 3
# caselle), quindi il passaggio è un restringersi delle caselle, una rotazione e una lieve
# crescita.
#
#   python media/cruciverba-lab/scripts/hero.py media/cruciverba-lab/hero/index.html 1920 1152
#   python media/cruciverba-lab/scripts/hero.py media/cruciverba-lab/hero-mobile/index.html 960 576
#   python media/cruciverba-lab/scripts/hero.py media/cruciverba-lab/home-mobile/index.html 1080 2340
#
# Da desktop la home copre il video (object-fit cover) con la barra in alto (12%), il velo
# della didascalia in basso (40%) e l'indice a destra (x 90-100%): parole e marchio stanno
# fra y 18% e 56% e entro x 82%. Da telefono la scheda mostra il video intero: tutto più
# grande e al centro. Lo sfondo verticale della home da telefono (1080x2340, il video copre
# lo schermo) ha lo schema trasposto (CRUCIVERBA in verticale, LAB in orizzontale in fondo)
# e tiene tutto fra y 9% e 54%: sopra c'è la barra del browser, sotto il 55% la nuvoletta di
# Didi. Il marchio finisce a 50% x e 30% y, largo metà schermo; il sito non ci mette sopra
# il suo.
import sys

out = sys.argv[1]
W, H = int(sys.argv[2]), int(sys.argv[3])
D = 9.0

# Lo schema si disegna come a desktop (CRUCIVERBA lungo l'asse principale, LAB di traverso)
# e in verticale si traspone: CRUCIVERBA scende dall'alto, LAB attraversa la A da sinistra a
# destra. Il marchio è simmetrico rispetto alla diagonale delle due nere, quindi non cambia.
TR = H > W
if TR:
    # sfondo verticale della home da telefono: le undici righe (la nera in fondo compresa)
    # fra y 8% e 55%, la colonna al centro, il marchio a 50% x e 30% y, largo metà schermo
    C, CY, BW, GROW = 96, W // 2, 3, 1.875
    X0 = (int(0.08 * H) + int(0.55 * H)) // 2 - 11 * C // 2   # la C, in alto
    LX, LY = W / 2, 0.30 * H
elif W < 1200:
    C, CY, BW, GROW = 80, 288, 2, 1.15
else:
    C, CY, BW, GROW = 110, 430, 2, 1.1
if not TR:
    X0 = (W - 11 * C) // 2      # la C di CRUCIVERBA (al centro le undici colonne, nera compresa)
    LX, LY = W / 2, CY          # centro del marchio alla fine
AX = X0 + 9 * C + C / 2         # centro della A condivisa, sull'asse principale
MAIN, CROSS = ("y", "x") if TR else ("x", "y")


def xy(u, v):
    # (asse principale, asse di traverso) -> (x, y) sullo schermo
    return (v, u) if TR else (u, v)


AXS, AYS = xy(AX, CY)           # centro della A sullo schermo
U = 3 * C / 50                  # pixel per unità del marchio (il quadrato nero è 50)
SP = 15.665 * U                 # passo delle caselle nel marchio
CS = 12.67 * U                  # lato delle caselle nel marchio
IMG = 612.93 / 11 * U * GROW    # lato del viewBox di cruciverba-lab-wordmark.svg (il marchio
                                # finale è GROW volte il blocco 3x3)

WORD = "CRUCIVERBA"
# il blocco intorno alla A: (riga, colonna) relative alla A -> lettera, numero, tipo
CLUSTER = {
    (-1, -1): ("", None, "blk"),
    (-1, 0): ("L", 1, "cell"),
    (-1, 1): ("", None, "new"),
    (0, -1): ("B", None, "cell"),
    (0, 0): ("A", None, "cell"),
    (0, 1): ("", None, "new"),
    (1, -1): ("", None, "new"),
    (1, 0): ("B", None, "cell"),
    (1, 1): ("", None, "blk"),
}


def cid(dr, dc):
    return f"k{dr + 1}{dc + 1}"


css = f"""
@font-face{{font-family:Piazzolla;src:url('assets/fonts/piazzolla-var.woff2') format('woff2');font-weight:100 900;font-style:normal}}
:root{{--paper:#FCFCF9;--ink:#1F130E;--mute:#6D6059;--brand:#E93F29;--brand-soft:#FBE7E2;--tile:#F7C3B4}}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden;background:var(--paper)}}
#root{{position:absolute;inset:0;background:var(--paper);font-family:Piazzolla,serif;color:var(--ink);overflow:hidden}}
.c{{position:absolute;width:{C + BW}px;height:{C + BW}px;border:{BW}px solid var(--ink);background:var(--paper)}}
.n{{position:absolute;left:{C * 0.07:.1f}px;top:{C * 0.05:.1f}px;font-size:{C * 0.2:.1f}px;font-weight:500;color:var(--mute);line-height:1}}
.L{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-top:{C * 0.06:.1f}px;font-weight:600;font-size:{C * 0.52:.1f}px;line-height:1;color:var(--ink)}}
.blk{{position:absolute;width:{C * 0.84:.1f}px;height:{C * 0.84:.1f}px;background:var(--ink);border-radius:{C * 0.12:.1f}px}}
.cl{{position:absolute;left:{AXS - 1.5 * C:.1f}px;top:{AYS - 1.5 * C:.1f}px;width:{3 * C}px;height:{3 * C}px;z-index:5}}
.back{{position:absolute;inset:0;background:var(--ink);border-radius:{4 * U:.2f}px;opacity:0}}
.ring{{position:absolute;left:{C - BW / 2:.1f}px;top:{C - BW / 2:.1f}px;width:{C + BW}px;height:{C + BW}px;border:{max(3, C * 0.035):.1f}px solid var(--brand);border-radius:{C * 0.06:.1f}px;opacity:0}}
.logo{{position:absolute;left:{LX - IMG / 2:.2f}px;top:{LY - IMG / 2:.2f}px;width:{IMG:.2f}px;height:{IMG:.2f}px;opacity:0;z-index:6}}
"""

h = []
# la riga, dalla C alla R: si richiude dentro la B
for i in range(8):
    num = f'<span class="n">{1 if TR else 2}</span>' if i == 0 else ""
    cx, cy = xy(X0 + i * C - BW / 2, CY - C / 2 - BW / 2)
    h.append(f'<div class="c" id="w{i}" style="left:{cx:.1f}px;top:{cy:.1f}px;z-index:1;opacity:0">'
             f'{num}<span class="L" id="tw{i}" style="opacity:0">{WORD[i]}</span></div>')
# il blocco intorno alla A
h.append('<div class="cl" id="cl"><div class="back" id="back"></div>')
for (dr, dc), (ch, num, kind) in CLUSTER.items():
    k = cid(dr, dc)
    if num and TR:
        num = 2               # in verticale la L viene dopo la C nell'ordine di lettura
    ox, oy = xy(dc, dr)       # posto nel blocco, sullo schermo
    if kind == "blk":
        p = C * 0.08
        h.append(f'<div class="blk" id="{k}" style="left:{C + ox * C + p:.1f}px;top:{C + oy * C + p:.1f}px;opacity:0"></div>')
        continue
    n = f'<span class="n">{num}</span>' if num else ""
    let = f'<span class="L" id="t{k}" style="opacity:0">{ch}</span>' if ch else ""
    h.append(f'<div class="c" id="{k}" style="left:{C + ox * C - BW / 2:.1f}px;top:{C + oy * C - BW / 2:.1f}px;opacity:0">{n}{let}</div>')
h.append('<div class="ring" id="ring"></div>')
h.append('</div>')
h.append('<img class="logo" id="logo" src="assets/cruciverba-lab-wordmark.svg" alt="" />')

# id delle caselle di CRUCIVERBA nell'ordine della parola, e di LAB
row = [f"w{i}" for i in range(8)] + [cid(0, -1), cid(0, 0)]
col = [cid(-1, 0), cid(0, 0), cid(1, 0)]
letters = [f"tw{i}" for i in range(8)] + [f"t{cid(0, -1)}", f"t{cid(0, 0)}", f"t{cid(-1, 0)}", f"t{cid(1, 0)}"]

js = ['const tl=gsap.timeline({paused:true});']
q = lambda ids: "[" + ",".join(f'"#{i}"' for i in ids) + "]"


def pop(k, t, letter=True, tile=True):
    # la casella entra piccola e supera appena la misura, la lettera arriva subito dopo
    js.append(f'tl.fromTo("#{k}",{{scale:0.3}},{{scale:1,duration:0.34,ease:"back.out(2.2)"}},{t:.2f});')
    js.append(f'tl.fromTo("#{k}",{{opacity:0}},{{opacity:1,duration:0.12,ease:"none"}},{t:.2f});')
    if tile:
        js.append(f'tl.set("#{k}",{{backgroundColor:"#F7C3B4"}},{t:.2f});')
    if letter:
        js.append(f'tl.fromTo("#t{k}",{{opacity:0,scale:0.4,y:{C * 0.1:.1f}}},{{opacity:1,scale:1,y:0,duration:0.2,ease:"back.out(2.5)"}},{t + 0.06:.2f});')


# 1. CRUCIVERBA, una casella alla volta: la corrente in rosa, la parola in rosa chiaro
T0, DT = 0.25, 0.13
for i, k in enumerate(row):
    t = T0 + i * DT
    pop(k, t)
    if i > 0:
        js.append(f'tl.to("#{row[i - 1]}",{{backgroundColor:"#FBE7E2",duration:0.12}},{t:.2f});')
t_end = T0 + 9 * DT
js.append(f'tl.to({q(row[:-1])},{{backgroundColor:"#FCFCF9",duration:0.3}},{t_end + 0.33:.2f});')  # la A passa a LAB

# 2. LAB in verticale, già mentre la riga si spegne: la L sopra, la A è già lì (sobbalza),
#    la B sotto
tL = t_end + 0.26
pop(col[0], tL)
js.append(f'tl.to("#{col[0]}",{{backgroundColor:"#FBE7E2",duration:0.12}},{tL + 0.15:.2f});')
js.append(f'tl.to("#{col[1]}",{{backgroundColor:"#F7C3B4",duration:0.1}},{tL + 0.15:.2f});')
js.append(f'tl.to("#{col[1]}",{{scale:1.12,duration:0.12,ease:"power2.out",yoyo:true,repeat:1}},{tL + 0.15:.2f});')
js.append(f'tl.to("#{col[1]}",{{backgroundColor:"#FBE7E2",duration:0.12}},{tL + 0.3:.2f});')
pop(col[2], tL + 0.3)
js.append(f'tl.to({q(col)},{{backgroundColor:"#FCFCF9",duration:0.3}},{tL + 0.6:.2f});')

# 3. le due caselle nere che chiudono le parole
tB = tL + 0.42
for j, k in enumerate([cid(-1, -1), cid(1, 1)]):
    js.append(f'tl.fromTo("#{k}",{{opacity:0,scale:0.3,rotation:-20}},{{opacity:1,scale:1,rotation:0,duration:0.34,ease:"back.out(2)"}},{tB + j * 0.08:.2f});')

# 4. via le lettere e i numeri, da sinistra
tF = 3.0
js.append(f'tl.to({q(letters)},{{opacity:0,y:{-C * 0.14:.1f},scale:0.85,duration:0.26,stagger:0.018,ease:"power2.in"}},{tF:.2f});')
js.append(f'tl.to("#root .n",{{opacity:0,duration:0.2}},{tF:.2f});')

# 5. la riga prende la rincorsa (un passo indietro) e si richiude a cascata dentro la B,
#    girando appena; la B incassa il colpo
tA, tC = 3.12, 3.3
js.append(f'tl.to({q([f"w{i}" for i in range(8)])},{{{MAIN}:{-C * 0.07:.1f},duration:0.2,ease:"power2.out",stagger:{{each:0.02,from:"end"}}}},{tA:.2f});')
for i in range(8):
    d = 0.48
    t = tC + (7 - i) * 0.03
    js.append(f'tl.to("#w{i}",{{{MAIN}:{(8 - i) * C},rotation:-8,scale:0.82,duration:{d},ease:"power3.in"}},{t:.2f});')
    js.append(f'tl.to("#w{i}",{{opacity:0,duration:0.14,ease:"power1.in"}},{t + d - 0.14:.2f});')
kB = cid(0, -1)
js.append(f'tl.to("#{kB}",{{scale{MAIN.upper()}:0.88,scale{CROSS.upper()}:1.06,duration:0.07,ease:"power2.out"}},{tC + 0.46:.2f});')
js.append(f'tl.to("#{kB}",{{scaleX:1,scaleY:1,duration:0.3,ease:"elastic.out(1,0.45)"}},{tC + 0.53:.2f});')

# 6. arrivano le tre caselle che mancano al marchio; la A diventa rossa con un colpo e un'onda
tN = 3.72
for j, k in enumerate([cid(-1, 1), cid(0, 1), cid(1, -1)]):
    pop(k, tN + j * 0.07, letter=False, tile=False)
tR = 3.95
kA = cid(0, 0)
js.append(f'tl.to("#{kA}",{{backgroundColor:"#E93F29",duration:0.15}},{tR:.2f});')
js.append(f'tl.to("#{kA}",{{scale:1.16,duration:0.12,ease:"power2.out"}},{tR:.2f});')
js.append(f'tl.to("#{kA}",{{scale:1,duration:0.22,ease:"back.out(2)"}},{tR + 0.12:.2f});')
js.append(f'tl.fromTo("#ring",{{opacity:0.9,scale:1}},{{opacity:0,scale:1.75,duration:0.55,ease:"power2.out",immediateRender:false}},{tR:.2f});')

# 7. il blocco va al centro, le righe nere si allargano, la griglia si inclina: la rotazione
#    accenna a partire al contrario e supera di poco i -7 gradi, la crescita supera la misura
#    e si assesta
tT, dT = 4.3, 1.0
js.append(f'tl.to("#back",{{opacity:1,duration:0.25,ease:"power1.out"}},{tT:.2f});')
js.append(f'tl.to("#cl",{{x:{LX - AXS:.1f},y:{LY - AYS:.1f},duration:{dT},ease:"power3.inOut"}},{tT:.2f});')
js.append(f'tl.to("#cl",{{rotation:-7,duration:1.1,ease:"back.inOut(1.7)"}},{tT:.2f});')
js.append(f'tl.to("#cl",{{scale:{GROW * 1.06:.4f},duration:0.85,ease:"power3.inOut"}},{tT:.2f});')
js.append(f'tl.to("#cl",{{scale:{GROW},duration:0.3,ease:"power2.out"}},{tT + 0.85:.2f});')
js.append(f'tl.to({q([cid(-1, -1), cid(1, 1)])},{{opacity:0,duration:0.2}},{tT + 0.25:.2f});')  # nere su nero, dopo il fondo
for (dr, dc), (_, _, kind) in CLUSTER.items():
    if kind == "blk":
        continue
    k = cid(dr, dc)
    ox, oy = xy(dc, dr)
    js.append(f'tl.to("#{k}",{{x:{ox * (SP - C):.2f},y:{oy * (SP - C):.2f},scale:{CS / (C + BW):.4f},borderColor:"rgba(31,19,14,0)",duration:{dT},ease:"power3.inOut"}},{tT:.2f});')

# 8. il marchio ufficiale prende il posto del disegno (stessa geometria), fermo fino alla fine
tS = tT + 1.2
js.append(f'tl.set("#logo",{{opacity:1}},{tS:.2f});')
js.append(f'tl.set("#cl",{{opacity:0}},{tS:.2f});')
js.append(f'tl.to("#logo",{{opacity:0,scale:0.96,duration:0.4,ease:"power2.in"}},{D - 0.45:.2f});')
js.append(f'tl.set({{}},{{}},{D:.2f});')
js.append('window.__timelines["main"]=tl;')

html = f"""<!doctype html>
<html lang="it">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width={W}, height={H}" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>{css}</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{D:g}" data-width="{W}" data-height="{H}">
<div id="stage" class="clip" data-start="0" data-duration="{D:g}" data-track-index="0" style="position:absolute;inset:0" data-layout-allow-overlap>
{chr(10).join(h)}
</div>
</div>
<script>
{chr(10).join(js)}
</script>
</body>
</html>
"""
open(out, 'w', encoding='utf8').write(html)
