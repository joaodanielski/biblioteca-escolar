const { Autor, Livro } = require('../../models');

const nomeValido = (n) => typeof n === 'string' && n.trim() !== '';

module.exports = {
  async listar(req, res) {
    const autores = await Autor.findAll({ order: [['nome', 'ASC']] });
    res.json(autores);
  },

  async buscar(req, res) {
    const a = await Autor.findByPk(req.params.id);
    if (!a) return res.status(404).json({ erro: 'Autor não encontrado' });
    res.json(a);
  },

  // relacionamento N:N: livros de um autor
  async livros(req, res) {
    const a = await Autor.findByPk(req.params.id);
    if (!a) return res.status(404).json({ erro: 'Autor não encontrado' });
    const livros = await a.getLivros({ joinTableAttributes: [], order: [['titulo', 'ASC']] });
    res.json(livros);
  },

  async criar(req, res) {
    const { nome, nacionalidade } = req.body;
    if (!nomeValido(nome)) return res.status(400).json({ erro: 'Campo obrigatório: nome' });
    const a = await Autor.create({ nome: nome.trim(), nacionalidade: nacionalidade || null });
    res.status(201).location(`/api/autores/${a.id}`).json(a);
  },

  async atualizar(req, res) {
    const a = await Autor.findByPk(req.params.id);
    if (!a) return res.status(404).json({ erro: 'Autor não encontrado' });
    const { nome, nacionalidade } = req.body;
    if (nome !== undefined && !nomeValido(nome)) {
      return res.status(400).json({ erro: 'Nome inválido' });
    }
    if (nome !== undefined) a.nome = nome.trim();
    if (nacionalidade !== undefined) a.nacionalidade = nacionalidade || null;
    await a.save();
    res.json(a);
  },

  // remove também os vínculos em LivroAutor (os livros continuam existindo)
  async excluir(req, res) {
    const a = await Autor.findByPk(req.params.id);
    if (!a) return res.status(404).json({ erro: 'Autor não encontrado' });
    await a.setLivros([]);
    await a.destroy();
    res.status(204).send();
  },
};
