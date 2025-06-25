import './login.css'
import { icon } from '../../utils/icon'
import { img } from '../../utils/img'

const Login = () => {
  return (
    <>
      <div className="flex flex-col w-screen min-h-screen bg-white" >
        <div 
          className="absolute top-2 left-10 grid gap-5 opacity-20"
          style={{ gridTemplateColumns: 'repeat(13, 1fr)' }}
        >
          {Array.from({ length: 143 }).map((_, i) => (
            <span key={i} className="w-2 h-2 bg-gray-300 rounded-full" />
          ))}
        </div>

        <div className="flex-grow flex items-center justify-center z-10">
          <div className="flex w-[900px] min-h-[450px] rounded-[30px] overflow-hidden bg-white shadow-custom">
            <div className="w-[55%] shadow-2xl flex">
              <img
                src={img.paysage_montagneux_village}
                alt="Paysage montagneux avec village"
                className="w-full object-cover"
              />
            </div>

            <div className="w-[45%] flex flex-col justify-center items-center px-10">
              <div className="flex flex-col items-center gap-4">
                <div className="w-[90px] mb-2">
                  <img src={ icon.profil_icon } alt="Profil icon" />
                </div>
                <h1 className="text-2xl font-semibold text-gray-400">Salut,</h1>
                <p className="text-[12px] text-gray-400 text-center mb-6">
                  Connectez-vous pour accéder à notre plateforme de travail. <br />
                  Si vous avez oublié votre Mot de passe,{" "}
                  <a href="#" className="text-blue-400 hover:underline">
                    cliquez ici
                  </a>
                </p>
              </div>

              <div className="w-full">
                <div className='flex flex-col items-center justify-center gap-3 mb-4'>
                  <input
                    type="text"
                    className="w-[300px] text-sm border-b border-gray-400 focus:outline-none py-1 mb-4"
                    placeholder='Téléphone Ou Matricule'
                  />

                  <input
                    type="password"
                    className="w-[300px] text-sm border-b border-gray-400 focus:outline-none py-1 mb-6"
                    placeholder='Mot De Passe'
                  />
                </div>
                <div className='w-full flex items-center justify-center mb-4'>
                  <button className="w-[165px] text-sm py-2 bg-blue-400 hover:bg-blue-500 text-white font-medium rounded-2xl transition duration-200 cursor-pointer">
                    Se Connecter
                  </button>
                </div>

                <div className="mt-8 flex items-center justify-center gap-2">
                  <div>
                    <input type="checkbox" className="border-gray-500" />
                  </div>
                  <div>
                    <span className="text-sm text-gray-400">Se Souvenir De Moi</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center pb-4 z-10">
          <div className='w-[175px] flex items-center justify-center'>
            <img src={icon.logo_tsarasoa} alt="Logo Tsarasoa Lodge" className="w-20 h-14 mx-auto mr-2" />
            <div className="w-px h-5 bg-gray-300 mx-2" />
            <p className="text-sm text-gray-500">
              Gestion <br /> Tsarasoa Lodge
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
