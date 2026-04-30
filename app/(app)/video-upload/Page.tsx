"use client"

import React from 'react'
import axios from 'axios'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileVideo, Loader2, UploadCloud } from 'lucide-react'

type CloudinarySignatureResponse = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  eager: string;
  eagerAsync: boolean;
}

type CloudinaryUploadResponse = {
  public_id: string;
  bytes: number;
  duration?: number;
}

export default function VideoUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const router = useRouter();

  //max file size of 70mb
  const MAX_FILE_SIZE = 70 * 1024 * 1024;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      alert("Please select a file to upload.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      // do notification of the file size limit exceeded

      alert("File size exceeds the limit of 70MB.");
      return;
    }

    setIsUploading(true);

    try {
      // Ask our backend for a signed Cloudinary upload payload.
      // This keeps the Cloudinary API secret safely on the server.
      const signatureResponse = await axios.get<CloudinarySignatureResponse>("/api/video-upload");

      // Store the signed upload data in a small variable.
      // These values must match the values signed by the backend.
      const uploadSignature = signatureResponse.data;

      // Create FormData for Cloudinary, not for our Next.js API.
      // The large video file will go directly from the browser to Cloudinary.
      const cloudinaryFormData = new FormData();

      // Add the selected video file to the Cloudinary request.
      // This avoids sending the large file through the Next.js server.
      cloudinaryFormData.append("file", file);

      // Add the Cloudinary API key.
      // This identifies your Cloudinary application.
      cloudinaryFormData.append("api_key", uploadSignature.apiKey);

      // Add the signed timestamp from the backend.
      // Cloudinary requires this value for signed uploads.
      cloudinaryFormData.append("timestamp", String(uploadSignature.timestamp));

      // Add the secure signature created by the backend.
      // This proves the upload is allowed without exposing the API secret.
      cloudinaryFormData.append("signature", uploadSignature.signature);

      // Add the folder that was included in the signed params.
      // This keeps videos organized in Cloudinary.
      cloudinaryFormData.append("folder", uploadSignature.folder);

      // Add the eager compression transformation that was signed.
      // Cloudinary will create the optimized MP4 version after upload.
      cloudinaryFormData.append("eager", uploadSignature.eager);

      // Tell Cloudinary to process the eager transformation in the background.
      // This avoids large-video synchronous transformation errors.
      cloudinaryFormData.append("eager_async", String(uploadSignature.eagerAsync));

      // Build the Cloudinary video upload URL using the cloud name from the server.
      // The upload goes directly to Cloudinary instead of our Next.js API.
      const cloudinaryUploadUrl = `https://api.cloudinary.com/v1_1/${uploadSignature.cloudName}/video/upload`;

      // Upload the large video directly to Cloudinary.
      // Cloudinary returns public_id, bytes, and duration after the upload succeeds.
      const cloudinaryResponse = await axios.post<CloudinaryUploadResponse>(
        cloudinaryUploadUrl,
        cloudinaryFormData
      );

      // Store the Cloudinary response in a clear variable.
      // This metadata is small and safe to send to our backend.
      const uploadedVideo = cloudinaryResponse.data;

      // Save only video metadata in our Next.js API and Prisma database.
      // This request is tiny, so it avoids Next.js body-size and memory problems.
      await axios.post("/api/video-upload", {
        title,
        description,
        publicId: uploadedVideo.public_id,
        originalSize: String(file.size),
        compressedSize: String(uploadedVideo.bytes),
        duration: uploadedVideo.duration ?? 0,
      });

      // Navigate to the home page after metadata is saved successfully.
      // This keeps the existing user flow unchanged.

      router.push("/home");

    } catch (error) {
      console.error("Error uploading video:", error);
      alert("Error uploading video");
    } finally {
      setIsUploading(false);
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] || null;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setFile(selectedFile);

    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    previewUrlRef.current = objectUrl;
    setPreviewUrl(objectUrl);
  }

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
      <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 lg:p-8">
        <div className="mb-8">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20">
            <UploadCloud size={24} />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Upload a video
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Add a title, short description, and a video file up to 70MB.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="form-control">
            <span className="label pb-2 text-sm font-medium text-slate-200">Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input input-bordered h-12 w-full rounded-2xl border-white/10 bg-slate-950/60 text-white placeholder:text-slate-500 focus:border-sky-300 focus:outline-none"
              placeholder="Launch demo, product walkthrough..."
              required
            />
          </label>

          <label className="form-control">
            <span className="label pb-2 text-sm font-medium text-slate-200">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="textarea textarea-bordered min-h-32 w-full rounded-2xl border-white/10 bg-slate-950/60 text-white placeholder:text-slate-500 focus:border-sky-300 focus:outline-none"
              placeholder="Describe what this video is for..."
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Video file</span>
            <div className="group rounded-3xl border border-dashed border-white/15 bg-slate-950/50 p-5 transition hover:border-sky-300/50 hover:bg-sky-400/5">
              <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-sky-200 transition group-hover:scale-105">
                  <FileVideo size={28} />
                </div>
                <div>
                  <p className="font-medium text-white">
                    {file ? file.name : "Choose or drop a video file"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    MP4, MOV, or WebM. Maximum size 70MB.
                  </p>
                </div>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="file-input file-input-bordered w-full max-w-sm rounded-2xl border-white/10 bg-white/10 text-sm text-slate-200 file:text-white"
                  required
                />
              </div>
            </div>
          </label>

          <button
            type="submit"
            className="btn h-12 w-full rounded-2xl border-0 bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-300"
            disabled={isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Uploading...
              </>
            ) : (
              <>
                <UploadCloud size={18} />
                Upload Video
              </>
            )}
          </button>
        </form>
      </section>

      <aside className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-black/20 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Selected file</h2>
            <p className="text-sm text-slate-500">Preview appears after choosing a file.</p>
          </div>
          {file && (
            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
              Ready
            </span>
          )}
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/70">
          {previewUrl ? (
            <video src={previewUrl} controls className="aspect-video w-full bg-black object-contain" />
          ) : (
            <div className="grid aspect-video place-items-center p-8 text-center">
              <div>
                <FileVideo className="mx-auto text-slate-600" size={42} />
                <p className="mt-3 text-sm text-slate-500">No video selected</p>
              </div>
            </div>
          )}
        </div>

        {file && (
          <div className="mt-4 grid gap-3 rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-slate-500">File name</p>
              <p className="truncate font-medium text-slate-200">{file.name}</p>
            </div>
            <div>
              <p className="text-slate-500">Size</p>
              <p className="font-medium text-slate-200">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
