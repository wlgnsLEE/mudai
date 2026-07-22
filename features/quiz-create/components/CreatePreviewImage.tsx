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
      // Blob/Data URL은 브라우저에서만 존재하는 임시 미리보기라 Next Image가 최적화할 수 없다.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 w-full h-full ${className}`}
      />
    );
  }

  return <Image src={src} alt={alt} fill sizes={sizes} className={className} />;
};
