const { Livro, Autor, Categoria, Emprestimo } = require('../../models');

const incluir = [
  { model: Categoria, as: 'categoria', attributes: ['id', 'nome'] },
  { model: Autor, as: 'autores', attributes: ['id', 'nome'], through: { attributes: [] } },
];

const buscarCompleto = (id) => Livro.findByPk(id, { include: incluir });

// valida os campos do corpo; em "parcial" (PUT) só valida o que veio
async function validar(body, parcial) {
  const { titulo, anoPublicacao, quantidade, categoriaId, autores } = body;
  const dados = {};

  if (titulo !== undefined || !parcial) {
    if (typeof titulo !== 'string' || !titulo.trim()) return { erro: 'Campo obrigatório: titulo' };
    dados.titulo = titulo.trim();
  }
  if (anoPublicacao !== undefined) {
    if (anoPublicacao !== null && !Number.isInteger(anoPublicacao)) {
      return { erro: 'anoPublicacao deve ser um número inteiro' };
    }
    dados.anoPublicacao = anoPublicacao;
  }
  if (quantidade !== undefined) {
    if (!Number.isInteger(quantidade) || quantidade < 0) {
      return { erro: 'quantidade deve ser um inteiro maior ou igual a 0' };
    }
    dados.quantidade = quantidade;
  }
  if (categoriaId !== undefined) {
    if (categoriaId !== null && !(await Categoria.findByPk(categoriaId))) {
      return { erro: 'Categoria inexistente' };
    }
    dados.categoriaId = categoriaId;
  }

  let idsAutores;
  if (autores !== undefined) {
    if (!Array.isArray(autores) || !autores.every(Number.isInteger)) {
      return { erro: 'autores deve ser uma lista de IDs' };
    }
    idsAutores = [...new Set(autores)];
    const encontrados = await Autor.count({ where: { id: idsAutores } });
    if (encontrados !== idsAutores.length) return { erro: 'Um ou mais autores não existem' };
  }

  return { dados, idsAutores };
}

module.exports = {
  // consulta: qualquer usuário autenticado
  async listar(req, res) {
    const livros = await Livro.findAll({ include: incluir, order: [['titulo', 'ASC']] });
    res.json(livros);
  },

  async buscar(req, res) {
    const l = await buscarCompleto(req.params.id);
    if (!l) return res.status(404).json({ erro: 'Livro não encontrado' });
    res.json(l);
  },

  async criar(req, res) {
    const { erro, dados, idsAutores } = await validar(req.body, false);
    if (erro) return res.status(400).json({ erro });

    const l = await Livro.create(dados);
    if (idsAutores) await l.setAutores(idsAutores);
    res.status(201).location(`/api/livros/${l.id}`).json(await buscarCompleto(l.id));
  },

  async atualizar(req, res) {
    const l = await Livro.findByPk(req.params.id);
    if (!l) return res.status(404).json({ erro: 'Livro não encontrado' });

    const { erro, dados, idsAutores } = await validar(req.body, true);
    if (erro) return res.status(400).json({ erro });

    await l.update(dados);
    if (idsAutores) await l.setAutores(idsAutores);
    res.json(await buscarCompleto(l.id));
  },

  async excluir(req, res) {
    const l = await Livro.findByPk(req.params.id);
    if (!l) return res.status(404).json({ erro: 'Livro não encontrado' });
    const emAberto = await Emprestimo.count({ where: { livroId: l.id, dataDevolucao: null } });
    if (emAberto > 0) {
      return res.status(409).json({ erro: 'Livro possui empréstimos em aberto' });
    }
    await l.setAutores([]);
    await l.destroy();
    res.status(204).send();
  },

  // ---- relacionamento N:N livro <-> autor ----

  async listarAutores(req, res) {
    const l = await Livro.findByPk(req.params.id);
    if (!l) return res.status(404).json({ erro: 'Livro não encontrado' });
    res.json(await l.getAutores({ joinTableAttributes: [], order: [['nome', 'ASC']] }));
  },

  async adicionarAutor(req, res) {
    const l = await Livro.findByPk(req.params.id);
    if (!l) return res.status(404).json({ erro: 'Livro não encontrado' });

    // obs.: o Sequelize gera "addAutore" no singular, então usamos os métodos de lista
    const { autorId } = req.body;
    if (!Number.isInteger(autorId)) return res.status(400).json({ erro: 'Campo obrigatório: autorId' });
    const autor = await Autor.findByPk(autorId);
    if (!autor) return res.status(404).json({ erro: 'Autor não encontrado' });
    if (await l.hasAutores([autor])) return res.status(409).json({ erro: 'Autor já vinculado a este livro' });

    await l.addAutores([autor]);
    res.status(201).json(await l.getAutores({ joinTableAttributes: [], order: [['nome', 'ASC']] }));
  },

  async removerAutor(req, res) {
    const l = await Livro.findByPk(req.params.id);
    if (!l) return res.status(404).json({ erro: 'Livro não encontrado' });
    const autor = await Autor.findByPk(req.params.autorId);
    if (!autor || !(await l.hasAutores([autor]))) {
      return res.status(404).json({ erro: 'Autor não vinculado a este livro' });
    }
    await l.removeAutores([autor]);
    res.status(204).send();
  },
};
