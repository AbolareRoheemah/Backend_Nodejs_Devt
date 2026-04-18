const express = require('express');
const router = express.Router();
const multer = require('multer');
const checkAuth = require('../middleware/check-auth');
const ProductControllers = require('../controllers/products')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, new Date().toISOString() + file.originalname)
    }
})

const fileFilter = (req, file, cd) => {
    if(file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
        // accept the file
        cb(null, true)
    } else {
        // reject the file
        cb(null, false)
    }
}

const upload = multer({storage: storage, limits: {
    fileSize: 1024 * 1024 * 5,
    fileFilter
}})

router.get('/', ProductControllers.get_all_products)

router.post('/', checkAuth, upload.single('productImage'), ProductControllers.create_product)

router.get('/:productId', ProductControllers.get_product_by_id)

router.patch('/:productId', checkAuth, ProductControllers.update_product)

router.delete('/:productId', checkAuth, ProductControllers.delete_product);

module.exports = router;