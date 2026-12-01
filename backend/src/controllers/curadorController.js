
import conexao from "../config/database.js";

export async function listarPendentes(req, res) {
  try {
    const [eventos] = await conexao.execute(`
      SELECT
        e.id,
        e.nome,
        e.descricao,
        e.data_inicio,
        e.data_termino,
        e.local,
        e.endereco,
        e.tipo_ingresso,
        e.valor,
        c.nome AS categoria,
        u.nome AS organizador,
        (
          SELECT i.url
          FROM imagens_eventos i
          WHERE i.evento_id = e.id
          LIMIT 1
        ) AS imagem
      FROM eventos e
      INNER JOIN categorias c ON c.id = e.categoria_id
      INNER JOIN usuarios u ON u.id = e.organizador_id
      WHERE e.status = 'pendente'
      ORDER BY e.criado_em ASC
    `);

    return res.json(eventos);

  } catch (erro) {
    console.error("Erro ao listar pendentes:", erro);

    return res.status(500).json({
      mensagem: "Erro ao buscar eventos pendentes."
    });
  }
}

export async function avaliarEvento(req, res) {
  const { id } = req.params;
  const { decisao, justificativa } = req.body;

  let banco;

  try {
    if (!["aprovado", "rejeitado"].includes(decisao)) {
      return res.status(400).json({
        mensagem: "Decisão inválida."
      });
    }

    if (
      decisao === "rejeitado" &&
      (!justificativa || !justificativa.trim())
    ) {
      return res.status(400).json({
        mensagem: "Informe o motivo da rejeição."
      });
    }

    banco = await conexao.getConnection();
    await banco.beginTransaction();

    const [eventos] = await banco.execute(
      `SELECT id, status FROM eventos
       WHERE id = ?
       FOR UPDATE`,
      [id]
    );

    if (eventos.length === 0) {
      await banco.rollback();

      return res.status(404).json({
        mensagem: "Evento não encontrado."
      });
    }

    if (eventos[0].status !== "pendente") {
      await banco.rollback();

      return res.status(409).json({
        mensagem: "Este evento já foi avaliado."
      });
    }

    await banco.execute(
      `INSERT INTO avaliacoes
       (evento_id, curador_id, decisao, justificativa)
       VALUES (?, ?, ?, ?)`,
      [
        id,
        req.usuario.id,
        decisao,
        decisao === "rejeitado" ? justificativa.trim() : null
      ]
    );

    await banco.execute(
      "UPDATE eventos SET status = ? WHERE id = ?",
      [decisao, id]
    );

    await banco.commit();

    return res.json({
      mensagem: `Evento ${decisao} com sucesso!`,
      evento_id: Number(id),
      status: decisao
    });

  } catch (erro) {
    if (banco) {
      await banco.rollback();
    }

    console.error("Erro ao avaliar evento:", erro);

    return res.status(500).json({
      mensagem: "Erro ao avaliar evento."
    });

  } finally {
    if (banco) {
      banco.release();
    }
  }
}
