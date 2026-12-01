
import express from "express";

import {
  listarCuradores,
  cadastrarCurador,
  removerCurador
} from "../controllers/adminController.js";

import {
  autenticar,
  permitirPerfis
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Todas as rotas exigem login de administrador
router.use(autenticar, permitirPerfis("admin"));

router.get("/curadores", listarCuradores);
router.post("/curadores", cadastrarCurador);
router.delete("/curadores/:id", removerCurador);

export default router;
