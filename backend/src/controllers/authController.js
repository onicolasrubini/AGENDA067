
import conexao from "../config/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function cadastrar(req, res) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos."
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        mensagem: "A senha deve ter pelo menos 6 caracteres."
      });
    }

    const emailFormatado = email.trim().toLowerCase();

    const [usuarioExistente] = await conexao.execute(
      "SELECT id FROM usuarios WHERE email = ?",
      [emailFormatado]
    );

    if (usuarioExistente.length > 0) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const [resultado] = await conexao.execute(
      `INSERT INTO usuarios (nome, email, senha, perfil)
       VALUES (?, ?, ?, 'organizador')`,
      [nome.trim(), emailFormatado, senhaHash]
    );

    return res.status(201).json({
      mensagem: "Organizador cadastrado com sucesso!",
      usuario: {
        id: resultado.insertId,
        nome: nome.trim(),
        email: emailFormatado,
        perfil: "organizador"
      }
    });

  } catch (erro) {
    console.error("Erro ao cadastrar:", erro);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar usuário."
    });
  }
}

export async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: "Informe o e-mail e a senha."
      });
    }

    const emailFormatado = email.trim().toLowerCase();

    const [usuarios] = await conexao.execute(
      `SELECT id, nome, email, senha, perfil, ativo
       FROM usuarios
       WHERE email = ?`,
      [emailFormatado]
    );

    if (usuarios.length === 0) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    const usuario = usuarios[0];

    if (!usuario.ativo) {
      return res.status(403).json({
        mensagem: "Este usuário está desativado."
      });
    }

    const senhaCorreta = await bcrypt.compare(
      senha,
      usuario.senha
    );

    if (!senhaCorreta) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        perfil: usuario.perfil
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.json({
      mensagem: "Login realizado com sucesso!",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil
      }
    });

  } catch (erro) {
    console.error("Erro no login:", erro);

    return res.status(500).json({
      mensagem: "Erro interno ao realizar login."
    });
  }
}
