require("dotenv").config();

const express = require("express");
const cors = require("cors");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const app = express();
const PORT = process.env.PORT || 4242;

/* =========================
   MIDDLEWARES
========================= */
app.use(cors());
app.use(express.json());

/* =========================
   RUTA PRINCIPAL
========================= */
app.get("/", (req, res) => {
  res.send("Servidor Stripe activo en Render");
});

/* =========================
   ENVIAR CLAVE PUBLICA
========================= */
app.get("/config", (req, res) => {
  res.json({
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
  });
});

/* =========================
   CREAR PAYMENT INTENT
========================= */
app.post("/create-payment-intent", async (req, res) => {
  try {
    const carrito = req.body.carrito;

    if (!carrito || carrito.length === 0) {
      return res.status(400).json({
        error: "Carrito vacío"
      });
    }

    const total = carrito.reduce((sum, item) => {
      return sum + Number(item.precio);
    }, 0);

    if (total <= 0) {
      return res.status(400).json({
        error: "Total inválido"
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: total * 100, // centavos
      currency: "mxn",
      automatic_payment_methods: {
        enabled: true
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret
    });

  } catch (error) {
    console.error("Error Stripe:", error.message);

    res.status(500).json({
      error: error.message
    });
  }
});

/* =========================
   404
========================= */
app.use((req, res) => {
  res.status(404).json({
    error: "Ruta no encontrada"
  });
});

/* =========================
   INICIAR SERVIDOR
========================= */
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});