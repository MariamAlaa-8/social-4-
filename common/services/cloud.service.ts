import {
  CompleteMultipartUploadCommandOutput,
  DeleteObjectCommand,
  DeleteObjectCommandOutput,
  DeleteObjectsCommand,
  GetObjectCommand,
  GetObjectCommandOutput,
  ListObjectsV2Output,
  ListObjectsV2Command,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
  DeleteObjectsCommandOutput,
} from "@aws-sdk/client-s3";
import {
  AWS_ACCESS_KEY_ID,
  AWS_ACCESS_SECRET_KEY,
  AWS_REGION,
  AWS_BUCKET_NAME,
  APPLICATION_NAME,
} from "../../config";
import { randomUUID } from "crypto";
import { BadException } from "../exception";
import { IFile } from "../types";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export class CloudService {
  private cloudClient: S3Client;

  constructor() {
    this.cloudClient = new S3Client({
      region: AWS_REGION,
      credentials: {
        accessKeyId: AWS_ACCESS_KEY_ID,
        secretAccessKey: AWS_ACCESS_SECRET_KEY,
      },
    });
  }

  private generateKey({
    folder = "general",
    file,
  }: {
    folder?: string;
    file: IFile;
  }): string {
    return `${APPLICATION_NAME}/${folder}/${randomUUID()}_${file.originalname}`;
  }
async createPreSignedUploadAsset({
  Bucket = AWS_BUCKET_NAME,
  folder = "general",
  ContentType,
  Originalname,
  expiresIn = 300 
}: {
  folder?: string;
  Bucket?: string;
  ContentType: string;
  Originalname: string;
  expiresIn?: number;
}): Promise<{ url: string; Key: string; ContentType: string }> {
  
  const key = this.generateKey({ folder, file: { originalname: Originalname } as IFile });

  const command = new PutObjectCommand({
    Bucket,
    Key: key,
    ContentType,
  });

  
  
  const url = await getSignedUrl(this.cloudClient, command, { expiresIn });

  return { 
    Key: key, 
    url, 
    ContentType 

  };
}

  async uploadAsset({
    Bucket = AWS_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    files,
    folder = "general",
  }: {
    files: IFile;
    folder?: string;
    Bucket?: string;
    ACL?: ObjectCannedACL;
  }): Promise<string> {
    const key = this.generateKey({ folder, file: files });

    const command = new PutObjectCommand({
      Bucket,
      Key: key,
      ACL,
      Body: files.buffer,
      ContentType: files.mimetype,
    });

    await this.cloudClient.send(command);
    return key;
  }

  async uploadLargeAsset({
    Bucket = AWS_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    files,
    folder = "general",
    partSize = 5 * 1024 * 1024,
  }: {
    files: IFile;
    folder?: string;
    Bucket?: string;
    ACL?: ObjectCannedACL;
    partSize?: number;
  }): Promise<CompleteMultipartUploadCommandOutput> {
    const key = this.generateKey({ folder, file: files });

    const upload = new Upload({
      client: this.cloudClient,
      params: {
        Bucket,
        Key: key,
        ACL,
        Body: files.buffer,
        ContentType: files.mimetype,
      },
      partSize,
    });

    upload.on("httpUploadProgress", (progress) => {
      const percent = progress.total
        ? ((progress.loaded! / progress.total) * 100).toFixed(2)
        : "?";
      console.log(`Upload progress: ${progress.loaded}/${progress.total} (${percent}%)`);
    });

    return await upload.done();
  }

  async uploadAssets({
    Bucket = AWS_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    files,
    folder = "general",
  }: {
    files: IFile[];
    folder?: string;
    Bucket?: string;
    ACL?: ObjectCannedACL;
  }): Promise<string[]> {
    const results = await Promise.all(
      files.map((file) => this.uploadAsset({ Bucket, ACL, files: file, folder }))
    );
    return results;
  }

  async uploadLargeAssets({
    Bucket = AWS_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    files,
    folder = "general",
    partSize = 5 * 1024 * 1024,
  }: {
    files: IFile[];
    folder?: string;
    Bucket?: string;
    ACL?: ObjectCannedACL;
    partSize?: number;
  }): Promise<string[]> {
    const results = await Promise.all(
      files.map((file) =>
        this.uploadLargeAsset({ Bucket, ACL, files: file, folder, partSize })
      )
    );
    return results.map((res) => res.Key as string);
  }
 async createPreSignedFetchAssetLink({
    Bucket = AWS_BUCKET_NAME,
    key,
  expiresIn = 300 ,
  download='false',
filename,
  }: {
    Bucket?: string;
    key: string;
    expiresIn?:number
    download?: 'true'|'false', filename?: string|undefined
  }): Promise<string> {
    const command = new GetObjectCommand({ Bucket, Key: key
    ,ResponseContentDisposition: download === "true" 
  ? `attachment; filename="${filename || 'download'}"` 
  : undefined,
     });
    return await getSignedUrl(this.cloudClient,command,{expiresIn})
  }
  async getAsset({
    Bucket = AWS_BUCKET_NAME,
    key,
  }: {
    Bucket?: string;
    key: string;
  }): Promise<GetObjectCommandOutput> {
    const command = new GetObjectCommand({ Bucket, Key: key });
    return await this.cloudClient.send(command);
  }

  async deleteAsset({
    Bucket = AWS_BUCKET_NAME,
    key,
  }: {
    Bucket?: string;
    key: string;
  }): Promise<DeleteObjectCommandOutput> {
    const command = new DeleteObjectCommand({ Bucket, Key: key });
    return await this.cloudClient.send(command);
  }

  async deleteAssets({
    Bucket = AWS_BUCKET_NAME,
    keys,
  }: {
    Bucket?: string;
    keys: string[];
  }): Promise<DeleteObjectsCommandOutput> {
    const command = new DeleteObjectsCommand({
      Bucket,
      Delete: {
        Objects: keys.map((key) => ({ Key: key })),
        Quiet: false,
      },
    });
    return await this.cloudClient.send(command);
  }

  async listFolderDirs({
    Bucket = AWS_BUCKET_NAME,
    prefix,
  }: {
    Bucket?: string;
    prefix: string;
  }): Promise<ListObjectsV2Output> {
    const command = new ListObjectsV2Command({
      Bucket,
      Prefix: `${APPLICATION_NAME}/${prefix}`,
    });
    return await this.cloudClient.send(command);
  }

  async deleteFolderDirs({
    Bucket = AWS_BUCKET_NAME,
    prefix,
  }: {
    Bucket?: string;
    prefix: string;
  }): Promise<DeleteObjectsCommandOutput> {
    const { Contents } = await this.listFolderDirs({ Bucket, prefix });
    const keys = (Contents?.map((ele) => ele.Key as string) || []).filter(Boolean);

    if (keys.length === 0) {
      return { $metadata: {}, Deleted: [] } as DeleteObjectsCommandOutput;
    }

    return await this.deleteAssets({ keys, Bucket });
  }
}

export const cloudService = new CloudService();