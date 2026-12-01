"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const error_exception_1 = require("../exception/error.exception");
const s3_service_1 = require("./s3.service");
class FileService extends s3_service_1.S3Client {
    uploadFile(file) {
        if (!file) {
            throw new error_exception_1.BadRequestException('file is missed');
        }
        if (!file.mimetype || !file.path) {
            throw new error_exception_1.BadRequestException('mimetype or path are missed');
        }
    }
}
