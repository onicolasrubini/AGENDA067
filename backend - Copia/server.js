
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import conexao from "./src/config/database.js";
import authRoutes from "./src/routes/authRoutes.js";
import usuarioRoutes from "./src/routes/usuarioRoutes.js";
import eventoRoutes from "./src/routes/eventoRoutes.js";
import curadorRoutes from "./src/routes/curadorRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/eventos", eventoRoutes);
app.use("/api/curador", curadorRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.json({
    mensagem: "API Agenda067 funcionando!"
  });
});

app.get("/teste-banco", async (req, res) => {
  try {
    const [resultado] = await conexao.query(
      "SELECT NOW() AS horario"
    );

    res.json({
      mensagem: "Conexão com MySQL realizada!",
      banco: resultado[0]
    });
  } catch (erro) {
    console.error(erro);

    res.status(500).json({
      mensagem: "Erro ao conectar com o banco de dados."
    });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
