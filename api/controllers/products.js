const Product = require('../models/product');
const mongoose = require('mongoose');

exports.get_all_products = (req, res, next) => {
    Product.find()
    .select("name price _id, productImage")
    .exec()
    .then(docs => {
        const response = {
            count: docs.length,
            products: docs.map(doc => {
                return {
                    name: doc.name,
                    price: doc.price,
                    productImage: doc.productImage,
                    _id: doc._id,
                    request: {
                        type: 'GET',
                        url: 'http://localhost:3000/products/' + doc._id
                    }
                }
            })
        }
        res.status(200).json(response)
    })
    .catch(err => res.status(500).json({error: err}))
}

exports.create_product = (req, res, next) => {
    console.log("file", req.file)
    const product = new Product({
        _id: new mongoose.Types.ObjectId(),
        name: req.body.name,
        price: req.body.price,
        productImage: req.file.path
    });
    product.save()
    .then(result => {
        console.log(result);
        res.status(201).json({
            message: 'Created product successfully',
            product: result
        })
    })
    .catch(err => {
        console.log(err)
        res.status(500).json({error: err})
});
}

exports.get_product_by_id = (req, res, next) => {
    const id = req.params.productId;
    Product.findById(id)
    .then(doc => {
        if (doc) {
            res.status(200).json(doc);
        } else {
            res.status(404).json({message: 'No valid entry found for provided ID'})
        }
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({error: err})
    })
}

exports.update_product = (req, res, next) => {
    const id = req.params.productId;
    const updateOperations = {};
    for (const ops of req.body) {
        updateOperations[ops.propName] = ops.value;
    }
    Product.updateOne({_id: id}, {$set: updateOperations})
    .exec()
    .then(result => {
        res.status(200).json(result)
    })
    .catch(err => res.status(500).json({error: err}))
}

exports.delete_product = (req, res, next) => {
    const id = req.params.productId;
    Product.deleteOne({ _id: id })
    .exec()
    .then(result => {
        res.status(200).json(result);
    })
    .catch(err => {
        res.status(500).json({ error: err });
    });
}