"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotFoundException = exports.BadRequestException = exports.ApplicationExceptuon = void 0;
class ApplicationExceptuon extends Error {
    status;
    constructor(message, status, cause) {
        super(message, { cause });
        this.status = status;
        this.name = this.constructor.name;
    }
}
exports.ApplicationExceptuon = ApplicationExceptuon;
class BadRequestException extends ApplicationExceptuon {
    constructor(message = "Bad Request", cause) {
        super(message, 400, { cause });
    }
}
exports.BadRequestException = BadRequestException;
class NotFoundException extends ApplicationExceptuon {
    constructor(message = "Not found", status = 404, cause) {
        super(message, 404, { cause });
    }
}
exports.NotFoundException = NotFoundException;
