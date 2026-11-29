const { Op } = require('sequelize');
const { Emprestimo, Usuario, Livro } = require('../models');

const incluir = [
  { model: Usuario, as: 'usuario', attributes: ['id', 'nome'] },
  { model: Livro, as: 'livro', attributes: ['id', 'titulo'] },
];

// listas usadas no formulário de novo empréstimo
async function dadosForm() {
  const usuarios = await Usuario.findAll({ order: [['nome', 'ASC']] });
  const livros = await Livro.findAll({
    where: { quantidade: { [Op.gt]: 0 } }, // só livros disponíveis
    order: [['titulo', 'ASC']],
  });
  return { usuarios, livros };
}

module.exports = {
  // gestão: todos os empréstimos
  async listar(req, res) {
    const emprestimos = await Emprestimo.findAll({
      include: incluir,
      order: [['dataEmprestimo', 'DESC']],
    });
    res.render('emprestimos/index', { emprestimos });
  },

  // "meus empréstimos": filtra pelo usuário logado (escopo dos dados, não checagem de perfil)
  async meus(req, res) {
    const emprestimos = await Emprestimo.findAll({
      where: { usuarioId: req.session.usuario.id },
      include: incluir,
      order: [['dataEmprestimo', 'DESC']],
    });
    res.render('emprestimos/meus', { emprestimos });
  },

  async formNovo(req, res) {
    res.render('emprestimos/form', { ...(await dadosForm()), erro: null });
  },

  async criar(req, res) {
    const { usuarioId, livroId, dataDevolucaoPrevista } = req.body;
    try {
      const livro = await Livro.findByPk(livroId);
      if (!livro || livro.quantidade < 1) throw new Error('indisponivel');

      await Emprestimo.create({ usuarioId, livroId, dataDevolucaoPrevista });
      await livro.update({ quantidade: livro.quantidade - 1 });
      res.redirect('/emprestimos');
    } catch (e) {
      res.status(400).render('emprestimos/form', {
        ...(await dadosForm()),
        erro: 'Dados inválidos ou livro indisponível',
      });
    }
  },

  async formEditar(req, res) {
    const e = await Emprestimo.findByPk(req.params.id, { include: incluir });
    if (!e) return res.status(404).send('Empréstimo não encontrado');
    res.render('emprestimos/editar', { e, erro: null });
  },

  // só a data prevista pode ser alterada
  async atualizar(req, res) {
    const e = await Emprestimo.findByPk(req.params.id, { include: incluir });
    if (!e) return res.status(404).send('Empréstimo não encontrado');
    try {
      e.dataDevolucaoPrevista = req.body.dataDevolucaoPrevista;
      await e.save();
      res.redirect('/emprestimos');
    } catch (err) {
      res.status(400).render('emprestimos/editar', { e, erro: 'Data inválida' });
    }
  },

  async devolver(req, res) {
    const e = await Emprestimo.findByPk(req.params.id);
    if (!e) return res.status(404).send('Empréstimo não encontrado');
    if (!e.dataDevolucao) {
      e.dataDevolucao = new Date();
      await e.save();
      await Livro.increment('quantidade', { where: { id: e.livroId } });
    }
    res.redirect('/emprestimos');
  },

  async excluir(req, res) {
    const e = await Emprestimo.findByPk(req.params.id);
    if (!e) return res.status(404).send('Empréstimo não encontrado');
    // se ainda não foi devolvido, o livro volta para o estoque
    if (!e.dataDevolucao) {
      await Livro.increment('quantidade', { where: { id: e.livroId } });
    }
    await e.destroy();
    res.redirect('/emprestimos');
  },
};