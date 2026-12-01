
import express from "express";

import {
  listarPendentes,
  avaliarEvento
} from "../controllers/curadorController.js";

import {
  autenticar,
  permitirPerfis
} from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get(
  "/pendentes",
  autenticar,
  permitirPerfis("curador"),
  listarPendentes
);

router.patch(
  "/:id/avaliacao",
  autenticar,
  permitirPerfis("curador"),
  avaliarEvento
);

export default router;
