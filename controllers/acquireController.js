// controllers/acquireController.js
const { fetchKunna } = require("../services/fetchKunna");
const Prediction = require("../models/mongodb");

function health(req, res) {
  res.json({
    status: "ok",
    service: "acquire"
  });
}

async function doAcquire(req, res) {
  const start = Date.now();

  try {
    const now = new Date();
    const hour = now.getHours();
    const dayOfWeek = now.getDay();   
    const month = now.getMonth() +1; 
    const dayOfMonth = now.getDate();

    let daysNeeded;
    if (hour >= 23) {
      // después de las 23:00 → datos de hoy, ayer y anteayer
      daysNeeded = [0, 1, 2]; // 0 = hoy, 1 = ayer, 2 = anteayer
    } else {
      // antes de las 23:00 → datos de ayer, anteayer y el anterior
      daysNeeded = [1, 2, 3];
    }

    const dailyValues = [];
    const daysUsed = [];

    // Construir rangos de fechas para cada día
    const results = [];
    for (const d of daysNeeded) {
      const day = new Date(now);
      day.setDate(day.getDate() - d);

      const dayStart = new Date(day);
      dayStart.setHours(0,0,0,0);

      const dayEnd = new Date(day);
      dayEnd.setHours(23,59,59,999);

      const result = await fetchKunna(dayStart, dayEnd);
      const value = Number(result.values?.[0]?.[2]) || 0;


      dailyValues.push(value);
      daysUsed.push(dayEnd);
      results.push({ day: dayEnd.toISOString().slice(0, 10), result });
    }

        // Construir features con los 7 datos
    const features = [
      dailyValues[0] ?? 0,   // consumo_t
      dailyValues[1] ?? 0,   // consumo_t-1
      dailyValues[2] ?? 0,   // consumo_t-2
      hour,                  // hora actual
      dayOfWeek,             // día de la semana
      month,                 // mes
      dayOfMonth             // día del mes
    ];
    

    const featureCount = features.length;

    // Guardar en MongoDB
    const doc = new Prediction({
      features,
      featureCount,
      dailyValues,
      daysUsed,
      source: "acquire"
    });
    const guardado=await doc.save();

    const latencyMs = Date.now() - start;
    const timestamp = new Date().toISOString();

    res.status(200).json({
      timestamp,
      latencyMs,
      Id: guardado.id,
      data: features
    });
  } catch (err) {
    console.error("Error en /data:", err);
    res.status(500).json({ error: "Internal error" });
  }
}

module.exports = {
  health,
  doAcquire
};