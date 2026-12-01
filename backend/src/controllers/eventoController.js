
import conexao from "../config/database.js";

export async function cadastrarEvento(req, res) {
  let conexaoTransacao;

  try {
    const {
      nome,
      descricao,
      categoria_id,
      inicio,
      termino,
      local,
      endereco,
      imagem,
      ingresso,
      valor
    } = req.body;

    if (
      !nome || !descricao || !categoria_id ||
      !inicio || !termino || !local ||
      !endereco || !imagem || !ingresso
    ) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos obrigatórios."
      });
    }

    if (new Date(termino) <= new Date(inicio)) {
      return res.status(400).json({
        mensagem: "A data de término deve ser posterior ao início."
      });
    }

    const tipoIngresso = ingresso.toLowerCase();

    if (!["gratuito", "pago"].includes(tipoIngresso)) {
      return res.status(400).json({
        mensagem: "Tipo de ingresso inválido."
      });
    }

    const preco = Number(valor || 0);

    if (
      (tipoIngresso === "pago" && (!Number.isFinite(preco) || preco <= 0)) ||
      (tipoIngresso === "gratuito" && preco !== 0)
    ) {
      return res.status(400).json({
        mensagem: "Informe um valor válido para o ingresso."
      });
    }

    const [categorias] = await conexao.execute(
      "SELECT id FROM categorias WHERE id = ? AND ativa = TRUE",
      [categoria_id]
    );

    if (categorias.length === 0) {
      return res.status(400).json({
        mensagem: "Categoria não encontrada ou inativa."
      });
    }

    conexaoTransacao = await conexao.getConnection();
    await conexaoTransacao.beginTransaction();

    const [resultado] = await conexaoTransacao.execute(
      `INSERT INTO eventos
      (organizador_id, categoria_id, nome, descricao,
       data_inicio, data_termino, local, endereco,
       tipo_ingresso, valor, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendente')`,
      [
        req.usuario.id,
        categoria_id,
        nome,
        descricao,
        inicio,
        termino,
        local,
        endereco,
        tipoIngresso,
        preco
      ]
    );

    await conexaoTransacao.execute(
      "INSERT INTO imagens_eventos (evento_id, url) VALUES (?, ?)",
      [resultado.insertId, imagem]
    );

    await conexaoTransacao.commit();

    return res.status(201).json({
      mensagem: "Evento cadastrado com sucesso!",
      evento_id: resultado.insertId,
      status: "pendente"
    });

  } catch (erro) {
    if (conexaoTransacao) {
      await conexaoTransacao.rollback();
    }

    console.error("Erro ao cadastrar evento:", erro);

    return res.status(500).json({
      mensagem: "Erro ao cadastrar evento."
    });

  } finally {
    if (conexaoTransacao) {
      conexaoTransacao.release();
    }
  }
}

export async function listarMeusEventos(req, res) {
  try {
    const [eventos] = await conexao.execute(
      `SELECT
        e.id,
        e.nome,
        e.descricao,
        e.data_inicio,
        e.data_termino,
        e.local,
        e.endereco,
        e.tipo_ingresso,
        e.valor,
        e.status,
        c.nome AS categoria,
        (
          SELECT i.url
          FROM imagens_eventos i
          WHERE i.evento_id = e.id
          LIMIT 1
        ) AS imagem
      FROM eventos e
      INNER JOIN categorias c ON c.id = e.categoria_id
      WHERE e.organizador_id = ?
      ORDER BY e.criado_em DESC`,
      [req.usuario.id]
    );

    return res.json(eventos);

  } catch (erro) {
    console.error("Erro ao listar eventos:", erro);

    return res.status(500).json({
      mensagem: "Erro ao buscar eventos."
    });
  }
}
