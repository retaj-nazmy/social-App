"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalHandlingError = void 0;
const globalHandlingError = (err, req, res, next) => {
    const status = err.status || 500;
    const cause = err.cause;
    res.status(status).json({ message: err.message, cause: err.cause, stack: err.stack });
};
exports.globalHandlingError = globalHandlingError;
