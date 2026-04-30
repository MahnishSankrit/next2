import { v2 as cloudinary } from 'cloudinary';
import { PrismaPg } from '@prisma/adapter-pg';
import { NextResponse, NextRequest } from 'next/server';
import { PrismaClient } from '../../generated/prisma/client';
import { auth } from '@clerk/nextjs/server';
 
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
});

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});


interface CloudinaryUploadResult {
    public_id: string;
    bytes: number;
    duration? : number;
}

export async function POST(req: NextRequest) {

    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    
    
    try {
        // chceck the env data --> todo


        const formData = await req.formData();
        const file = formData.get('file') as File | null;
        const title = formData.get('title') as string | null;
        const description = formData.get('description') as string | null;
        const originalSize = formData.get('originalSize') as string | null;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }
        if (!title) {
            return NextResponse.json({ error: 'Missing title' }, { status: 400 });
        }
        if (!originalSize) {
            return NextResponse.json({ error: 'Missing original size' }, { status: 400 });
        }
        // file has the prpperty of the array buffer which is the content of the file, and the name of the file
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const result = await new Promise<CloudinaryUploadResult>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { 
                    resource_type: 'video',
                    folder: 'video-uploads' ,
                    transformation: [
                        {
                            quality: "auto", fetch_format: "mp4"
                        }
                    ]
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result as CloudinaryUploadResult);
                    } 
                });
            uploadStream.end(buffer);
        });

        const video = await prisma.video.create({
            data : {
                title,
                description,
                publicId : result.public_id,
                originalSize,
                compressedSize : String(result.bytes),
                duration : String(result.duration ?? 0),
            }
        })

        return NextResponse.json(video, { status: 200 });
        // return NextResponse.json({ publicId: result.public_id }, { status: 200 });
    } catch (error) {
        console.log('Error uploading file:', error);
        return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
    }
}




   
