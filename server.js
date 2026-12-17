const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const DEST_FILE = path.join(__dirname, "data", "destinations.json");
const RES_FILE  = path.join(__dirname, "data", "reservations.json");

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return [];
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function isValidEmail(email) {
  return typeof email === "string" && email.includes("@") && email.includes(".");
}
function isNonEmptyString(v) {
  return typeof v === "string" && v.trim().length > 0;
}


app.get("/api/destinations", (req, res) => {
  const destinations = readJson(DEST_FILE);

  const q = (req.query.q || "").toLowerCase().trim();
  const type = (req.query.type || "").toLowerCase().trim();
  const budget = (req.query.budget || "").toLowerCase().trim();
  const season = (req.query.season || "").toLowerCase().trim();

  const filtered = destinations.filter((d) => {
    const haystack = `${d.name} ${d.country} ${d.type} ${d.budget} ${d.bestSeason} ${d.description}`.toLowerCase();

    const okQ = q ? haystack.includes(q) : true;
    const okType = type ? d.type.toLowerCase() === type : true;
    const okBudget = budget ? d.budget.toLowerCase() === budget : true;
    const okSeason = season ? d.bestSeason.toLowerCase() === season : true;

    return okQ && okType && okBudget && okSeason;
  });

  res.json(filtered);
});


app.get("/api/reservations", (req, res) => {
  res.json(readJson(RES_FILE));
});


app.post("/api/reservations", (req, res) => {
  const { fullName, email, transportType, from, to, date, passengers } = req.body;

  if (!isNonEmptyString(fullName)) return res.status(400).json({ error: "Nom complet obligatoire." });
  if (!isValidEmail(email)) return res.status(400).json({ error: "Email invalide." });

  const allowed = ["bus", "train", "plane"];
  if (!allowed.includes(transportType)) return res.status(400).json({ error: "Type de transport invalide." });

  if (!isNonEmptyString(from)) return res.status(400).json({ error: "Ville de départ obligatoire." });
  if (!isNonEmptyString(to)) return res.status(400).json({ error: "Destination obligatoire." });
  if (!isNonEmptyString(date)) return res.status(400).json({ error: "Date obligatoire." });

  const pax = Number(passengers);
  if (!Number.isFinite(pax) || pax < 1 || pax > 10) {
    return res.status(400).json({ error: "Nombre de passagers doit être entre 1 et 10." });
  }

  const reservations = readJson(RES_FILE);

  const newReservation = {
    id: Date.now(),               
    createdAt: new Date().toISOString(),
    fullName: fullName.trim(),
    email: email.trim(),
    transportType,
    from: from.trim(),
    to: to.trim(),
    date,
    passengers: pax,
    status: "CONFIRMED"
  };

  reservations.unshift(newReservation);
  writeJson(RES_FILE, reservations);

  res.status(201).json(newReservation);
});


app.delete("/api/reservations/:id", (req, res) => {
  const id = Number(req.params.id);
  const reservations = readJson(RES_FILE);

  const exists = reservations.some((r) => r.id === id);
  if (!exists) return res.status(404).json({ error: "Réservation introuvable." });

  const next = reservations.filter((r) => r.id !== id);
  writeJson(RES_FILE, next);

  res.json({ ok: true });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`✅ TravelSpot running: http://localhost:${PORT}`));
