async function loadStats() {

  const res = await fetch("http://localhost:5000/api/admin/stats");
  const data = await res.json();

  document.getElementById("stats").innerHTML = `
    <div class="card-ui">Users: ${data.totalUsers}</div>
    <div class="card-ui">Drivers: ${data.totalDrivers}</div>
    <div class="card-ui">Available: ${data.availableDrivers}</div>
    <div class="card-ui">Busy: ${data.busyDrivers}</div>
    <div class="card-ui">Rides: ${data.totalRides}</div>
    <div class="card-ui">Completed: ${data.completedRides}</div>
    <div class="card-ui">Revenue: PKR ${data.revenue}</div>
  `;
}

async function loadDrivers() {

  const res = await fetch("http://localhost:5000/api/admin/drivers");
  const drivers = await res.json();

  document.getElementById("drivers").innerHTML =
    drivers.map(d => `
      <div class="card-ui">
        <h3>${d.name}</h3>
        <p>${d.vehicle}</p>
        <p>${d.city}</p>
        <p>Status: ${d.status}</p>
      </div>
    `).join("");
}

async function loadRides() {

  const res = await fetch("http://localhost:5000/api/admin/rides");
  const rides = await res.json();

  document.getElementById("rides").innerHTML =
    rides.map(r => `
      <div class="card-ui">
        <p>Driver: ${r.driverId?.name || "N/A"}</p>
        <p>Fare: ${r.fare}</p>
        <p>Status: ${r.status}</p>
      </div>
    `).join("");
}

window.onload = () => {
  loadStats();
  loadDrivers();
  loadRides();
};