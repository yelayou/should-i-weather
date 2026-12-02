import { ImSpinner8 } from 'react-icons/im';

const LoadingIndicator = () => {
  return (
    <div className="flex flex-1 flex-col justify-center items-center">
      <div className="flex justify-center items-center h-500">
          <ImSpinner8 className="text-5xl animate-spin text-white" />
      </div>
    </div>
  );
};

export default LoadingIndicator;