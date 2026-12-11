import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { indiaPhotos, seminarVideo, seminarPoster } from "@/lib/india-media";
export function VenueGallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const photo = selected === null ? null : indiaPhotos[selected];
  function move(direction: number) {
    setSelected((current) =>
      current === null ? 0 : (current + direction + indiaPhotos.length) % indiaPhotos.length,
    );
  }
  return (
    <div className="venue-media">
      <div className="section-heading">
        <div>
          <p className="eyebrow">CAMBRIDGE INSTITUTE OF TECHNOLOGY · INDIA</p>
          <h2>Inside the campus.</h2>
        </div>
        <span className="small-note">Existing facilities · supplied venue photographs</span>
      </div>
      <div className="venue-photo-grid">
        {indiaPhotos.map((item, index) => (
          <figure key={item.title}>
            <Button
              variant="ghost"
              className="venue-photo-button"
              aria-label={`View ${item.title}`}
              onClick={() => setSelected(index)}
            >
              <img
                src={item.thumb}
                srcSet={`${item.thumb} 640w, ${item.full} 1600w`}
                sizes="(max-width:600px) 100vw, (max-width:900px) 50vw, 33vw"
                alt={item.caption}
                loading="lazy"
                width={640}
                height={426}
              />
              <span className="venue-expand">
                <Expand size={18} />
              </span>
            </Button>
            <figcaption>
              <h3>{item.title}</h3>
              <p>{item.caption}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="venue-tour">
        <div>
          <p className="eyebrow">VENUE VIDEO</p>
          <h3>Second-floor seminar hall.</h3>
          <p>
            A short view of the existing room, its tables and projection screen. Event layout and
            certified capacity remain subject to technical approval.
          </p>
        </div>
        <video
          controls
          playsInline
          muted
          preload="none"
          poster={seminarPoster.url}
          aria-label="Second-floor seminar hall video tour"
        >
          <source src={seminarVideo.url} type="video/mp4" />
          Your browser does not support this video.
        </video>
      </div>
      <Dialog.Root
        open={photo !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="venue-lightbox-overlay" />
          <Dialog.Content
            className="venue-lightbox"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                move(1);
              }
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                move(-1);
              }
            }}
          >
            {photo && (
              <>
                <div className="venue-lightbox-top">
                  <Dialog.Title>{photo.title}</Dialog.Title>
                  <Dialog.Close asChild>
                    <Button variant="navigation" size="icon" aria-label="Close photo">
                      <X />
                    </Button>
                  </Dialog.Close>
                </div>
                <img src={photo.full} alt={photo.caption} />
                <div className="venue-lightbox-bottom">
                  <Button
                    variant="heroOutline"
                    size="icon"
                    aria-label="Previous photo"
                    onClick={() => move(-1)}
                  >
                    <ArrowLeft />
                  </Button>
                  <div>
                    <Dialog.Description>{photo.caption}</Dialog.Description>
                    <span>
                      {(selected ?? 0) + 1} / {indiaPhotos.length}
                    </span>
                  </div>
                  <Button
                    variant="heroOutline"
                    size="icon"
                    aria-label="Next photo"
                    onClick={() => move(1)}
                  >
                    <ArrowRight />
                  </Button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
