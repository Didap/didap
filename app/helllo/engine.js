// La scheda di Helllo: quello che si muove nella pagina (HellloStory.vue).
// Viene dall'artifact "Helllo · nuova pagina" (v4, ordine dello schizzo di
// Vitantonio): quattro telefoni fermi in cui ci si scorre e ci si tocca
// dentro, la scena con il cavo che diventa le tre l, l'icona, la palette e
// i ritratti che respirano, sbattono le palpebre e seguono il mouse solo
// nelle sezioni dei personaggi. Dentro i telefoni l'app è quella italiana
// di Helllo, in entrambe le lingue del sito. Tutto vive sotto `root`:
// mountHelllo restituisce la funzione che lo spegne (listener, observer,
// timer, animazioni) quando si lascia la pagina.
import { LogoAE } from './logo-ae'
import CHARS from './characters.json'

export function mountHelllo(root, L) {
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)]
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  const EXPO = 'cubic-bezier(.16,1,.3,1)', BACK = 'cubic-bezier(.34,1.56,.64,1)', SOFT = 'cubic-bezier(.45,0,.55,1)'

  /* tutto quello che va spento all'uscita */
  let dead = false
  const ac = new AbortController(), on = { signal: ac.signal }
  const timers = new Set(), observers = [], logos = []
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn() }, ms); timers.add(id); return id }
  const stopLater = (id) => { clearTimeout(id); timers.delete(id) }
  const wait = ms => new Promise(r => later(r, ms))
  const mountLogo = (host, o) => { const l = LogoAE.mount(host, o); logos.push(l); return l }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1)
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild }
  const ICON = {"filtri": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M4 8H8\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 8H20\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M10 6V10\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M4 16H14\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M18 16H20\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M16 14V18\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "notifiche": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M10 5C10 4.46957 10.2107 3.96086 10.5858 3.58579C10.9609 3.21071 11.4696 3 12 3C12.5304 3 13.0391 3.21071 13.4142 3.58579C13.7893 3.96086 14 4.46957 14 5C15.1484 5.54303 16.1274 6.38833 16.8321 7.4453C17.5367 8.50227 17.9404 9.73107 18 11V14C18.0753 14.6217 18.2954 15.2171 18.6428 15.7381C18.9902 16.2592 19.4551 16.6914 20 17H4C4.54494 16.6914 5.00981 16.2592 5.35719 15.7381C5.70457 15.2171 5.92474 14.6217 6 14V11C6.05956 9.73107 6.4633 8.50227 7.16795 7.4453C7.8726 6.38833 8.85159 5.54303 10 5Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9 17V18C9 18.7956 9.31607 19.5587 9.87868 20.1213C10.4413 20.6839 11.2044 21 12 21C12.7956 21 13.5587 20.6839 14.1213 20.1213C14.6839 19.5587 15 18.7956 15 18V17\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "verificato": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z\" fill=\"#225AD6\"/><path d=\"M8 12.3L10.6 14.9L16 9.60001\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"white\"/></svg>", "giu": "<svg viewBox=\"0 0 20 20\" fill=\"none\"><path d=\"M10 4.16666V15.8333\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M15 10.8333L10 15.8333\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5 10.8333L10 15.8333\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "luogo18": "<svg viewBox=\"0 0 18 18\" fill=\"none\"><path d=\"M6.75 8.25C6.75 8.84674 6.98705 9.41903 7.40901 9.84099C7.83097 10.2629 8.40326 10.5 9 10.5C9.59674 10.5 10.169 10.2629 10.591 9.84099C11.0129 9.41903 11.25 8.84674 11.25 8.25C11.25 7.65326 11.0129 7.08097 10.591 6.65901C10.169 6.23705 9.59674 6 9 6C8.40326 6 7.83097 6.23705 7.40901 6.65901C6.98705 7.08097 6.75 7.65326 6.75 8.25Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M13.2428 12.4928L10.0605 15.675C9.77924 15.956 9.39794 16.1138 9.00038 16.1138C8.60282 16.1138 8.22151 15.956 7.94025 15.675L4.75725 12.4928C3.91817 11.6536 3.34675 10.5845 3.11527 9.42067C2.88378 8.25679 3.00262 7.05041 3.45676 5.95407C3.91089 4.85773 4.67993 3.92068 5.66661 3.2614C6.6533 2.60213 7.81333 2.25024 9 2.25024C10.1867 2.25024 11.3467 2.60213 12.3334 3.2614C13.3201 3.92068 14.0891 4.85773 14.5433 5.95407C14.9974 7.05041 15.1162 8.25679 14.8847 9.42067C14.6533 10.5845 14.0818 11.6536 13.2428 12.4928Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "passa": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M18 6L6 18\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M6 6L18 18\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "salva": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M18 7V21L12 17L6 21V7C6 5.93913 6.42143 4.92172 7.17157 4.17157C7.92172 3.42143 8.93913 3 10 3H14C15.0609 3 16.0783 3.42143 16.8284 4.17157C17.5786 4.92172 18 5.93913 18 7Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "home": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M5 12H3L12 3L21 12H19\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5 12V19C5 19.5304 5.21071 20.0391 5.58579 20.4142C5.96086 20.7893 6.46957 21 7 21H17C17.5304 21 18.0391 20.7893 18.4142 20.4142C18.7893 20.0391 19 19.5304 19 19V12\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9 21V15C9 14.4696 9.21071 13.9609 9.58579 13.5858C9.96086 13.2107 10.4696 13 11 13H13C13.5304 13 14.0391 13.2107 14.4142 13.5858C14.7893 13.9609 15 14.4696 15 15V21\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "chat": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M8 9H16\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M8 13H14\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M18 4C18.7956 4 19.5587 4.31607 20.1213 4.87868C20.6839 5.44129 21 6.20435 21 7V15C21 15.7956 20.6839 16.5587 20.1213 17.1213C19.5587 17.6839 18.7956 18 18 18H13L8 21V18H6C5.20435 18 4.44129 17.6839 3.87868 17.1213C3.31607 16.5587 3 15.7956 3 15V7C3 6.20435 3.31607 5.44129 3.87868 4.87868C4.44129 4.31607 5.20435 4 6 4H18Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "profilo": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M8 7C8 8.06087 8.42143 9.07828 9.17157 9.82843C9.92172 10.5786 10.9391 11 12 11C13.0609 11 14.0783 10.5786 14.8284 9.82843C15.5786 9.07828 16 8.06087 16 7C16 5.93913 15.5786 4.92172 14.8284 4.17157C14.0783 3.42143 13.0609 3 12 3C10.9391 3 9.92172 3.42143 9.17157 4.17157C8.42143 4.92172 8 5.93913 8 7Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M6 21V19C6 17.9391 6.42143 16.9217 7.17157 16.1716C7.92172 15.4214 8.93913 15 10 15H14C15.0609 15 16.0783 15.4214 16.8284 16.1716C17.5786 16.9217 18 17.9391 18 19V21\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "calendario22": "<svg viewBox=\"0 0 22 22\" fill=\"none\"><path d=\"M3.66663 6.41665C3.66663 5.93042 3.85978 5.4641 4.2036 5.12028C4.54741 4.77647 5.01373 4.58331 5.49996 4.58331H16.5C16.9862 4.58331 17.4525 4.77647 17.7963 5.12028C18.1401 5.4641 18.3333 5.93042 18.3333 6.41665V17.4166C18.3333 17.9029 18.1401 18.3692 17.7963 18.713C17.4525 19.0568 16.9862 19.25 16.5 19.25H5.49996C5.01373 19.25 4.54741 19.0568 4.2036 18.713C3.85978 18.3692 3.66663 17.9029 3.66663 17.4166V6.41665Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M14.6666 2.75V6.41667\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M7.33337 2.75V6.41667\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M3.66663 10.0833H18.3333\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "verificato22": "<svg viewBox=\"0 0 22 22\" fill=\"none\"><path d=\"M11 20.1667C16.0627 20.1667 20.1667 16.0626 20.1667 11C20.1667 5.93739 16.0627 1.83333 11 1.83333C5.93743 1.83333 1.83337 5.93739 1.83337 11C1.83337 16.0626 5.93743 20.1667 11 20.1667Z\" fill=\"#225AD6\"/><path d=\"M7.33337 11.275L9.71671 13.6583L14.6667 8.8\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"white\"/></svg>", "ruolo": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M3 9C3 8.46957 3.21071 7.96086 3.58579 7.58579C3.96086 7.21071 4.46957 7 5 7H19C19.5304 7 20.0391 7.21071 20.4142 7.58579C20.7893 7.96086 21 8.46957 21 9V18C21 18.5304 20.7893 19.0391 20.4142 19.4142C20.0391 19.7893 19.5304 20 19 20H5C4.46957 20 3.96086 19.7893 3.58579 19.4142C3.21071 19.0391 3 18.5304 3 18V9Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M8 7V5C8 4.46957 8.21071 3.96086 8.58579 3.58579C8.96086 3.21071 9.46957 3 10 3H14C14.5304 3 15.0391 3.21071 15.4142 3.58579C15.7893 3.96086 16 4.46957 16 5V7\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M3 13C5.79158 14.4067 8.87403 15.1394 12 15.1394C15.126 15.1394 18.2084 14.4067 21 13\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "calendario": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M4 7C4 6.46957 4.21071 5.96086 4.58579 5.58579C4.96086 5.21071 5.46957 5 6 5H18C18.5304 5 19.0391 5.21071 19.4142 5.58579C19.7893 5.96086 20 6.46957 20 7V19C20 19.5304 19.7893 20.0391 19.4142 20.4142C19.0391 20.7893 18.5304 21 18 21H6C5.46957 21 4.96086 20.7893 4.58579 20.4142C4.21071 20.0391 4 19.5304 4 19V7Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M16 3V7\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M8 3V7\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M4 11H20\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "luogo": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M9 11C9 11.7956 9.31607 12.5587 9.87868 13.1213C10.4413 13.6839 11.2044 14 12 14C12.7956 14 13.5587 13.6839 14.1213 13.1213C14.6839 12.5587 15 11.7956 15 11C15 10.2044 14.6839 9.44129 14.1213 8.87868C13.5587 8.31607 12.7956 8 12 8C11.2044 8 10.4413 8.31607 9.87868 8.87868C9.31607 9.44129 9 10.2044 9 11Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M17.657 16.657L13.414 20.9C13.039 21.2746 12.5306 21.4851 12.0005 21.4851C11.4704 21.4851 10.962 21.2746 10.587 20.9L6.343 16.657C5.22422 15.5382 4.46234 14.1127 4.15369 12.5609C3.84504 11.009 4.00349 9.40053 4.60901 7.93874C5.21452 6.47696 6.2399 5.22755 7.55548 4.34852C8.87107 3.46949 10.4178 3.00031 12 3.00031C13.5822 3.00031 15.1289 3.46949 16.4445 4.34852C17.7601 5.22755 18.7855 6.47696 19.391 7.93874C19.9965 9.40053 20.155 11.009 19.8463 12.5609C19.5377 14.1127 18.7758 15.5382 17.657 16.657Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "formazione": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M22 9L12 5L2 9L12 13L22 9ZM22 9V15\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M6 10.6V16C6 16.7957 6.63214 17.5587 7.75736 18.1213C8.88258 18.6839 10.4087 19 12 19C13.5913 19 15.1174 18.6839 16.2426 18.1213C17.3679 17.5587 18 16.7957 18 16V10.6\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "orario": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M3 12C3 13.1819 3.23279 14.3522 3.68508 15.4442C4.13738 16.5361 4.80031 17.5282 5.63604 18.364C6.47177 19.1997 7.46392 19.8626 8.55585 20.3149C9.64778 20.7672 10.8181 21 12 21C13.1819 21 14.3522 20.7672 15.4442 20.3149C16.5361 19.8626 17.5282 19.1997 18.364 18.364C19.1997 17.5282 19.8626 16.5361 20.3149 15.4442C20.7672 14.3522 21 13.1819 21 12C21 9.61305 20.0518 7.32387 18.364 5.63604C16.6761 3.94821 14.3869 3 12 3C9.61305 3 7.32387 3.94821 5.63604 5.63604C3.94821 7.32387 3 9.61305 3 12Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 7V12L15 15\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "lingue": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M4 5H11\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9 3V5C9 9.418 6.761 13 4 13\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5 9C5 11.144 7.952 12.908 11.7 13\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 20L16 11L20 20\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M19.1 18H12.9\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "auto": "<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M5 17C5 17.5304 5.21071 18.0391 5.58579 18.4142C5.96086 18.7893 6.46957 19 7 19C7.53043 19 8.03914 18.7893 8.41421 18.4142C8.78929 18.0391 9 17.5304 9 17C9 16.4696 8.78929 15.9609 8.41421 15.5858C8.03914 15.2107 7.53043 15 7 15C6.46957 15 5.96086 15.2107 5.58579 15.5858C5.21071 15.9609 5 16.4696 5 17Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M15 17C15 17.5304 15.2107 18.0391 15.5858 18.4142C15.9609 18.7893 16.4696 19 17 19C17.5304 19 18.0391 18.7893 18.4142 18.4142C18.7893 18.0391 19 17.5304 19 17C19 16.4696 18.7893 15.9609 18.4142 15.5858C18.0391 15.2107 17.5304 15 17 15C16.4696 15 15.9609 15.2107 15.5858 15.5858C15.2107 15.9609 15 16.4696 15 17Z\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5 17H3V11L5 6H14L18 11H19C19.5304 11 20.0391 11.2107 20.4142 11.5858C20.7893 11.9609 21 12.4696 21 13V17H19\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9 17H15\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M3 11H18\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>", "invia": "<svg viewBox=\"0 0 20 20\" fill=\"none\"><path d=\"M10 16V4M5 9l5-5 5 5\" stroke=\"currentColor\" stroke-width=\"1.67\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>"}
  const ic = (n, c = '') => ICON[n].replace('<svg', `<svg class="i${c ? ' ' + c : ''}" aria-hidden="true" focusable="false"`)
  const SG = `<svg class="sg" viewBox="0 0 358 290" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M133.324 254.233C135.362 257.495 136.381 261.957 136.381 267.642C136.381 278.491 133.799 286.871 128.66 292.828C117.022 307.188 104.343 318.965 90.6899 328.184C77.0144 337.402 61.5048 342 44.1839 342C20.3423 342 2.682 331.174 -8.81996 309.498C-20.3219 287.822 -26.0729 259.782 -26.0729 225.378C-26.0729 190.973 -21.8165 154.666 -13.2806 112.402C-4.74467 70.1377 7.84423 33.8532 24.5085 3.50283C41.1727 -26.8249 61.0069 -42 84.0108 -42C97.0071 -42 107.218 -35.9753 114.69 -23.9257C122.139 -11.8762 125.852 5.40542 125.852 27.8738C125.852 60.1267 116.909 97.4985 99.0449 140.034C81.1806 182.57 56.9312 224.698 26.3423 266.419C28.2216 277.539 31.3461 285.444 35.6933 290.201C40.0179 294.934 45.701 297.313 52.7652 297.313C63.8596 297.313 73.6183 294.142 82.0183 287.754C90.4184 281.39 101.105 270.495 114.101 255.048C117.362 251.266 121.007 249.364 125.06 249.364C128.57 249.364 131.354 250.994 133.392 254.233H133.324ZM53.9199 31.9732C46.0633 54.4642 39.1575 82.3686 33.2028 115.686C27.248 149.004 23.9878 180.985 23.4444 211.584C42.6671 179.897 57.9727 148.12 69.3388 116.298C80.7049 84.475 86.4106 55.4154 86.4106 29.142C86.4106 8.55356 82.6068 -1.75201 75.0445 -1.75201C68.818 -1.75201 61.7766 9.48219 53.9199 31.9732Z" fill="#F9F7F8"/><path d="M266.697 254.233C268.735 257.495 269.753 261.957 269.753 267.642C269.753 278.491 267.172 286.871 262.033 292.828C250.397 307.188 237.72 318.965 224.069 328.184C210.396 337.402 194.888 342 177.57 342C153.731 342 136.073 331.174 124.573 309.498C113.05 287.822 107.3 259.782 107.3 225.378C107.3 190.973 111.555 154.666 120.09 112.402C128.625 70.1377 141.212 33.8532 157.874 3.50283C174.536 -26.8249 194.367 -42 217.368 -42C230.362 -42 240.572 -35.9753 248.043 -23.9257C255.491 -11.8762 259.204 5.40542 259.204 27.8738C259.204 60.1267 250.262 97.4985 232.4 140.034C214.538 182.57 190.292 224.698 159.708 266.419C161.587 277.539 164.711 285.444 169.058 290.201C173.381 294.934 179.064 297.313 186.127 297.313C197.22 297.313 206.977 294.142 215.376 287.754C223.775 281.39 234.46 270.495 247.454 255.048C250.714 251.266 254.359 249.364 258.412 249.364C261.921 249.364 264.705 250.994 266.742 254.233H266.697ZM187.304 31.9732C179.449 54.4642 172.544 82.3686 166.59 115.686C160.636 149.004 157.376 180.985 156.832 211.584C176.052 179.897 191.356 148.12 202.721 116.298C214.085 84.475 219.79 55.4154 219.79 29.142C219.79 8.55356 215.987 -1.75201 208.426 -1.75201C202.2 -1.75201 195.16 9.48219 187.304 31.9732Z" fill="#F9F7F8"/><path d="M361.723 278.627C364.973 278.627 367.591 280.461 369.622 284.108C371.653 287.777 372.668 292.171 372.668 297.313C372.668 308.683 368.629 317.765 360.527 324.537C346.491 336.179 330.559 342 312.753 342C287.118 342 268.342 331.241 256.472 309.702C244.602 288.162 238.667 260.054 238.667 225.378C238.667 190.701 242.909 154.666 251.417 112.402C259.924 70.1377 272.472 33.8532 289.081 3.50283C305.69 -26.8249 325.458 -42 348.386 -42C361.339 -42 371.517 -35.9753 378.964 -23.9257C386.388 -11.8762 390.09 5.40542 390.09 27.8738C390.09 60.1267 381.244 97.4985 363.574 140.034C345.881 182.57 321.803 224.562 291.293 266.011C293.188 277.132 296.551 285.104 301.425 289.974C306.299 294.844 312.889 297.29 321.261 297.29C325.842 297.29 331.032 295.931 336.855 293.236C342.654 290.54 347.98 287.007 352.855 282.658C355.833 279.963 358.79 278.604 361.768 278.604L361.723 278.627ZM318.395 31.9732C310.565 54.4642 303.681 82.3686 297.746 115.686C291.811 149.004 288.561 180.985 288.02 211.584C307.179 179.897 322.434 148.12 333.763 116.298C345.091 84.475 350.778 55.4154 350.778 29.142C350.778 8.55356 346.987 -1.75201 339.45 -1.75201C333.244 -1.75201 326.226 9.48219 318.395 31.9732Z" fill="#F9F7F8"/></svg>`
  const LLL = '<span class="lll">lll</span>', HELLLO = `he${LLL}o!`
  const CH = Object.fromEntries(CHARS.map(c => [c.id, c]))

  const seen = (node, fn, th = 0.35) => {
    const o = new IntersectionObserver((es) => { for (const e of es) fn(e.isIntersecting) }, { threshold: th })
    o.observe(node); observers.push(o)
  }

  /* avviso della pagina (palette copiata) */
  const toast = el('<div class="hl-toast text-label" role="status"></div>')
  document.body.appendChild(toast)
  let tt
  function note(t) { toast.textContent = t; toast.classList.add('on'); stopLater(tt); tt = later(() => toast.classList.remove('on'), 1400) }
  $$('.pal button').forEach(b => b.addEventListener('click', () => { navigator.clipboard?.writeText(b.dataset.hex).catch(() => {}); note(L.copied(b.dataset.hex)) }, on))

  /* ---------- ritratti: respirano, sbattono le palpebre, guardano ---------- */
  let uid = 0
  const chars = new Set()
  function chHTML(id, cls = '') { const c = CH[id], s = 'u' + (uid++); return `<div class="ch ${cls}" data-id="${id}" data-eyes="${c.eyes}">${c.svg.replaceAll(id + '-', id + s + '-')}</div>` }
  function origin(e, x, y) { if (!e) return; const b = e.getBBox(); e.style.transformBox = 'fill-box'; e.style.transformOrigin = `${(x - b.x).toFixed(1)}px ${(y - b.y).toFixed(1)}px` }
  function center(e) { e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%' }
  function anim(e, kf, o) { return e ? e.animate(kf, o) : null }
  function wrapG(e) { if (!e) return null; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.parentNode.insertBefore(g, e); g.appendChild(e); return g }
  function initCh(card, flip) {
    const svg = card.querySelector('svg'); const [px, py] = svg.dataset.pivot.split(',').map(Number)
    const S = q => svg.querySelector(q), A = q => [...svg.querySelectorAll(q)]; const vb = svg.viewBox.baseVal
    const P = { svg, px, py, bg: S('.bg'), swirlIn: A('.swirl g[clip-path] > g'), bodyFill: S('.bodyFill'), body: S('.body'), heads: A('.head'), looks: A('.look'), faceFill: S('.faceFill'), hairs: A('.hair'), curls: A('.hair > *'), feats: A('.hl .face > g > *, .eyes > *'), eyes: S('.eyes'), glasses: S('.glasses'), glassPaths: A('.glasses > *'), bodyLines: A('.body > *') }
    if (P.bg && P.bg.getBBox().width) origin(P.bg, vb.x + vb.width / 2, P.bg.getBBox().y + P.bg.getBBox().height)
    for (const g of P.swirlIn) center(g)
    const bb = P.body.getBBox(); origin(P.body, px, bb.y + bb.height); origin(P.bodyFill, px, bb.y + bb.height)
    for (const h of [...P.heads, ...P.looks]) origin(h, px, py)
    for (const h of P.hairs) origin(h, px, py - 110)
    for (const e of [...P.curls, ...P.feats, ...P.bodyLines, P.faceFill, P.eyes, P.glasses]) if (e && e.getBBox().width) center(e)
    for (const g of P.glassPaths) { g.setAttribute('pathLength', '1'); g.style.strokeDasharray = '1' }
    const Ly = (els, x, y, ex) => els.filter(Boolean).map((e) => { const g = wrapG(e); g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%'; return { g, x, y, ex } })
    P.layers = [...Ly([S('.eyes')], 13, 9, 'eye'), ...Ly([S('.hl .feat'), S('.glasses')], 10, 7), ...Ly([S('.faceFill'), S('.headFill')], 5, 4), ...Ly([S('.hl .contour')], 4, 3), ...Ly(A('.hair'), -3, -3), ...Ly([S('.hl .ear')], -8, -2, 'ear'), ...Ly([S('.bg'), S('.swirl')], -8, -6)]
    card._p = P; card._flip = flip ? -1 : 1; card._loops = []; card._start = Math.random() * 900; card._cx = card._cy = 0; card._look = null
    chars.add(card); return card
  }
  function entrance(card) {
    const P = card._p; stopLoops(card); card.classList.add('in'); if (RM) return
    const o = (d, delay, e) => ({ duration: d, delay, easing: e, fill: 'backwards' })
    anim(P.bg, [{ transform: 'scale(1,0)' }, { transform: 'none' }], o(750, 0, EXPO))
    P.swirlIn.forEach((g, i) => anim(g, [{ transform: 'translate(0,260px) rotate(-12deg)' }, { transform: 'none' }], o(1000, 120 + i * 80, EXPO)))
    for (const e of [P.body, P.bodyFill, ...P.heads]) anim(e, [{ transform: 'translate(0,90px)', opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], o(900, 180, EXPO))
    P.bodyLines.forEach((e, i) => anim(e, [{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'none' }], o(650, 300 + i * 55, BACK)))
    anim(P.faceFill, [{ transform: 'scale(.2)' }, { transform: 'none' }], o(700, 330, BACK))
    P.curls.forEach((e, i) => anim(e, [{ transform: 'scale(0) rotate(-25deg)' }, { transform: 'none' }], o(650, 420 + i * 55, BACK)))
    P.feats.forEach((e, i) => anim(e, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], o(450, 560 + i * 35, BACK)))
    P.glassPaths.forEach((e, i) => anim(e, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 600, delay: 640 + i * 120, easing: EXPO, fill: 'both' }))
    card._t = later(() => startLoops(card), 1300)
  }
  function stopLoops(card) { stopLater(card._t); stopLater(card._b); for (const a of card._loops || []) a.cancel(); card._loops = [] }
  function startLoops(card) {
    const P = card._p, Lp = card._loops, st = card._start
    const loop = (e, poses, d, delay = 0) => { if (!e) return; const kf = [{ transform: 'none' }]; for (const t of poses) kf.push({ transform: t }, { transform: 'none' }); Lp.push(e.animate(kf.map(k => ({ ...k, easing: SOFT })), { duration: d, delay, iterations: Infinity, fill: 'backwards' })) }
    for (const h of P.heads) loop(h, ['translate(0,-3px) rotate(1.6deg)', 'translate(0,-3px) rotate(-1.6deg)'], 5200, st)
    for (const e of [P.body, P.bodyFill]) loop(e, ['scale(1.012,1.02)', 'scale(1.012,1.02)'], 5200, st)
    for (const h of P.hairs) loop(h, ['rotate(2deg) scale(1.01)', 'rotate(-1.2deg)'], 5200, st + 260)
    P.curls.forEach((c, i) => loop(c, ['scale(1.045) rotate(2deg)'], 3400 + (i % 3) * 700, st + i * 120))
    blinkLater(card)
  }
  function blinkLater(card) { card._b = later(() => { if (card.isConnected && card.classList.contains('in')) { blink(card); blinkLater(card) } }, 2500 + Math.random() * 3500) }
  function blink(card) {
    const P = card._p, open = card.dataset.eyes === 'open'
    const once = d => open ? anim(P.eyes, [{ transform: 'none' }, { transform: 'scale(1,.1)', offset: 0.5 }, { transform: 'none' }], { duration: 170, delay: d, easing: 'ease-in-out' }) : anim(P.eyes, [{ transform: 'none' }, { transform: 'translate(0,-2px) scale(1.08,.7)', offset: 0.4 }, { transform: 'none' }], { duration: 420, delay: d, easing: BACK })
    once(0); if (open && Math.random() < 0.2) once(230)
  }
  let mx = -1, my = -1
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; tick() }, { passive: true, ...on })
  addEventListener('scroll', () => tick(), { passive: true, ...on })
  function target(card) {
    const r = card._p.svg.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return [0, 0]
    let x, y
    if (card._look) { const o = card._look.getBoundingClientRect(); x = o.left + o.width / 2; y = o.top + o.height * 0.35 }
    else if (mx < 0 || !(card._sec && card._sec._hov)) return [0, 0]
    else { x = mx; y = my }
    return [clamp((x - r.left - r.width / 2) / (r.width * 0.9), -1, 1) * card._flip, clamp((y - r.top - r.height * 0.4) / (r.height * 0.9), -1, 1)]
  }
  let raf = 0
  function tick() { if (!raf && !RM && !dead) raf = requestAnimationFrame(step) }
  function step() {
    raf = 0; let more = false
    for (const card of chars) {
      if (!card.isConnected) { chars.delete(card); continue }
      if (!card.classList.contains('in')) continue
      const [tx, ty] = target(card); card._cx += (tx - card._cx) * 0.12; card._cy += (ty - card._cy) * 0.12; const x = card._cx, y = card._cy, P = card._p
      for (const l of P.looks) l.style.transform = `translate(${(x * 2).toFixed(2)}px,${(y * 1.5).toFixed(2)}px) rotate(${(x * 4).toFixed(2)}deg)`
      for (const l of P.layers) {
        let t = `translate(${(l.x * x).toFixed(2)}px,${(l.y * y).toFixed(2)}px)`
        if (l.ex === 'ear') t += ` scale(${(1 - Math.max(x, 0) * 0.35).toFixed(3)},1)`
        if (l.ex === 'eye') t += ` scale(${(1 - Math.abs(x) * 0.08).toFixed(3)},${(1 - Math.max(-y, 0) * 0.06).toFixed(3)})`
        l.g.style.transform = t
      }
      if (Math.abs(tx - x) > 0.003 || Math.abs(ty - y) > 0.003) more = true
    }
    if (more) tick()
  }
  /* posa il ritratto in un riquadro W×H: collo al centro, a fy dell'altezza */
  function placeCh(ch, W, H, fy = 0.73, fw = 1.239) {
    const svg = ch.querySelector('svg'), [vx, vy, vw] = svg.getAttribute('viewBox').split(/[\s,]+/).map(Number), [px, py] = svg.dataset.pivot.split(',').map(Number), k = W * fw / vw
    Object.assign(ch.style, { position: 'absolute', width: (vw * k).toFixed(1) + 'px', left: (W / 2 - (px - vx) * k).toFixed(1) + 'px', top: (H * fy - (py - vy) * k).toFixed(1) + 'px' })
  }
  function wake(ch, enter) { if (!ch._p) initCh(ch, false); if (ch.classList.contains('in')) return; if (enter && !RM) entrance(ch); else { ch.classList.add('in'); if (!RM) startLoops(ch) } tick() }
  function sleep(ch) { if (ch._p && ch.classList.contains('in')) { stopLoops(ch); ch.classList.remove('in') } }

  /* ---------- telefoni: misure native 390×844, scalate sul riquadro ---------- */
  for (const box of $$('.pbox')) {
    const ph = $('.phone', box)
    const ro = new ResizeObserver(() => { const k = box.clientWidth / 390; ph.style.setProperty('--s', k.toFixed(4)); ph._s = k })
    ro.observe(box); observers.push(ro)
  }
  function fitText(e, min = 18) { e.style.fontSize = ''; let fs = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && fs > min) { fs -= 1; e.style.fontSize = fs + 'px' } }
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve()

  /* ---------- le persone e l'azienda ---------- */
  const CO = { id: 'sn', name: 'Studio Nord', short: 'SN', sector: 'Agenzia di branding', city: 'Brindisi', role: 'Junior Graphic Designer',
    pf: { leadK: 'Cerchiamo', lead: ['Un junior con tanta voglia di ', 'imparare', ' il mestiere.'], rowsK: 'Da sapere su di noi',
      rows: [['ruolo', 'Ruolo', 'Junior Graphic Designer'], ['calendario', 'Contratto', 'Full time · 1.400 € al mese'], ['luogo', 'Dove', 'Brindisi · in sede'], ['orario', 'Orario', '9-18, il venerdì fino alle 15'], ['profilo', 'Squadra', '6 persone, 3 designer']],
      blocks: [{ q: 'Il nostro green flag', a: 'Feedback ogni venerdì. Nessuno resta da solo su un progetto.', bg: 'red' }, { k: 'Cosa imparerai', skills: ['Branding', 'Packaging', 'Motion', 'Social', 'Tipografia'] }] } }
  const LUCA = { id: 'luca', name: 'Luca', age: 24, img: '/covers/helllo-luca.webp', role: 'Junior Graphic Designer', city: 'Brindisi', tag: ['Cerco il ', 'primo', ' lavoro vero.'], place: 'Brindisi · a 3 km da te', chips: ['Figma', 'Illustrator', 'Motion', '+4'], avail: 'Disponibile da subito', likes: true,
    slides: [{ t: 'photo' }, { t: 'q', bg: 'red', k: 'Il mio green flag sul lavoro', q: 'Consegno prima della scadenza e chiedo feedback senza offendermi.' }, { t: 'proj', k: 'Un progetto di cui vado fiero', q: 'Identità visiva per un festival di quartiere' }, { t: 'q', bg: 'sky', k: 'Lavoro meglio quando…', q: 'Ho un brief chiaro e una squadra che si parla.' }, { t: 'q', bg: 'crema', k: 'Il mio primo stipendio lo spendo in…', q: 'Un treno per andare a trovare mia nonna. E una tavoletta grafica.' }],
    pf: { lead: ['Il ', 'primo', ' lavoro vero. Full time, va bene anche uno stage retribuito.'],
      rows: [['ruolo', 'Ruolo', 'Junior Graphic Designer'], ['formazione', 'Formazione', 'Diploma · Liceo Artistico'], ['calendario', 'Esperienza', '1 anno · 2 stage in agenzia'], ['luogo', 'Città', 'Brindisi · disposto a trasferirmi'], ['orario', 'Disponibilità', 'Da subito · full time o part time'], ['lingue', 'Lingue', 'Italiano, Inglese B2'], ['auto', 'Patente', 'B · automunito']],
      blocks: [{ q: 'Il mio green flag sul lavoro', a: 'Consegno prima della scadenza e chiedo feedback senza offendermi.', bg: 'red' }, { skills: ['Illustrator', 'Figma', 'After Effects', 'Branding', 'Motion design', 'Social media', 'Fotografia'] }, { q: 'Lavoro meglio quando…', a: 'Ho un brief chiaro e una squadra che si parla.', bg: 'red', alt: 1 }, { proj: ['Identità visiva per un festival di quartiere', 'Logo, poster e social · 2025'] }, { q: 'Il mio primo stipendio lo spendo in…', a: 'Un treno per andare a trovare mia nonna. E una tavoletta grafica.', bg: 'sky' }] } }
  const GIULIA = { id: 'giulia', name: 'Giulia', age: 21, ch: ['n12', 'n13'], role: 'Copywriter junior', city: 'Lecce', avail: 'Disponibile da gennaio' }
  const MARCO = { id: 'marco', name: 'Marco', age: 19, ch: ['n02', 'n01'], role: 'Video maker junior', city: 'Mesagne', tag: ['Monto video da ', 'sempre', '.'], place: 'Mesagne · a 14 km da te', chips: ['Premiere', 'CapCut', 'Riprese', '+2'], avail: 'Disponibile da subito', likes: false,
    slides: [{ t: 'ch', id: 'n02' }, { t: 'q', bg: 'crema', k: 'Il mio primo stipendio lo spendo in…', q: 'Un microfono vero. E una pizza per tutti.' }, { t: 'ch', id: 'n01' }, { t: 'q', bg: 'red', k: 'Il mio green flag sul lavoro', q: 'Arrivo prima. Il caffè lo porto io.' }],
    pf: { lead: ['Il ', 'primo', ' lavoro, anche stagionale. Voglio imparare sul campo.'],
      rows: [['ruolo', 'Ruolo', 'Video maker junior'], ['formazione', 'Formazione', 'Diploma · Istituto tecnico'], ['calendario', 'Esperienza', 'Video per le feste di amici e parenti'], ['luogo', 'Città', 'Mesagne · mi sposto in treno'], ['orario', 'Disponibilità', 'Da subito · anche nel weekend'], ['lingue', 'Lingue', 'Italiano, Inglese A2']],
      blocks: [{ q: 'Il mio green flag sul lavoro', a: 'Arrivo prima. Il caffè lo porto io.', bg: 'red' }, { skills: ['Premiere', 'CapCut', 'Riprese', 'Montaggio', 'Social media'] }, { q: 'Lavoro meglio quando…', a: 'Mi fate vedere una volta come si fa.', bg: 'sky' }] } }

  /* ---------- pezzi di interfaccia ---------- */
  const tagHTML = t => `${t[0]}<em>${t[1]}</em>${t[2]}`
  const nameHTML = x => x.age ? `<b>${x.name}</b> ${x.age}` : `<b>${x.name}</b>`
  const fullName = x => x.age ? `${x.name}, ${x.age}` : x.name
  const POSTER = `<div class="poster" aria-hidden="true"><i></i><b>Festa<br>del rione</b><small>Brindisi · 14-16 giugno</small></div>`
  function pfBody(p) {
    let h = `<div class="pq lead bg-sky"><b>${p.leadK || 'Cerco'}</b><p>${tagHTML(p.lead)}</p></div>`
    h += `<div class="pw"><small>${p.rowsK || 'Da sapere su di me'}</small>${p.rows.map(([i, k, v]) => `<div class="r">${ic(i)}<div><small>${k}</small><span>${v}</span></div></div>`).join('')}</div>`
    for (const b of p.blocks) {
      if (b.q) h += `<div class="pq bg-${b.bg}${b.alt ? ' alt' : ''}"><small>${b.q}</small><p>${b.a}</p></div>`
      else if (b.skills) h += `<div class="pw"><small>${b.k || 'Competenze'}</small><div class="pchips">${b.skills.map(s => `<span class="chip">${s}</span>`).join('')}</div></div>`
      else if (b.proj) h += `<div class="pw"><small>Un progetto di cui vado fiero</small><div class="pimg">${POSTER}</div><b>${b.proj[0]}</b><span>${b.proj[1]}</span></div>`
    }
    return h
  }
  const pfHead = (x, lbl) => `<div class="pf-h"><span class="pf-n">${nameHTML(x)}</span>${ic('verificato22', 'ver')}<button class="pf-x" type="button" aria-label="${lbl}">${ic('giu')}</button></div>`
  const actsHTML = () => `<div class="pf-a"><button class="b-pass" type="button" aria-label="Passa">${ic('passa')}</button><button class="b-hello" type="button">Di’ ${HELLLO}</button><button class="b-save" type="button" aria-label="Salva">${ic('salva')}</button></div>`
  const avHTML = (x, cls = '') => x.img ? `<span class="av ${cls}"><img src="${x.img}" alt=""></span>` : x.ch ? `<span class="av ${cls}" data-ch="${x.ch[0]}"></span>` : `<span class="av ${x.age ? 'in' : 'co'} ${cls}">${x.short}</span>`
  function fillAv(scope) { for (const a of $$('.av[data-ch]', scope)) { if (a.firstElementChild) continue; a.innerHTML = chHTML(a.dataset.ch, 'avc'); const S = a.classList.contains('sm') ? 40 : a.closest('.me-h') ? 64 : 52; placeCh(a.firstElementChild, S, S, 0.86, 1.9) } }
  const emptyHTML = (i, b, p) => `<div class="empty">${i}<b>${b}</b><p>${p}</p></div>`
  const meetHTML = m => `<div class="meet"><span class="mi">${ic('calendario22')}</span><div><b>Colloquio fissato</b><span>${cap(m.full)} · ${m.time} · ${m.mode}</span></div></div>`
  function cardHTML(it) {
    const sl = it.slides.map((s, i) => {
      const cl = i ? '' : ' on'
      if (s.t === 'photo') return `<div class="sl sl-photo${cl}"><img src="${it.img}" alt="" draggable="false"></div>`
      if (s.t === 'ch') return `<div class="sl sl-ch${cl}">${chHTML(s.id)}</div>`
      if (s.t === 'proj') return `<div class="sl sl-proj${cl}">${SG}<div class="pj"><small>${s.k}</small><b>${s.q}</b></div></div>`
      return `<div class="sl sl-q bg-${s.bg}${cl}"><small>${s.k}</small><p>${s.q}</p></div>`
    }).join('')
    return `<article class="card back" aria-label="${esc(fullName(it))}">
<div class="ph"><div class="bars">${it.slides.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>${sl}<span class="avail">${it.avail}</span><span class="stamp yes" aria-hidden="true">${HELLLO}</span><span class="stamp no" aria-hidden="true">Passo</span></div>
<div class="inf"><div class="nm${it.age ? '' : ' long'}"><span>${nameHTML(it)}</span>${ic('verificato', 'ver')}<button class="open" type="button" aria-label="Apri il profilo di ${esc(it.name)}">${ic('giu')}</button></div>
<div class="rl">${it.role}</div><div class="tg">${tagHTML(it.tag)}</div><div class="pl">${ic('luogo18')}${it.place}</div>
<div class="chips">${it.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div></div></article>`
  }
  function nextDays(n) {
    const D = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'], DL = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'], M = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
    const o = [], d = new Date(); while (o.length < n) { d.setDate(d.getDate() + 1); const w = d.getDay(); if (w && w < 6) o.push({ d: D[w], n: d.getDate(), full: `${DL[w]} ${d.getDate()} ${M[d.getMonth()]}` }) } return o
  }

  /* ---------- conversazioni condivise tra i due telefoni ---------- */
  const CONV = new Map(), APPS = []
  function conv(cand, co) { const k = cand.id + '|' + co.id; if (!CONV.has(k)) CONV.set(k, { k, cand, co, msgs: [], typing: null, t: [], at: performance.now(), seen: { co: 0, cand: 0 } }); return CONV.get(k) }
  const ICE = ['Ciao! Ti va di sentirci?', 'Ci mandi il portfolio?', 'Quando puoi iniziare?']
  /* a scrivere è l'azienda: risponde chi cerca lavoro */
  function answer(cv, m) {
    const t = (m.text || '').toLowerCase()
    if (m.meet) return `Ci sono! ${cap(m.meet.full)}, alle ${m.meet.time}. Grazie!`
    if (t.includes('portfolio')) return 'Eccolo! Dentro ci sono i lavori dell’ultimo anno.'
    if (t.includes('iniziare')) return cv.cand.avail.includes('subito') ? 'Anche da lunedì.' : 'Da gennaio, come scritto nel profilo.'
    if (t.includes('ciao') || t.includes('sentir')) return 'Ciao! Sì, volentieri. Quando vi va bene?'
    return 'Grazie! Ci sono quando volete.'
  }
  function send(cv, m) {
    cv.msgs.push({ from: 'co', ...m }); cv.at = performance.now(); for (const a of APPS) a.sync(cv)
    const r = answer(cv, m)
    cv.t.forEach(stopLater)
    cv.t = [later(() => { cv.typing = 'cand'; for (const a of APPS) a.sync(cv) }, 700),
      later(() => { cv.typing = null; cv.msgs.push({ from: 'cand', text: r }); cv.at = performance.now(); for (const a of APPS) a.sync(cv) }, 700 + 1300 + Math.min(1100, r.length * 14))]
  }

  /* ---------- l'app di Studio Nord: scopre le persone, le salva, ci parla ---------- */
  const CHAT = `<div class="chat" role="dialog" aria-label="Chat"><div class="hd"></div><div class="ms" aria-live="polite"></div><div class="ice2"></div><form class="msg"><input type="text" autocomplete="off" aria-label="Scrivi un messaggio"><button class="snd" aria-label="Invia">${ic('invia')}</button></form></div>`

  function App(phone, { me, items, panel }) {
    const A = { phone, me, items, saved: [], visible: false, busy: false, cv: null, view: 'home' }; APPS.push(A)
    const s = () => phone._s || 0.74, Q = q => $(q, phone)
    phone.innerHTML = `<div class="scr">
<div class="top">${LogoAE.staticSVG({ cls: 'lg' })}<div class="acts"><button class="ib" type="button" data-a="filtri" aria-label="Filtri">${ic('filtri')}</button><button class="ib" type="button" data-a="notif" aria-label="Notifiche">${ic('notifiche')}<i class="dot"></i></button></div></div>
<div class="views">
<section class="view on" data-v="home"><div class="deck"><div class="deck-end">${LogoAE.staticSVG({ cls: 'lgm', label: '' })}<b>Per oggi è tutto</b><p>Domani arrivano nuove persone da conoscere.</p><button type="button">Ricomincia</button></div></div>
<div class="acts-row"><button class="b-pass" type="button" aria-label="Passa">${ic('passa')}</button><button class="b-hello" type="button" aria-label="Di’ helllo">${HELLLO}</button><button class="b-save" type="button" aria-label="Salva">${ic('salva')}</button></div></section>
<section class="view" data-v="saved"><div class="lst-h"><b>Salvati</b><span></span></div><div class="lst"></div></section>
<section class="view" data-v="chat"><div class="lst-h"><b>Chat</b><span></span></div><div class="lst"></div></section>
<section class="view" data-v="me"><div class="me"></div></section>
</div>
<div class="tabs" role="navigation" aria-label="Sezioni dell’app"><i class="pillbg"></i>${[['home', 'Scopri', 'home'], ['saved', 'Salvati', 'salva'], ['chat', 'Chat', 'chat'], ['me', 'Profilo', 'profilo']].map(([v, l, i]) => `<button class="tab" type="button" data-v="${v}" aria-label="${l}">${ic(i)}<i class="dot"></i></button>`).join('')}</div>
</div>${CHAT}
<div class="sheet-wrap"><div class="pfs"></div></div>
<div class="ptoast" role="status" aria-live="polite"></div>
<div class="dim"></div><div class="bs" role="dialog" aria-label="Opzioni"></div>`
    const deck = Q('.deck'), end = Q('.deck-end'), bPass = Q('.acts-row .b-pass'), bHello = Q('.acts-row .b-hello'), bSave = Q('.acts-row .b-save')
    const pill = Q('.pillbg'), tabs = $$('.tab', phone), wrap = Q('.sheet-wrap'), pfs = Q('.pfs'), pt = Q('.ptoast'), dim = Q('.dim'), bs = Q('.bs'), chat = Q('.chat'), notif = Q('[data-a="notif"]')
    let cards = []; const top = () => cards[0]

    /* ritratti svegli solo nel livello che si vede */
    function layer() { if (wrap.classList.contains('on')) return pfs; if (chat.classList.contains('on')) return chat; return Q('.view.on') }
    function refresh() {
      const Lr = A.visible ? layer() : null, t = top()
      for (const ch of $$('.ch:not(.avc)', phone)) {
        let vis = !!Lr && Lr.contains(ch)
        if (vis) { const sl = ch.closest('.sl'); if (sl && !sl.classList.contains('on')) vis = false; const cd = ch.closest('.card'); if (cd && cd !== t) vis = false }
        vis ? wake(ch, false) : sleep(ch)
      }
    }
    function ptoast(html, { red = false, btn = null, ms = 2800 } = {}) {
      pt.className = 'ptoast' + (red ? ' red' : ''); pt.innerHTML = `<span>${html}</span>` + (btn ? `<button type="button">${btn[0]}</button>` : '')
      if (btn) $('button', pt).onclick = () => { pt.classList.remove('on'); btn[1]() }
      void pt.offsetWidth; pt.classList.add('on'); stopLater(A.tt); A.tt = later(() => pt.classList.remove('on'), ms)
    }
    function go(v) {
      A.view = v; $$('.view', phone).forEach(x => x.classList.toggle('on', x.dataset.v === v))
      const i = tabs.findIndex(t => t.dataset.v === v); pill.style.transform = `translateX(${(i * 274 / 3).toFixed(2)}px)`
      tabs.forEach(t => t.dataset.v === v ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'))
      if (v === 'saved') { renderSaved(); tabs[1].classList.remove('has') }
      if (v === 'chat') { renderChats(); tabs[2].classList.remove('has'); notif.classList.remove('has') }
      if (v === 'me') renderMe()
      refresh()
    }
    tabs.forEach(t => t.onclick = () => { closeOverlays(); go(t.dataset.v) })

    /* mazzo */
    function build() {
      for (const c of cards) c.remove(); cards = []; end.classList.remove('on')
      for (const it of items.filter(x => !A.saved.includes(x))) { const c = el(cardHTML(it)); c._it = it; c._i = 0; cards.push(c) }
      for (const c of [...cards].reverse()) deck.appendChild(c)
      for (const c of cards) { $$('.sl-ch .ch', c).forEach(ch => placeCh(ch, 358, 369)); bind(c) }
      if (cards[0]) cards[0].classList.remove('back')
      fontsReady.then(() => cards.forEach((c) => { fitText($('.nm', c), 22); fitText($('.tg', c), 18) }))
      refresh()
    }
    function bind(c) {
      let id = null, sx = 0, sy = 0, dx = 0, dy = 0, drag = false, lx = 0, lt = 0, vx = 0
      $('.open', c).onclick = () => openPf(c._it, true)
      c.addEventListener('pointerdown', (e) => {
        if (c !== top() || A.busy || e.button > 0 || e.target.closest('button')) return
        id = e.pointerId; sx = lx = e.clientX; sy = e.clientY; dx = dy = vx = 0; drag = false; lt = performance.now()
        try { c.setPointerCapture(id) } catch { /* il puntatore è già uscito */ }
      })
      c.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return; const k = s(); dx = (e.clientX - sx) / k; dy = (e.clientY - sy) / k
        if (!drag) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return; drag = true; c.classList.add('drag') }
        const n = performance.now(); vx = vx * 0.5 + ((e.clientX - lx) / k / Math.max(8, n - lt)) * 0.5; lx = e.clientX; lt = n
        pose(c, dx, dy)
      })
      const up = (e) => {
        if (e.pointerId !== id) return; id = null
        if (!drag) { if (e.type === 'pointerup' && Math.hypot(dx, dy) < 8) tap(c, e); return }
        drag = false; c.classList.remove('drag')
        if (dx > 110 || (vx > 0.45 && dx > 36)) fly(c, 'yes', dx, dy)
        else if (dx < -110 || (vx < -0.45 && dx < -36)) fly(c, 'no', dx, dy)
        else settle(c)
      }
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up)
    }
    function pose(c, dx, dy) {
      c.style.transform = `translate(${dx.toFixed(1)}px,${(dy * 0.25).toFixed(1)}px) rotate(${(dx * 0.055).toFixed(2)}deg)`
      const ky = clamp(dx / 100), kn = clamp(-dx / 100), sY = $('.stamp.yes', c), sN = $('.stamp.no', c)
      sY.style.opacity = ky; sY.style.transform = `rotate(-12deg) scale(${(0.7 + 0.3 * ky).toFixed(3)})`
      sN.style.opacity = kn; sN.style.transform = `rotate(12deg) scale(${(0.7 + 0.3 * kn).toFixed(3)})`
      const nx = cards[1]; if (nx) { const k = clamp(Math.abs(dx) / 150); nx.style.transition = 'none'; nx.style.transform = `translateY(${(-8 * (1 - k)).toFixed(1)}px) scale(${(0.95 + 0.05 * k).toFixed(4)})` }
      bHello.style.transform = dx > 0 ? `scale(${(1 + ky * 0.08).toFixed(3)})` : ''; bPass.style.transform = dx < 0 ? `scale(${(1 + kn * 0.14).toFixed(3)})` : ''
    }
    function settle(c) {
      c.style.transition = 'transform .55s var(--back)'; c.style.transform = ''
      for (const x of $$('.stamp', c)) { x.style.transition = 'opacity .25s'; x.style.opacity = 0 }
      const nx = cards[1]; if (nx) { nx.style.transition = ''; nx.style.transform = '' }
      bHello.style.transform = bPass.style.transform = ''
      later(() => { c.style.transition = ''; $$('.stamp', c).forEach((x) => { x.style.transition = ''; x.style.transform = '' }) }, 560)
    }
    function tap(c, e) {
      const r = c.getBoundingClientRect(), k = s(), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k
      if (y < 369) slide(c, x < 358 * 0.4 ? -1 : 1); else openPf(c._it, true)
    }
    function slide(c, d) {
      const sl = $$('.sl', c), i = c._i + d
      if (i < 0 || i >= sl.length) { c.animate([{ transform: 'none' }, { transform: `rotate(${d * 1.2}deg)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); return }
      sl[c._i].classList.remove('on'); sl[i].classList.add('on'); c._i = i
      $$('.bars i', c).forEach((b, k) => b.classList.toggle('on', k === i))
      const ch = $('.ch', sl[i]); if (ch && A.visible) wake(ch, true)
      refresh()
    }
    async function fly(c, v, dx = 0, dy = 0) {
      if (A.busy || c !== top()) return; A.busy = true
      const it = c._it, dir = v === 'no' ? -1 : 1, btn = !dx && !dy, from = c.style.transform || 'none'
      c.style.transition = 'none'
      if (btn && v !== 'save') { const st = $(v === 'no' ? '.stamp.no' : '.stamp.yes', c); st.style.transition = 'opacity .15s'; st.style.opacity = 1; st.style.transform = `rotate(${-dir * 12}deg)` }
      const to = v === 'save' ? 'translate(0,-900px) rotate(-4deg) scale(.9)' : `translate(${dir * 560}px,${(dy * 0.25 + 60).toFixed(1)}px) rotate(${dir * 26}deg)`
      const nx = cards[1]; if (nx) { nx.style.transition = ''; nx.style.transform = ''; nx.classList.remove('back') }
      const kf = btn ? [{ transform: 'none' }, { transform: v === 'save' ? 'translateY(10px) scale(.98)' : `translate(${-dir * 10}px,0) rotate(${-dir * 1.5}deg)`, offset: 0.22 }, { transform: to }] : [{ transform: from }, { transform: to }]
      await c.animate(kf, { duration: RM ? 1 : btn ? 620 : 380, easing: btn ? 'cubic-bezier(.5,0,.75,.35)' : 'cubic-bezier(.25,.5,.45,1)', fill: 'forwards' }).finished.catch(() => {})
      if (dead) return
      c.remove(); cards.shift(); bHello.style.transform = bPass.style.transform = ''; A.busy = false
      if (!cards.length) end.classList.add('on')
      refresh(); decide(it, v)
    }
    function decide(it, v) {
      if (v === 'save') { if (!A.saved.includes(it)) A.saved.push(it); tabs[1].classList.add('has'); ptoast('Fatto: lo trovi nei salvati.', { btn: ['Vedi', () => go('saved')] }); return }
      if (v !== 'yes') return
      if (it.likes) A.onMatch(it); else ptoast(`He${LLL}o inviato a ${it.name}. Se ricambia, è un match.`)
    }
    bPass.onclick = () => top() && fly(top(), 'no')
    bHello.onclick = () => top() && fly(top(), 'yes')
    bSave.onclick = () => { if (!top() || A.busy) return; bSave.classList.add('on'); later(() => bSave.classList.remove('on'), 700); fly(top(), 'save') }
    $('button', end).onclick = () => build()

    /* profilo a tutto schermo */
    function openPf(it, fromDeck) {
      A.pf = { it, fromDeck }
      pfs.innerHTML = `<div class="pf">${pfHead(it, 'Chiudi il profilo')}${pfBody(it.pf)}${actsHTML()}</div>`
      pfs.scrollTop = 0; wrap.classList.add('on')
      $('.pf-x', pfs).onclick = closePf
      const a = $('.pf-a', pfs); $('.b-pass', a).onclick = () => act('no'); $('.b-hello', a).onclick = () => act('yes'); $('.b-save', a).onclick = () => act('save')
      refresh()
    }
    function closePf() { wrap.classList.remove('on'); refresh() }
    async function act(v) {
      const { it, fromDeck } = A.pf; closePf()
      if (fromDeck && top() && top()._it === it) { await wait(RM ? 0 : 420); fly(top(), v); return }
      if (v === 'save') { ptoast('È già nei salvati.'); return }
      A.saved = A.saved.filter(x => x !== it); if (A.view === 'saved') renderSaved(); decide(it, v)
    }

    /* fogli dal basso */
    function openBS(h) { bs.innerHTML = h; dim.classList.add('on'); bs.classList.add('on'); A.bsOn = true }
    function closeBS() { bs.classList.remove('on'); dim.classList.remove('on'); A.bsOn = false }
    dim.onclick = closeBS
    function pick(scope, fn) { $$('.opts', scope).forEach(g => $$('.opt', g).forEach(b => b.onclick = () => { $$('.opt', g).forEach(x => x.classList.toggle('on', x === b)); fn && fn(g.dataset.g, b) })) }
    Q('[data-a="filtri"]').onclick = () => {
      const opts = (l, i) => l.map((t, k) => `<button class="opt${k === i ? ' on' : ''}" type="button">${t}</button>`).join('')
      openBS(`<div class="grab"></div><h4>Filtri</h4><p>Scegli chi vedere per primo.</p>
<div class="grp"><small>Distanza</small><div class="opts">${opts(['10 km', '25 km', '50 km', 'Ovunque'], 2)}</div></div>
<div class="grp"><small>Disponibilità</small><div class="opts">${opts(['Da subito', 'Part time', 'Full time'], 0)}</div></div>
<button class="cta" type="button">Mostra i risultati</button>`)
      pick(bs); $('.cta', bs).onclick = () => { closeBS(); ptoast('Filtri salvati.') }
    }
    notif.onclick = () => { if (notif.classList.contains('has')) { closeOverlays(); go('chat') } else ptoast('Nessuna notifica nuova.') }
    function meetSheet(cv) {
      const o = cv.cand, days = nextDays(3), sel = { day: null, time: null, mode: 'Videochiamata' }
      openBS(`<div class="grab"></div><h4>Fissa un colloquio</h4><p>Con ${o.name} · 30 minuti</p>
<div class="grp"><small>Giorno</small><div class="opts" data-g="day">${days.map((d, i) => `<button class="opt" type="button" data-v="${i}"><span class="d">${d.d}</span> ${d.n}</button>`).join('')}</div></div>
<div class="grp"><small>Ora</small><div class="opts" data-g="time">${['10:00', '11:30', '15:00', '17:30'].map(t => `<button class="opt" type="button" data-v="${t}">${t}</button>`).join('')}</div></div>
<div class="grp"><small>Come</small><div class="opts" data-g="mode">${['Videochiamata', 'In sede'].map((t, i) => `<button class="opt${i ? '' : ' on'}" type="button" data-v="${t}">${t}</button>`).join('')}</div></div>
<button class="cta" type="button" disabled>${ic('calendario22')}Conferma il colloquio</button>`)
      const cta = $('.cta', bs)
      pick(bs, (g, b) => { sel[g] = g === 'day' ? days[+b.dataset.v] : b.dataset.v; cta.disabled = !(sel.day && sel.time) })
      cta.onclick = async () => { closeBS(); if (!(A.cv === cv && chat.classList.contains('on'))) { openChat(cv); await wait(RM ? 0 : 480) } send(cv, { meet: { full: sel.day.full, time: sel.time, mode: sel.mode } }) }
    }

    /* chat */
    function openChat(cv) {
      A.cv = cv; const o = cv.cand
      $('.hd', chat).innerHTML = `<button class="bk" type="button" aria-label="Indietro">${ic('giu')}</button>${avHTML(o, 'sm')}<div class="tx"><b>${fullName(o)}</b><small>${o.role}</small></div><button class="cal" type="button" aria-label="Fissa un colloquio">${ic('calendario22')}</button>`
      fillAv(chat); $('.bk', chat).onclick = closeChat; $('.cal', chat).onclick = () => meetSheet(cv)
      $('.ms', chat).innerHTML = `<div class="sys"><span>È un he${LLL}o! Vi siete scelti a vicenda.</span></div>`; A.n = 0
      const inp = $('.msg input', chat); inp.placeholder = `Scrivi a ${o.name}…`; inp.value = ''
      chat.classList.add('on'); sync(cv); refresh()
    }
    function closeChat() { chat.classList.remove('on'); A.cv = null; if (A.view === 'chat') renderChats(); refresh() }
    function renderIce() { const used = new Set(A.cv.msgs.map(m => m.text)), box = $('.ice2', chat); box.innerHTML = ICE.filter(t => !used.has(t)).map(t => `<button class="qc" type="button">${t}</button>`).join(''); $$('.qc', box).forEach(b => b.onclick = () => send(A.cv, { text: b.textContent })) }
    $('.msg', chat).addEventListener('submit', (e) => { e.preventDefault(); const inp = $('input', e.currentTarget), t = inp.value.trim(); if (!t || !A.cv) return; inp.value = ''; send(A.cv, { text: t }) })
    function sync(cv) {
      if (cv.co !== A.me) return
      if (A.cv === cv && chat.classList.contains('on')) {
        const ms = $('.ms', chat), showT = cv.typing && cv.typing !== 'co'; let typ = $('.bb.typ', ms)
        if (typ && !showT) { typ.remove(); typ = null }
        while (A.n < cv.msgs.length) { const m = cv.msgs[A.n++]; ms.insertBefore(el(m.meet ? meetHTML(m.meet) : `<div class="bb${m.from === 'co' ? ' mine' : ''}">${esc(m.text)}</div>`), typ) }
        if (showT && !typ) ms.appendChild(el('<div class="bb typ" aria-label="Sta scrivendo"><i></i><i></i><i></i></div>'))
        ms.scrollTo({ top: ms.scrollHeight, behavior: RM ? 'auto' : 'smooth' }); renderIce(); cv.seen.co = cv.msgs.length
      }
      else {
        const last = cv.msgs[cv.msgs.length - 1]
        if (last && last.from !== 'co' && !cv.typing) { tabs[2].classList.add('has'); notif.classList.add('has') }
        if (A.view === 'chat') renderChats()
      }
    }
    A.sync = sync
    function closeOverlays() { if (A.bsOn) closeBS(); if (wrap.classList.contains('on')) closePf(); if (chat.classList.contains('on')) closeChat() }
    phone.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOverlays() })

    /* liste */
    function renderSaved() {
      const Ls = Q('[data-v="saved"] .lst'), n = A.saved.length; Q('[data-v="saved"] .lst-h span').textContent = n ? `${n} ${n > 1 ? 'salvati' : 'salvato'}` : ''
      if (!n) { Ls.innerHTML = emptyHTML(ic('salva'), 'Ancora niente qui', 'Tocca il segnalibro su una scheda per ritrovarla con calma.'); return }
      Ls.innerHTML = A.saved.map((it, i) => `<div class="it" data-i="${i}">${avHTML(it)}<button class="tx" type="button"><b>${fullName(it)}</b><small>${it.role} · ${it.city}</small></button><button class="go" type="button" aria-label="Di’ helllo a ${esc(it.name)}">${HELLLO}</button></div>`).join('')
      fillAv(Ls)
      $$('.it', Ls).forEach((r) => { const it = A.saved[+r.dataset.i]; $('.tx', r).onclick = () => openPf(it, false); $('.go', r).onclick = () => { A.saved = A.saved.filter(x => x !== it); renderSaved(); decide(it, 'yes') } })
    }
    function renderChats() {
      const Ls = Q('[data-v="chat"] .lst'), list = [...CONV.values()].filter(cv => cv.co === A.me).sort((a, b) => b.at - a.at)
      Q('[data-v="chat"] .lst-h span').textContent = list.length ? `${list.length} match` : ''
      if (!list.length) { Ls.innerHTML = emptyHTML(LogoAE.staticSVG({ cls: 'lgm', label: '' }), 'Ancora nessuna chat', 'Quando vi scegliete a vicenda, la chat si apre qui.'); return }
      Ls.innerHTML = list.map((cv) => {
        const o = cv.cand, m = cv.msgs[cv.msgs.length - 1], pre = m ? (m.meet ? 'Colloquio fissato' : (m.from === 'co' ? 'Tu: ' : '') + m.text) : 'Vi siete scelti a vicenda. Scrivi tu per primo.'
        const un = m && m.from !== 'co' && cv.msgs.length > cv.seen.co
        return `<div class="it" data-k="${cv.k}">${avHTML(o)}<button class="tx" type="button"><b>${fullName(o)}</b><small>${esc(pre)}</small></button>${un ? '<i class="un" aria-label="Da leggere"></i>' : `<span class="tm">${m ? 'ora' : 'nuovo'}</span>`}</div>`
      }).join('')
      fillAv(Ls); $$('.it', Ls).forEach(r => $('.tx', r).onclick = () => openChat(CONV.get(r.dataset.k)))
    }
    function renderMe() { const M = Q('.me'); M.innerHTML = `<div class="me-h">${avHTML(me)}<b>${fullName(me)}</b><small>${me.sector} · ${me.city}</small></div>${pfBody(me.pf)}`; fillAv(M) }

    seen(panel, (v) => { A.visible = v; refresh(); if (v && !A.once) { A.once = true; A.first && A.first() } }, 0.35)
    A.lists = () => { if (A.view === 'chat') renderChats(); if (A.view === 'saved') renderSaved() }
    A.top = top; A.go = go; A.dot = i => tabs[i].classList.add('has'); A.ptoast = ptoast; A.openChat = openChat
    build(); go('home')
    return A
  }

  /* ---------- 1 · apertura: il logo si scrive, poi la firma ---------- */
  const ph1 = $('#ph1')
  ph1.innerHTML = `<div class="spl"><button class="spl-lg" type="button" aria-label="Riscrivi il logo"></button><p class="spl-t">Il lavoro inizia<br>con un ciao.</p>
<div class="spl-b"><button class="cta" type="button" data-w="cand">Cerco lavoro</button><button class="cta blue" type="button" data-w="co">Assumo</button></div>
<p class="spl-s">Hai già un account? <button type="button">Entra</button></p></div><div class="ptoast" role="status" aria-live="polite"></div>`
  const SPL = mountLogo($('.spl-lg', ph1), { color: '#E93D29', viewBox: '462 300 1014 440', fit: 'xMidYMid meet', label: 'helllo' })
  SPL.render(LogoAE.DUR)
  function say(ph, h, red) { const pt = $('.ptoast', ph); pt.className = 'ptoast' + (red ? ' red' : ''); pt.innerHTML = `<span>${h}</span>`; void pt.offsetWidth; pt.classList.add('on'); stopLater(pt._t); pt._t = later(() => pt.classList.remove('on'), 2400) }
  function splash() {
    if (RM) { SPL.render(LogoAE.DUR); return }
    SPL.play({ delay: 0.2 })
    const o = (d, delay) => ({ duration: d, delay, easing: EXPO, fill: 'backwards' })
    $('.spl-t', ph1).animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], o(700, 1900))
    $$('.spl-b .cta', ph1).forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], o(560, 2150 + i * 90)))
    $('.spl-s', ph1).animate([{ opacity: 0 }, { opacity: 1 }], o(500, 2400))
  }
  $('.spl-lg', ph1).onclick = () => { if (!SPL.playing) splash() }
  $$('.spl-b .cta', ph1).forEach(b => b.onclick = () => say(ph1, b.dataset.w === 'co' ? 'Bene! Ora scorri le persone da conoscere.' : 'Bene! Ora scorri le offerte vicino a te.'))
  $('.spl-s button', ph1).onclick = () => say(ph1, 'Ti mandiamo un codice per entrare.')
  let s1Once = false
  seen($('#s1'), (v) => { if (v && !s1Once) { s1Once = true; splash() } }, 0.45)

  /* ---------- 2 · Scopri e 3 · match e chat: l'app di Studio Nord ---------- */
  const P2 = App($('#ph2'), { me: CO, items: [LUCA, MARCO], panel: $('#s2') })
  const P3 = App($('#ph3'), { me: CO, items: [LUCA, MARCO], panel: $('#s3') })
  {
    /* chat già aperte di Studio Nord: un colloquio fissato, un messaggio in attesa, uno nuovo da leggere */
    const SARA = { id: 'sara', name: 'Sara', age: 22, short: 'SA', role: 'Illustratrice junior', city: 'Lecce', avail: 'Disponibile da subito' }
    const DAVIDE = { id: 'davide', name: 'Davide', age: 20, short: 'DA', role: 'Fotografo junior', city: 'Ostuni', avail: 'Disponibile da febbraio' }
    const d = nextDays(3)[2], t0 = performance.now()
    const a = conv(DAVIDE, CO); a.msgs.push({ from: 'co', text: 'Ciao Davide! Ci vediamo in studio?' }, { from: 'cand', text: 'Volentieri!' }, { from: 'co', meet: { full: d.full, time: '11:30', mode: 'In sede' } }); a.seen.co = a.msgs.length; a.at = t0 - 3
    const b = conv(SARA, CO); b.msgs.push({ from: 'cand', text: 'Ciao! Ecco il mio portfolio.' }, { from: 'co', text: 'Bellissimo. Ti va di sentirci giovedì?' }); b.seen.co = b.msgs.length; b.at = t0 - 2
    const g = conv(GIULIA, CO); g.msgs.push({ from: 'cand', text: 'Ciao! Grazie dell’Helllo. Vi mando qualche testo che ho scritto?' }); g.at = t0 - 1
  }
  P3.go('chat')
  function matched(app, c) {
    const cv = conv(c, CO); cv.at = performance.now()
    app.ptoast(`È un ${HELLLO} con ${c.name}`, { red: true, btn: ['Scrivi', () => app.openChat(cv)], ms: 3600 })
    for (const x of [P2, P3]) { x.dot(2); x.lists() }
  }
  P2.onMatch = c => matched(P2, c); P3.onMatch = c => matched(P3, c)
  /* la prima volta: la scheda accenna lo swipe */
  P2.first = () => {
    if (RM) return
    later(() => {
      const c = P2.top(); if (!c || c.classList.contains('drag')) return
      c.animate([{ transform: 'none' }, { transform: 'translate(48px,4px) rotate(2.6deg)', offset: 0.32 }, { transform: 'translate(48px,4px) rotate(2.6deg)', offset: 0.5 }, { transform: 'none' }], { duration: 1400, easing: 'cubic-bezier(.45,0,.3,1)' })
      $('.stamp.yes', c).animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.32 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0 }], { duration: 1400 })
    }, 1500)
  }

  /* ---------- 4 · profilo: Luca, da scorrere ---------- */
  function profilePhone(ph) {
    ph.innerHTML = `<div class="pfs static" tabindex="0" aria-label="Profilo di Luca"><div class="pf">${pfHead(LUCA, 'Torna su')}${pfBody(LUCA.pf)}${actsHTML()}</div></div><div class="ptoast" role="status"></div>`
    const sc = $('.pfs', ph)
    $('.pf-x', ph).onclick = () => sc.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' })
    $('.pf-a .b-hello', ph).onclick = () => say(ph, `He${LLL}o inviato a Luca.`, true)
    $('.pf-a .b-pass', ph).onclick = () => say(ph, 'Passato. Luca non lo saprà.')
    $('.pf-a .b-save', ph).onclick = () => say(ph, 'Fatto: lo trovi nei salvati.')
    return sc
  }
  const C4 = profilePhone($('#ph4'))
  let s4Once = false
  seen($('#s4'), (v) => {
    if (v && !s4Once) {
      s4Once = true
      if (!RM) later(async () => { if (C4.scrollTop > 4) return; C4.scrollTo({ top: 170, behavior: 'smooth' }); await wait(1200); if (Math.abs(C4.scrollTop - 170) < 30) C4.scrollTo({ top: 0, behavior: 'smooth' }) }, 900)
    }
  }, 0.5)

  /* ---------- icona: le lll si scrivono con la penna del logo ---------- */
  const IC = mountLogo($('#iconLll'), { color: '#E93D29', viewBox: '870.5 288.8 415.6 411', fit: 'xMidYMid slice', letters: ['l1', 'l2', 'l3'], label: '' })
  IC.render(LogoAE.DUR)
  const icPlay = () => IC.play({ from: LogoAE.PEN0 })
  const appicon = $('#appicon')
  appicon.addEventListener('click', icPlay)
  appicon.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); icPlay() } })
  appicon.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !IC.playing) IC.wobble() })
  const who = $('#whoIcon'); who.innerHTML = chHTML('n02'); const whoCh = who.firstElementChild
  let iOnce = false
  seen($('#pI'), (v) => { if (v) { if (!whoCh._p) initCh(whoCh, false); if (!iOnce) { iOnce = true; icPlay(); entrance(whoCh) } else wake(whoCh, false); tick() } else sleep(whoCh) }, 0.4)

  /* ---------- scena: chi cerca lavoro e azienda, collegati dal cavo ---------- */
  function coil(x0, y0, x1, y1, r, lift = 0.8, wave = 0, dir = -1, slant = 0, ph = 0) {
    const n = 3, dx = x1 - x0, dy = y1 - y0, Lc = Math.hypot(dx, dy) || 1, ux = dx / Lc, uy = dy / Lc, N = 240; let d = ''
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = t * n * Math.PI * 2 + ph, env = Math.min(1, Math.sin(Math.PI * t) * 2.2), b = r * env, o = (b - b * Math.cos(a)) * lift + Math.sin(Math.PI * t) * wave, s = t * Lc + dir * b * Math.sin(a) + o * slant
      d += (i ? 'L' : 'M') + (x0 + ux * s + uy * o).toFixed(1) + ' ' + (y0 + uy * s - ux * o).toFixed(1)
    }
    return d
  }
  const scene = $('#scene'), cord = $('#cord'), lll = $('#lll'), sayB = $('#say'), eun = $('#eun'), state = $('#state'), wl = $('#wl'), wr = $('#wr')
  wl.insertAdjacentHTML('beforeend', chHTML('n03')); wr.insertAdjacentHTML('beforeend', chHTML('r03'))
  const cl = initCh(wl.querySelector('.ch'), false), cr = initCh(wr.querySelector('.ch'), true)
  const EUN = mountLogo($('#eunLogo'), { color: '#E93D29', viewBox: '462 300 1014 440', fit: 'xMidYMid meet', label: '' })
  let paired = false, springA = 0, ends = [0, 0, 0, 0], auto
  function geom() {
    const R = scene.getBoundingClientRect(), sx = 1280 / R.width, sy = 738 / R.height; const a = wl.getBoundingClientRect(), b = wr.getBoundingClientRect()
    ends = [(a.right - R.left - a.width * 0.14) * sx, (a.top - R.top + a.height * 0.70) * sy, (b.left - R.left + b.width * 0.14) * sx, (b.top - R.top + b.height * 0.70) * sy]; return ends
  }
  function drawCord(w = 0) { const [x0, y0, x1, y1] = geom(); const Lc = Math.hypot(x1 - x0, y1 - y0); cord.setAttribute('d', coil(x0, y0, x1, y1, Math.max(Lc / (6 * Math.PI) * 1.9, 26), 0.6, w, -1, 0, Math.PI)) }
  function drawLll() { const [x0, y0, x1, y1] = ends; const Lc = Math.hypot(x1 - x0, y1 - y0); lll.setAttribute('d', coil(x0, y0 + 20, x1, y1 + 20, Lc / (6 * Math.PI) * 1.7, 3.2, 0, 1, 0.28)) }
  function spring() {
    if (RM) { drawCord(); return }
    cancelAnimationFrame(springA); const t0 = performance.now()
    const f = (now) => { if (dead) return; const t = (now - t0) / 1000, w = -34 * Math.exp(-2.4 * t) * Math.cos(2 * Math.PI * 2.5 * t); drawCord(w); if (t < 1.3) springA = requestAnimationFrame(f); else drawCord() }
    springA = requestAnimationFrame(f)
  }
  function match() {
    if (paired) { reset(); return }
    paired = true; stopLater(auto); sayB.textContent = L.again; state.textContent = L.after
    cl._look = cr._p.svg; cr._look = cl._p.svg; tick()
    drawLll(); const len = lll.getTotalLength()
    cord.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
    lll.style.opacity = 1; lll.style.strokeDasharray = len
    lll.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: RM ? 1 : 1400, easing: 'cubic-bezier(.42,0,.5,1)', fill: 'both' })
    eun.querySelector('.tag').animate([{ opacity: 0, transform: 'rotate(-14deg) scale(.4)' }, { opacity: 1, transform: 'rotate(-14deg) scale(1)' }], { duration: 500, delay: 200, easing: BACK, fill: 'both' })
    EUN.play({ delay: 0.15 })
    ;[cl, cr].forEach(c => anim(c._p.heads[0], [{ transform: 'none' }, { transform: 'translate(0,-10px)' }, { transform: 'none' }], { duration: 520, delay: 1300, easing: BACK }))
  }
  function reset() {
    paired = false; sayB.textContent = L.say; state.textContent = L.before; cl._look = cr._look = null; tick()
    lll.getAnimations().forEach(a => a.cancel()); lll.style.opacity = 0; cord.getAnimations().forEach(a => a.cancel())
    eun.querySelector('.tag').getAnimations().forEach(a => a.cancel()); EUN.stop(); EUN.render(0); spring()
  }
  sayB.addEventListener('click', match)
  let sOnce = false
  seen(scene, (v) => { if (v && !sOnce) { sOnce = true; entrance(cl); entrance(cr); later(spring, 500); auto = later(() => { if (!paired) match() }, 4200) } }, 0.45)
  addEventListener('resize', () => { if (paired) { geom(); drawLll(); lll.style.strokeDasharray = lll.getTotalLength() } else drawCord() }, on)
  requestAnimationFrame(() => { if (!dead) drawCord() })
  scene.addEventListener('pointerdown', (e) => { if (e.target === sayB || paired) return; spring() })

  /* ---------- personaggi: lo sguardo segue il mouse mentre ci passi sopra ---------- */
  for (const sec of $$('.people')) {
    const q = $('.quad', sec)
    q.innerHTML = q.dataset.set.split(',').map(id => `<div class="pp">${chHTML(id)}</div>`).join('')
    const chs = $$('.ch', q).map((c) => { initCh(c, false); c._sec = sec; return c })
    let once = false
    seen(sec, (v) => { if (v) { if (!once) { once = true; chs.forEach((c, i) => later(() => { if (!c.classList.contains('in')) entrance(c) }, 200 + i * 140)) } else chs.forEach(c => wake(c, false)) } else chs.forEach(sleep) }, 0.2)
    sec.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !sec._hov) { sec._hov = true; tick() } })
    sec.addEventListener('pointerleave', () => { if (sec._hov) { sec._hov = false; tick() } })
  }

  return () => {
    dead = true
    ac.abort()
    for (const id of timers) clearTimeout(id)
    timers.clear()
    for (const o of observers) o.disconnect()
    for (const l of logos) l.stop()
    cancelAnimationFrame(raf); cancelAnimationFrame(springA)
    for (const c of chars) stopLoops(c)
    toast.remove()
  }
}
