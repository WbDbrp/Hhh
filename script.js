// ===== Spielstand laden (oder bei 0 starten) =====
let cookies  = Number(localStorage.getItem("cookies"))  || 0;
let clickers = Number(localStorage.getItem("clickers")) || 0;
let omas     = Number(localStorage.getItem("omas"))     || 0;

// ===== Preise (kannst du ändern) =====
const preisClicker = 10;
const preisOma     = 200;

// ===== Elemente auf der Seite suchen =====
const anzeige    = document.getElementById("cookie-count");
const keks       = document.getElementById("cookie");
const buyClicker = document.getElementById("buy-clicker");
const buyOma     = document.getElementById("buy-oma");

// ===== Bilder der Helfer (Dateinamen wie in deinem Ordner) =====
const BILD_FINGER = "IMG_3533.PNG";
const BILD_OMA    = "oma_ohne_hintergrund.png";

// ===== Wo die Helfer um den Keks stehen =====
// r = Abstand zur Keksmitte in Pixel, max = wie viele in diesen Ring passen
const FINGER_RINGE = [ { r: 160, max: 14 }, { r: 205, max: 18 } ];
const OMA_RINGE    = [ { r: 255, max: 10 }, { r: 315, max: 8 } ];
const KEKS_RADIUS  = 118;

// ===== Styles für Helfer + Effekte (kommen automatisch auf die Seite) =====
const stil = document.createElement("style");
stil.textContent = `
button#cookie { -webkit-tap-highlight-color: transparent; }
button#cookie:active, button#cookie:focus { background-color: transparent; outline: none; }
.keks-pop { animation: keksPop .18s ease-out; }
@keyframes keksPop { 0% { transform: scale(1); } 40% { transform: scale(.9); } 100% { transform: scale(1); } }

#helfer-ebene { position: fixed; width: 0; height: 0; z-index: 5; pointer-events: none; }
.helfer { position: absolute; left: 0; top: 0; pointer-events: none; user-select: none; -webkit-user-select: none;
  transform: translate(var(--x), var(--y)) translate(-50%, -50%) rotate(var(--r)); }
.helfer img { display: block; width: 100%; height: 100%; -webkit-user-drag: none; filter: drop-shadow(0 3px 3px rgba(0,0,0,.35)); }
.helfer.finger { width: 64px; height: 64px; }
.helfer.oma    { width: 96px; height: 96px; }

.helfer.neu { animation: helferNeu .55s cubic-bezier(.2, 1.6, .4, 1); }
@keyframes helferNeu {
  0%   { transform: translate(var(--x), var(--y)) translate(-50%, -50%) rotate(var(--r)) scale(0); }
  100% { transform: translate(var(--x), var(--y)) translate(-50%, -50%) rotate(var(--r)) scale(1); }
}

.helfer.finger.stups { animation: fingerStups .35s ease-in-out; }
@keyframes fingerStups {
  0%, 100% { transform: translate(var(--x), var(--y)) translate(-50%, -50%) rotate(var(--r)); }
  45%      { transform: translate(var(--px), var(--py)) translate(-50%, -50%) rotate(var(--r)) scale(1.12); }
}

.helfer.oma.hupf { animation: omaHupf .6s ease-out; }
@keyframes omaHupf {
  0%, 100% { transform: translate(var(--x), var(--y)) translate(-50%, -50%) scale(1, 1); }
  30%      { transform: translate(var(--x), calc(var(--y) - 26px)) translate(-50%, -50%) scale(.95, 1.1); }
  60%      { transform: translate(var(--x), var(--y)) translate(-50%, -50%) scale(1.1, .9); }
}

.fx-text { position: fixed; z-index: 1000; pointer-events: none; white-space: nowrap;
  font: bold 22px Arial, sans-serif; color: #fff;
  text-shadow: -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000;
  animation: fxHoch .9s ease-out forwards; }
.fx-text.gold { color: #ffd54a; font-size: 26px; }
@keyframes fxHoch {
  0%   { opacity: 0; transform: translate(-50%, -50%) scale(.6); }
  15%  { opacity: 1; transform: translate(-50%, -70%) scale(1.15); }
  100% { opacity: 0; transform: translate(-50%, -260%) scale(1); }
}

.fx-krume { position: fixed; z-index: 999; pointer-events: none; border-radius: 50%; animation: fxKrume .7s ease-out forwards; }
@keyframes fxKrume {
  0%   { opacity: 1; transform: translate(-50%, -50%) translate(0, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--dx), var(--dy)) scale(.3); }
}

.fx-welle { position: fixed; z-index: 998; width: 20px; height: 20px; border: 3px solid #ffd54a; border-radius: 50%;
  pointer-events: none; animation: fxWelle .5s ease-out forwards; }
@keyframes fxWelle {
  0%   { opacity: .9; transform: translate(-50%, -50%) scale(.3); }
  100% { opacity: 0;  transform: translate(-50%, -50%) scale(4.5); }
}

.fx-stern { position: fixed; z-index: 1000; pointer-events: none; font-size: 20px; animation: fxStern .9s ease-out forwards; }
@keyframes fxStern {
  0%   { opacity: 0; transform: translate(-50%, -50%) scale(.3) rotate(0deg); }
  25%  { opacity: 1; transform: translate(-50%, -90%) scale(1.2) rotate(60deg); }
  100% { opacity: 0; transform: translate(-50%, -220%) scale(.8) rotate(180deg); }
}

#helfer-info { position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%); z-index: 6; pointer-events: none;
  color: white; background-color: blue; border: 3px solid black; border-radius: 10px; padding: 6px 14px;
  font: 15px Arial, sans-serif; white-space: nowrap; }
`;
document.head.appendChild(stil);

// ===== Ebene, auf der die Helfer um den Keks stehen =====
let ebene = null;
let info  = null;
if (keks) {
    ebene = document.createElement("div");
    ebene.id = "helfer-ebene";
    document.body.appendChild(ebene);

    info = document.createElement("div");
    info.id = "helfer-info";
    document.body.appendChild(info);
}

const fingerListe = [];
const omaListe    = [];
let   helferBereit = false; // false = beim ersten Laden ohne Pop-Animation

// Mitte des Kekses (Bildschirm-Koordinaten)
function keksMitte() {
    const r = keks.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function ebeneAusrichten() {
    if (!ebene) return;
    const m = keksMitte();
    ebene.style.left = m.x + "px";
    ebene.style.top  = m.y + "px";
}

// ===== Kleine Hilfsfunktionen für Effekte =====
function effektElement(tag, klasse, x, y, text) {
    const e = document.createElement(tag);
    e.className = klasse;
    e.style.left = x + "px";
    e.style.top  = y + "px";
    if (text) e.textContent = text;
    document.body.appendChild(e);
    setTimeout(function () { e.remove(); }, 1200);
    return e;
}

function animieren(element, klasse) {
    element.classList.remove(klasse);
    void element.offsetWidth; // Animation neu starten
    element.classList.add(klasse);
}

const KRUMEN_FARBEN = ["#c8803a", "#8a4b1f", "#e0a35c", "#4a2511"];

// Kekskrümel fliegen los. winkel (optional) = Hauptrichtung in Radiant
function krumen(x, y, anzahl, winkel) {
    for (let i = 0; i < anzahl; i++) {
        const k = effektElement("div", "fx-krume", x, y);
        const groesse = 4 + Math.random() * 6;
        k.style.width  = groesse + "px";
        k.style.height = groesse + "px";
        k.style.background = KRUMEN_FARBEN[Math.floor(Math.random() * KRUMEN_FARBEN.length)];
        const w = (winkel === undefined)
            ? Math.random() * Math.PI * 2
            : winkel + (Math.random() - 0.5) * 1.6;
        const weite = 25 + Math.random() * 45;
        k.style.setProperty("--dx", Math.cos(w) * weite + "px");
        k.style.setProperty("--dy", Math.sin(w) * weite + 20 + "px");
    }
}

function welle(x, y) {
    effektElement("div", "fx-welle", x, y);
}

// ===== Effekt: Spieler klickt den Keks =====
function klickEffekt(e) {
    animieren(keks, "keks-pop");
    let x, y;
    if (e && e.detail > 0) { x = e.clientX; y = e.clientY; }
    else { const m = keksMitte(); x = m.x; y = m.y; }
    effektElement("div", "fx-text", x, y - 10, "+1");
    krumen(x, y, 7);
}

// ===== Effekt: ein Finger klickt (stupst den Keks an) =====
function fingerStups(h) {
    animieren(h.el, "stups");
    const m = keksMitte();
    setTimeout(function () {
        const ex = m.x + Math.sin(h.a * Math.PI / 180) * KEKS_RADIUS;
        const ey = m.y - Math.cos(h.a * Math.PI / 180) * KEKS_RADIUS;
        const aussen = Math.atan2(-Math.cos(h.a * Math.PI / 180), Math.sin(h.a * Math.PI / 180));
        krumen(ex, ey, 3, aussen);
        effektElement("div", "fx-text", ex, ey, "+1");
    }, 150);
}

// ===== Effekt: eine Oma klickt (hüpft, Sternchen, Krümel zum Keks) =====
function omaHupf(h) {
    animieren(h.el, "hupf");
    const m = keksMitte();
    const ox = m.x + h.x;
    const oy = m.y + h.y;
    effektElement("div", "fx-text gold", ox, oy - 55, "+25");
    for (let i = 0; i < 2; i++) {
        effektElement("div", "fx-stern", ox + (Math.random() - 0.5) * 60, oy - 30 + (Math.random() - 0.5) * 30, "✨");
    }
    for (let i = 0; i < 3; i++) {
        const k = effektElement("div", "fx-krume", ox, oy);
        const groesse = 5 + Math.random() * 4;
        k.style.width  = groesse + "px";
        k.style.height = groesse + "px";
        k.style.background = KRUMEN_FARBEN[Math.floor(Math.random() * KRUMEN_FARBEN.length)];
        k.style.setProperty("--dx", (-h.x * 0.55 + (Math.random() - 0.5) * 30) + "px");
        k.style.setProperty("--dy", (-h.y * 0.55 + (Math.random() - 0.5) * 30) + "px");
    }
}

// ===== Helfer um den Keks platzieren =====
const GOLDEN = 137.508; // verteilt die Helfer gleichmäßig um den Keks

function platz(i, ringe) {
    let rest = i;
    for (let n = 0; n < ringe.length; n++) {
        if (rest < ringe[n].max) return ringe[n].r;
        rest -= ringe[n].max;
    }
    return null; // kein Platz mehr -> nicht mehr anzeigen
}

function helferErzeugen(art, i, animiert) {
    const ringe = (art === "finger") ? FINGER_RINGE : OMA_RINGE;
    const r = platz(i, ringe);
    if (r === null) return null;

    const a = (i * GOLDEN + (art === "finger" ? 0 : 60)) % 360; // Winkel vom Keks aus gesehen (0 = oben)
    const rad = a * Math.PI / 180;
    const x = r * Math.sin(rad);
    const y = -r * Math.cos(rad);
    const nah = r - 38; // so weit schiebt sich ein Finger beim Stupsen vor

    const el = document.createElement("div");
    el.className = "helfer " + art + (animiert ? " neu" : "");
    el.style.setProperty("--x", x + "px");
    el.style.setProperty("--y", y + "px");
    el.style.setProperty("--px", nah * Math.sin(rad) + "px");
    el.style.setProperty("--py", -nah * Math.cos(rad) + "px");
    el.style.setProperty("--r", (art === "finger" ? a : 0) + "deg"); // Finger zeigen zum Keks

    const bild = document.createElement("img");
    bild.src = (art === "finger") ? BILD_FINGER : BILD_OMA;
    bild.alt = "";
    bild.draggable = false;
    el.appendChild(bild);
    ebene.appendChild(el);

    if (animiert) {
        el.addEventListener("animationend", function (ev) {
            if (ev.animationName === "helferNeu") el.classList.remove("neu");
        });
        const m = keksMitte();
        welle(m.x + x, m.y + y);
    }
    return { el: el, x: x, y: y, a: a };
}

// Passt die Helfer an die gekauften Mengen an
function helferSync() {
    if (!ebene) return;
    ebeneAusrichten();
    while (fingerListe.length < clickers) {
        const h = helferErzeugen("finger", fingerListe.length, helferBereit);
        if (!h) break;
        fingerListe.push(h);
    }
    while (omaListe.length < omas) {
        const h = helferErzeugen("oma", omaListe.length, helferBereit);
        if (!h) break;
        omaListe.push(h);
    }
    helferBereit = true;
    if (info) {
        info.textContent = "Clicker: " + clickers + "  ·  Omas: " + omas;
        info.style.display = (clickers + omas > 0) ? "block" : "none";
    }
}

// ===== Jede Sekunde: Helfer "klicken" sichtbar =====
function auswahl(liste, max) {
    const kopie = liste.slice();
    for (let i = kopie.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = kopie[i]; kopie[i] = kopie[j]; kopie[j] = t;
    }
    return kopie.slice(0, max);
}

function tickEffekte() {
    ebeneAusrichten();
    // Damit es auch bei vielen Helfern flüssig bleibt, nicht alle gleichzeitig
    auswahl(fingerListe, 10).forEach(function (h) {
        setTimeout(function () { fingerStups(h); }, Math.random() * 850);
    });
    auswahl(omaListe, 6).forEach(function (h) {
        setTimeout(function () { omaHupf(h); }, Math.random() * 850);
    });
}

// ===== Speichern + Anzeige aktualisieren =====
function update() {
    localStorage.setItem("cookies", cookies);
    localStorage.setItem("clickers", clickers);
    localStorage.setItem("omas", omas);

    if (anzeige)    anzeige.textContent = Math.floor(cookies);
    if (buyClicker) buyClicker.textContent = "Buy (" + preisClicker + ")";
    if (buyOma)     buyOma.textContent     = "Buy (" + preisOma + ")";

    helferSync();
}

// ===== Keks anklicken =====
if (keks) {
    keks.addEventListener("click", function (e) {
        cookies = cookies + 1;
        update();
        klickEffekt(e);
    });
}

// ===== Clicker kaufen =====
if (buyClicker) {
    buyClicker.addEventListener("click", function () {
        if (cookies >= preisClicker) {
            cookies = cookies - preisClicker;
            clickers = clickers + 1;
            update();
        } else {
            alert("Nicht genug Cookies!");
        }
    });
}

// ===== Oma kaufen =====
if (buyOma) {
    buyOma.addEventListener("click", function () {
        if (cookies >= preisOma) {
            cookies = cookies - preisOma;
            omas = omas + 1;
            update();
        } else {
            alert("Nicht genug Cookies!");
        }
    });
}

// ===== Jede Sekunde automatisch Cookies dazu =====
setInterval(function () {
    cookies = cookies + clickers * 1 + omas * 25;
    update();
    if (clickers + omas > 0) tickEffekte();
}, 1000);

// Position neu berechnen, wenn sich das Fenster ändert
window.addEventListener("resize", ebeneAusrichten);
window.addEventListener("scroll", ebeneAusrichten);
window.addEventListener("load", ebeneAusrichten);

update();
