export const runtime = "nodejs";

import { v2 as cloudinary } from 'cloudinary';
import { PrismaPg } from '@prisma/adapter-pg';
import { NextResponse, NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth } from '@clerk/nextjs/server';

// Read the database URL from environment variables.
// Prisma needs this value to connect to your PostgreSQL database.
const connectionString = process.env.DATABASE_URL;

// Stop early if the database URL is missing.
// This gives a clear error instead of a confusing database crash later.
if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
}

// Create the Prisma client with the PostgreSQL adapter.
// Prisma 7 needs this adapter to connect correctly at runtime.
const prisma = new PrismaClient({
    // Pass the same DATABASE_URL into the adapter.
    // This keeps database reads/writes working with the existing Neon/Postgres setup.
    adapter: new PrismaPg({ connectionString }),
});

// Read Cloudinary values from environment variables.
// Keeping them in constants makes validation and reuse easier to understand.
const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

// Read the Cloudinary API key from server env first, then public env as a fallback.
// The API key is okay to send to the browser; the API secret is not.
const apiKey = process.env.CLOUDINARY_API_KEY || process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;

// Read the Cloudinary API secret only on the server.
// This secret is used to sign uploads and must never be exposed in frontend code.
const apiSecret = process.env.CLOUDINARY_API_SECRET;

// Store uploaded videos in one Cloudinary folder.
// This keeps your Cloudinary media library organized.
const uploadFolder = "video-uploads";

// Ask Cloudinary to create an optimized MP4 version.
// This is run as an eager transformation after the original upload.
const eagerTransformation = "q_auto/f_mp4";

// Configure Cloudinary once for this route.
// This lets us use Cloudinary's signing helper safely on the server.
cloudinary.config({
    // Cloudinary needs the cloud name to know which account receives the video.
    cloud_name: cloudName,
    // Cloudinary needs the API key to identify this application.
    api_key: apiKey,
    // Cloudinary needs the secret to create secure upload signatures.
    api_secret: apiSecret,
});

// This GET route gives the frontend a short-lived signed upload payload.
// The frontend uses this data to upload the large video directly to Cloudinary.
export async function GET() {
    // Read the current Clerk user.
    // Only signed-in users should be allowed to request an upload signature.
    const { userId } = await auth();

    // Return 401 if the user is not signed in.
    // This protects your Cloudinary account from anonymous uploads.
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check that all required Cloudinary env values exist.
    // Without these values, the browser cannot upload and the server cannot sign.
    if (!cloudName || !apiKey || !apiSecret) {
        return NextResponse.json({ error: "Cloudinary configuration is missing" }, { status: 500 });
    }

    // Create a Unix timestamp in seconds.
    // Cloudinary requires this timestamp as part of the signed upload.
    const timestamp = Math.round(Date.now() / 1000);

    // Keep all signed upload params in one object.
    // The browser must send these exact values with the same signature.
    const paramsToSign = {
        // Put uploaded videos in the same Cloudinary folder as before.
        folder: uploadFolder,
        // Ask Cloudinary to create the optimized MP4 after upload.
        eager: eagerTransformation,
        // Run video compression asynchronously so large videos do not fail.
        eager_async: true,
        // Include the timestamp so the signature is fresh and secure.
        timestamp,
    };

    // Create the Cloudinary signature using the API secret.
    // This lets the browser upload directly without exposing the secret.
    const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

    // Return only the safe values the browser needs for the direct Cloudinary upload.
    // The API secret is intentionally not returned.
    return NextResponse.json({
        cloudName,
        apiKey,
        timestamp,
        signature,
        folder: uploadFolder,
        eager: eagerTransformation,
        eagerAsync: true,
    });
}

// This POST route now saves only metadata after Cloudinary upload succeeds.
// The large video file no longer passes through Next.js, which avoids the 10MB/server memory problem.
export async function POST(req: NextRequest) {
    // Read the current Clerk user from the request.
    // This keeps the existing rule that only signed-in users can save uploaded videos.
    const { userId } = await auth();

    // Stop the request if the user is not logged in.
    // This prevents anonymous users from writing rows to your database.
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        // Read the small JSON body sent after the direct Cloudinary upload.
        // This body contains metadata only, not the video file.
        const body = await req.json();

        // Read title from the JSON body.
        // The frontend sends the same title field as before.
        const title = body.title as string | undefined;

        // Read optional description from the JSON body.
        // This keeps the existing description feature unchanged.
        const description = body.description as string | undefined;

        // Read Cloudinary public id from the JSON body.
        // This is needed later to build thumbnails, previews, and download URLs.
        const publicId = body.publicId as string | undefined;

        // Read the original file size from the JSON body.
        // The frontend gets this from file.size before uploading.
        const originalSize = body.originalSize as string | undefined;

        // Read Cloudinary's returned byte size from the JSON body.
        // Cloudinary returns this after the upload finishes.
        const compressedSize = body.compressedSize as string | undefined;

        // Read video duration from Cloudinary's upload response.
        // Prisma stores duration as a number.
        const duration = Number(body.duration ?? 0);

        // Make sure title exists before saving.
        // The database requires this field.
        if (!title) {
            return NextResponse.json({ error: 'Missing title' }, { status: 400 });
        }

        // Make sure Cloudinary returned a public id before saving.
        // Without this, the app cannot show or download the video later.
        if (!publicId) {
            return NextResponse.json({ error: 'Missing public id' }, { status: 400 });
        }

        // Make sure original size exists before saving.
        // Your UI uses this for compression statistics.
        if (!originalSize) {
            return NextResponse.json({ error: 'Missing original size' }, { status: 400 });
        }

        // Make sure Cloudinary returned a byte size before saving.
        // Your UI uses this value as the stored/compressed size field.
        if (!compressedSize) {
            return NextResponse.json({ error: 'Missing compressed size' }, { status: 400 });
        }

        // Save the uploaded video metadata in Prisma.
        // Cloudinary already handled the large file upload directly from the browser.
        const video = await prisma.video.create({
            data: {
                // Save the title entered by the user.
                title,
                // Save the optional description entered by the user.
                description,
                // Save Cloudinary's public id so the app can build media URLs later.
                publicId,
                // Save the original browser file size.
                originalSize,
                // Save Cloudinary's returned byte size.
                compressedSize,
                // Save duration as a number because Prisma uses Float.
                duration,
            },
        });

        // Return the saved database row to the frontend.
        // This keeps the frontend navigation flow simple.
        return NextResponse.json(video, { status: 200 });
    } catch (error) {
        // Log the full server error for debugging.
        // This helps you see database or JSON parsing problems in the terminal.
        console.error("Error saving uploaded video:", error);

        // Return a safe error message to the browser.
        // This prevents internal details from leaking to users.
        return NextResponse.json({ error: 'Failed to save uploaded video' }, { status: 500 });
    }
}
