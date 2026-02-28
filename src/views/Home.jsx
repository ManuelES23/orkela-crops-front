import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className='min-h-screen bg-linear-to-br from-blue-900 to-blue-700 flex items-center justify-center'>
      <div className='text-center text-white'>
        <div className='mx-auto h-24 w-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mb-8'>
          <span className='text-3xl font-bold text-blue-900'>S3.0</span>
        </div>

        <h1 className='text-5xl font-bold mb-4'>SENTINEL 3.0</h1>
        <p className='text-xl text-blue-200 mb-8'>
          Sistema multiempresa de gestión integral
        </p>

        <div className='space-x-4'>
          {isAuthenticated ? (
            <Link
              to='/select-enterprise'
              className='bg-white text-blue-900 px-6 py-3 rounded-lg font-medium hover:bg-blue-50 transition-colors'
            >
              Seleccionar Empresa
            </Link>
          ) : (
            <>
              <Link
                to='/login'
                className='bg-white text-blue-900 px-6 py-3 rounded-lg font-medium hover:bg-blue-50 transition-colors'
              >
                Iniciar Sesión
              </Link>
              <Link
                to='/select-enterprise'
                className='border border-white text-white px-6 py-3 rounded-lg font-medium hover:bg-white dark:hover:bg-gray-700 hover:text-blue-900 transition-colors'
              >
                Ver Demo
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
