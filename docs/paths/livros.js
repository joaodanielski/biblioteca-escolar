const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
  description: 'ID do livro',
};

const autorIdParam = {
  name: 'autorId',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
  description: 'ID do autor',
};

const AutorResumo = {
  type: 'object',
  properties: {
    id: { type: 'integer', example: 1 },
    nome: { type: 'string', example: 'Machado de Assis' },
  },
};

const Livro = {
  type: 'object',
  properties: {
    id: { type: 'integer', example: 1 },
    titulo: { type: 'string', example: 'Dom Casmurro' },
    anoPublicacao: { type: 'integer', nullable: true, example: 1899 },
    quantidade: { type: 'integer', example: 3, description: 'Exemplares disponíveis' },
    categoriaId: { type: 'integer', nullable: true, example: 1 },
    categoria: {
      type: 'object',
      nullable: true,
      properties: {
        id: { type: 'integer', example: 1 },
        nome: { type: 'string', example: 'Romance' },
      },
    },
    autores: { type: 'array', items: AutorResumo },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

const LivroInput = {
  type: 'object',
  required: ['titulo'],
  properties: {
    titulo: { type: 'string', example: 'Dom Casmurro' },
    anoPublicacao: { type: 'integer', nullable: true, example: 1899 },
    quantidade: { type: 'integer', minimum: 0, default: 1, example: 3 },
    categoriaId: { type: 'integer', nullable: true, example: 1 },
    autores: {
      type: 'array',
      items: { type: 'integer' },
      example: [1],
      description: 'IDs dos autores (relacionamento N:N)',
    },
  },
};

const LivroUpdate = {
  type: 'object',
  description: 'Todos os campos são opcionais. Se "autores" for enviado, substitui a lista inteira.',
  properties: LivroInput.properties,
};

const json = (schema) => ({ 'application/json': { schema } });
const r = (nome) => ({ $ref: `#/components/responses/${nome}` });
const erro = (description) => ({ description, content: json({ $ref: '#/components/schemas/Erro' }) });

module.exports = {
  '/api/livros': {
    get: {
      tags: ['Livros'],
      summary: 'Lista todos os livros com categoria e autores (qualquer usuário autenticado)',
      responses: {
        200: { description: 'Lista de livros', content: json({ type: 'array', items: Livro }) },
        401: r('NaoAutenticado'),
      },
    },
    post: {
      tags: ['Livros'],
      summary: 'Cria um livro (admin e bibliotecário)',
      requestBody: { required: true, content: json(LivroInput) },
      responses: {
        201: { description: 'Livro criado (header Location com a URL do recurso)', content: json(Livro) },
        400: erro('Dados inválidos, categoria ou autor inexistente'),
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
      },
    },
  },
  '/api/livros/{id}': {
    get: {
      tags: ['Livros'],
      summary: 'Busca um livro por ID (qualquer usuário autenticado)',
      parameters: [idParam],
      responses: {
        200: { description: 'Livro encontrado', content: json(Livro) },
        401: r('NaoAutenticado'),
        404: r('NaoEncontrado'),
      },
    },
    put: {
      tags: ['Livros'],
      summary: 'Atualiza um livro (admin e bibliotecário)',
      parameters: [idParam],
      requestBody: { required: true, content: json(LivroUpdate) },
      responses: {
        200: { description: 'Livro atualizado', content: json(Livro) },
        400: erro('Dados inválidos, categoria ou autor inexistente'),
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        404: r('NaoEncontrado'),
      },
    },
    delete: {
      tags: ['Livros'],
      summary: 'Exclui um livro (admin e bibliotecário). Não é possível com empréstimos em aberto.',
      parameters: [idParam],
      responses: {
        204: { description: 'Livro excluído (sem corpo)' },
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        404: r('NaoEncontrado'),
        409: erro('Livro possui empréstimos em aberto'),
      },
    },
  },
  '/api/livros/{id}/autores': {
    get: {
      tags: ['Livros'],
      summary: 'Lista os autores de um livro (relacionamento N:N)',
      parameters: [idParam],
      responses: {
        200: { description: 'Autores do livro', content: json({ type: 'array', items: AutorResumo }) },
        401: r('NaoAutenticado'),
        404: r('NaoEncontrado'),
      },
    },
    post: {
      tags: ['Livros'],
      summary: 'Vincula um autor ao livro (admin e bibliotecário)',
      parameters: [idParam],
      requestBody: {
        required: true,
        content: json({
          type: 'object',
          required: ['autorId'],
          properties: { autorId: { type: 'integer', example: 2 } },
        }),
      },
      responses: {
        201: { description: 'Autor vinculado; devolve a lista atualizada de autores', content: json({ type: 'array', items: AutorResumo }) },
        400: r('DadosInvalidos'),
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        404: erro('Livro ou autor não encontrado'),
        409: erro('Autor já vinculado a este livro'),
      },
    },
  },
  '/api/livros/{id}/autores/{autorId}': {
    delete: {
      tags: ['Livros'],
      summary: 'Remove o vínculo entre o livro e o autor (admin e bibliotecário)',
      parameters: [idParam, autorIdParam],
      responses: {
        204: { description: 'Vínculo removido (sem corpo)' },
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        404: erro('Livro não encontrado ou autor não vinculado'),
      },
    },
  },
};
