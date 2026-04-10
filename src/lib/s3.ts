import { S3Client } from "@aws-sdk/client-s3";

if (!process.env.S3_REGION || !process.env.S3_ACCESS_KEY || !process.env.S3_SECRET_KEY) {
  console.warn("S3 environment variables are missing. File storage will be unavailable.");
}

export const s3 = new S3Client({
  region: process.env.S3_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || "placeholder",
    secretAccessKey: process.env.S3_SECRET_KEY || "placeholder",
  },
});

export const BUCKET_NAME = process.env.S3_BUCKET || "sprite-studio-assets";
