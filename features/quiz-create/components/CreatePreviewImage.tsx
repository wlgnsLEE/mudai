import Image from "next/image";

type CreatePreviewImageProps = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
};

const isLocalPreviewSrc = (src: string) => {
  return src.startsWith("blob:") || src.startsWith("data:");
};

export const CreatePreviewImage = ({
  src,
  alt,
  sizes,
  className = "",
}: CreatePreviewImageProps) => {
  if (isLocalPreviewSrc(src)) {
    return (
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 w-full h-full ${className}`}
      />
    );
  }

  return <Image src={src} alt={alt} fill sizes={sizes} className={className} />;
};
