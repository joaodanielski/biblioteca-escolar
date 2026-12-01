const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
  description: 'ID da categoria',
};

const Categoria = {
  type: 'object',
  properties: {
    id: { type: 'integer', example: 1 },
    nome: { type: 'string', example: 'Romance' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

const CategoriaInput = {
  type: 'object',
  required: ['nome'],
  properties: { nome: { type: 'string', example: 'Romance' } },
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
  '/api/categorias': {
    get: {
      tags: ['Categorias'],
      summary: 'Lista todas as categorias (qualquer usuário autenticado)',
      responses: {
        200: { description: 'Lista de categorias', content: json({ type: 'array', items: Categoria }) },
        401: r('NaoAutenticado'),
      },
    },
    post: {
      tags: ['Categorias'],
      summary: 'Cria uma categoria (admin e bibliotecário)',
      requestBody: { required: true, content: json(CategoriaInput) },
      responses: {
        201: { description: 'Categoria criada (header Location com a URL do recurso)', content: json(Categoria) },
        400: r('DadosInvalidos'),
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        409: r('Conflito'),
      },
    },
  },
  '/api/categorias/{id}': {
    get: {
      tags: ['Categorias'],
      summary: 'Busca uma categoria por ID (qualquer usuário autenticado)',
      parameters: [idParam],
      responses: {
        200: { description: 'Categoria encontrada', content: json(Categoria) },
        401: r('NaoAutenticado'),
        404: r('NaoEncontrado'),
      },
    },
    put: {
      tags: ['Categorias'],
      summary: 'Atualiza uma categoria (admin e bibliotecário)',
      parameters: [idParam],
      requestBody: { required: true, content: json(CategoriaInput) },
      responses: {
        200: { description: 'Categoria atualizada', content: json(Categoria) },
        400: r('DadosInvalidos'),
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        404: r('NaoEncontrado'),
        409: r('Conflito'),
      },
    },
    delete: {
      tags: ['Categorias'],
      summary: 'Exclui uma categoria (admin e bibliotecário). Só é possível se não tiver livros.',
      parameters: [idParam],
      responses: {
        204: { description: 'Categoria excluída (sem corpo)' },
        401: r('NaoAutenticado'),
        403: r('SemPermissao'),
        404: r('NaoEncontrado'),
        409: { description: 'Categoria possui livros vinculados', content: json({ $ref: '#/components/schemas/Erro' }) },
      },
    },
  },
  '/api/categorias/{id}/livros': {
    get: {
      tags: ['Categorias'],
      summary: 'Lista os livros de uma categoria (relacionamento 1:N)',
      parameters: [idParam],
      responses: {
        200: { description: 'Livros da categoria', content: json({ type: 'array', items: LivroSimples }) },
        401: r('NaoAutenticado'),
        404: r('NaoEncontrado'),
      },
    },
  },
};
