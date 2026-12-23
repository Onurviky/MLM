import "dotenv/config";
import { createApp } from "./app";
import { bootstrap } from "./lib/bootstrap";

const port = Number(process.env.PORT) || 4000;

bootstrap()
  .catch((err) => console.error("Error en el arranque inicial:", err))
  .finally(() => {
    const app = createApp();
    app.listen(port, () => {
      console.log(`MLM API corriendo en http://localhost:${port}`);
    });
  });
