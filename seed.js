const bcrypt = require('bcrypt');
const { Usuario, Categoria, Autor, Livro } = require('./models');

async function seed() {
  // 1. Usuários
  const senhaHash = await bcrypt.hash('123456', 10);
  const usuariosData = [
    { nome: 'Admin', email: 'admin@biblioteca.com', perfil: 'admin' },
    { nome: 'Bibliotecário', email: 'biblio@biblioteca.com', perfil: 'bibliotecario' },
    { nome: 'Aluno', email: 'aluno@biblioteca.com', perfil: 'aluno' },
    { nome: 'Mariana Souza', email: 'mariana@biblioteca.com', perfil: 'aluno' },
  ];

  for (const u of usuariosData) {
    await Usuario.findOrCreate({
      where: { email: u.email },
      defaults: { ...u, senha: senhaHash },
    });
  }

  // 2. Categorias
  const nomesCategorias = [
    'Ficção Científica',
    'Literatura Brasileira',
    'Tecnologia e Programação',
    'Fantasia',
    'Distopia',
    'História e Sociedade',
  ];

  const categorias = {};
  for (const nome of nomesCategorias) {
    const [cat] = await Categoria.findOrCreate({ where: { nome } });
    categorias[nome] = cat;
  }

  // 3. Autores
  const autoresData = [
    { nome: 'George Orwell', nacionalidade: 'Britânica' },
    { nome: 'Machado de Assis', nacionalidade: 'Brasileira' },
    { nome: 'Isaac Asimov', nacionalidade: 'Russa / Americana' },
    { nome: 'Robert C. Martin', nacionalidade: 'Americana' },
    { nome: 'J.R.R. Tolkien', nacionalidade: 'Britânica' },
    { nome: 'Clarice Lispector', nacionalidade: 'Brasileira' },
    { nome: 'Andrew Hunt', nacionalidade: 'Americana' },
    { nome: 'David Thomas', nacionalidade: 'Britânica' },
    { nome: 'Yuval Noah Harari', nacionalidade: 'Israelense' },
    { nome: 'Aldous Huxley', nacionalidade: 'Britânica' },
  ];

  const autores = {};
  for (const a of autoresData) {
    const [autor] = await Autor.findOrCreate({
      where: { nome: a.nome },
      defaults: { nacionalidade: a.nacionalidade },
    });
    autores[a.nome] = autor;
  }

  // 4. Livros
  const livrosData = [
    {
      titulo: '1984',
      anoPublicacao: 1949,
      quantidade: 5,
      categoriaId: categorias['Distopia'].id,
      autoresNomes: ['George Orwell'],
    },
    {
      titulo: 'A Revolução dos Bichos',
      anoPublicacao: 1945,
      quantidade: 4,
      categoriaId: categorias['Distopia'].id,
      autoresNomes: ['George Orwell'],
    },
    {
      titulo: 'Admirável Mundo Novo',
      anoPublicacao: 1932,
      quantidade: 3,
      categoriaId: categorias['Distopia'].id,
      autoresNomes: ['Aldous Huxley'],
    },
    {
      titulo: 'Dom Casmurro',
      anoPublicacao: 1899,
      quantidade: 6,
      categoriaId: categorias['Literatura Brasileira'].id,
      autoresNomes: ['Machado de Assis'],
    },
    {
      titulo: 'A Hora da Estrela',
      anoPublicacao: 1977,
      quantidade: 4,
      categoriaId: categorias['Literatura Brasileira'].id,
      autoresNomes: ['Clarice Lispector'],
    },
    {
      titulo: 'Fundação',
      anoPublicacao: 1951,
      quantidade: 3,
      categoriaId: categorias['Ficção Científica'].id,
      autoresNomes: ['Isaac Asimov'],
    },
    {
      titulo: 'Eu, Robô',
      anoPublicacao: 1950,
      quantidade: 2,
      categoriaId: categorias['Ficção Científica'].id,
      autoresNomes: ['Isaac Asimov'],
    },
    {
      titulo: 'Código Limpo',
      anoPublicacao: 2008,
      quantidade: 5,
      categoriaId: categorias['Tecnologia e Programação'].id,
      autoresNomes: ['Robert C. Martin'],
    },
    {
      titulo: 'O Programador Pragmático',
      anoPublicacao: 1999,
      quantidade: 3,
      categoriaId: categorias['Tecnologia e Programação'].id,
      autoresNomes: ['Andrew Hunt', 'David Thomas'], // Testa relação N:N com 2 autores
    },
    {
      titulo: 'O Senhor dos Anéis: A Sociedade do Anel',
      anoPublicacao: 1954,
      quantidade: 2,
      categoriaId: categorias['Fantasia'].id,
      autoresNomes: ['J.R.R. Tolkien'],
    },
    {
      titulo: 'Sapiens: Uma Breve História da Humanidade',
      anoPublicacao: 2011,
      quantidade: 4,
      categoriaId: categorias['História e Sociedade'].id,
      autoresNomes: ['Yuval Noah Harari'],
    },
  ];

  for (const item of livrosData) {
    const { autoresNomes, ...dadosLivro } = item;
    const [livro, criado] = await Livro.findOrCreate({
      where: { titulo: dadosLivro.titulo },
      defaults: dadosLivro,
    });

    if (criado) {
      const instanciasAutores = autoresNomes.map((nome) => autores[nome]);
      await livro.setAutores(instanciasAutores);
    }
  }

  console.log('Seed concluído com usuários, categorias, autores e livros.');
}

module.exports = seed;