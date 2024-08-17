const express = require('express');
const Campsite = require('../models/campsite');
const authenticate = require('../authenticate');
const cors = require('./cors');

const campsiteRouter = express.Router();

campsiteRouter.route('/')
.options(cors.corsWithOptions, (req, res) => res.sendStatus(200))
    .get(cors.cors, async (req, res, next) => {
        try {
            const campsites = await Campsite.find().populate('comments.author');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.json(campsites);
        } catch (err) {
            next(err);
        }
    })
    .post(cors.corsWithOptions, authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
        try {
            const campsite = await Campsite.create(req.body);
            console.log('Campsite Created', campsite);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.json(campsite);
        } catch (err) {
            next(err);
        }
    })
    .put(cors.corsWithOptions, authenticate.verifyUser, (req, res) => {
        res.statusCode = 403;
        res.end('PUT operation not supported on /campsites');
    })
    .delete(cors.corsWithOptions, authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
        try {
            const response = await Campsite.deleteMany();
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.json(response);
        } catch (err) {
            next(err);
        }
    });

campsiteRouter.route('/:campsiteId')
.options(cors.corsWithOptions, (req, res) => res.sendStatus(200))
    .get(cors.cors, async (req, res, next) => {
        try {
            const campsite = await Campsite.findById(req.params.campsiteId).populate('comments.author');
            if (campsite) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.json(campsite);
            } else {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    })
    .post(cors.corsWithOptions, authenticate.verifyUser, authenticate.verifyAdmin, (req, res) => {
        res.statusCode = 403;
        res.end(`POST operation not supported on /campsites/${req.params.campsiteId}`);
    })
    .put(cors.corsWithOptions, authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
        try {
            const campsite = await Campsite.findByIdAndUpdate(req.params.campsiteId, {
                $set: req.body
            }, { new: true });
            if (campsite) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.json(campsite);
            } else {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    })
    .delete(cors.corsWithOptions, authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
        try {
            const response = await Campsite.findByIdAndDelete(req.params.campsiteId);
            if (response) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.json(response);
            } else {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    });

campsiteRouter.route('/:campsiteId/comments')
.options(cors.corsWithOptions, (req, res) => res.sendStatus(200))
    .get(cors.cors, async (req, res, next) => {
        try {
            const campsite = await Campsite.findById(req.params.campsiteId).populate('comments.author');
            if (campsite) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.json(campsite.comments);
            } else {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    })
    .post(cors.corsWithOptions, authenticate.verifyUser, async (req, res, next) => {
        try {
            const campsite = await Campsite.findById(req.params.campsiteId);
            if (campsite) {
                req.body.author = req.user._id;
                campsite.comments.push(req.body);
                const savedCampsite = await campsite.save();
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.json(savedCampsite);
            } else {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    })
    .put(cors.corsWithOptions, authenticate.verifyUser, (req, res) => {
        res.statusCode = 403;
        res.end(`PUT operation not supported on /campsites/${req.params.campsiteId}/comments`);
    })
    .delete(cors.corsWithOptions, authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
        try {
            const campsite = await Campsite.findById(req.params.campsiteId);
            if (campsite) {
                for (let i = campsite.comments.length - 1; i >= 0; i--) {
                    campsite.comments.id(campsite.comments[i]._id).deleteOne();
                }
                const savedCampsite = await campsite.save();
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.json(savedCampsite);
            } else {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    });

campsiteRouter.route('/:campsiteId/comments/:commentId')
.options(cors.corsWithOptions, (req, res) => res.sendStatus(200))
    .get(cors.cors, async (req, res, next) => {
        try {
            const campsite = await Campsite.findById(req.params.campsiteId).populate('comments.author');
            if (campsite && campsite.comments.id(req.params.commentId)) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.json(campsite.comments.id(req.params.commentId));
            } else if (!campsite) {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            } else {
                const err = new Error(`Comment ${req.params.commentId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    })
    .post(cors.corsWithOptions, authenticate.verifyUser, (req, res) => {
        res.statusCode = 403;
        res.end(`POST operation not supported on /campsites/${req.params.campsiteId}/comments/${req.params.commentId}`);
    })
    .put(cors.corsWithOptions, authenticate.verifyUser, async (req, res, next) => {
        try {
            const campsite = await Campsite.findById(req.params.campsiteId);
            if (campsite && campsite.comments.id(req.params.commentId)) {
                const comment = campsite.comments.id(req.params.commentId);
                if (comment.author.equals(req.user._id)) {
                    if (req.body.rating) {
                        comment.rating = req.body.rating;
                    }
                    if (req.body.text) {
                        comment.text = req.body.text;
                    }
                    const savedCampsite = await campsite.save();
                    res.statusCode = 200;
                    res.setHeader('Content-Type', 'application/json');
                    res.json(savedCampsite);
                } else {
                    const err = new Error('You are not authorized to update this comment');
                    err.status = 403;
                    return next(err);
                }
            } else if (!campsite) {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            } else {
                const err = new Error(`Comment ${req.params.commentId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    })
    .delete(cors.corsWithOptions, authenticate.verifyUser, async (req, res, next) => {
        try {
            const campsite = await Campsite.findById(req.params.campsiteId);
            if (campsite && campsite.comments.id(req.params.commentId)) {
                const comment = campsite.comments.id(req.params.commentId);
                if (comment.author.equals(req.user._id)) {
                    comment.remove();
                    const savedCampsite = await campsite.save();
                    res.statusCode = 200;
                    res.setHeader('Content-Type', 'application/json');
                    res.json(savedCampsite);
                } else {
                    const err = new Error('You are not authorized to delete this comment');
                    err.status = 403;
                    return next(err);
                }
            } else if (!campsite) {
                const err = new Error(`Campsite ${req.params.campsiteId} not found`);
                err.status = 404;
                return next(err);
            } else {
                const err = new Error(`Comment ${req.params.commentId} not found`);
                err.status = 404;
                return next(err);
            }
        } catch (err) {
            next(err);
        }
    });

module.exports = campsiteRouter;