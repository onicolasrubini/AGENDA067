
import express from "express";
import {
  autenticar,
  permitirPerfis
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Qualquer usuário autenticado
router.get("/perfil", autenticar, (req, res) => {
  res.json({
    mensagem: "Acesso autorizado!",
    usuario: req.usuario
  });
});

// Somente administrador
router.get(
  "/admin",
  autenticar,
  permitirPerfis("admin"),
  (req, res) => {
    res.json({
      mensagem: "Bem-vindo à área administrativa!"
    });
  }
);

export default router;
