//src/app/page.tsx

"use client";

import { useState } from "react";
import { Download, Upload, XCircle, Loader2 } from "lucide-react";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    if (target.files) {
      setFile(target.files[0]);
      setError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!file) {
      setError("Please select an Excel file to upload.");
      return;
    }

    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      // Make a POST request to the Rust backend
      const response = await fetch("http://127.0.0.1:3001/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to process the file.");
      }

      // Get the filename from the response headers
      const contentDisposition = response.headers.get("Content-Disposition");
      const filenameMatch =
        contentDisposition && contentDisposition.match(/filename="(.+)"/);
      const filename = filenameMatch ? filenameMatch[1] : "reports.zip";

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      if (err instanceof Error) {
        console.error(err);
        setError(
          err.message || "An unexpected error occurred. Please try again."
        );
      }
    } finally {
      setIsProcessing(false);
      setFile(null);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-6">
          Excel Report Generator
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Upload an Excel file with student data to generate individual PDF
          reports.
        </p>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col items-center space-y-6"
        >
          <label
            htmlFor="file-upload"
            className="flex flex-col items-center justify-center w-full px-6 py-12 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <Upload className="h-10 w-10 text-gray-400 mb-3" />
            <span className="text-gray-500 text-sm font-semibold">
              {file ? file.name : "Click to upload or drag and drop"}
            </span>
          </label>
          <input
            id="file-upload"
            name="file"
            type="file"
            className="hidden"
            accept=".xlsx"
            onChange={handleFileChange}
          />

          {error && (
            <div className="flex items-center text-red-600 space-x-2 bg-red-50 p-3 rounded-lg">
              <XCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            disabled={isProcessing || !file}
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Download className="h-5 w-5" />
                <span>Generate & Download Reports</span>
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
