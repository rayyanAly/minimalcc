import type { IProductItem } from 'src/types/product';

import { useEffect } from 'react';

import Box from '@mui/material/Box';

import { Image } from 'src/components/image';
import { Lightbox, useLightBox } from 'src/components/lightbox';
import {
  Carousel,
  useCarousel,
  CarouselThumb,
  CarouselThumbs,
  CarouselArrowNumberButtons,
} from 'src/components/carousel';
import { ROUTE } from 'src/global-config';

// ----------------------------------------------------------------------

type Props = {
  images?: IProductItem['images'];
};

export function ProductDetailsCarousel({ images }: Props) {
  const carousel = useCarousel({ thumbs: { slidesToShow: 'auto' } });
  // 1) coerce `images` into a string[]
  let imgList: string[] = [];
  if (Array.isArray(images)) {
    imgList = images;
  } else if (typeof images === 'string') {
    try {
      imgList = JSON.parse(images);
    } catch {
      console.warn('ProductDetailsCarousel: failed to JSON.parse(images)', images);
    }
  }

  // 2) turn each src into a slide object
  const slides = imgList.map((src) => ({ src }));

  // console.log(`Prouct images ==> ${ROUTE.IMAGE_CDN}/product/${slides[0].src}`);

  const lightbox = useLightBox(slides);

  useEffect(() => {
    if (lightbox.open) {
      carousel.mainApi?.scrollTo(lightbox.selected, true);
    }
  }, [carousel.mainApi, lightbox.open, lightbox.selected]);
  return (
    <>
      <div>
        <Box sx={{ mb: 2.5, position: 'relative' }}>
          <CarouselArrowNumberButtons
            {...carousel.arrows}
            options={carousel.options}
            totalSlides={carousel.dots.dotCount}
            selectedIndex={carousel.dots.selectedIndex + 1}
            sx={{ right: 16, bottom: 16, position: 'absolute' }}
          />

          <Carousel carousel={carousel} sx={{ borderRadius: 2 }}>
            {slides.map((slide) => (
              // <h1>{slide.src}</h1>
              <Image
                key={slide.src}
                alt={slide.src}
                src={`${ROUTE.IMAGE_CDN}/product/${slide.src}`}
                ratio="1/1"
                onClick={() => lightbox.onOpen(slide.src)}
                sx={{ cursor: 'zoom-in', minWidth: 320 }}
              />
            ))}
          </Carousel>
        </Box>

        <CarouselThumbs
          ref={carousel.thumbs.thumbsRef}
          options={carousel.options?.thumbs}
          slotProps={{ disableMask: true }}
          sx={{ width: 360 }}
        >
          {slides.map((item, index) => (
            <CarouselThumb
              key={index}
              index={index}
              src={`${ROUTE.IMAGE_CDN}/product/${item?.src}`}
              selected={index === carousel.thumbs.selectedIndex}
              onClick={() => carousel.thumbs.onClickThumb(index)}
            />
          ))}
        </CarouselThumbs>
      </div>

      <Lightbox
        index={lightbox.selected}
        slides={slides}
        open={lightbox.open}
        close={lightbox.onClose}
        onGetCurrentIndex={(index) => lightbox.setSelected(index)}
      />
    </>
  );
}
