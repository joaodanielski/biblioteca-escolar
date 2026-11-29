const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
  description: 'ID do empréstimo',
};

const Emprestimo = {
  type: 'object',
  properties: {
    id: { type: 'integer', example: 1 },
    dataEmprestimo: { type: 'string', format: 'date', example: '2026-11-29' },
    dataDevolucaoPrevista: { type: 'string', format: 'date', example: '2026-12-20' },
    dataDevolucao: { type: 'string', format: 'date', nullable: true, example: null },
    usuarioId: { type: 'integer', example: 3 },
    livroId: { type: 'integer', example: 1 },
    usuario: {
      type: 'object',
      properties: {
        id: { type: 'integer', example: 3 },
        nome: { type: 'string', example: 'Aluno' },
      },
    },
    livro: {
      type: 'object',
      properties: {
        id: { type: 'integer', example: 1 },
        titulo: { type: 'string', example: 'Dom Casmurro' },
      },
    },
  },
};

const EmprestimoInput = {
  type: 'object',
  required: ['usuarioId', 'livroId', 'dataDevolucaoPrevista'],
  properties: {
    usuarioId: { type: 'integer', example: 3 },
    livroId: { type: 'integer', example: 1 },
    dataDevolucaoPrevista: { type: 'string', format: 'date', example: '2026-12-20' },
  },
};

const EmprestimoUpdate = {
  type: 'object',
  required: ['dataDevolucaoPrevista'],
  description: 'Só a data de devolução prevista pode ser alterada.',
  properties: {
    dataDevolucaoPrevista: { type: 'string', format: 'date', example: '2026-12-31' },
  },
};

const json = (schema) => ({ 'application/json': { schema } });

module.exports = {
  '/api/emprestimos': {
    get: {
      tags: ['Empréstimos'],
      summary: 'Lista todos os empréstimos (admin e bibliotecário)',
      responses: {
        200: {
          description: 'Lista de empréstimos',
          content: json({ type: 'array', items: Emprestimo }),
        },
        401: { $ref: '#/components/responses/NaoAutenticado' },
        403: { $ref: '#/components/responses/SemPermissao' },
      },
    },
    post: {
      tags: ['Empréstimos'],
      summary: 'Cria um empréstimo (admin e bibliotecário). Diminui em 1 a quantidade do livro.',
      requestBody: { required: true, content: json(EmprestimoInput) },
      responses: {
        201: {
          description: 'Empréstimo criado (header Location com a URL do recurso)',
          content: json(Emprestimo),
        },
        400: { $ref: '#/components/responses/DadosInvalidos' },
        401: { $ref: '#/components/responses/NaoAutenticado' },
        403: { $ref: '#/components/responses/SemPermissao' },
        409: {
          description: 'Livro indisponível (quantidade zerada)',
          content: json({ $ref: '#/components/schemas/Erro' }),
        },
      },
    },
  },

  '/api/emprestimos/meus': {
    get: {
      tags: ['Empréstimos'],
      summary: 'Lista os empréstimos do usuário autenticado (qualquer perfil)',
      responses: {
        200: {
          description: 'Empréstimos do usuário dono do token',
          content: json({ type: 'array', items: Emprestimo }),
        },
        401: { $ref: '#/components/responses/NaoAutenticado' },
      },
    },
  },

  '/api/emprestimos/{id}': {
    get: {
      tags: ['Empréstimos'],
      summary: 'Busca um empréstimo por ID (admin e bibliotecário)',
      parameters: [idParam],
      responses: {
        200: { description: 'Empréstimo encontrado', content: json(Emprestimo) },
        401: { $ref: '#/components/responses/NaoAutenticado' },
        403: { $ref: '#/components/responses/SemPermissao' },
        404: { $ref: '#/components/responses/NaoEncontrado' },
      },
    },
    put: {
      tags: ['Empréstimos'],
      summary: 'Altera a data de devolução prevista (admin e bibliotecário)',
      parameters: [idParam],
      requestBody: { required: true, content: json(EmprestimoUpdate) },
      responses: {
        200: { description: 'Empréstimo atualizado', content: json(Emprestimo) },
        400: { $ref: '#/components/responses/DadosInvalidos' },
        401: { $ref: '#/components/responses/NaoAutenticado' },
        403: { $ref: '#/components/responses/SemPermissao' },
        404: { $ref: '#/components/responses/NaoEncontrado' },
      },
    },
    delete: {
      tags: ['Empréstimos'],
      summary: 'Exclui um empréstimo (admin e bibliotecário). Se não devolvido, o livro volta ao estoque.',
      parameters: [idParam],
      responses: {
        204: { description: 'Empréstimo excluído (sem corpo)' },
        401: { $ref: '#/components/responses/NaoAutenticado' },
        403: { $ref: '#/components/responses/SemPermissao' },
        404: { $ref: '#/components/responses/NaoEncontrado' },
      },
    },
  },

  '/api/emprestimos/{id}/devolver': {
    post: {
      tags: ['Empréstimos'],
      summary: 'Registra a devolução (admin e bibliotecário). Aumenta em 1 a quantidade do livro.',
      parameters: [idParam],
      responses: {
        200: { description: 'Devolução registrada', content: json(Emprestimo) },
        401: { $ref: '#/components/responses/NaoAutenticado' },
        403: { $ref: '#/components/responses/SemPermissao' },
        404: { $ref: '#/components/responses/NaoEncontrado' },
        409: {
          description: 'Empréstimo já devolvido',
          content: json({ $ref: '#/components/schemas/Erro' }),
        },
      },
    },
  },
};