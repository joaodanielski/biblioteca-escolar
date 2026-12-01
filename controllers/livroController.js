const { Livro, Autor, Categoria, Emprestimo } = require('../models');

const incluir = [
  { model: Categoria, as: 'categoria', attributes: ['id', 'nome'] },
  { model: Autor, as: 'autores', attributes: ['id', 'nome'], through: { attributes: [] } },
];

// listas usadas no formulário (select de categoria e select múltiplo de autores)
async function dadosForm() {
  const categorias = await Categoria.findAll({ order: [['nome', 'ASC']] });
  const autores = await Autor.findAll({ order: [['nome', 'ASC']] });
  return { categorias, autores };
}

// o select múltiplo manda: nada, um valor (string) ou vários (array)
function idsAutores(valor) {
  if (!valor) return [];
  return [].concat(valor).map(Number).filter(Boolean);
}

// lê e valida os campos do formulário
function lerCampos(body) {
  const titulo = (body.titulo || '').trim();
  const anoPublicacao = body.anoPublicacao ? Number(body.anoPublicacao) : null;
  const quantidade = Number(body.quantidade);
  const categoriaId = body.categoriaId ? Number(body.categoriaId) : null;

  if (!titulo) throw new Error('Informe o título');
  if (anoPublicacao !== null && !Number.isInteger(anoPublicacao)) throw new Error('Ano inválido');
  if (!Number.isInteger(quantidade) || quantidade < 0) throw new Error('Quantidade inválida');

  return { titulo, anoPublicacao, quantidade, categoriaId };
}

module.exports = {
  // consulta: qualquer usuário logado
  async listar(req, res) {
    const livros = await Livro.findAll({ include: incluir, order: [['titulo', 'ASC']] });
    res.render('livros/index', { livros });
  },

  async formNovo(req, res) {
    res.render('livros/form', { l: null, selecionados: [], ...(await dadosForm()), erro: null });
  },

  async criar(req, res) {
    const autores = idsAutores(req.body.autores);
    try {
      const livro = await Livro.create(lerCampos(req.body));
      await livro.setAutores(autores); // grava o N:N em LivroAutor
      res.redirect('/livros');
    } catch (e) {
      res.status(400).render('livros/form', {
        l: null, selecionados: autores, ...(await dadosForm()),
        erro: e.message || 'Dados inválidos',
      });
    }
  },

  async formEditar(req, res) {
    const l = await Livro.findByPk(req.params.id, { include: incluir });
    if (!l) return res.status(404).send('Livro não encontrado');
    const selecionados = l.autores.map((a) => a.id);
    res.render('livros/form', { l, selecionados, ...(await dadosForm()), erro: null });
  },

  async atualizar(req, res) {
    const l = await Livro.findByPk(req.params.id);
    if (!l) return res.status(404).send('Livro não encontrado');
    const autores = idsAutores(req.body.autores);
    try {
      await l.update(lerCampos(req.body));
      await l.setAutores(autores);
      res.redirect('/livros');
    } catch (e) {
      res.status(400).render('livros/form', {
        l, selecionados: autores, ...(await dadosForm()),
        erro: e.message || 'Dados inválidos',
      });
    }
  },

  async excluir(req, res) {
    const l = await Livro.findByPk(req.params.id);
    if (!l) return res.status(404).send('Livro não encontrado');
    const emAberto = await Emprestimo.count({ where: { livroId: l.id, dataDevolucao: null } });
    if (emAberto > 0) {
      return res.status(400).send('Este livro tem empréstimos em aberto. Registre a devolução antes.');
    }
    await l.setAutores([]);
    await l.destroy();
    res.redirect('/livros');
  },
};
