interface LoadingProps {
  message?: string;
}

const Loading = ({ message = 'Loading…' }: LoadingProps) => (
  <div className="flex flex-col items-center justify-center w-full py-24 gap-4">
    <div className="w-10 h-10 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
    <p className="text-sm text-gray-400 tracking-wide">{message}</p>
  </div>
);

export default Loading;
