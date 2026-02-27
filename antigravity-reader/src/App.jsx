import React, { useState, useRef, useEffect } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { Upload, ChevronLeft, ChevronRight, BookOpen, Trash2, Library as LibraryIcon, X } from 'lucide-react';
import { convertPdfToImages } from './pdf-util';

function App() {
  const [images, setImages] = useState([]);
  const [library, setLibrary] = useState([]);
  const [isLoading, setIsLoading] = useState(false); // State baru untuk loading
  const [showLibrary, setShowLibrary] = useState(false);
  const [currentTitle, setCurrentTitle] = useState("");
  const bookRef = useRef(null);

  const onDrop = async (e) => {
    let files = Array.from(e.target.files);
    if (files.length === 0) return;

    const title = prompt("Masukkan Judul Komik:");
    if (!title) return;

    setIsLoading(true); // Aktifkan overlay loading

    const formData = new FormData();
    formData.append('title', title);

    try {
      // CEK: Jika file tunggal dan tipenya PDF
      if (files.length === 1 && files[0].type === 'application/pdf') {
        const pdfImages = await convertPdfToImages(files[0]);
        pdfImages.forEach(file => formData.append('pages', file));
      } else {
        // Jika upload folder gambar langsung
        files.forEach(file => formData.append('pages', file));
      }

      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if(response.ok) {
        fetchLibrary(); // Refresh list library
        alert("Komik berhasil mendarat!");
      }
    } catch (error) {
      console.error("Gagal proses:", error);
      alert("Oops! Terjadi kesalahan saat memproses file.");
    } finally {
      setIsLoading(false); // Matikan overlay loading
    }
  };

  const openComic = (comic) => {
    setImages(comic.pages);
    setCurrentTitle(comic.title);
    setShowLibrary(false); // Tutup overlay library setelah memilih
  };

  const fetchLibrary = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/comics');
      const data = await response.json();
      setLibrary(data);
    } catch (error) {
      console.error("Gagal mengambil library:", error);
    }
  };

  // Jalankan fetch saat komponen pertama kali dimuat
  useEffect(() => {
    fetchLibrary();
  }, []);
  return (
    
    <div className="min-h-screen bg-slate-950 text-white">
      {isLoading && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-xl flex flex-col items-center justify-center">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center animate-bounce text-indigo-400">
              <Upload size={32} />
            </div>
          </div>
          <h2 className="mt-8 text-2xl font-bold tracking-tight">Defying Gravity...</h2>
          <p className="text-slate-400 mt-2">Sedang menyiapkan lembaran komikmu.</p>
        </div>
      )}
      
      {/* Navigation Bar */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-4xl">
        <div className="bg-slate-900/80 backdrop-blur-2xl border border-white/10 p-4 rounded-3xl flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <BookOpen size={20} />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold leading-tight">AntiGravity</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">{currentTitle || "No Comic Selected"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowLibrary(!showLibrary)}
              className="p-2 hover:bg-white/5 rounded-xl transition-colors flex items-center gap-2 px-4 border border-white/5"
            >
              <LibraryIcon size={18} />
              <span className="text-sm font-medium">Library</span>
            </button>
            <label className="bg-white text-black hover:bg-slate-200 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2">
              <Upload size={16} />
              <span>Upload</span>
             <input 
  type="file" 
  multiple 
  onChange={onDrop} 
  className="hidden" 
  accept="image/*,.pdf" // Tambahkan .pdf di sini
/>
            </label>
          </div>
        </div>
      </nav>

      {/* Library Overlay */}
      {showLibrary && (
        <div className="fixed inset-0 z-[60] bg-slate-950/90 backdrop-blur-md p-8 pt-32 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold">Your Collections</h2>
              <button onClick={() => setShowLibrary(false)} className="p-2 bg-white/5 rounded-full hover:bg-white/10">
                <X size={24} />
              </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {library.map((comic, idx) => (
                <div 
                  key={idx} 
                  onClick={() => openComic(comic)}
                  className="group cursor-pointer space-y-3"
                >
                  <div className="aspect-[3/4] bg-slate-800 rounded-2xl overflow-hidden border border-white/5 group-hover:border-indigo-500/50 transition-all group-hover:-translate-y-2 shadow-lg">
                    <img src={comic.pages[0]} alt={comic.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="font-medium text-sm truncate px-1">{comic.title}</h3>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reader Area */}
      <main className="pt-40 flex flex-col items-center justify-center min-h-screen">
        {images.length > 0 ? (
          <div className="animate-float">
            <HTMLFlipBook 
              width={350} height={500} size="stretch"
              minWidth={300} maxWidth={800}
              minHeight={450} maxHeight={1200}
              ref={bookRef}
              className="shadow-2xl rounded-lg"
            >
              {images.map((url, index) => (
                <div key={index} className="bg-white">
                  <img src={url} alt={`p${index}`} className="w-full h-full object-contain" />
                </div>
              ))}
            </HTMLFlipBook>
          </div>
        ) : (
          <div className="text-center opacity-40">
            <LibraryIcon size={64} className="mx-auto mb-4" />
            <p>Pilih komik dari library atau upload baru</p>
          </div>
        )}
      </main>

      {/* Control Page */}
      {images.length > 0 && (
        <div className="fixed bottom-10 flex gap-4 bg-slate-900/90 backdrop-blur-xl p-2 rounded-2xl border border-white/10 shadow-2xl">
          <button onClick={() => bookRef.current.pageFlip().flipPrev()} className="p-4 hover:bg-white/5 rounded-xl"><ChevronLeft /></button>
          <button onClick={() => bookRef.current.pageFlip().flipNext()} className="p-4 hover:bg-white/5 rounded-xl"><ChevronRight /></button>
        </div>
      )}
    </div>
  );
}

export default App;