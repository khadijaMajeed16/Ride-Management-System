const socket = io("http://localhost:5000");

setInterval(() => {
  socket.emit("driver-location", {
    driverId: "D1",
    lat: 33.6844 + Math.random() * 0.01,
    lon: 73.0479 + Math.random() * 0.01
  });
}, 3000);