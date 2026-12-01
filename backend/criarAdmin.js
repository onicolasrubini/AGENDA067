
import conexao from "./src/config/database.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

async function criarAdmin() {
  try {
    const nome = process.env.ADMIN_NOME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const senha = process.env.ADMIN_SENHA;

    if (!nome || !email || !senha) {
      throw new Error("Configure os dados do administrador no .env");
    }

    const [existente] = await conexao.execute(
      "SELECT id FROM usuarios WHERE email = ?",
      [email]
    );

    if (existente.length > 0) {
      console.log("Já existe um usuário com esse e-mail.");
      return;
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    await conexao.execute(
      `INSERT INTO usuarios (nome, email, senha, perfil)
       VALUES (?, ?, ?, 'admin')`,
      [nome, email, senhaHash]
    );

    console.log("Administrador criado com sucesso!");

  } catch (erro) {
    console.error("Erro:", erro.message);

  } finally {
    await conexao.end();
  }
}

criarAdmin();
