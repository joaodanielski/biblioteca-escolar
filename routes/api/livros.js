const express = require('express');
const router = express.Router();
const { autenticadoApi, permitirApi } = require('../../middlewares/apiAuth');
const c = require('../../controllers/api/livroApiController');

router.use(autenticadoApi);

// consulta: qualquer usuário autenticado
router.get('/', c.listar);
router.get('/:id', c.buscar);
router.get('/:id/autores', c.listarAutores);

// gestão do acervo: admin e bibliotecário
const gestao = permitirApi('admin', 'bibliotecario');
router.post('/', gestao, c.criar);
router.put('/:id', gestao, c.atualizar);
router.delete('/:id', gestao, c.excluir);
router.post('/:id/autores', gestao, c.adicionarAutor);
router.delete('/:id/autores/:autorId', gestao, c.removerAutor);

module.exports = router;
