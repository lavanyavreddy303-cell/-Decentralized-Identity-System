import { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Plus, CheckCircle2, ChevronRight, Loader2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDID } from '../context/DIDContext';

export default function Credentials() {
  const [creds, setCreds] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { API_BASE } = useDID();
  const userDID = localStorage.getItem('user_did') || JSON.parse(localStorage.getItem('did_session') || '{}').did;

  const fetchCreds = async () => {
    try {
      const res = await axios.get(`${API_BASE}/credentials?did=${userDID}`);
      setCreds(res.data.credentials);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchCreds(); }, []);

  const issueCred = async () => {
    if (!userDID) return alert("Please register your identity first.");
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/credential/issue`, {
        did: userDID, 
        name: "University Certificate",
        credentialType: "Academic",
        issuer: "Blockchain University",
        issueDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + 31536000000).toISOString() // 1 year later
      });
      fetchCreds();
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-8 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white mb-4">Credentials</h2>
          <p className="text-gray-500 text-lg">Manage your cryptographically signed verifiable assets.</p>
        </div>
        <button onClick={issueCred} disabled={loading} className="glow-button flex items-center gap-3">
          {loading ? <Loader2 className="animate-spin" /> : <Plus size={20} />}
          Issue Credential
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {creds.length === 0 ? (
          <div className="panel-card p-24 text-center border-dashed border-2 border-white/5 opacity-50">
            <Sparkles className="mx-auto text-gray-700 mb-4" size={48} />
            <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">No credentials anchored to your DID</p>
          </div>
        ) : (
          creds.map((c) => (
            <div key={c.id} className="panel-card p-10 flex flex-col md:flex-row justify-between items-center group hover:bg-[#111A2E] transition-all">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center shadow-inner">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-white mb-2">{c.type}</h4>
                  <p className="text-gray-500 font-medium">{c.data}</p>
                  <div className="flex items-center gap-4 mt-6">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/70 border border-emerald-500/20 px-3 py-1 rounded-full">Status: {c.status}</span>
                    <span className="text-[10px] font-black tracking-widest text-gray-600 uppercase italic">Issued: {new Date(c.issuedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => navigate('/verify')} className="text-purple-500 font-black uppercase tracking-widest flex items-center gap-2 hover:translate-x-2 transition-transform text-xs mt-6 md:mt-0">
                Verification Proof <ChevronRight size={18} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
