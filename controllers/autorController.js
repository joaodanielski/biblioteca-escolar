const { Autor, Livro } = require('../models');

module.exports = {
  async listar(req, res) {
    const autores = await Autor.findAll({
      include: [{ model: Livro, as: 'livros', attributes: ['id', 'titulo'], through: { attributes: [] } }],
      order: [['nome', 'ASC']],
    });
    res.render('autores/index', { autores });
  },

  formNovo(req, res) {
    res.render('autores/form', { a: null, erro: null });
  },

  async criar(req, res) {
    try {
      const { nome, nacionalidade } = req.body;
      await Autor.create({ nome, nacionalidade: nacionalidade || null });
      res.redirect('/autores');
    } catch (e) {
      res.status(400).render('autores/form', { a: null, erro: 'Dados inválidos' });
    }
  },

  async formEditar(req, res) {
    const a = await Autor.findByPk(req.params.id);
    if (!a) return res.status(404).send('Autor não encontrado');
    res.render('autores/form', { a, erro: null });
  },

  async atualizar(req, res) {
    const a = await Autor.findByPk(req.params.id);
    if (!a) return res.status(404).send('Autor não encontrado');
    try {
      a.nome = req.body.nome;
      a.nacionalidade = req.body.nacionalidade || null;
      await a.save();
      res.redirect('/autores');
    } catch (e) {
      res.status(400).render('autores/form', { a, erro: 'Dados inválidos' });
    }
  },

  // os vínculos em LivroAutor são removidos junto (os livros continuam existindo)
  async excluir(req, res) {
    const a = await Autor.findByPk(req.params.id);
    if (!a) return res.status(404).send('Autor não encontrado');
    await a.setLivros([]);
    await a.destroy();
    res.redirect('/autores');
  },
};
