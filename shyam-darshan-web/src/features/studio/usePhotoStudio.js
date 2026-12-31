import { useEffect, useRef, useState } from 'react';
import content from '../../data/content.json';
import { DEFAULT_CROP } from './crop.js';
import { openPhoto } from './imageValidation.js';

const validationMessages = new Set(['format', 'size', 'dimensions']);

export function usePhotoStudio() {
  const [photo, setPhoto] = useState(null);
  const [crop, setCrop] = useState(DEFAULT_CROP);
  const [overrides, setOverrides] = useState({});
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('initial');
  const request = useRef(0);

  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  useEffect(
    () => () => {
      request.current++;
    },
    []
  );

  async function loadFile(file) {
    if (!file) return;
    const id = ++request.current;
    try {
      const next = await openPhoto(file);
      if (id !== request.current) {
        URL.revokeObjectURL(next.url);
        return;
      }
      setCrop(DEFAULT_CROP);
      setPhoto(next);
      setMessage('selected');
    } catch (error) {
      if (id === request.current) {
        setMessage(validationMessages.has(error.message) ? error.message : 'decode');
      }
    }
  }

  function removePhoto() {
    request.current++;
    setPhoto(null);
    setMessage('initial');
  }

  function saveLabel(index, value) {
    if (content.render.labels[index].date) setDate(value);
    else setOverrides((previous) => ({ ...previous, [index]: value.slice(0, 160) }));
  }

  function resetLabels() {
    setOverrides({});
    setDate('');
  }

  return {
    photo,
    crop,
    setCrop,
    overrides,
    date,
    message,
    setMessage,
    loadFile,
    removePhoto,
    saveLabel,
    resetLabels
  };
}
