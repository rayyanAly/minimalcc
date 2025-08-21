import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { saveAs } from 'file-saver';

const GeneratePDF: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadImageToBuffer = async (url: string, isCdn: boolean = false): Promise<ArrayBuffer | null> => {
    try {
      // Use proxy for CDN images, direct URL for local images
      const imageUrl = isCdn ? `/api/proxy-image?url=${encodeURIComponent(url)}` : url;
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch image from ${url}: ${response.statusText}`);
      }
      return await response.arrayBuffer();
    } catch (error) {
      console.error(`Error fetching image from ${url}:`, error);
      return null;
    }
  };

  const generatePDF = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Create a new PDF document
      const pdfDoc = await PDFDocument.create();
      let page = pdfDoc.addPage([595, 842]); // A4 size in points (portrait)

      const { width, height } = page.getSize();
      const margin = 50;
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontSize = 12;
      const lineHeight = fontSize * 1.2;

      // Add text
      page.setFont(font);
      page.setFontSize(fontSize);
      let currentY = height - margin;

      page.drawText('Sample PDF Document', {
        x: margin,
        y: currentY,
        size: 24,
        color: rgb(0, 0, 0),
      });

      currentY -= 40;

      const sampleText = `
        This is a sample PDF generated using pdf-lib in a Next.js application.
        It includes a local image and multiple CDN images, fetched via a proxy to bypass CORS.
        The PDF is full-page and readable with proper margins.
      `;

      const textLines = sampleText.split('\n').map(line => line.trim());
      textLines.forEach(line => {
        page.drawText(line, {
          x: margin,
          y: currentY,
          size: fontSize,
          color: rgb(0, 0, 0),
        });
        currentY -= lineHeight;
      });

      // Image URLs (local and CDN)
      const imageUrls = [
        // { url: '/images/local-image.jpg', caption: 'Local Image', isCdn: false },
        { url: 'https://cdn.lifesmile.ae/ls/product/LIFEP12-MIX-19-1-GOLD-0-1750682798369.jpeg', caption: 'CDN Image 1', isCdn: true },
        // { url: 'https://via.placeholder.com/300x200', caption: 'CDN Image 2 (Fallback)', isCdn: true }, // CORS-enabled fallback
      ];

      for (const { url, caption, isCdn } of imageUrls) {
        let image;
        try {
          const imageBytes = await loadImageToBuffer(url, isCdn);
          if (!imageBytes) {
            throw new Error(`No image data received for ${url}`);
          }
          try {
            image = await pdfDoc.embedJpg(imageBytes); // Try JPG
          } catch (jpgError) {
            console.warn(`JPG embedding failed for ${url}, trying PNG:`, jpgError);
            image = await pdfDoc.embedPng(imageBytes); // Try PNG
          }

          const imageWidth = 300;
          const imageHeight = (image.height / image.width) * imageWidth;
          const maxImageHeight = 200;

          // Scale image
          const scaledHeight = imageHeight > maxImageHeight ? maxImageHeight : imageHeight;
          const scaledWidth = (scaledHeight / imageHeight) * imageWidth;

          currentY -= scaledHeight + 20;

          if (currentY < margin) {
            // Add new page if content exceeds current page
            page = pdfDoc.addPage([595, 842]);
            page.setFont(font);
            page.setFontSize(fontSize);
            currentY = height - margin;
          }

          page.drawImage(image, {
            x: margin,
            y: currentY,
            width: scaledWidth,
            height: scaledHeight,
          });

          // Add caption
          currentY -= scaledHeight + lineHeight;
          page.drawText(caption, {
            x: margin,
            y: currentY,
            size: fontSize,
            color: rgb(0.5, 0.5, 0.5),
          });
        } catch (error) {
          const errorMessage = `Failed to load or embed image from ${url}`;
          console.error(errorMessage);
          setError((prev) => (prev ? `${prev}; ${errorMessage}` : errorMessage));
          page.drawText(errorMessage, {
            x: margin,
            y: currentY - lineHeight,
            size: fontSize,
            color: rgb(1, 0, 0),
          });
          currentY -= lineHeight + 20;
        }
      }

      // Save the PDF
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      saveAs(blob, 'generated-document.pdf');
    } catch (error) {
      const errorMessage = `Error generating PDF: ${error instanceof Error ? error.message : 'Unknown error'}`;
      console.error(errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col justify-center items-center p-4">
      <button
        onClick={generatePDF}
        disabled={isLoading}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
      >
        {isLoading ? 'Generating...' : 'Generate PDF'}
      </button>
      {error && <p className="text-red-500 mt-2">{error}</p>}
    </div>
  );
};

export default GeneratePDF;