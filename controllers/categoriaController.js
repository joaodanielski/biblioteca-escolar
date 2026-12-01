const { Categoria, Livro } = require('../models');

module.exports = {
  async listar(req, res) {
    const categorias = await Categoria.findAll({
      include: [{ model: Livro, as: 'livros', attributes: ['id'] }],
      order: [['nome', 'ASC']],
    });
    res.render('categorias/index', { categorias });
  },

  // livros de uma categoria (relacionamento 1:N)
  async livros(req, res) {
    const categoria = await Categoria.findByPk(req.params.id, {
      include: [{ model: Livro, as: 'livros' }],
      order: [[{ model: Livro, as: 'livros' }, 'titulo', 'ASC']],
    });
    if (!categoria) return res.status(404).send('Categoria não encontrada');
    res.render('categorias/livros', { categoria });
  },

  formNovo(req, res) {
    res.render('categorias/form', { c: null, erro: null });
  },

  async criar(req, res) {
    try {
      await Categoria.create({ nome: req.body.nome });
      res.redirect('/categorias');
    } catch (e) {
      res.status(400).render('categorias/form', {
        c: null, erro: 'Categoria já cadastrada ou nome inválido',
      });
    }
  },

  async formEditar(req, res) {
    const c = await Categoria.findByPk(req.params.id);
    if (!c) return res.status(404).send('Categoria não encontrada');
    res.render('categorias/form', { c, erro: null });
  },

  async atualizar(req, res) {
    const c = await Categoria.findByPk(req.params.id);
    if (!c) return res.status(404).send('Categoria não encontrada');
    try {
      c.nome = req.body.nome;
      await c.save();
      res.redirect('/categorias');
    } catch (e) {
      res.status(400).render('categorias/form', {
        c, erro: 'Categoria já cadastrada ou nome inválido',
      });
    }
  },

  async excluir(req, res) {
    const c = await Categoria.findByPk(req.params.id);
    if (!c) return res.status(404).send('Categoria não encontrada');
    // não deixa livros "órfãos": a categoria precisa estar vazia
    const total = await Livro.count({ where: { categoriaId: c.id } });
    if (total > 0) {
      return res.status(400).send('Esta categoria possui livros. Mova ou exclua os livros antes.');
    }
    await c.destroy();
    res.redirect('/categorias');
  },
};
