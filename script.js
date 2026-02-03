
const themeBtn = document.getElementById("themeToggle");

themeBtn.onclick = () => {
  document.body.classList.toggle("dark");
  themeBtn.textContent = document.body.classList.contains("dark")
    ? "Light Mode"
    : " Dark Mode";
};


document.getElementById("bookingForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const type = document.getElementById("type").value;
  const date = document.getElementById("date").value;
  const hours = Number(document.getElementById("hours").value);

  if (hours > 8) {
    alert("❌ Maximum 8 hours allowed per vehicle per day");
    return;
  }

  let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

  const usedHours = bookings
    .filter(b => b.type === type && b.date === date)
    .reduce((sum, b) => sum + b.hours, 0);

  if (usedHours + hours > 8) {
    alert(
      `❌ Vehicle already booked!\n\n` +
      `Used: ${usedHours} hrs\n` +
      `Available: ${8 - usedHours} hrs\n\n` +
      `Please book next day.`
    );
    return;
  }

  const bookingId = "TMP" + Date.now().toString().slice(-4);

  const booking = {
    id: bookingId,
    name,
    type,
    date,
    hours,
    status: "Booked"
  };

  bookings.push(booking);
  localStorage.setItem("bookings", JSON.stringify(bookings));

  alert(
    ` Booking Confirmed!\n\n` +
    `ID: ${bookingId}\n` +
    `Vehicle: ${type}\n` +
    `Date: ${date}\n` +
    `Hours: ${hours}`
  );

  this.reset();
});

function trackBooking() {
  const id = document.getElementById("trackId").value.trim();
  const bookings = JSON.parse(localStorage.getItem("bookings")) || [];
  const found = bookings.find(b => b.id === id);

  const result = document.getElementById("trackResult");

  if (found) {
    result.innerHTML = `
      <b>ID:</b> ${found.id}<br>
      <b>Name:</b> ${found.name}<br>
      <b>Vehicle:</b> ${found.type}<br>
      <b>Date:</b> ${found.date}<br>
      <b>Hours:</b> ${found.hours} hrs<br>
      <b>Status:</b> ${found.status}
    `;
    result.style.color = "white";
  } else {
    result.innerText = " Booking ID not found!";
    result.style.color = "red";
  }
}
document.getElementById("bookingForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: document.getElementById("name").value,
    type: document.getElementById("type").value,
    date: document.getElementById("date").value,
    hours: Number(document.getElementById("hours").value)
  };

  const response = await fetch("http://localhost:3000/book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (result.error) {
    alert(result.error);
  } else {
    alert("Booking Saved! ID: " + result.id);
  }
});


