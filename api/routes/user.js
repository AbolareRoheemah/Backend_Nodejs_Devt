const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const User = require("../models/user")

router.get('/', (req, res, next) => {
    User.find()
    .exec()
    .then(users => {
        res.status(200).json({
            message: 'Users fetched',
            count: users.length,
            users
        })
    })
    .catch(err => {
        res.status(500).json({error: err})
    })
})

router.post('/signup', (req, res, next) => {
    User.find({email: req.body.email})
    .exec()
    .then(user => {
        if (user.length >= 1) {
            return res.status(409).json({
                message: "Email already exists"
            })
        } else {
            bcrypt.hash(req.body.password, 10, (err, hash) => {
                if(err) {
                    return res.status(500).json({error: err})
                } else {
                    const user = new User({
                        _id: new mongoose.Types.ObjectId(),
                        email: req.body.email,
                        password: hash,
                    })
                    user.save()
                    .then(result => {
                        res.status(201).json({
                            message: 'User created',
                            user: {
                                _id: result._id,
                                email: result.email
                            }
                        })
                    })
                    .catch(err => {
                        res.status(500).json({error: err})
                    })
                }
            })
        }
    })
})

router.post('/login', (req, res, next) => {
    console.log('logg', process.env.JWT_KEY)
    User.find({email: req.body.email})
    .exec()
    .then(user => {
        if(user.length < 1) {
            return res.status(401).json({
                message: 'Invalid login details'
            })
        }
        bcrypt.compare(req.body.password, user[0].password, (err, result) => {
            if(err) {
                return res.status(401).json({
                    message: 'Invalid login details'
                })
            }
            if (result) {
                const token = jwt.sign(
                    {
                        email: user[0].email, 
                        userId: user[0]._id
                    }, 
                    process.env.JWT_KEY, 
                    {
                        expiresIn: "1h"
                    }
                );

                res.status(201).json({
                    message: 'Auth Successful',
                    token
                })
            }
            res.status(401).json({
                message: 'Auth failed'
            })
        })
    })
    .catch(err => {
        res.status(500).json({error: err})
    })
})

router.delete('/:userId', (req, res, next) => {
    const id = req.params.userId;
    User.deleteOne({_id: id})
    .exec()
    .then(result => {
        res.status(200).json({
            message: 'User deleted'
        })
    })
    .catch(err => {
        res.status(500).json({error: err})
    })
})

module.exports = router;