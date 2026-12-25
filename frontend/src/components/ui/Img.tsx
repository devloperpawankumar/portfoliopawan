import { sized } from '../../config';
import { useContent } from '../../content/useContent';

interface Props { src: string; alt?: string; className?: string; width?: number; eager?: boolean }

// Alt text set in the media library wins over the fallback.
const Img = ({ src, alt = '', className, width = 800, eager }: Props) => {
  const { mediaAlt } = useContent();
  return (
    <img
      src={sized(src, width)}
      srcSet={src.includes('res.cloudinary.com') ? `${sized(src, width)} 1x, ${sized(src, width * 2)} 2x` : undefined}
      alt={mediaAlt[src] || alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
};

export default Img;
