"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3Service = exports.S3Service = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const env_service_1 = require("../../config/env.service");
const multer_enum_1 = require("../enums/multer.enum");
const fs_1 = require("fs");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
class S3Service {
    client;
    constructor() {
        this.client = new client_s3_1.S3Client({
            region: env_service_1.env.AWSregion,
            credentials: {
                accessKeyId: env_service_1.env.AWSkeyId,
                secretAccessKey: env_service_1.env.AWSsecretAccessKey,
            },
        });
    }
    async uploadAsset({ storageKey = multer_enum_1.multerEnum.MemoryStorage, Bucket = env_service_1.env.BucketName, path = "general", ACL = client_s3_1.ObjectCannedACL.private, file, ContentType, }) {
        const Key = `${Date.now()}-socialMedia-${file.originalname}`;
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key,
            ACL,
            Body: storageKey == multer_enum_1.multerEnum.MemoryStorage
                ? file.buffer
                : (0, fs_1.createReadStream)(file.path),
            ContentType,
        });
        await this.client.send(command);
        return Key;
    }
    //////////////////////////////
    async uploadBigAsset({ storageKey = multer_enum_1.multerEnum.MemoryStorage, Bucket = env_service_1.env.BucketName, path = "general", ACL = client_s3_1.ObjectCannedACL.private, file, ContentType, partSize = 5, }) {
        const key = `socialMedia/${path}/${Math.round(Math.random() * 100000)}/${file.originalname}`;
        const uploadFile = new lib_storage_1.Upload({
            client: this.client,
            params: {
                Bucket,
                ACL,
                Body: storageKey == multer_enum_1.multerEnum.MemoryStorage
                    ? file.buffer
                    : (0, fs_1.createReadStream)(file.path),
                ContentType,
                Key: key,
            },
            partSize: partSize * 1024 * 1024,
        });
        uploadFile.on("httpUploadProgress", (progress) => {
            console.log((progress.loaded / progress.total) * 100);
        });
        await uploadFile.done();
        return key;
    }
    async getAsset({ Bucket = env_service_1.env.BucketName, Key }) {
        let image = new client_s3_1.GetObjectCommand({
            Bucket,
            Key
        });
        return await this.client.send(image);
    }
    async deleteAsset({ Bucket = env_service_1.env.BucketName, Key }) {
        let image = new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key
        });
        return await this.client.send(image);
    }
    async createPresignUrl({ Bucket = env_service_1.env.BucketName, path = "general", Expires = 5, ContentType, originalname }) {
        const key = `socialMedia/${path}/${Math.round(Math.random() * 100000)}/${originalname}`;
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: key,
            ContentType,
        });
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.client, command, { expiresIn: Expires * 60 });
        return url;
    }
}
exports.S3Service = S3Service;
exports.s3Service = new S3Service();
