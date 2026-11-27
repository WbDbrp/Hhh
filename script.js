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

// ===== Speichern + Anzeige aktualisieren =====
function update() {
    localStorage.setItem("cookies", cookies);
    localStorage.setItem("clickers", clickers);
    localStorage.setItem("omas", omas);

    if (anzeige)    anzeige.textContent = Math.floor(cookies);
    if (buyClicker) buyClicker.textContent = "Buy (" + preisClicker + ")";
    if (buyOma)     buyOma.textContent     = "Buy (" + preisOma + ")";
}

// ===== Keks anklicken =====
if (keks) {
    keks.addEventListener("click", function () {
        cookies = cookies + 1;
        update();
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
}, 1000);

update();
