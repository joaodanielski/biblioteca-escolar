const express = require('express');
const router = express.Router();
const authApi = require('../../controllers/api/authApiController');

router.post('/login', authApi.login);            // pública
router.use('/usuarios', require('./usuarios'));

router.use('/livros', require('./livros'));
router.use('/autores', require('./autores'));
router.use('/categorias', require('./categorias'));
router.use('/emprestimos', require('./emprestimos'));

module.exports = router;