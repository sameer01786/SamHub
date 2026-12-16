const fs = require("fs").promises;
const path = require("path");
const { s3, S3_BUCKET } = require("../config/aws-config");

async function pullRepo() {
  const repoPath = path.resolve(process.cwd(), ".apnaGit");
  const commitsPath = path.join(repoPath, "commits");

  try {
    if (!S3_BUCKET) {
      throw new Error("S3_BUCKET is not configured.");
    }

    let continuationToken;
    do {
      const data = await s3
        .listObjectsV2({
          Bucket: S3_BUCKET,
          Prefix: "commits/",
          ContinuationToken: continuationToken,
        })
        .promise();

      for (const object of data.Contents || []) {
        const key = object.Key;
        if (!key || !key.startsWith("commits/")) {
          continue;
        }

        const filePath = path.resolve(repoPath, key);
        if (!filePath.startsWith(`${path.resolve(commitsPath)}${path.sep}`)) {
          throw new Error(`Invalid S3 object key: ${key}`);
        }

        await fs.mkdir(path.dirname(filePath), { recursive: true });
        const fileContent = await s3
          .getObject({ Bucket: S3_BUCKET, Key: key })
          .promise();
        await fs.writeFile(filePath, fileContent.Body);
      }

      continuationToken = data.IsTruncated
        ? data.NextContinuationToken
        : undefined;
    } while (continuationToken);

    console.log("All commits pulled from S3.");
  } catch (err) {
    console.error("Unable to pull : ", err);
    process.exitCode = 1;
  }
}

module.exports = { pullRepo };
