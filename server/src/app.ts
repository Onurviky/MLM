import fs from "node:fs";
import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { CLIENT_DIST, UPLOADS_DIR } from "./lib/paths";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { adminRouter } from "./routes/admin.routes";
import { authRouter } from "./routes/auth.routes";
import { cartRouter } from "./routes/cart.routes";
import { contactRouter } from "./routes/contact.routes";
import { couponRouter } from "./routes/coupon.routes";
import { orderRouter } from "./routes/order.routes";
import { paymentRouter } from "./routes/payment.routes";
import { productRouter } from "./routes/product.routes";
import { settingsRouter } from "./routes/settings.routes";

export function createApp() {
  const app = express();
  // Detras del proxy de Railway: necesario para cookies "secure" y la IP real.
  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: process.env.CLIENT_URL ?? "http://localhost:5173",
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(cookieParser());
  app.use("/uploads", express.static(UPLOADS_DIR));

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/auth", authRouter);
  app.use("/api", productRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/orders", orderRouter);
  app.use("/api/coupons", couponRouter);
  app.use("/api/contact", contactRouter);
  app.use("/api/settings", settingsRouter);
  app.use("/api/payments", paymentRouter);
  app.use("/api/admin", adminRouter);

  // En produccion el mismo server entrega la pagina (build de Vite) y la API.
  if (fs.existsSync(path.join(CLIENT_DIST, "index.html"))) {
    app.use(express.static(CLIENT_DIST, { index: false, maxAge: "1h" }));
    app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => res.sendFile(path.join(CLIENT_DIST, "index.html")));
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
