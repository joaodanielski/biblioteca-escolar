const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
  description: 'ID do autor',
};

const Autor = {
  type: 'object',
  properties: {
    id: { type: 'integer', example: 1 },
    nome: { type: 'string', example: 'Machado de Assis' },
    nacionalidade: { type: 'string', nullable: true, example: 'Brasileira' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

const AutorInput = {
  type: 'object',
  required: ['nome'],
  properties: {
    nome: { type: 'string', example: 'Machado de Assis' },
    nacionalidade: { type: 'string', example: 'Brasileira' },
  },
};

const AutorUpdate = {
  type: 'object',
  description: 'Todos os campos são opcionais.',
  properties: {
    nome: { type: 'string', example: 'Machado de Assis' },
    nacionalidade: { type: 'string', nullable: true, example: 'Brasileira' },
  },
};

const LivroSimples = {
  type: 'object',
  properties: {
    id: { type: 'integer', example: 1 },
    titulo: { type: 'string', example: 'Dom Casmurro' },
    anoPublicacao: { type: 'integer', nullable: true, example: 1899 },
    quantidade: { type: 'integer', example: 3 },
    categoriaId: { type: 'integer', nullable: true, example: 1 },
  },
};

const json = (schema) => ({ 'application/json': { schema } });
const r = (nome) => ({ $ref: `#/components/responses/${nome}` });

module.exports = {
  '/api/autores': {
    get: {
      tags: ['Autores'],
      summary: 'Lista todos os autores (qualquer usuário autenticado)',
      responses: {
        200: { description: 'Lista de autores', content: json({ type: 'array', items: Autor }) },
        401: r('NaoAutenticado'),
      },
    },
    post: {
      tags: ['Autores'],
      summary: 'Cria um autor (admin e bibliotecário)',
      requestBody: { required: true, content: json(AutorInput) },
      responses: {
        201: { description: 'Autor criado (header Location com a URL do recurso)', content: json(Autor) },
        400: r('DadosInvalidos'),
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
      },
    },
  },
  '/api/autores/{id}': {
    get: {
      tags: ['Autores'],
      summary: 'Busca um autor por ID (qualquer usuário autenticado)',
      parameters: [idParam],
      responses: {
        200: { description: 'Autor encontrado', content: json(Autor) },
        401: r('NaoAutenticado'),
        404: r('NaoEncontrado'),
      },
    },
    put: {
      tags: ['Autores'],
      summary: 'Atualiza um autor (admin e bibliotecário)',
      parameters: [idParam],
      requestBody: { required: true, content: json(AutorUpdate) },
      responses: {
        200: { description: 'Autor atualizado', content: json(Autor) },
        400: r('DadosInvalidos'),
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        404: r('NaoEncontrado'),
      },
    },
    delete: {
      tags: ['Autores'],
      summary: 'Exclui um autor (admin e bibliotecário). Os vínculos com livros são removidos; os livros continuam.',
      parameters: [idParam],
      responses: {
        204: { description: 'Autor excluído (sem corpo)' },
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        404: r('NaoEncontrado'),
      },
    },
  },
  '/api/autores/{id}/livros': {
    get: {
      tags: ['Autores'],
      summary: 'Lista os livros de um autor (relacionamento N:N)',
      parameters: [idParam],
      responses: {
        200: { description: 'Livros do autor', content: json({ type: 'array', items: LivroSimples }) },
        401: r('NaoAutenticado'),
        404: r('NaoEncontrado'),
      },
    },
  },
};
