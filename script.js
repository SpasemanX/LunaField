let map, marker;
let currentLat, currentLon;

// ============ NASA API FETCH ===============
async function fetchNasaData(lat, lon) {
  const params = ["T2M", "PRECTOTCORR", "ALLSKY_SFC_SW_DWN", "WS2M", "RH2M"];
  const apiUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=${params.join(",")}&community=AG&longitude=${lon}&latitude=${lat}&format=JSON&start=20250101&end=20250102`;

  document.getElementById("loader").style.display = "block";
  document.getElementById("data").innerHTML = "";

  try {
    const res = await fetch(apiUrl);
    const data = await res.json();
    const vals = data.properties.parameter;

    const info = `
      <b>Weather (${lat.toFixed(2)}, ${lon.toFixed(2)})</b><br>
      🌡️ Temp (°C): ${vals.T2M ? Object.values(vals.T2M)[0].toFixed(1) : "N/A"}<br>
      💧 Precip (mm): ${vals.PRECTOTCORR ? Object.values(vals.PRECTOTCORR)[0].toFixed(2) : "N/A"}<br>
      ☀️ Solar (W/m²): ${vals.ALLSKY_SFC_SW_DWN ? Object.values(vals.ALLSKY_SFC_SW_DWN)[0].toFixed(1) : "N/A"}<br>
      💨 Wind (m/s): ${vals.WS2M ? Object.values(vals.WS2M)[0].toFixed(1) : "N/A"}<br>
      🌫 Humidity (%): ${vals.RH2M ? Object.values(vals.RH2M)[0].toFixed(1) : "N/A"}<br>
      <button onclick="saveData(${lat}, ${lon})">💾 Save this data</button>
    `;
    document.getElementById("data").innerHTML = info;
  } catch (e) {
    document.getElementById("data").innerHTML = "⚠️ Error fetching NASA data.";
    console.error(e);
  } finally {
    document.getElementById("loader").style.display = "none";
  }
}

// ============ MAP INIT =====================
function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 49.4444, lng: 32.0598 },
    zoom: 7,
    styles: [
      { elementType: "geometry", stylers: [{ color: "#1d4e2d" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#1d4e2d" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#ffffff" }] },
    ],
  });

  map.addListener("click", (e) => {
    const lat = e.latLng.lat();
    const lon = e.latLng.lng();

    if (marker) marker.setMap(null);
    marker = new google.maps.Marker({ position: { lat, lng: lon }, map });

    currentLat = lat;
    currentLon = lon;
    fetchNasaData(lat, lon);
  });
}

// ============ GEOLOCATION ==================
function checkLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      map.setCenter({ lat, lng: lon });
      marker = new google.maps.Marker({ position: { lat, lng: lon }, map });
      fetchNasaData(lat, lon);
    });
  } else {
    alert("Geolocation not supported");
  }
}

// ============ SAVING TO LOCAL STORAGE ======
function saveData(lat, lon) {
  const text = document.getElementById("data").innerText;
  let saved = JSON.parse(localStorage.getItem("agroData") || "[]");
  saved.push({ lat, lon, text, time: new Date().toLocaleString() });
  localStorage.setItem("agroData", JSON.stringify(saved));
  alert("✅ Saved locally!");
  showSaved();
}

function showSaved() {
  const savedList = document.getElementById("saved");
  savedList.innerHTML = "";
  let saved = JSON.parse(localStorage.getItem("agroData") || "[]");
  saved.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `${item.time} — (${item.lat.toFixed(2)}, ${item.lon.toFixed(2)})`;
    savedList.appendChild(li);
  });
}

// ============ SCREEN SWITCH ================
function showScreen(name) {
  document.querySelectorAll("section").forEach((s) => s.classList.add("hidden"));
  document.querySelectorAll("nav button").forEach((b) => b.classList.remove("active"));

  if (name === "map") document.getElementById("main").style.display = "block";
  else document.getElementById("main").style.display = "none";

  if (document.getElementById(name)) document.getElementById(name).classList.remove("hidden");

  const btn = Array.from(document.querySelectorAll("nav button")).find(
    (b) => b.textContent.includes(name === "map" ? "🗺️" : name === "search" ? "🔍" : name === "photo" ? "📸" : name === "history" ? "📋" : "👤")
  );
  if (btn) btn.classList.add("active");

  if (name === "history") showSaved();
}
