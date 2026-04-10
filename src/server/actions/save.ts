import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3, BUCKET_NAME } from "../../lib/s3";
import { db } from "../../lib/db";
import { v4 as uuidv4 } from 'uuid';

export const saveSpriteToProject = async (projectId: string, imageData: string, name: string, metadata: any) => {
  const spriteId = uuidv4();
  const buffer = Buffer.from(imageData.replace(/^data:image\/\w+;base64,/, ""), 'base64');
  const key = `projects/${projectId}/sprites/${spriteId}.png`;

  try {
    // 1. Upload to S3
    await s3.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: "image/png",
    }));

    const s3Url = `https://${BUCKET_NAME}.s3.amazonaws.com/${key}`;

    // 2. Record in DB
    await db.execute({
      sql: "INSERT INTO sprites (id, project_id, name, s3_url, metadata) VALUES (?, ?, ?, ?, ?)",
      args: [spriteId, projectId, name, s3Url, JSON.stringify(metadata)]
    });

    return { success: true, sprite_id: spriteId, url: s3Url };
  } catch (error: any) {
    console.error("Save Error:", error.message);
    throw new Error(error.message);
  }
};
