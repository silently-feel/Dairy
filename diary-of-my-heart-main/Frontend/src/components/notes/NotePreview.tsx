import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, EffectCreative } from "swiper/modules";
import dayjs from "dayjs";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/effect-creative";

interface NotePreviewProps {
  note: any;
  onClose: () => void;
  currentUser?: string;
}

export const NotePreview = ({ note, onClose, currentUser }: NotePreviewProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  useEffect(() => {
    const starsContainer = document.querySelector(".stars");
    if (starsContainer) {
      starsContainer.innerHTML = "";
      for (let i = 0; i < 150; i++) {
        const star = document.createElement("div");
        star.className = "star";
        star.style.width = Math.random() * 3 + "px";
        star.style.height = star.style.width;
        star.style.left = Math.random() * 100 + "%";
        star.style.top = Math.random() * 100 + "%";
        star.style.position = "absolute";
        star.style.background = "white";
        star.style.borderRadius = "50%";
        star.style.animation = "twinkle 1.5s infinite ease-in-out";
        star.style.animationDelay = Math.random() * 2 + "s";
        starsContainer.appendChild(star);
      }
    }
  }, []);

  const formattedDate = note.createdAt
    ? dayjs(note.createdAt).format("MMMM D, YYYY")
    : "Unknown Date";

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-gradient-to-b from-[#0a0a2a] to-[#1a1a4a] text-white font-sans">
      <div className="ambient-light fixed w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1)_0%,transparent_50%)] z-0" />
      <div className="spotlight fixed top-0 left-1/2 w-[400px] h-[400px] transform -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_70%)] animate-pulse z-0" />
      <div className="stars fixed top-0 left-0 w-full h-full pointer-events-none z-0" />

      <div className="fixed top-5 right-5 z-10">
        <Button variant="ghost" onClick={onClose} className="text-white">
          <X className="w-6 h-6" />
        </Button>
      </div>

      {fullscreenImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
          <img
            src={fullscreenImage}
            className="max-w-[90vw] max-h-[90vh] rounded shadow-lg object-contain"
            alt="Full Preview"
          />
          <button
            className="absolute top-5 right-5 bg-white/20 p-2 rounded-full"
            onClick={() => setFullscreenImage(null)}
          >
            <X className="text-white" />
          </button>
        </div>
      )}

      <div className="relative z-10 max-w-4xl mx-auto py-16 px-6 space-y-12">
        <h1 className="text-center text-4xl font-[Dancing_Script] text-pink-400 mb-4 drop-shadow-xl">
          {note.title || "Untitled Memory"}
        </h1>

        <div className="text-center">
          <p className="text-lg max-w-xl mx-auto bg-white/10 px-6 py-4 rounded-lg text-pink-100 hover:scale-105 transition-transform duration-300 shadow-lg backdrop-blur-sm font-serif">
            {note.content}
          </p>
          <p className="text-sm text-pink-300 mt-2 italic">
            ✍️ Written on: {formattedDate}
          </p>
        </div>

        {note.media && (
          <div className="relative w-full max-w-3xl mx-auto">
            <Swiper
              spaceBetween={30}
              slidesPerView={1}
              onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
              navigation={{
                nextEl: ".next-button",
                prevEl: ".prev-button"
              }}
              autoplay={{ delay: 5000, disableOnInteraction: false }}
              loop
              modules={[Navigation, Autoplay, EffectCreative]}
              effect="creative"
              creativeEffect={{
                prev: {
                  shadow: true,
                  translate: [0, 0, -400],
                  rotate: [0, 100, 0]
                },
                next: {
                  shadow: true,
                  translate: [0, 0, -400],
                  rotate: [0, -100, 0]
                }
              }}
              className="rounded-xl overflow-hidden shadow-lg"
            >
              <SwiperSlide>
                <div className="w-full h-[500px] flex flex-col items-center justify-center text-center bg-white/10 backdrop-blur rounded-xl p-10">
                  <h2 className="text-2xl font-[Dancing_Script] text-pink-300 mb-4">
                    Dear Diary,
                  </h2>
                  <p className="text-pink-100 max-w-md font-serif text-lg italic">
                    Another day, another memory... Let’s revisit something special 💫
                  </p>
                </div>
              </SwiperSlide>

              {note.media.map((item: any, index: number) => (
                <SwiperSlide key={index}>
                  <div className="w-full h-[500px] relative group bg-black/30 flex items-center justify-center">
                    {item.type === "image" ? (
                      <div className="w-full h-full relative flex items-center justify-center">
                        <img
                          src={item.url}
                          alt={item.description}
                          className="max-w-full max-h-full object-contain cursor-pointer"
                          onClick={() => setFullscreenImage(item.url)}
                        />
                        <button
                          onClick={() => setFullscreenImage(item.url)}
                          className="absolute top-3 right-3 bg-black/50 text-white p-1 rounded-full hidden group-hover:block"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <video
                        src={item.url}
                        controls
                        className="w-full h-full object-contain"
                      />
                    )}
                    {item.description && (
                      <div className="absolute bottom-0 w-full bg-black/40 text-pink-100 text-center p-3 text-sm italic">
                        {item.description}
                      </div>
                    )}
                  </div>
                </SwiperSlide>
              ))}

              <SwiperSlide>
                <div className="w-full h-[500px] flex flex-col items-center justify-center text-center bg-white/10 backdrop-blur rounded-xl p-10">
                  <h2 className="text-2xl font-[Dancing_Script] text-pink-300 mb-4">
                    Until we meet again...
                  </h2>
                  <p className="text-pink-100 max-w-md font-serif text-lg italic mb-2">
                    This memory is now safe in your heart — and in Lovely Diary 💌
                  </p>
                  {currentUser && (
                    <p className="text-pink-300 text-sm italic">— {currentUser}</p>
                  )}
                </div>
              </SwiperSlide>
            </Swiper>

            <div className="flex justify-between mt-4 px-8">
              <button className="prev-button bg-pink-500/70 hover:bg-pink-500 text-white rounded-full p-2">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button className="next-button bg-pink-500/70 hover:bg-pink-500 text-white rounded-full p-2">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};
