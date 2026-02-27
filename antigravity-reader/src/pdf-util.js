import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export const convertPdfToImages = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  const images = [];

  // Kita buat SATU canvas saja di luar loop untuk digunakan bergantian (reuse)
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2 });
    
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    // Bersihkan dan warnai putih
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);

    const renderTask = page.render({ canvasContext: context, viewport: viewport });
    await renderTask.promise;
    
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8));
    const imageFile = new File([blob], `page-${i}.jpg`, { type: 'image/jpeg' });
    images.push(imageFile);

    // OPSIONAL: Lepas memori halaman setelah selesai
    page.cleanup(); 
  }

  // Bersihkan canvas setelah selesai semua
  canvas.width = 0;
  canvas.height = 0;

  return images;
};