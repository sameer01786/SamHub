# SamHub

A MERN-based SamHub application with a custom file-based version-control workflow.

## Requirements

- Node.js 18 or newer
- A MongoDB instance

## Configure and run

1. Copy `backend-main/.env.example` to `backend-main/.env` and set `MONGODB_URI` and a private `JWT_SECRET_KEY`. `S3_BUCKET` is required only for the custom `push` and `pull` commands; configure AWS credentials using the AWS SDK credential chain if you use those commands.
2. In one terminal:

   ```powershell
   cd backend-main
   npm ci
   npm start
   ```

3. In another terminal:

   ```powershell
   cd frontend-main
   npm ci
   npm run dev
   ```

The backend listens on port `3002` by default, matching the frontend API default. Set `VITE_API_URL` in `frontend-main/.env` to override it.

## Checks

Run `npm run lint` and `npm run build` from `frontend-main`. There are currently no frontend test files.
