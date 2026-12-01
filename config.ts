import { resolve } from 'node:path'
import { config } from 'dotenv'
export const NODE_ENV:string = process.env.NODE_ENV ?? 'development'
config({ path: resolve(`.env.${NODE_ENV}`) })
export const PORT:number = parseInt(process.env.PORT ?? "3000")
export const DB_URI:string = process.env.DB_URI as string
export const REDIS_URI:string = process.env.REDIS_URI  as string
export const ENC_KEY = Buffer.from(
  process.env.ENC_KEY ?? "12345678901234567890123456789012",
  "utf-8"
).subarray(0, 32) 

export const IV_LENGTH = 16
export const SALT:number = parseInt(process.env.SALT ?? "10")

export const ACCESS_ADMIN_TOKEN_SIGNATURE:string = process.env.ACCESS_ADMIN_TOKEN_SIGNATURE  as string
export const ACCESS_USER_TOKEN_SIGNATURE :string= process.env.ACCESS_USER_TOKEN_SIGNATURE  as string
export const ACCESS_TOKEN_EXPIRES_IN:number = parseInt(process.env.ACCESS_TOKEN_EXPIRES_IN ?? "1800")  as number

export const REFRESH_ADMIN_TOKEN_SIGNATURE:string = process.env.REFRESH_ADMIN_TOKEN_SIGNATURE as string
export const REFRESH_USER_TOKEN_SIGNATURE:string = process.env.REFRESH_USER_TOKEN_SIGNATURE as string
export const REFRESH_TOKEN_EXPIRES_IN:number = parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN ?? "31536000")  as number

export const WEB_CLIENT_IDs:string[]= (process.env.WEB_CLIENT_IDs ?? "").split(",").filter(Boolean) 

export const ORIGINS:string[] = (process.env.ORIGINS ?? "").split(",").filter(Boolean) 
export const APP_PASSWORD:string = process.env.APP_PASSWORD  as string
export const APP_EMAIL:string = process.env.APP_EMAIL  as string
export const AWS_ACCESS_KEY_ID:string = process.env.AWS_ACCESS_KEY_ID  as string
export const AWS_ACCESS_SECRET_KEY:string = process.env.AWS_ACCESS_SECRET_KEY  as string
export const AWS_REGION:string = process.env.AWS_REGION  as string
export const AWS_BUCKET_NAME:string = process.env.AWS_BUCKET_NAME as string
export const APPLICATION_NAME:string = process.env.APPLICATION_NAME  as string
export const REGION:string = process.env.REGION  as string
export const BUCKET:string = process.env.BUCKET  as string
export const AWS_S3_ACCESS_KEY_ID:string = process.env.AWS_S3_ACCESS_KEY_ID  as string
export const AWS_S3_SECRET_ACCESS_KEY:string = process.env.AWS_S3_SECRET_ACCESS_KEY  as string