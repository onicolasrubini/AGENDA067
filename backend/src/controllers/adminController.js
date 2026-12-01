
import conexao from "../config/database.js";
import bcrypt from "bcryptjs";

// Listar curadores
export async function listarCuradores(req, res) {
  try {
    const [curadores] = await conexao.execute(`
      SELECT id, nome, email, ativo, criado_em
      FROM usuarios
      WHERE perfil = 'curador'
      ORDER BY nome
    `);

    return res.json(curadores);

  } catch (erro) {
    console.error("Erro ao listar curadores:", erro);

    return res.status(500).json({
      mensagem: "Erro ao buscar curadores."
    });
  }
}

// Cadastrar curador
export async function cadastrarCurador(req, res) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome?.trim() || !email?.trim() || !senha) {
      return res.status(400).json({
        mensagem: "Preencha nome, e-mail e senha."
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        mensagem: "A senha deve ter pelo menos 6 caracteres."
      });
    }

    const emailFormatado = email.trim().toLowerCase();

    const [existente] = await conexao.execute(
      "SELECT id FROM usuarios WHERE email = ?",
      [emailFormatado]
    );

    if (existente.length > 0) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const [resultado] = await conexao.execute(
      `INSERT INTO usuarios (nome, email, senha, perfil)
       VALUES (?, ?, ?, 'curador')`,
      [nome.trim(), emailFormatado, senhaHash]
    );

    return res.status(201).json({
      mensagem: "Curador cadastrado com sucesso!",
      curador: {
        id: resultado.insertId,
        nome: nome.trim(),
        email: emailFormatado,
        perfil: "curador"
      }
    });

  } catch (erro) {
    console.error("Erro ao cadastrar curador:", erro);

    return res.status(500).json({
      mensagem: "Erro ao cadastrar curador."
    });
  }
}

// Desativar curador sem apagar seu histórico de avaliações
export async function removerCurador(req, res) {
  try {
    const { id } = req.params;

    const [resultado] = await conexao.execute(
      `UPDATE usuarios
       SET ativo = FALSE
       WHERE id = ? AND perfil = 'curador'`,
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Curador não encontrado."
      });
    }

    return res.json({
      mensagem: "Curador desativado com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao desativar curador:", erro);

    return res.status(500).json({
      mensagem: "Erro ao desativar curador."
    });
  }
}
