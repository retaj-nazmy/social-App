"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3Client = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const env_service_1 = require("../../config/env.service");
const fs_1 = __importDefault(require("fs"));
class S3Client {
    s3Client = new client_s3_1.S3Client({
        credentials: {
            accessKeyId: env_service_1.env.AWSkeyId,
            secretAccessKey: env_service_1.env.AWSsecretAccessKey
        },
        region: env_service_1.env.AWSregion
    });
    bucketName = env_service_1.env.BucketName;
    //upload - putObjectCommand - {key, bucket, body, contentType}
    putObjectClient(key, file) {
        const command = new client_s3_1.PutObjectCommand({
            Key: key,
            Bucket: this.bucketName,
            Body: fs_1.default.createReadStream(file.path),
            ContentType: file.mimetype
        });
        return this.s3Client.send(command);
    }
}
exports.S3Client = S3Client;
