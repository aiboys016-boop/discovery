import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { getImageUrl } from '../../utils/imageUtils';

const SIZES = {
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-20 h-20',
};

export default function Thumbnail({ image, size = 'md', alt = '' }) {
  const [failed, setFailed] = useState(false);
  const src = image ? getImageUrl(image, '') : '';
  const dims = SIZES[size] || SIZES.md;

  if (!src || failed) {
    return (
      <span className={`${dims} rounded-lg bg-beige text-muted-text flex items-center justify-center shrink-0`}>
        <ImageIcon size={16} />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`${dims} rounded-lg object-cover bg-beige shrink-0`}
    />
  );
}
