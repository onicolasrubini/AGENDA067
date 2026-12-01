
import express from "express";
import {
  cadastrarEvento,
  listarMeusEventos
} from "../controllers/eventoController.js";

import {
  autenticar,
  permitirPerfis
} from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  autenticar,
  permitirPerfis("organizador"),
  cadastrarEvento
);

router.get(
  "/meus",
  autenticar,
  permitirPerfis("organizador"),
  listarMeusEventos
);

export default router;
