const express = require('express');
const router = express.Router();
const { autenticadoApi, permitirApi } = require('../../middlewares/apiAuth');
const c = require('../../controllers/api/emprestimoApiController');

router.use(autenticadoApi);

// qualquer usuário autenticado vê os próprios empréstimos
// (fica antes de '/:id' para não ser confundida com um id)
router.get('/meus', c.meus);

// gestão: admin e bibliotecário
const gestao = permitirApi('admin', 'bibliotecario');
router.get('/', gestao, c.listar);
router.get('/:id', gestao, c.buscar);
router.post('/', gestao, c.criar);
router.put('/:id', gestao, c.atualizar);
router.post('/:id/devolver', gestao, c.devolver);
router.delete('/:id', gestao, c.excluir);

module.exports = router;