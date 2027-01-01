import { useEffect, useRef, useState } from 'react';
import content from '../../data/content.json';
import { localDate, renderStory } from './renderStory.js';

function saveFile(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isAppleMobile() {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

export function useStoryExport({
  page,
  photo,
  crop,
  overrides,
  sizes,
  hidden,
  extra,
  date,
  setMessage
}) {
  const canvasRef = useRef(null);
  const [file, setFile] = useState(null);
  const [photoShareFailed, setPhotoShareFailed] = useState(false);
  const appleMobile = isAppleMobile();
  const canSaveToPhotos = Boolean(
    appleMobile && file && navigator.share && navigator.canShare?.({ files: [file] })
  );

  useEffect(() => {
    setFile(null);
    setPhotoShareFailed(false);
    if (!photo || page !== 'story') return;
    let cancelled = false;

    async function draw() {
      try {
        await document.fonts.load('900 48px "Noto Sans Devanagari"', content.render.labels[0].text);
        if (cancelled || !canvasRef.current) return;
        const canvas = canvasRef.current;
        renderStory(canvas, photo.image, { crop, overrides, sizes, hidden, extra, date });
        canvas.toBlob(
          (blob) => {
            if (cancelled) return;
            if (!blob) {
              setMessage('render');
              return;
            }
            setFile(new File([blob], `shyam-darshan-${localDate()}.jpg`, { type: 'image/jpeg' }));
          },
          'image/jpeg',
          0.94
        );
      } catch {
        if (!cancelled) setMessage('render');
      }
    }

    draw();
    return () => {
      cancelled = true;
    };
  }, [page, photo, crop, overrides, sizes, hidden, extra, date, setMessage]);

  async function download() {
    if (!file) return;
    setMessage('');
    setPhotoShareFailed(false);
    if (!canSaveToPhotos) {
      saveFile(file);
      if (appleMobile) setMessage('photoSaveFallback');
      return;
    }
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error.name !== 'AbortError') {
        setPhotoShareFailed(true);
        setMessage('photoSaveError');
      }
    }
  }

  function downloadFile() {
    if (file) saveFile(file);
  }

  async function share() {
    if (!file) return;
    if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
      saveFile(file);
      setMessage('shareFallback');
      return;
    }
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error.name !== 'AbortError') setMessage('shareError');
    }
  }

  return {
    canvasRef,
    ready: Boolean(file),
    download,
    downloadFile,
    share,
    canSaveToPhotos,
    photoShareFailed
  };
}
