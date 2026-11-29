const express = require('express');
const router = express.Router();
const { autenticado, permitir } = require('../middlewares/auth');
const c = require('../controllers/emprestimoController');

router.use(autenticado);

// qualquer usuário logado vê os próprios empréstimos
// (fica antes de '/:id' para não ser confundida com um id)
router.get('/meus', c.meus);

// gestão: admin e bibliotecário
const gestao = permitir('admin', 'bibliotecario');
router.get('/', gestao, c.listar);
router.get('/novo', gestao, c.formNovo);
router.post('/', gestao, c.criar);
router.get('/:id/editar', gestao, c.formEditar);
router.put('/:id', gestao, c.atualizar);
router.post('/:id/devolver', gestao, c.devolver);
router.delete('/:id', gestao, c.excluir);

module.exports = router;