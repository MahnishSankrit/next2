"use client"

import React, { useState, useEffect, useRef } from 'react'
import { CldImage } from 'next-cloudinary'


const socialFormats = {
  "Instagram Square (1:1)": { width: 1080, height: 1080 },
  "Instagram Portrait (4:5)": { width: 1080, height: 1350 },
  "Instagram Post (16:9)": { width: 1080, height: 608 },
  "Twitter Header (3 : 1)": { width: 1500, height: 500 },
  "Facebook Cover (205: 78)": { width: 820, height: 312 },
}

type SocialFormat = keyof typeof socialFormats;





export default function Page() {

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<SocialFormat>("Instagram Square (1:1)");
  const [isUploading, setIsUploading] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);


  useEffect(() => {
    if (uploadedImage) {
      setIsTransforming(false);
    }
  }, [selectedFormat, setIsTransforming])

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
    if (!imagRef.current) return;
    fetch(imagRef.current.src) // thid is trying to fetch the transformed image from the cloudinary URL and then converting it to a blob so that it can be downloaded. The code uses the Fetch API to make a GET request to the image URL, and then it converts the response to a blob using the `response.blob()` method. Once the blob is created, it generates a temporary URL for the blob using `window.URL.createObjectURL(blob)`, which allows the browser to treat the blob as a downloadable file. The code then creates a temporary anchor element, sets its href to the blob URL, and triggers a click event to start the download. After the download is initiated, it removes the anchor element from the DOM and revokes the blob URL to clean up resources.
      .then(response => response.blob()) // querying the image URL and converting the response to a blob, which is a binary representation of the image data. This allows the code to handle the image as a file that can be downloaded, rather than just a URL.
      .then(blob => {

        const url = window.URL.createObjectURL(blob); // this is trying to control the blob URL that is created when the image is downloaded, and then revoking it after the download is complete to free up memory. The code creates a temporary anchor element, sets its href to the blob URL, and triggers a click event to start the download. After the download is initiated, it removes the anchor element from the DOM and revokes the blob URL to clean up resources.
        const a = document.createElement("a"); // this is creating a temporary anchor element that will be used to trigger the download of the image. The anchor element is not added to the DOM until the download is initiated, and it is removed immediately after the click event is triggered to start the download.
        a.href = url; // this is setting the href attribute of the anchor element to the blob URL that was created from the image. This allows the browser to recognize that the link is pointing to a downloadable file.
        a.download = "transformed-image.jpg"; // this is setting the download attribute of the anchor element to specify the filename for the downloaded file.
        document.body.appendChild(a); // this is adding the anchor element to the DOM so that it can be clicked programmatically to start the download. The anchor element is not visible to the user, and it is removed immediately after the click event is triggered.
        a.click(); // this is programmatically triggering a click event on the anchor element, which initiates the download of the image. The browser will handle the download process based on the href and download attributes that were set on the anchor element.
        a.remove(); // this is removing the anchor element from the DOM after the click event has been triggered to clean up resources. Since the anchor element was only needed to start the download, it can be safely removed from the DOM once it has served its purpose.
        window.URL.revokeObjectURL(url); // this is revoking the blob URL that was created for the image after the download has been initiated. Revoking the blob URL is important to free up memory resources, as blob URLs can consume memory if they are not properly cleaned up. By calling `window.URL.revokeObjectURL(url)`, you ensure that the blob URL is released and does not continue to consume memory after it is no longer needed.
        document.body.removeChild(a); // this is removing the anchor element from the DOM after the click event has been triggered to clean up resources. Since the anchor element was only needed to start the download, it can be safely removed from the DOM once it has served its purpose.
      })
      .catch(error => console.error("Error downloading image:", error));
  }

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-center">
        Social Media Image Creator
      </h1>

      <div className="card">
        <div className="card-body">
          <h2 className="card-title mb-4">Upload an Image</h2>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Choose an image file</span>
            </label>
            <input
              type="file"
              onChange={handleFileUpload}
              className="file-input file-input-bordered file-input-primary w-full"
            />
          </div>

          {isUploading && (
            <div className="mt-4">
              <progress className="progress progress-primary w-full"></progress>
            </div>
          )}

          {uploadedImage && (
            <div className="mt-6">
              <h2 className="card-title mb-4">Select Social Media Format</h2>
              <div className="form-control">
                <select
                  className="select select-bordered w-full"
                  value={selectedFormat}
                  onChange={(e) =>
                    setSelectedFormat(e.target.value as SocialFormat)
                  }
                >
                  {Object.keys(socialFormats).map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6 relative">
                <h3 className="text-lg font-semibold mb-2">Preview:</h3>
                <div className="flex justify-center">
                  {isTransforming && (
                    <div className="absolute inset-0 flex items-center justify-center bg-base-100 bg-opacity-50 z-10">
                      <span className="loading loading-spinner loading-lg"></span>
                    </div>
                  )}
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
                  />
                </div>
              </div>

              <div className="card-actions justify-end mt-6">
                <button className="btn btn-primary" onClick={handleDownload}>
                  Download for {selectedFormat}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
