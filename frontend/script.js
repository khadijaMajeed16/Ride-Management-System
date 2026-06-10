const socket = io("http://localhost:5000");

let map;
let pickupMarker;
let dropMarker;
let routeLine;

// ==========================
// INIT MAP
// ==========================
function initMap() {

  map = L.map('map').setView([33.6844, 73.0479], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(map);

  map.on("click", function (e) {

    if (!pickupMarker) {

      pickupMarker = L.marker(e.latlng).addTo(map)
        .bindPopup("Pickup").openPopup();

      document.getElementById("pickup").value =
        `${e.latlng.lat},${e.latlng.lng}`;

    } else if (!dropMarker) {

      dropMarker = L.marker(e.latlng).addTo(map)
        .bindPopup("Drop").openPopup();

      document.getElementById("drop").value =
        `${e.latlng.lat},${e.latlng.lng}`;

      drawRoute();
    }
  });
}

// ==========================
// DRAW ROUTE
// ==========================
function drawRoute() {

  const p1 = pickupMarker.getLatLng();
  const p2 = dropMarker.getLatLng();

  if (routeLine) map.removeLayer(routeLine);

  routeLine = L.polyline([p1, p2], { color: "green" }).addTo(map);

  const distance = map.distance(p1, p2) / 1000;

  document.getElementById("rideResult").innerHTML = `
    <div class="card-ui">
      <h3>Route Created</h3>
      <p>${distance.toFixed(2)} km</p>
    </div>
  `;
}

// ==========================
// 🚖 BOOK RIDE (FIXED)
// ==========================
async function bookRide() {

  if (!pickupMarker) {
    alert("Select pickup on map");
    return;
  }

  const pickup = pickupMarker.getLatLng();

  const drop = dropMarker ? dropMarker.getLatLng() : null;

  const res = await fetch("http://localhost:5000/api/rides", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: "user123",

      // 🔥 FIXED: correct format
      pickupCoordinates: [pickup.lng, pickup.lat],

      dropCity: document.getElementById("drop").value,

      fare: Math.floor(Math.random() * 500) + 300
    })
  });

  const data = await res.json();

  document.getElementById("rideResult").innerHTML = `
    <div class="card-ui">
      <h3>🚖 Ride Booked</h3>
      <p>${data.message}</p>
      <pre>${JSON.stringify(data.ride, null, 2)}</pre>
    </div>
  `;
}

// ==========================
// 🚗 LOAD ALL DRIVERS
// ==========================
async function loadDrivers() {

  const pickup = document.getElementById("pickup").value;

  if (!pickup.includes(",")) {
    alert("Select pickup location on map first");
    return;
  }

  const [lat, lng] = pickup.split(",");

  const res = await fetch(
    `http://localhost:5000/api/drivers/nearby?lat=${lat}&lng=${lng}`
  );

  const drivers = await res.json();

  let html = "<h2>🚗 Nearby Drivers</h2><div class='grid'>";

  drivers.forEach(d => {
    html += `
      <div class="card-ui">
        <h3>${d.name}</h3>
        <p>🚘 ${d.vehicle}</p>
        <p>📍 Distance: ${(d.distance / 1000).toFixed(2)} km</p>
        <p>Status: ${d.status}</p>
      </div>
    `;
  });

  html += "</div>";

  document.getElementById("drivers").innerHTML = html;
}

// ==========================
// 🚗 LOAD NEARBY DRIVERS (NEW FIX)
// ==========================
async function loadNearbyDrivers() {

  if (!pickupMarker) {
    alert("Select pickup first");
    return;
  }

  const p = pickupMarker.getLatLng();

  const res = await fetch(
    `http://localhost:5000/api/drivers/nearby?lng=${p.lng}&lat=${p.lat}&distance=5`
  );

  const drivers = await res.json();

  showDrivers(drivers, "Nearby Drivers");
}

// ==========================
// UI RENDER
// ==========================
function showDrivers(drivers, title) {

  let html = `<h2>${title}</h2><div class="grid">`;

  drivers.forEach(d => {
    html += `
      <div class="card-ui">
        <h3>${d.name}</h3>
        <p>${d.vehicle}</p>
        <p>${d.city}</p>
        <p>${d.status}</p>
      </div>
    `;
  });

  html += "</div>";

  document.getElementById("drivers").innerHTML = html;
}

// ==========================
// LIVE LOCATION
// ==========================
socket.on("live-location", (data) => {
  document.getElementById("live").innerHTML =
    `<div class="card-ui">📍 ${JSON.stringify(data)}</div>`;
});

// INIT
window.onload = initMap;