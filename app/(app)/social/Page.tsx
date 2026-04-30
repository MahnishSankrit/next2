"use client"

import React, { useState, useRef } from 'react'
import { CldImage } from 'next-cloudinary'
import { Download, ImageIcon, Loader2, Sparkles, UploadCloud } from 'lucide-react'


const socialFormats = {
  "Instagram Square (1:1)": { width: 1080, height: 1080 },
  "Instagram Portrait (4:5)": { width: 1080, height: 1350 },
  "Instagram Post (16:9)": { width: 1080, height: 608 },
  "Twitter Header (3 : 1)": { width: 1500, height: 500 },
  "Facebook Cover (205: 78)": { width: 820, height: 312 },
}

type SocialFormat = keyof typeof socialFormats;





export default function SocialPage() {

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<SocialFormat>("Instagram Square (1:1)");
  const [isUploading, setIsUploading] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);


  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);

    // taking the file and sending it to the backend and then getting the url of the uploaded image and setting it to the state
    const formdata = new FormData();
    formdata.append("file", file);

    try {
      const response = await fetch("/api/image-upload", {
        method: "POST",
        body: formdata,
      });
      if (!response.ok) {
        throw new Error("Failed to upload image");
      }
      const data = await response.json();
      setUploadedImage(data.publicId);

    } catch (error) {
      console.error("Error uploading image:", error);
      // setIsUploading(false);  
    } finally {
      setIsUploading(false);
    }

  }


  const handleDownload = () => {
    if (!imageRef.current) return;
    fetch(imageRef.current.src) // thid is trying to fetch the transformed image from the cloudinary URL and then converting it to a blob so that it can be downloaded. The code uses the Fetch API to make a GET request to the image URL, and then it converts the response to a blob using the `response.blob()` method. Once the blob is created, it generates a temporary URL for the blob using `window.URL.createObjectURL(blob)`, which allows the browser to treat the blob as a downloadable file. The code then creates a temporary anchor element, sets its href to the blob URL, and triggers a click event to start the download. After the download is initiated, it removes the anchor element from the DOM and revokes the blob URL to clean up resources.
      .then(response => response.blob()) // querying the image URL and converting the response to a blob, which is a binary representation of the image data. This allows the code to handle the image as a file that can be downloaded, rather than just a URL.
      .then(blob => {

        const url = window.URL.createObjectURL(blob); // this is trying to control the blob URL that is created when the image is downloaded, and then revoking it after the download is complete to free up memory. The code creates a temporary anchor element, sets its href to the blob URL, and triggers a click event to start the download. After the download is initiated, it removes the anchor element from the DOM and revokes the blob URL to clean up resources.
        const a = document.createElement("a"); // this is creating a temporary anchor element that will be used to trigger the download of the image. The anchor element is not added to the DOM until the download is initiated, and it is removed immediately after the click event is triggered to start the download.
        a.href = url; // this is setting the href attribute of the anchor element to the blob URL that was created from the image. This allows the browser to recognize that the link is pointing to a downloadable file.
        a.download = "transformed-image.jpg"; // this is setting the download attribute of the anchor element to specify the filename for the downloaded file.
        document.body.appendChild(a); // this is adding the anchor element to the DOM so that it can be clicked programmatically to start the download. The anchor element is not visible to the user, and it is removed immediately after the click event is triggered.
        a.click(); // this is programmatically triggering a click event on the anchor element, which initiates the download of the image. The browser will handle the download process based on the href and download attributes that were set on the anchor element.
        window.URL.revokeObjectURL(url); // this is revoking the blob URL that was created for the image after the download has been initiated. Revoking the blob URL is important to free up memory resources, as blob URLs can consume memory if they are not properly cleaned up. By calling `window.URL.revokeObjectURL(url)`, you ensure that the blob URL is released and does not continue to consume memory after it is no longer needed.
        document.body.removeChild(a); // this is removing the anchor element from the DOM after the click event has been triggered to clean up resources. Since the anchor element was only needed to start the download, it can be safely removed from the DOM once it has served its purpose.
      })
      .catch(error => console.error("Error downloading image:", error));
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 lg:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-200">
              <Sparkles size={14} />
              Social image studio
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Resize images for every channel
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
              Upload once, preview a selected social format, and download the transformed image.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-slate-300">
            {selectedFormat}
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20">
          <div className="mb-6 flex items-start gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20">
              <UploadCloud size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Upload image</h2>
              <p className="mt-1 text-sm text-slate-500">Choose an image to send to Cloudinary.</p>
            </div>
          </div>

          <label className="block rounded-3xl border border-dashed border-white/15 bg-slate-950/50 p-5 transition hover:border-sky-300/50 hover:bg-sky-400/5">
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <ImageIcon size={34} className="text-sky-200" />
              <div>
                <p className="font-medium text-white">Select an image file</p>
                <p className="mt-1 text-xs text-slate-500">JPG, PNG, or WebP works best.</p>
              </div>
              <input
                type="file"
                onChange={handleFileUpload}
                className="file-input file-input-bordered w-full max-w-sm rounded-2xl border-white/10 bg-white/10 text-sm text-slate-200 file:text-white"
              />
            </div>
          </label>

          {isUploading && (
            <div className="mt-5 rounded-2xl border border-sky-400/20 bg-sky-400/10 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-sky-100">
                <Loader2 className="animate-spin" size={16} />
                Uploading image...
              </div>
              <progress className="progress progress-info w-full"></progress>
            </div>
          )}

          <div className="mt-6">
            <h3 className="mb-3 text-sm font-medium text-slate-200">Formats</h3>
            <div className="grid gap-2">
              {Object.keys(socialFormats).map((format) => (
                <button
                  key={format}
                  type="button"
                  className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                    selectedFormat === format
                      ? "border-sky-300/40 bg-sky-400/15 text-white"
                      : "border-white/10 bg-slate-950/40 text-slate-400 hover:border-white/20 hover:bg-white/10 hover:text-slate-200"
                  }`}
                  onClick={() => {
                    setSelectedFormat(format as SocialFormat);
                    setIsTransforming(true);
                  }}
                >
                  <span className="font-medium">{format}</span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {socialFormats[format as SocialFormat].width} x {socialFormats[format as SocialFormat].height}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-black/20 sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-white">Preview</h2>
              <p className="mt-1 text-sm text-slate-500">Framed output for the selected format.</p>
            </div>
            <button
              className="btn rounded-2xl border-0 bg-sky-400 text-slate-950 hover:bg-sky-300 disabled:bg-slate-700 disabled:text-slate-400"
              onClick={handleDownload}
              disabled={!uploadedImage}
            >
              <Download size={17} />
              Download
            </button>
          </div>

          <div className="relative grid min-h-[420px] place-items-center overflow-hidden rounded-3xl border border-white/10 bg-[linear-gradient(45deg,rgba(255,255,255,0.04)_25%,transparent_25%,transparent_75%,rgba(255,255,255,0.04)_75%),linear-gradient(45deg,rgba(255,255,255,0.04)_25%,transparent_25%,transparent_75%,rgba(255,255,255,0.04)_75%)] bg-[length:24px_24px] bg-[position:0_0,12px_12px] p-4">
            {uploadedImage ? (
              <>
                {isTransforming && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
                    <span className="loading loading-spinner loading-lg text-sky-300"></span>
                  </div>
                )}
                <div className="max-h-[640px] w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70 shadow-2xl shadow-black/30">
                  <CldImage
                    width={socialFormats[selectedFormat].width}
                    height={socialFormats[selectedFormat].height}
                    src={uploadedImage}
                    sizes="100vw"
                    alt="transformed image"
                    crop="fill"
                    gravity='auto'
                    ref={imageRef}
                    onLoad={() => setIsTransforming(false)}
                    className="h-auto w-full object-contain"
                  />
                </div>
              </>
            ) : (
              <div className="max-w-sm text-center">
                <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-slate-500">
                  <ImageIcon size={30} />
                </div>
                <h3 className="text-lg font-semibold text-white">No image uploaded</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Your transformed preview will appear here after upload.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
