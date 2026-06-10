const driverId = "replace_with_real_driver_id";

async function loadDriver() {

  const res = await fetch(`http://localhost:5000/api/drivers`);
  const drivers = await res.json();

  const driver = drivers[0];

  document.getElementById("driverInfo").innerHTML = `
    <div class="card-ui">
      <h2>${driver.name}</h2>
      <p>${driver.vehicle}</p>
      <p>Status: ${driver.status}</p>
    </div>
  `;
}

async function loadRides() {

  const res = await fetch("http://localhost:5000/api/rides");
  const rides = await res.json();

  document.getElementById("rides").innerHTML =
    rides.map(r => `
      <div class="card-ui">
        <p>Fare: ${r.fare}</p>
        <p>Status: ${r.status}</p>
      </div>
    `).join("");
}

window.onload = () => {
  loadDriver();
  loadRides();
};