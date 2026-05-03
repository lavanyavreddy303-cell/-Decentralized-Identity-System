import { FileUp } from 'lucide-react';

export default function Upload() {
  return (
    <div className="max-w-2xl">
      <div className="bg-[#121212] border border-gray-800 rounded-2xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
            <FileUp size={24} />
          </div>
          <h3 className="text-xl font-bold text-white">Upload Credential</h3>
        </div>

        <div className="border-2 border-dashed border-gray-800 rounded-2xl p-12 text-center hover:border-blue-500/50 transition-all cursor-pointer group">
          <div className="flex justify-center mb-4">
            <FileUp size={48} className="text-gray-600 group-hover:text-blue-500 transition-colors" />
          </div>
          <p className="text-gray-500">Drag and drop your JSON credential here or click to browse</p>
          <p className="text-gray-700 text-xs mt-2 italic">Supports .json, .pdf (max 5MB)</p>
        </div>

        <button className="w-full mt-6 bg-gray-800 text-gray-500 font-bold py-3 rounded-xl cursor-not-allowed">
          Issue Credential (Coming Soon)
        </button>
      </div>
    </div>
  );
}
