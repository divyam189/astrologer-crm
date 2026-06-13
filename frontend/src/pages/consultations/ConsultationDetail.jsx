import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Sparkles, Gem } from 'lucide-react';
import { consultationAPI, aiAPI } from '../../services';
import LoadingSpinner from '../../components/LoadingSpinner';
import Button from '../../components/Button';
import { formatDate } from '../../utils/constants';

const ConsultationDetail = () => {
  const { id } = useParams();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [remedies, setRemedies] = useState(null);
  const [followUp, setFollowUp] = useState('');
  const [gemstones, setGemstones] = useState(null);

  useEffect(() => {
    consultationAPI.getById(id)
      .then((res) => {
        setConsultation(res.data.data);
        if (res.data.data.aiSummary) setAiSummary(res.data.data.aiSummary);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleGenerateSummary = async () => {
    setAiLoading(true);
    try {
      const res = await aiAPI.generateSummary(id);
      setAiSummary(res.data.data.summary);
      toast.success('AI summary generated');
    } catch {
      toast.error('Failed to generate summary');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSuggestRemedies = async () => {
    setAiLoading(true);
    try {
      const res = await aiAPI.suggestRemedies({
        problemsDiscussed: consultation.problemsDiscussed,
        consultationType: consultation.appointment?.consultationType || 'GENERAL',
      });
      setRemedies(res.data.data);
      toast.success('Remedies suggested');
    } catch {
      toast.error('Failed to suggest remedies');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateFollowUp = async () => {
    setAiLoading(true);
    try {
      const res = await aiAPI.generateFollowUp({
        clientName: consultation.client.fullName,
        consultationNotes: consultation.consultationNotes,
        problemsDiscussed: consultation.problemsDiscussed,
        remediesSuggested: consultation.remediesSuggested,
        followUpDate: consultation.followUpDate,
      });
      setFollowUp(res.data.data.notes);
      toast.success('Follow-up notes generated');
    } catch {
      toast.error('Failed to generate follow-up');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSuggestGemstones = async () => {
    setAiLoading(true);
    try {
      const res = await aiAPI.suggestGemstones({
        problemsDiscussed: consultation.problemsDiscussed,
        consultationType: consultation.appointment?.consultationType || 'GENERAL',
      });
      setGemstones(res.data.data);
      toast.success('Gemstones suggested');
    } catch {
      toast.error('Failed to suggest gemstones');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  }

  if (!consultation) return <p className="text-dark-400">Consultation not found</p>;

  const sections = [
    { title: 'Consultation Notes', content: consultation.consultationNotes },
    { title: 'Problems Discussed', content: consultation.problemsDiscussed },
    { title: 'Remedies Suggested', content: consultation.remediesSuggested },
    { title: 'Gemstones Recommended', content: consultation.gemstonesRecommended },
  ];

  return (
    <div className="space-y-6">
      <Link to="/consultations" className="inline-flex items-center gap-2 text-dark-400 hover:text-dark-200 text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Consultations
      </Link>

      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-dark-50">{consultation.client.fullName}</h2>
            <p className="text-dark-400 mt-1">
              Consultation on {formatDate(consultation.createdAt)} with {consultation.astrologer.fullName}
            </p>
            {consultation.followUpDate && (
              <p className="text-primary-400 text-sm mt-1">Follow-up: {formatDate(consultation.followUpDate)}</p>
            )}
          </div>
          <Link to={`/clients/${consultation.client.id}`} className="btn-secondary text-sm">
            View Client Profile
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sections.map(({ title, content }) => (
          <div key={title} className="card p-6">
            <h3 className="font-semibold text-dark-100 mb-3">{title}</h3>
            <p className="text-dark-300 whitespace-pre-wrap">{content || 'Not recorded'}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-dark-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-400" /> AI Tools
          </h3>
        </div>
        <div className="flex flex-wrap gap-3 mb-6">
          <Button onClick={handleGenerateSummary} loading={aiLoading} size="sm">
            <Sparkles className="w-4 h-4" /> Generate Summary
          </Button>
          <Button onClick={handleSuggestRemedies} loading={aiLoading} variant="secondary" size="sm">
            Suggest Remedies
          </Button>
          <Button onClick={handleGenerateFollowUp} loading={aiLoading} variant="secondary" size="sm">
            Generate Follow-up Notes
          </Button>
          <Button onClick={handleSuggestGemstones} loading={aiLoading} variant="secondary" size="sm">
            <Gem className="w-4 h-4" /> Suggest Gemstones
          </Button>
        </div>

        {aiSummary && (
          <div className="mb-4 p-4 bg-dark-700/30 rounded-lg">
            <h4 className="text-sm font-medium text-primary-400 mb-2">AI Summary</h4>
            <p className="text-dark-300 text-sm whitespace-pre-wrap">{aiSummary}</p>
          </div>
        )}
        {remedies && (
          <div className="mb-4 p-4 bg-dark-700/30 rounded-lg">
            <h4 className="text-sm font-medium text-primary-400 mb-2">Suggested Remedies</h4>
            <ul className="list-disc list-inside text-dark-300 text-sm space-y-1">
              {remedies.remedies.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
            <p className="text-xs text-dark-400 mt-2">{remedies.reasoning}</p>
          </div>
        )}
        {followUp && (
          <div className="mb-4 p-4 bg-dark-700/30 rounded-lg">
            <h4 className="text-sm font-medium text-primary-400 mb-2">Follow-up Notes</h4>
            <p className="text-dark-300 text-sm whitespace-pre-wrap">{followUp}</p>
          </div>
        )}
        {gemstones && (
          <div className="p-4 bg-dark-700/30 rounded-lg">
            <h4 className="text-sm font-medium text-primary-400 mb-2">Gemstone Recommendations</h4>
            {gemstones.gemstones.map((g, i) => (
              <div key={i} className="text-sm text-dark-300 mb-1">
                <span className="text-primary-400">{g.gemstone}</span> — {g.reason}
              </div>
            ))}
            <p className="text-xs text-dark-400 mt-2">{gemstones.disclaimer}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConsultationDetail;
