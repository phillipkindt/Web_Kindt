// Kindt Spielplatzgeräte – kleine Helfer ohne Abhängigkeiten

// 1 Mobiles Menü
const menueKnopf = document.querySelector(".menue-knopf");
const nav = document.getElementById("hauptnavigation");

if (menueKnopf && nav) {
  menueKnopf.addEventListener("click", () => {
    const offen = menueKnopf.getAttribute("aria-expanded") === "true";
    menueKnopf.setAttribute("aria-expanded", String(!offen));
    nav.classList.toggle("ist-offen", !offen);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("ist-offen")) {
      menueKnopf.setAttribute("aria-expanded", "false");
      nav.classList.remove("ist-offen");
      menueKnopf.focus();
    }
  });
}

// 2 Referenzen filtern (referenzen.html, Startwert per ?art=…)
const filter = document.querySelector(".filter");

if (filter) {
  const knoepfe = filter.querySelectorAll(".filter__knopf");
  const projekte = document.querySelectorAll(".projektliste .projekt");
  const anzahl = document.querySelector(".filter__anzahl");

  const anwenden = (art) => {
    let sichtbar = 0;
    projekte.forEach((p) => {
      const passt = art === "alle" || p.dataset.art === art;
      p.hidden = !passt;
      if (passt) sichtbar++;
    });
    knoepfe.forEach((k) => k.setAttribute("aria-pressed", String(k.dataset.art === art)));
    if (anzahl) anzahl.textContent = `${sichtbar} ${sichtbar === 1 ? "Projekt" : "Projekte"}`;
  };

  knoepfe.forEach((k) => k.addEventListener("click", () => anwenden(k.dataset.art)));

  const start = new URLSearchParams(location.search).get("art");
  const gueltig = [...knoepfe].some((k) => k.dataset.art === start);
  anwenden(gueltig ? start : "alle");
}

// 3 Anfrageformular prüfen (Versand ist im Entwurf noch nicht eingerichtet)
const formular = document.getElementById("anfrage-formular");

if (formular) {
  const meldung = document.getElementById("formular-meldung");

  const fehlertext = (feld) => {
    if (feld.validity.valueMissing) {
      return feld.type === "checkbox"
        ? "Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu."
        : "Bitte füllen Sie dieses Feld aus.";
    }
    if (feld.validity.typeMismatch && feld.type === "email") {
      return "Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. name@gemeinde.de.";
    }
    return "";
  };

  const pruefen = (feld) => {
    const huelle = feld.closest(".feld");
    const ausgabe = document.getElementById(`${feld.id}-fehler`);
    const text = fehlertext(feld);
    if (ausgabe) ausgabe.textContent = text;
    if (huelle) huelle.classList.toggle("feld--fehler", text !== "");
    feld.setAttribute("aria-invalid", String(text !== ""));
    return text === "";
  };

  const felder = formular.querySelectorAll("[required]");
  felder.forEach((f) => {
    const ereignis = f.type === "checkbox" || f.tagName === "SELECT" ? "change" : "input";
    f.addEventListener(ereignis, () => {
      if (f.getAttribute("aria-invalid") === "true") pruefen(f);
    });
  });

  formular.addEventListener("submit", (e) => {
    e.preventDefault();
    let erstesFehlerfeld = null;
    felder.forEach((f) => {
      if (!pruefen(f) && !erstesFehlerfeld) erstesFehlerfeld = f;
    });

    if (erstesFehlerfeld) {
      meldung.className = "meldung meldung--fehler";
      meldung.textContent = "Bitte prüfen Sie die markierten Felder.";
      erstesFehlerfeld.focus();
      return;
    }

    meldung.className = "meldung";
    meldung.textContent =
      "Entwurf: Alle Angaben sind vollständig. Der Versand des Formulars ist noch nicht eingerichtet.";
  });
}
