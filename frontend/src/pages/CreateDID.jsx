import { useState } from 'react';
import axios from 'axios';
import { UserCheck, Loader2, CheckCircle2, RefreshCw } from 'lucide-react';

export default function CreateDID() {
  const [did, setDid] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const generateDID = () => {
    const hex = Array.from({length: 20}, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setDid(`did:ethr:0x${hex}`);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/did/register', { did });
      setResult({ success: true, message: res.data.message });
    } catch (err) {
      setResult({ success: false, message: "Registration failed. Ensure node is running." });
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="fintech-card">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-600">
            <UserCheck size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Create Identity</h2>
            <p className="text-slate-500">Register your unique DID on the blockchain</p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Digital Identifier (DID)</label>
            <div className="relative">
              <input 
                type="text" value={did} onChange={(e) => setDid(e.target.value)}
                placeholder="did:ethr:0x..."
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all pr-14"
                required
              />
              <button 
                type="button" onClick={generateDID}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 rounded-2xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Register Identity'}
          </button>
        </form>

        {result && (
          <div className={`mt-8 p-6 rounded-2xl flex items-start gap-4 ${result.success ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
            <CheckCircle2 size={24} className="mt-0.5 shrink-0" />
            <p className="font-medium">{result.message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
