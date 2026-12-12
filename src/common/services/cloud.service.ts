import {
  DeleteObjectCommand,
  GetObjectCommand,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { env } from "../../config/env.service";
import { multerEnum } from "../enums/multer.enum";
import { createReadStream } from "fs";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
export class S3Service {
  private client: S3Client;
  constructor() {
    this.client = new S3Client({
      region: env.AWSregion as string,
      credentials: {
        accessKeyId: env.AWSkeyId as string,
        secretAccessKey: env.AWSsecretAccessKey as string,
      },
    });
  }

  async uploadAsset({
    storageKey = multerEnum.MemoryStorage,
    Bucket = env.BucketName as string,
    path = "general",
    ACL = ObjectCannedACL.private,
    file,
    ContentType,
  }: {
    storageKey?: multerEnum;
    Bucket?: string;
    path?: string;
    ACL?: ObjectCannedACL;
    file: Express.Multer.File;
    ContentType?: string;
  }) {
    const Key = `${Date.now()}-socialMedia-${file.originalname}`;

    const command = new PutObjectCommand({
      Bucket,
      Key,
      ACL,
      Body:
        storageKey == multerEnum.MemoryStorage
          ? file.buffer
          : createReadStream(file.path),
      ContentType,
    });
    await this.client.send(command);
    return Key;
  }



  //////////////////////////////
  async uploadBigAsset({
    storageKey = multerEnum.MemoryStorage,
    Bucket = env.BucketName as string,
    path = "general",
    ACL = ObjectCannedACL.private,
    file,
    ContentType,
    partSize = 5,
  }: {
    storageKey?: multerEnum;
    Bucket?: string;
    path?: string;
    ACL?: ObjectCannedACL;
    file: Express.Multer.File;
    ContentType?: string;
    partSize?: number;
  }) {
    const key = `socialMedia/${path}/${Math.round(Math.random() * 100000)}/${file.originalname}`;

    const uploadFile = new Upload({
      client: this.client,
      params: {
        Bucket,
        ACL,
        Body:
          storageKey == multerEnum.MemoryStorage
            ? file.buffer
            : createReadStream(file.path),
        ContentType,
        Key: key,
      },
      partSize: partSize * 1024 * 1024,
    });

    uploadFile.on("httpUploadProgress", (progress) => {
      console.log(
        ((progress.loaded as number) / (progress.total as number)) * 100,
      );
    });

    await uploadFile.done();
    return key;

  }

  async getAsset({
    Bucket = env.BucketName,
    Key
  }:{
    Bucket?: string,
    Key:string
  }){
    let image =new GetObjectCommand({
      Bucket,
      Key
    })
    return await this.client.send(image)
  }

    async deleteAsset({
    Bucket = env.BucketName,
    Key
  }:{
    Bucket?: string,
    Key:string
  }){
    let image =new DeleteObjectCommand({
      Bucket,
      Key
    })
    return await this.client.send(image)
  }

async createPresignUrl({

    Bucket = env.BucketName as string,
    path = "general",
    Expires=5,
    ContentType,
    originalname

  }: {
   
    Bucket?: string;
    path?: string;
    Expires?:number
    ContentType?: string;
    originalname?:string
  }){
    const key = `socialMedia/${path}/${Math.round(Math.random() * 100000)}/${originalname}`;

    const command = new PutObjectCommand({
      Bucket,
      Key:key,
      ContentType,
    })
    const url = await getSignedUrl(this.client,command,{expiresIn:Expires*60})

    return url
}
}

export const s3Service = new S3Service();
