import { useRef, useState, useEffect } from "react";
import { video } from "../../utils/video";
import { icon } from "../../utils/icon";
import { img } from "../../utils/img";
import LoginForm from "../../components/login_components/Login";
import './lancement.css';

const Lancement = () => {
  const [videoTerminee, setVideoTerminee] = useState(false);
  const [afficherLogin, setAfficherLogin] = useState(false);
  const videoRef = useRef(null);

  const handleVideoEnd = () => {
    setTimeout(() => {
      setVideoTerminee(true);
    }, 1000);
  };

  useEffect(() => {
    if (videoTerminee) {
      const timer = setTimeout(() => {
        setAfficherLogin(true);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [videoTerminee]);

  return (
    <div className="flex items-center justify-center w-full h-screen">
      {/* {!videoTerminee ? (
        <video
          ref={videoRef}
          src={video.polymorphVideo}
          autoPlay
          muted
          controls={false}
          onEnded={handleVideoEnd}
          className="w-1/2"
        />
      ) : (
        !afficherLogin ? (
          <div className="flex flex-col items-center justify-center h-screen">
            <div className="flex-1 flex flex-col items-center justify-center fade-slide-up">
              <img
                src={icon.logo_tsarasoa}
                alt="Logo Tsarasoa Lodge"
                className="w-40"
              />
              <h1 className="w-[175px] text-center text-2xl font-semibold text-gray-500">
                Gestion Tsarasoa Lodge
              </h1>
            </div>
            <div className="mb-4 fade-in">
              <img
                src={img.filigrane}
                alt="Filigrane Origami tech"
                className="w-44 opacity-80"
              />
            </div>
          </div>
        ) : ( */}
          <LoginForm />
      {/* //   )
      // )} */}
    </div>
  );
};

export default Lancement;
