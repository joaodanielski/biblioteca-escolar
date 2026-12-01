const express = require('express');
const router = express.Router();
const { autenticado, permitir } = require('../middlewares/auth');
const c = require('../controllers/categoriaController');

// todas as rotas deste arquivo: admin e bibliotecário
router.use(autenticado, permitir('admin', 'bibliotecario'));

router.get('/', c.listar);
router.get('/novo', c.formNovo);
router.post('/', c.criar);
router.get('/:id/livros', c.livros);
router.get('/:id/editar', c.formEditar);
router.put('/:id', c.atualizar);
router.delete('/:id', c.excluir);

module.exports = router;
