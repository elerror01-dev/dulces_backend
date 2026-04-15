let stripe;
let elements;

async function iniciarStripe() {
  const res = await fetch("https://TU-PROYECTO.onrender.com/config");
  const data = await res.json();

  stripe = Stripe(data.publishableKey);
}

iniciarStripe();