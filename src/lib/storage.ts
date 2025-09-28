import {
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const endpoint = process.env.MINIO_ENDPOINT;
const accessKeyId = process.env.MINIO_ROOT_USER;
const secretAccessKey = process.env.MINIO_ROOT_PASSWORD;
const bucketName = process.env.MINIO_BUCKET;
const publicBase = process.env.MINIO_PUBLIC_URL;
const forcePathStyle = process.env.MINIO_FORCE_PATH_STYLE !== "false";
const enableAutoPublicPolicy = process.env.MINIO_AUTO_PUBLIC_POLICY !== "false";
const useObjectAcl = process.env.MINIO_USE_OBJECT_ACL !== "false";

if (!endpoint || !accessKeyId || !secretAccessKey || !bucketName) {
  throw new Error("Missing MinIO configuration environment variables");
}

export const s3Client = new S3Client({
  region: process.env.MINIO_REGION ?? "us-east-1",
  endpoint,
  forcePathStyle,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

type S3LikeError = {
  name?: string;
  message?: string;
  $metadata?: {
    httpStatusCode?: number;
  };
};

function getErrorName(error: unknown) {
  return (error as S3LikeError | undefined)?.name;
}

function getStatusCode(error: unknown) {
  return (error as S3LikeError | undefined)?.$metadata?.httpStatusCode;
}

function normalizeBase(url: string) {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

const normalizedEndpoint = normalizeBase(endpoint);
const normalizedPublicBase = publicBase ? normalizeBase(publicBase) : null;

export const shouldUseObjectAcl = useObjectAcl;

export function getPublicUrl(key: string) {
  if (normalizedPublicBase) {
    return `${normalizedPublicBase}/${key}`;
  }

  if (forcePathStyle) {
    return `${normalizedEndpoint}/${bucketName}/${key}`;
  }

  const endpointUrl = new URL(normalizedEndpoint);
  return `${endpointUrl.protocol}//${bucketName}.${endpointUrl.host}${endpointUrl.port ? `:${endpointUrl.port}` : ""}/${key}`;
}

async function ensureBucketExists() {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: bucketName }));
  } catch (error) {
    const status = getStatusCode(error);
    const name = getErrorName(error);
    const isMissing = status === 404 || name === "NotFound" || name === "NoSuchBucket";
    if (!isMissing && status !== 301) {
      throw error;
    }

    try {
      await s3Client.send(new CreateBucketCommand({ Bucket: bucketName }));
    } catch (createError) {
      const createStatus = getStatusCode(createError);
      const createName = getErrorName(createError);
      const alreadyExists = createName === "BucketAlreadyOwnedByYou" || createStatus === 409;
      if (!alreadyExists) {
        throw createError;
      }
    }
  }

  if (enableAutoPublicPolicy) {
    const policy = {
      Version: "2012-10-17",
      Statement: [
        {
          Sid: "AllowPublicRead",
          Effect: "Allow",
          Principal: "*",
          Action: ["s3:GetObject"],
          Resource: [`arn:aws:s3:::${bucketName}/*`],
        },
      ],
    };

    try {
      await s3Client.send(
        new PutBucketPolicyCommand({
          Bucket: bucketName,
          Policy: JSON.stringify(policy),
        }),
      );
    } catch (policyError) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Unable to apply public bucket policy", policyError);
      }
    }
  }
}

let bucketReadyPromise: Promise<void> | null = null;

export function ensureBucketReady() {
  if (!bucketReadyPromise) {
    bucketReadyPromise = ensureBucketExists();
  }
  return bucketReadyPromise;
}

export const profileBucket = bucketName;