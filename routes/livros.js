const express = require('express');
const router = express.Router();
const { autenticado, permitir } = require('../middlewares/auth');
const c = require('../controllers/livroController');

router.use(autenticado);

// consulta: qualquer usuário logado (inclusive aluno)
router.get('/', c.listar);

// gestão do acervo: admin e bibliotecário
const gestao = permitir('admin', 'bibliotecario');
router.get('/novo', gestao, c.formNovo);
router.post('/', gestao, c.criar);
router.get('/:id/editar', gestao, c.formEditar);
router.put('/:id', gestao, c.atualizar);
router.delete('/:id', gestao, c.excluir);

module.exports = router;
