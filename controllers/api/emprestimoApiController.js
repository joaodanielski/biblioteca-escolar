const { Emprestimo, Usuario, Livro } = require('../../models');

const incluir = [
  { model: Usuario, as: 'usuario', attributes: ['id', 'nome'] },
  { model: Livro, as: 'livro', attributes: ['id', 'titulo'] },
];

const dataValida = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(new Date(d));

module.exports = {
  // gestão: todos os empréstimos
  async listar(req, res) {
    const emprestimos = await Emprestimo.findAll({
      include: incluir,
      order: [['dataEmprestimo', 'DESC']],
    });
    res.json(emprestimos);
  },

  // qualquer usuário autenticado: só os próprios (filtro pelo id do token)
  async meus(req, res) {
    const emprestimos = await Emprestimo.findAll({
      where: { usuarioId: req.usuario.id },
      include: incluir,
      order: [['dataEmprestimo', 'DESC']],
    });
    res.json(emprestimos);
  },

  async buscar(req, res) {
    const e = await Emprestimo.findByPk(req.params.id, { include: incluir });
    if (!e) return res.status(404).json({ erro: 'Empréstimo não encontrado' });
    res.json(e);
  },

  async criar(req, res) {
    const { usuarioId, livroId, dataDevolucaoPrevista } = req.body;
    if (!usuarioId || !livroId || !dataValida(dataDevolucaoPrevista)) {
      return res.status(400).json({
        erro: 'Campos obrigatórios: usuarioId, livroId, dataDevolucaoPrevista (AAAA-MM-DD)',
      });
    }

    const usuario = await Usuario.findByPk(usuarioId);
    const livro = await Livro.findByPk(livroId);
    if (!usuario || !livro) {
      return res.status(400).json({ erro: 'Usuário ou livro inexistente' });
    }
    if (livro.quantidade < 1) {
      return res.status(409).json({ erro: 'Livro indisponível' });
    }

    const e = await Emprestimo.create({ usuarioId, livroId, dataDevolucaoPrevista });
    await livro.update({ quantidade: livro.quantidade - 1 });

    const criado = await Emprestimo.findByPk(e.id, { include: incluir });
    res.status(201).location(`/api/emprestimos/${e.id}`).json(criado);
  },

  // só a data prevista pode ser alterada
  async atualizar(req, res) {
    const e = await Emprestimo.findByPk(req.params.id);
    if (!e) return res.status(404).json({ erro: 'Empréstimo não encontrado' });

    const { dataDevolucaoPrevista } = req.body;
    if (!dataValida(dataDevolucaoPrevista)) {
      return res.status(400).json({ erro: 'dataDevolucaoPrevista inválida (AAAA-MM-DD)' });
    }

    e.dataDevolucaoPrevista = dataDevolucaoPrevista;
    await e.save();
    res.json(await Emprestimo.findByPk(e.id, { include: incluir }));
  },

  async devolver(req, res) {
    const e = await Emprestimo.findByPk(req.params.id);
    if (!e) return res.status(404).json({ erro: 'Empréstimo não encontrado' });
    if (e.dataDevolucao) {
      return res.status(409).json({ erro: 'Empréstimo já devolvido' });
    }

    e.dataDevolucao = new Date();
    await e.save();
    await Livro.increment('quantidade', { where: { id: e.livroId } });
    res.json(await Emprestimo.findByPk(e.id, { include: incluir }));
  },

  async excluir(req, res) {
    const e = await Emprestimo.findByPk(req.params.id);
    if (!e) return res.status(404).json({ erro: 'Empréstimo não encontrado' });

    // se ainda não foi devolvido, o livro volta para o estoque
    if (!e.dataDevolucao) {
      await Livro.increment('quantidade', { where: { id: e.livroId } });
    }
    await e.destroy();
    res.status(204).send();
  },
};