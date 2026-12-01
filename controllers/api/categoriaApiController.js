const { Categoria, Livro } = require('../../models');

const nomeValido = (n) => typeof n === 'string' && n.trim() !== '';

module.exports = {
  async listar(req, res) {
    const categorias = await Categoria.findAll({ order: [['nome', 'ASC']] });
    res.json(categorias);
  },

  async buscar(req, res) {
    const c = await Categoria.findByPk(req.params.id);
    if (!c) return res.status(404).json({ erro: 'Categoria não encontrada' });
    res.json(c);
  },

  // relacionamento 1:N: livros de uma categoria
  async livros(req, res) {
    const c = await Categoria.findByPk(req.params.id);
    if (!c) return res.status(404).json({ erro: 'Categoria não encontrada' });
    const livros = await Livro.findAll({ where: { categoriaId: c.id }, order: [['titulo', 'ASC']] });
    res.json(livros);
  },

  async criar(req, res) {
    const { nome } = req.body;
    if (!nomeValido(nome)) return res.status(400).json({ erro: 'Campo obrigatório: nome' });
    try {
      const c = await Categoria.create({ nome: nome.trim() });
      res.status(201).location(`/api/categorias/${c.id}`).json(c);
    } catch (e) {
      res.status(409).json({ erro: 'Categoria já cadastrada' });
    }
  },

  async atualizar(req, res) {
    const c = await Categoria.findByPk(req.params.id);
    if (!c) return res.status(404).json({ erro: 'Categoria não encontrada' });
    const { nome } = req.body;
    if (!nomeValido(nome)) return res.status(400).json({ erro: 'Campo obrigatório: nome' });
    try {
      c.nome = nome.trim();
      await c.save();
      res.json(c);
    } catch (e) {
      res.status(409).json({ erro: 'Categoria já cadastrada' });
    }
  },

  async excluir(req, res) {
    const c = await Categoria.findByPk(req.params.id);
    if (!c) return res.status(404).json({ erro: 'Categoria não encontrada' });
    const total = await Livro.count({ where: { categoriaId: c.id } });
    if (total > 0) {
      return res.status(409).json({ erro: 'Categoria possui livros vinculados' });
    }
    await c.destroy();
    res.status(204).send();
  },
};
